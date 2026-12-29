"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RAG_DEMO_CONFIG } from "./config";
import { PRESET_SCENARIOS, RAG_DOCUMENTS } from "./mock-rag-data";
import {
  estimateTokens,
  executeRagQuery,
  extractQueryEntities,
} from "./rag-engine";
import type {
  ChatMessage,
  ContextTokenBreakdown,
  DocId,
  InspectorTab,
  PipelineTelemetry,
  RagSessionSnapshot,
  RetrievalMode,
  SearchScope,
} from "./types";

const ALL_DOC_IDS: DocId[] = ["skripsi", "umkm", "klinik"];

function formatClockNow(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildIdleTelemetry(
  activeDocIds: DocId[],
  mode: RetrievalMode
): PipelineTelemetry {
  const totalIndexedUnits = RAG_DOCUMENTS.filter((doc) =>
    activeDocIds.includes(doc.id)
  ).reduce((sum, doc) => sum + doc.unitCount, 0);

  return {
    docsActive: activeDocIds.length,
    totalIndexedUnits,
    chunksEvaluated: 0,
    chunksReranked: 0,
    topSimilarity: 0,
    mode,
    totalLatencyMs: 0,
    embeddingModel: "bge-m3 (1024d)",
    rerankerModel: "bge-reranker-v2-m3",
    llmModel: "DocuMind-Grounded-70B",
    status: "idle",
  };
}

export function useRagWorkspace() {
  const [activeDocIds, setActiveDocIds] = useState<DocId[]>(ALL_DOC_IDS);
  const [scope, setScope] = useState<SearchScope>("all");
  const [mode, setMode] = useState<RetrievalMode>("strict");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessions, setSessions] = useState<RagSessionSnapshot[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("session-current");
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [highlightedChunkId, setHighlightedChunkId] = useState<string | null>(
    null
  );
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("chunks");
  const [isStreaming, setIsStreaming] = useState(false);
  const [pipelineTelemetry, setPipelineTelemetry] = useState<PipelineTelemetry>(
    () => buildIdleTelemetry(ALL_DOC_IDS, "strict")
  );

  const streamTimerRef = useRef<number | null>(null);
  const fullStreamContentRef = useRef<{
    messageId: string;
    fullText: string;
    finalTelemetry: PipelineTelemetry;
  } | null>(null);

  const clearStreamTimer = useCallback(() => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearStreamTimer();
    };
  }, [clearStreamTimer]);

  const stopStreaming = useCallback(() => {
    clearStreamTimer();
    const activeStream = fullStreamContentRef.current;
    if (activeStream) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === activeStream.messageId
            ? {
                ...msg,
                isStreaming: false,
                outputTokens: estimateTokens(msg.content),
              }
            : msg
        )
      );
      setPipelineTelemetry(activeStream.finalTelemetry);
      fullStreamContentRef.current = null;
    }
    setIsStreaming(false);
  }, [clearStreamTimer]);

  const toggleDocument = useCallback((docId: DocId) => {
    setActiveDocIds((prev) => {
      const exists = prev.includes(docId);
      const next = exists
        ? prev.filter((id) => id !== docId)
        : [...prev, docId];
      return next;
    });
  }, []);

  const removeDocumentChip = useCallback((docId: DocId) => {
    setActiveDocIds((prev) => prev.filter((id) => id !== docId));
  }, []);

  const enableDocuments = useCallback((docIds: DocId[]) => {
    setActiveDocIds((prev) => {
      const merged = new Set([...prev, ...docIds]);
      return ALL_DOC_IDS.filter((id) => merged.has(id));
    });
  }, []);

  const enableAllDocuments = useCallback(() => {
    setActiveDocIds(ALL_DOC_IDS);
  }, []);

  const submitQuery = useCallback(
    (
      rawQuery: string,
      options?: {
        scenarioId?: string;
        overrideActiveDocIds?: DocId[];
        overrideScope?: SearchScope;
      }
    ) => {
      const trimmed = rawQuery.trim();
      if (!trimmed) return;

      // Finish any in-flight stream cleanly before launching the next response
      if (isStreaming) {
        clearStreamTimer();
        const prevStream = fullStreamContentRef.current;
        if (prevStream) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === prevStream.messageId
                ? {
                    ...msg,
                    content: prevStream.fullText,
                    isStreaming: false,
                  }
                : msg
            )
          );
          fullStreamContentRef.current = null;
        }
      }

      const usedActiveDocs = options?.overrideActiveDocIds ?? activeDocIds;
      const usedScope = options?.overrideScope ?? scope;
      const nowLabel = formatClockNow();

      const userMessage: ChatMessage = {
        id: createId("usr"),
        role: "user",
        content: trimmed,
        timestamp: nowLabel,
        entities: extractQueryEntities(trimmed),
        scopeUsed: usedScope,
        modeUsed: mode,
        promptTokens: estimateTokens(trimmed),
      };

      const execution = executeRagQuery({
        query: trimmed,
        activeDocIds: usedActiveDocs,
        scope: usedScope,
        mode,
        scenarioId: options?.scenarioId,
      });

      const assistantId = createId("ast");
      const assistantMessage: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        timestamp: nowLabel,
        scopeUsed: usedScope,
        modeUsed: mode,
        trace: execution.trace,
        retrievedChunks: execution.retrievedChunks,
        chart: execution.chart,
        summaryArtifact: execution.summaryArtifact,
        refusal: execution.refusal,
        promptTokens: execution.promptTokens,
        chunkTokens: execution.chunkTokens,
        outputTokens: 0,
        isStreaming: true,
        sourceQuery: trimmed,
      };

      setMessages((prev) => [...prev, userMessage, assistantMessage]);
      setSelectedMessageId(assistantId);
      setHighlightedChunkId(execution.retrievedChunks[0]?.id ?? null);
      setIsStreaming(true);
      setPipelineTelemetry({
        ...execution.telemetry,
        status: "streaming",
      });

      // Word-by-word streaming effect preserving newlines & spaces
      const wordChunks = execution.answerMarkdown.match(/\S+\s*/g) ?? [
        execution.answerMarkdown,
      ];
      let cursor = 0;

      fullStreamContentRef.current = {
        messageId: assistantId,
        fullText: execution.answerMarkdown,
        finalTelemetry: execution.telemetry,
      };

      streamTimerRef.current = window.setInterval(() => {
        const stepSize = wordChunks.length > 90 ? 3 : 2;
        cursor = Math.min(wordChunks.length, cursor + stepSize);
        const partialText = wordChunks.slice(0, cursor).join("");
        const done = cursor >= wordChunks.length;

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? {
                  ...msg,
                  content: partialText,
                  isStreaming: !done,
                  outputTokens: done
                    ? execution.outputTokens
                    : estimateTokens(partialText),
                }
              : msg
          )
        );

        if (done) {
          clearStreamTimer();
          fullStreamContentRef.current = null;
          setIsStreaming(false);
          setPipelineTelemetry(execution.telemetry);
        }
      }, RAG_DEMO_CONFIG.streamWordIntervalMs);
    },
    [activeDocIds, clearStreamTimer, isStreaming, mode, scope]
  );

  const runScenario = useCallback(
    (scenarioId: string) => {
      const scenario = PRESET_SCENARIOS.find((item) => item.id === scenarioId);
      if (!scenario) return;
      submitQuery(scenario.prompt, { scenarioId: scenario.id });
    },
    [submitQuery]
  );

  const retryWithEnabledDocs = useCallback(
    (message: ChatMessage) => {
      if (!message.sourceQuery || !message.refusal) return;
      const missing = message.refusal.missingDocIds;
      const nextActiveDocs = ALL_DOC_IDS.filter(
        (id) => activeDocIds.includes(id) || missing.includes(id)
      );
      const nextScope: SearchScope =
        message.refusal.reason === "out_of_scope" ? "all" : scope;

      setActiveDocIds(nextActiveDocs);
      if (nextScope !== scope) {
        setScope(nextScope);
      }

      submitQuery(message.sourceQuery, {
        overrideActiveDocIds: nextActiveDocs,
        overrideScope: nextScope,
      });
    },
    [activeDocIds, scope, submitQuery]
  );

  const selectCitation = useCallback((messageId: string, chunkId: string) => {
    setSelectedMessageId(messageId);
    setHighlightedChunkId(chunkId);
    setInspectorTab("chunks");
  }, []);

  const startNewSession = useCallback(() => {
    clearStreamTimer();
    fullStreamContentRef.current = null;
    setIsStreaming(false);

    if (messages.length > 0) {
      const firstUserMsg = messages.find((m) => m.role === "user");
      const titleBase = firstUserMsg?.content ?? "Sesi Analisis Dokumen";
      const title =
        titleBase.length > 42 ? `${titleBase.slice(0, 42)}...` : titleBase;

      const snapshot: RagSessionSnapshot = {
        id:
          activeSessionId === "session-current"
            ? createId("ses")
            : activeSessionId,
        title,
        updatedAt: formatClockNow(),
        messageCount: messages.length,
        messages,
        activeDocIds,
        scope,
        mode,
      };

      setSessions((prev) => {
        const withoutSame = prev.filter((item) => item.id !== snapshot.id);
        return [snapshot, ...withoutSame].slice(0, 6);
      });
    }

    setMessages([]);
    setActiveSessionId("session-current");
    setSelectedMessageId(null);
    setHighlightedChunkId(null);
    setInspectorTab("chunks");
    setPipelineTelemetry(buildIdleTelemetry(activeDocIds, mode));
  }, [activeDocIds, activeSessionId, clearStreamTimer, messages, mode, scope]);

  const loadSession = useCallback(
    (sessionId: string) => {
      const found = sessions.find((item) => item.id === sessionId);
      if (!found) return;
      clearStreamTimer();
      fullStreamContentRef.current = null;
      setIsStreaming(false);

      setMessages(found.messages);
      setActiveDocIds(found.activeDocIds);
      setScope(found.scope);
      setMode(found.mode);
      setActiveSessionId(found.id);

      const lastAssistant = [...found.messages]
        .reverse()
        .find((m) => m.role === "assistant");
      setSelectedMessageId(lastAssistant?.id ?? null);
      setHighlightedChunkId(lastAssistant?.retrievedChunks?.[0]?.id ?? null);
      setPipelineTelemetry(buildIdleTelemetry(found.activeDocIds, found.mode));
    },
    [clearStreamTimer, sessions]
  );

  // Selected assistant message for the Right Inspector
  const inspectedMessage = useMemo(() => {
    const assistantMessages = messages.filter((m) => m.role === "assistant");
    if (assistantMessages.length === 0) return null;
    if (selectedMessageId) {
      const found = assistantMessages.find((m) => m.id === selectedMessageId);
      if (found) return found;
    }
    return assistantMessages[assistantMessages.length - 1];
  }, [messages, selectedMessageId]);

  // Dynamic Context Window token breakdown
  const contextBreakdown: ContextTokenBreakdown = useMemo(() => {
    const systemTokens = RAG_DEMO_CONFIG.baseSystemPromptTokens;
    const indexTokens = RAG_DOCUMENTS.filter((doc) =>
      activeDocIds.includes(doc.id)
    ).reduce((sum, doc) => sum + doc.indexTokens, 0);

    let promptTokens = 0;
    let chunkTokens = 0;
    let outputTokens = 0;

    for (const msg of messages) {
      if (msg.role === "user") {
        promptTokens += msg.promptTokens ?? 0;
      } else {
        chunkTokens += msg.chunkTokens ?? 0;
        outputTokens += msg.outputTokens ?? 0;
      }
    }

    const totalTokens =
      systemTokens + indexTokens + promptTokens + chunkTokens + outputTokens;
    const limitTokens = RAG_DEMO_CONFIG.contextWindowLimit;
    const usagePercent = Math.min(
      100,
      Number(((totalTokens / limitTokens) * 100).toFixed(1))
    );

    return {
      systemTokens,
      indexTokens,
      promptTokens,
      chunkTokens,
      outputTokens,
      totalTokens,
      limitTokens,
      usagePercent,
    };
  }, [activeDocIds, messages]);

  const currentSessionTitle = useMemo(() => {
    const firstUser = messages.find((m) => m.role === "user");
    if (!firstUser) return "Sesi Baru • Workspace RAG";
    return firstUser.content.length > 48
      ? `${firstUser.content.slice(0, 48)}...`
      : firstUser.content;
  }, [messages]);

  return {
    activeDocIds,
    scope,
    mode,
    messages,
    sessions,
    activeSessionId,
    inspectedMessage,
    highlightedChunkId,
    inspectorTab,
    isStreaming,
    pipelineTelemetry,
    contextBreakdown,
    currentSessionTitle,
    setScope,
    setMode,
    setInspectorTab,
    setHighlightedChunkId,
    setSelectedMessageId,
    toggleDocument,
    removeDocumentChip,
    enableDocuments,
    enableAllDocuments,
    submitQuery,
    runScenario,
    retryWithEnabledDocs,
    stopStreaming,
    selectCitation,
    startNewSession,
    loadSession,
  };
}
