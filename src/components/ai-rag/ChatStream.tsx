"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  Database,
  FileSpreadsheet,
  FileText,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { InlineAnalyticsChart } from "./InlineAnalyticsChart";
import { formatNumberId, getScopeLabel } from "./rag-engine";
import type { ChatMessage, InlineEntity, RetrievedChunk } from "./types";

interface ChatStreamProps {
  messages: ChatMessage[];
  isDark: boolean;
  selectedMessageId: string | null;
  highlightedChunkId: string | null;
  onSelectCitation: (messageId: string, chunkId: string) => void;
  onOpenSummary: (messageId: string) => void;
  onRetryWithEnabledDocs: (message: ChatMessage) => void;
}

function renderPromptWithEntityPills(
  content: string,
  entities?: InlineEntity[]
): React.ReactNode {
  if (!entities || entities.length === 0) {
    return content;
  }

  const lowerContent = content.toLowerCase();
  const spans: Array<{ start: number; end: number; text: string }> = [];

  for (const entity of entities) {
    const idx = lowerContent.indexOf(entity.text.toLowerCase());
    if (idx === -1) continue;
    const end = idx + entity.text.length;
    const overlaps = spans.some((s) => idx < s.end && end > s.start);
    if (!overlaps) {
      spans.push({ start: idx, end, text: content.slice(idx, end) });
    }
  }

  if (spans.length === 0) return content;
  spans.sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  spans.forEach((span, idx) => {
    if (span.start > cursor) {
      nodes.push(
        <Fragment key={`t-${idx}`}>{content.slice(cursor, span.start)}</Fragment>
      );
    }
    nodes.push(
      <span
        key={`e-${idx}`}
        className="mx-0.5 inline-flex items-center rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 align-baseline text-[13px] font-medium text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]"
      >
        {span.text}
      </span>
    );
    cursor = span.end;
  });

  if (cursor < content.length) {
    nodes.push(<Fragment key="t-end">{content.slice(cursor)}</Fragment>);
  }

  return nodes;
}

function renderInlineFormatted(
  line: string,
  messageId: string,
  chunks: RetrievedChunk[],
  highlightedChunkId: string | null,
  onSelectCitation: (messageId: string, chunkId: string) => void
): React.ReactNode[] {
  // Tokenize **bold**, *italic*, `code`, and [1] citations
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[\d+\])/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong
          key={idx}
          className="font-semibold text-[#111113] dark:text-[#FAFAFA]"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-1 py-0.5 font-mono text-[12px] text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    const citationMatch = part.match(/^\[(\d+)\]$/);
    if (citationMatch) {
      const citationNumber = Number(citationMatch[1]);
      const targetChunk = chunks.find(
        (c) => c.citationIndex === citationNumber
      );

      if (targetChunk) {
        const isHighlighted = highlightedChunkId === targetChunk.id;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectCitation(messageId, targetChunk.id)}
            title={`Lihat sumber [${citationNumber}]: ${targetChunk.docFilename} (${targetChunk.locationLabel}) • Cosine ${targetChunk.similarity.toFixed(2)}`}
            className={`mx-0.5 inline-flex items-center rounded border px-1 py-0.25 align-baseline font-mono text-[11px] font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] ${
              isHighlighted
                ? "border-[#2563EB] bg-[#2563EB] text-white dark:border-[#3B82F6] dark:bg-[#3B82F6] dark:text-[#09090B]"
                : "border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] hover:bg-[#DBEAFE] dark:border-[#3B82F6]/35 dark:bg-[#2563EB]/15 dark:text-[#60A5FA] dark:hover:bg-[#2563EB]/25"
            }`}
          >
            [{citationNumber}]
          </button>
        );
      }
    }

    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function AssistantProse({
  content,
  messageId,
  chunks,
  highlightedChunkId,
  isStreaming,
  onSelectCitation,
}: {
  content: string;
  messageId: string;
  chunks: RetrievedChunk[];
  highlightedChunkId: string | null;
  isStreaming?: boolean;
  onSelectCitation: (messageId: string, chunkId: string) => void;
}) {
  const blocks = content.split(/\n\n+/).filter((b) => b.trim().length > 0);

  if (blocks.length === 0 && isStreaming) {
    return (
      <div className="flex items-center gap-2 py-1 font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
        <span className="h-2 w-2 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" />
        <span>Menyusun sintesis bersitasi...</span>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-[14.5px] leading-[1.65] text-[#27272A] dark:text-[#D4D4D8]">
      {blocks.map((block, blockIdx) => {
        const isLastBlock = blockIdx === blocks.length - 1;
        const lines = block.split("\n").filter((l) => l.trim().length > 0);
        const isNumberedList = lines.every((l) => /^\d+\.\s+/.test(l.trim()));

        if (isNumberedList) {
          return (
            <ol key={blockIdx} className="space-y-2.5 pl-0">
              {lines.map((line, lineIdx) => {
                const match = line.trim().match(/^(\d+)\.\s+(.*)$/);
                const num = match?.[1] ?? String(lineIdx + 1);
                const body = match?.[2] ?? line;
                const isLastItem = isLastBlock && lineIdx === lines.length - 1;

                return (
                  <li key={lineIdx} className="flex items-start gap-2.5">
                    <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] font-semibold tabular-nums text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                      {num}
                    </span>
                    <span className="min-w-0 flex-1">
                      {renderInlineFormatted(
                        body,
                        messageId,
                        chunks,
                        highlightedChunkId,
                        onSelectCitation
                      )}
                      {isStreaming && isLastItem && (
                        <span className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-[#2563EB] dark:bg-[#3B82F6]" />
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          );
        }

        return (
          <p key={blockIdx}>
            {lines.map((line, lineIdx) => (
              <Fragment key={lineIdx}>
                {lineIdx > 0 && <br />}
                {renderInlineFormatted(
                  line,
                  messageId,
                  chunks,
                  highlightedChunkId,
                  onSelectCitation
                )}
              </Fragment>
            ))}
            {isStreaming && isLastBlock && (
              <span className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-[#2563EB] dark:bg-[#3B82F6]" />
            )}
          </p>
        );
      })}
    </div>
  );
}

function getSimilarityBadgeClass(score: number): string {
  if (score >= 0.85) {
    return "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669] dark:border-[#10B981]/30 dark:bg-[#10B981]/15 dark:text-[#10B981]";
  }
  return "border-[#FDE68A] bg-[#FFFBEB] text-[#D97706] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]";
}

export function ChatStream({
  messages,
  isDark,
  selectedMessageId,
  highlightedChunkId,
  onSelectCitation,
  onOpenSummary,
  onRetryWithEnabledDocs,
}: ChatStreamProps) {
  const [expandedTraces, setExpandedTraces] = useState<Record<string, boolean>>(
    {}
  );
  const [expandedInlineCards, setExpandedInlineCards] = useState<
    Record<string, boolean>
  >({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages.length]);

  const toggleTrace = (id: string) => {
    setExpandedTraces((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleInlineCard = (id: string) => {
    setExpandedInlineCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (message: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === message.id ? null : current));
      }, 1800);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="mx-auto w-full max-w-[780px] px-4 py-5 sm:px-6">
      <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
        {messages.map((message) => {
          if (message.role === "user") {
            return (
              <article key={message.id} className="py-5 first:pt-1">
                <div className="flex items-start gap-3">
                  {/* Minimal Monochrome User Avatar (04-kirri-thread-kb timeline style) */}
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] bg-[#F4F4F5] font-mono text-[11px] font-semibold text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
                    A
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[#111113] dark:text-[#FAFAFA]">
                        Anda
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[#71717A]">
                        {message.timestamp}
                      </span>
                      {message.scopeUsed && (
                        <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                          {getScopeLabel(message.scopeUsed)}
                        </span>
                      )}
                      {message.modeUsed && (
                        <span className="font-mono text-[10px] text-[#71717A]">
                          •{" "}
                          {message.modeUsed === "strict"
                            ? "Strict RAG"
                            : "Deep Retrieval"}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-[15px] font-medium leading-relaxed text-[#111113] dark:text-[#FAFAFA]">
                      {renderPromptWithEntityPills(
                        message.content,
                        message.entities
                      )}
                    </p>
                  </div>
                </div>
              </article>
            );
          }

          // Assistant Turn (Clean Editorial Document Stream)
          const chunks = message.retrievedChunks ?? [];
          const isTraceOpen = Boolean(expandedTraces[message.id]);
          const isInlineCardOpen = expandedInlineCards[message.id] ?? false;
          const isInspected = selectedMessageId === message.id;

          return (
            <article key={message.id} className="py-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#111113] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]">
                  <Database className="h-3.5 w-3.5" />
                </div>

                <div className="min-w-0 flex-1">
                  {/* Assistant Meta Header */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#111113] dark:text-[#FAFAFA]">
                      DocuMind RAG
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-[#71717A]">
                      {message.timestamp}
                    </span>
                    {message.refusal ? (
                      <span className="inline-flex items-center gap-1 rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#D97706] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]">
                        <AlertTriangle className="h-3 w-3" />
                        Guardrail Refusal
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                        <ShieldCheck className="h-3 w-3 text-[#059669] dark:text-[#10B981]" />
                        Grounded
                      </span>
                    )}
                    {isInspected && chunks.length > 0 && (
                      <span className="hidden font-mono text-[10px] text-[#2563EB] sm:inline dark:text-[#3B82F6]">
                        • Aktif di Inspector
                      </span>
                    )}
                  </div>

                  {/* Collapsible Retrieval Trace Pill (01-nova-3pane adaptation, zero sparkle) */}
                  {message.trace && (
                    <div className="mt-2.5 mb-3">
                      <button
                        type="button"
                        onClick={() => toggleTrace(message.id)}
                        aria-expanded={isTraceOpen}
                        className="inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-[11px] text-[#52525B] transition-colors duration-150 hover:border-[#D4D4D8] hover:text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:border-[#3F3F46] dark:hover:text-[#FAFAFA]"
                      >
                        <Cpu className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#3B82F6]" />
                        <span className="font-mono font-medium tabular-nums text-[#111113] dark:text-[#FAFAFA]">
                          Retrieval Trace •{" "}
                          {message.trace.totalSeconds.toFixed(2)}s (
                          {message.trace.chunksReturned} chunks)
                        </span>
                        {message.trace.chunksReturned > 0 && (
                          <span
                            className={`rounded border px-1 py-0.25 font-mono text-[10px] font-semibold tabular-nums ${getSimilarityBadgeClass(
                              message.trace.topSimilarity
                            )}`}
                          >
                            Top {message.trace.topSimilarity.toFixed(2)}
                          </span>
                        )}
                        {isTraceOpen ? (
                          <ChevronDown className="h-3.5 w-3.5 text-[#71717A]" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-[#71717A]" />
                        )}
                      </button>

                      {isTraceOpen && (
                        <div className="mt-2 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#111113]">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-2 font-mono text-[10px] tabular-nums text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
                            <span>
                              Mode:{" "}
                              {message.trace.mode === "strict"
                                ? "Strict RAG"
                                : "Deep Retrieval"}{" "}
                              • Threshold &gt;={" "}
                              {message.trace.threshold.toFixed(2)}
                            </span>
                            <span>
                              Dipindai:{" "}
                              {formatNumberId(message.trace.chunksScanned)} unit
                            </span>
                          </div>
                          <ol className="space-y-1.5">
                            {message.trace.steps.map((step, idx) => (
                              <li
                                key={step.label}
                                className="flex flex-wrap items-center justify-between gap-2"
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <span className="font-mono text-[10px] text-[#71717A]">
                                    0{idx + 1}
                                  </span>
                                  <span className="font-medium text-[#111113] dark:text-[#FAFAFA]">
                                    {step.label}
                                  </span>
                                  <span className="truncate text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                                    — {step.detail}
                                  </span>
                                </div>
                                <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                                  {step.durationMs} ms
                                </span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Streamed Grounded Prose + Clickable [1][2] Citation Chips */}
                  <AssistantProse
                    content={message.content}
                    messageId={message.id}
                    chunks={chunks}
                    highlightedChunkId={highlightedChunkId}
                    isStreaming={message.isStreaming}
                    onSelectCitation={onSelectCitation}
                  />

                  {/* Inline Recharts Bar Chart (UMKM CSV Analytics) */}
                  {message.chart && !message.isStreaming && (
                    <InlineAnalyticsChart spec={message.chart} isDark={isDark} />
                  )}

                  {/* Anti-Hallucination Recovery Card */}
                  {message.refusal && !message.isStreaming && (
                    <div className="mt-3.5 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-3.5 dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#92400E] dark:text-[#FBBF24]">
                            {message.refusal.reason === "out_of_domain"
                              ? "Kueri di luar cakupan dokumen aktif"
                              : "Sumber relevan ditemukan di luar indeks aktif"}
                          </p>
                          <p className="mt-0.5 text-xs text-[#B45309] dark:text-[#FDE68A]/90">
                            {message.refusal.suggestion}
                          </p>
                        </div>

                        {message.refusal.missingDocIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onRetryWithEnabledDocs(message)}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#111113] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#27272A] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Aktifkan dokumen &amp; ulangi</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Inline Retrieval Preview Card (04-kirri-thread-kb adaptation) */}
                  {chunks.length > 0 && !message.isStreaming && (
                    <div className="mt-3.5 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]">
                      <button
                        type="button"
                        onClick={() => toggleInlineCard(message.id)}
                        className="flex w-full items-center justify-between gap-2 bg-[#FAFAFA] px-3.5 py-2 text-left text-xs transition-colors hover:bg-[#F4F4F5] dark:bg-[#18181B] dark:hover:bg-[#27272A]/70"
                      >
                        <span className="inline-flex items-center gap-2 font-medium text-[#111113] dark:text-[#FAFAFA]">
                          <BookOpen className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
                          <span>
                            Potongan Konteks Terverifikasi ({chunks.length}{" "}
                            chunks)
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                          <span>{isInlineCardOpen ? "Ringkas" : "Pratinjau"}</span>
                          {isInlineCardOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </span>
                      </button>

                      {isInlineCardOpen && (
                        <div className="divide-y divide-[#F4F4F5] dark:divide-[#18181B]">
                          {chunks.map((chunk) => (
                            <button
                              key={chunk.id}
                              type="button"
                              onClick={() =>
                                onSelectCitation(message.id, chunk.id)
                              }
                              className="flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[11px] font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                                    [{chunk.citationIndex}]
                                  </span>
                                  <span className="text-xs font-semibold text-[#111113] dark:text-[#FAFAFA]">
                                    {chunk.sectionTitle}
                                  </span>
                                </div>
                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                                  {chunk.excerpt}
                                </p>
                                <p className="mt-1 font-mono text-[10px] text-[#71717A]">
                                  {chunk.docFilename} • {chunk.locationLabel}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${getSimilarityBadgeClass(
                                  chunk.similarity
                                )}`}
                              >
                                {chunk.similarity.toFixed(2)}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sources Pill Bar & Utility Actions (01-nova-3pane adaptation) */}
                  {!message.isStreaming && (
                    <div className="mt-3.5 space-y-2.5">
                      {chunks.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="mr-1 text-[11px] font-medium text-[#71717A]">
                            Sources
                          </span>
                          {chunks.map((chunk) => {
                            const Icon = chunk.docFilename.endsWith(".csv")
                              ? FileSpreadsheet
                              : FileText;
                            const isSelected = highlightedChunkId === chunk.id;

                            return (
                              <button
                                key={chunk.id}
                                type="button"
                                onClick={() =>
                                  onSelectCitation(message.id, chunk.id)
                                }
                                className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition-colors duration-150 ${
                                  isSelected
                                    ? "border-[#2563EB] bg-[#EFF6FF] text-[#111113] dark:border-[#3B82F6] dark:bg-[#2563EB]/15 dark:text-[#FAFAFA]"
                                    : "border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#2563EB] hover:text-[#111113] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#3B82F6] dark:hover:text-[#FAFAFA]"
                                }`}
                              >
                                <Icon className="h-3 w-3 shrink-0" />
                                <span className="font-mono font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                                  [{chunk.citationIndex}]
                                </span>
                                <span className="max-w-[160px] truncate font-medium">
                                  {chunk.docFilename}
                                </span>
                                <span className="hidden font-mono text-[10px] text-[#71717A] sm:inline">
                                  • {chunk.locationLabel.split("•")[0].trim()}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Compact Action Bar */}
                      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                        <button
                          type="button"
                          onClick={() => handleCopy(message)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors hover:bg-[#F4F4F5] hover:text-[#111113] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
                        >
                          {copiedId === message.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Salin</span>
                            </>
                          )}
                        </button>

                        {message.summaryArtifact && (
                          <button
                            type="button"
                            onClick={() => onOpenSummary(message.id)}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors hover:bg-[#F4F4F5] hover:text-[#111113] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>Buka Ringkasan &amp; Export .md</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div ref={bottomAnchorRef} className="h-2" />
    </div>
  );
}
