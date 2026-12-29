"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Database,
  FileText,
  Layers,
  MessageSquare,
  Moon,
  PanelLeft,
  PanelRight,
  Plus,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { ChatStream } from "./ChatStream";
import { EmptyStateView } from "./EmptyStateView";
import { InspectorPanel } from "./InspectorPanel";
import { KnowledgeSidebar } from "./KnowledgeSidebar";
import { PromptComposer } from "./PromptComposer";
import { RagFloatingBar } from "./RagFloatingBar";
import { useRagTheme } from "./use-rag-theme";
import { useRagWorkspace } from "./use-rag-workspace";
import type { MobileView } from "./types";
import "./rag-scrollbar.css";

export function RagWorkspace() {
  const { isDark, toggleTheme } = useRagTheme();
  const {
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
  } = useRagWorkspace();

  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightInspectorOpen, setRightInspectorOpen] = useState(true);
  const [tabletInspectorOpen, setTabletInspectorOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>("chat");

  const sidebarSearchRef = useRef<HTMLInputElement | null>(null);
  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Global keyboard shortcuts (⌘K / Ctrl+K focus, ESC dismiss)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (window.innerWidth >= 768 && leftSidebarOpen && sidebarSearchRef.current) {
          sidebarSearchRef.current.focus();
        } else {
          composerTextareaRef.current?.focus();
        }
        return;
      }

      if (event.key === "Escape") {
        if (tabletInspectorOpen) {
          setTabletInspectorOpen(false);
        }
        if (mobileView !== "chat") {
          setMobileView("chat");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [leftSidebarOpen, mobileView, tabletInspectorOpen]);

  const handleCitationSelect = (messageId: string, chunkId: string) => {
    selectCitation(messageId, chunkId);
    setRightInspectorOpen(true);
    setTabletInspectorOpen(true);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setMobileView("inspector");
    }
  };

  const handleOpenSummary = (messageId: string) => {
    setSelectedMessageId(messageId);
    setInspectorTab("summary");
    setRightInspectorOpen(true);
    setTabletInspectorOpen(true);
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setMobileView("inspector");
    }
  };

  const handleRunScenarioAndFocusChat = (scenarioId: string) => {
    runScenario(scenarioId);
    setMobileView("chat");
  };

  const handleLoadSessionAndFocusChat = (sessionId: string) => {
    loadSession(sessionId);
    setMobileView("chat");
  };

  const handleStartNewSession = () => {
    startNewSession();
    setMobileView("chat");
  };

  const retrievedChunkCount = inspectedMessage?.retrievedChunks?.length ?? 0;

  return (
    <div
      className={`${
        isDark ? "dark" : ""
      } flex h-dvh w-full flex-col overflow-hidden bg-[#FAFAFA] text-[#111113] transition-colors duration-150 dark:bg-[#09090B] dark:text-[#FAFAFA]`}
    >
      {/* Mobile Compact Header + 3-Segment View Switcher (< 768px) */}
      <header className="shrink-0 border-b border-[#E4E4E7] bg-white md:hidden dark:border-[#27272A] dark:bg-[#111113]">
        <div className="flex h-12 items-center justify-between gap-2 px-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#111113] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]">
              <Database className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold tracking-tight">
                  DocuMind RAG
                </span>
                <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1 py-0.25 font-mono text-[10px] tabular-nums text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                  {activeDocIds.length}/3
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleStartNewSession}
              aria-label="Sesi Baru"
              className="inline-flex items-center gap-1 rounded-lg bg-[#111113] px-2.5 py-1.5 text-[11px] font-semibold text-white dark:bg-[#FAFAFA] dark:text-[#09090B]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Baru</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Ubah ke Light Mode" : "Ubah ke Dark Mode"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]"
            >
              {isDark ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* 3-Segment Mobile Switcher: Chat | Dokumen | Inspector */}
        <nav
          aria-label="Navigasi panel mobile"
          className="grid grid-cols-3 gap-1 border-t border-[#F4F4F5] bg-[#F4F4F5] p-1 dark:border-[#18181B] dark:bg-[#0D0D10]"
        >
          <button
            type="button"
            onClick={() => setMobileView("chat")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors duration-150 ${
              mobileView === "chat"
                ? "bg-white text-[#2563EB] ring-1 ring-[#E4E4E7] dark:bg-[#111113] dark:text-[#3B82F6] dark:ring-[#27272A]"
                : "text-[#52525B] dark:text-[#A1A1AA]"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Chat</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileView("documents")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors duration-150 ${
              mobileView === "documents"
                ? "bg-white text-[#2563EB] ring-1 ring-[#E4E4E7] dark:bg-[#111113] dark:text-[#3B82F6] dark:ring-[#27272A]"
                : "text-[#52525B] dark:text-[#A1A1AA]"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Dokumen</span>
            <span className="font-mono text-[10px] tabular-nums">
              ({activeDocIds.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileView("inspector")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors duration-150 ${
              mobileView === "inspector"
                ? "bg-white text-[#2563EB] ring-1 ring-[#E4E4E7] dark:bg-[#111113] dark:text-[#3B82F6] dark:ring-[#27272A]"
                : "text-[#52525B] dark:text-[#A1A1AA]"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Inspector</span>
            {retrievedChunkCount > 0 && (
              <span className="rounded bg-[#EFF6FF] px-1 font-mono text-[10px] font-semibold tabular-nums text-[#2563EB] dark:bg-[#2563EB]/20 dark:text-[#60A5FA]">
                {retrievedChunkCount}
              </span>
            )}
          </button>
        </nav>
      </header>

      {/* Main 3-Pane Workspace Container with Safe Bottom Clearance above RagFloatingBar */}
      <div className="flex min-h-0 flex-1 overflow-hidden pb-[92px] sm:pb-[64px]">
        {/* ================= PANE 1: LEFT KNOWLEDGE SIDEBAR ================= */}
        <div
          className={`${
            mobileView === "documents" ? "flex w-full" : "hidden"
          } min-h-0 shrink-0 border-r border-[#E4E4E7] md:border-r dark:border-[#27272A] ${
            leftSidebarOpen
              ? "md:flex md:w-[252px] xl:w-[272px]"
              : "md:hidden"
          }`}
        >
          <KnowledgeSidebar
            activeDocIds={activeDocIds}
            sessions={sessions}
            activeSessionId={activeSessionId}
            contextBreakdown={contextBreakdown}
            searchInputRef={sidebarSearchRef}
            onToggleDocument={toggleDocument}
            onEnableAllDocuments={enableAllDocuments}
            onStartNewSession={handleStartNewSession}
            onLoadSession={handleLoadSessionAndFocusChat}
            onRunScenario={handleRunScenarioAndFocusChat}
            onCollapseDesktop={() => setLeftSidebarOpen(false)}
            onCloseMobile={() => setMobileView("chat")}
          />
        </div>

        {/* ================= PANE 2: CENTER CHAT WORKSPACE ================= */}
        <main
          className={`${
            mobileView === "chat" ? "flex" : "hidden md:flex"
          } min-h-0 min-w-0 flex-1 flex-col bg-[#FAFAFA] dark:bg-[#09090B]`}
        >
          {/* Desktop & Tablet Center Top Bar (01-nova-3pane adaptation) */}
          <div className="hidden h-13 shrink-0 items-center justify-between gap-3 border-b border-[#E4E4E7] bg-white px-4 md:flex dark:border-[#27272A] dark:bg-[#111113]">
            <div className="flex min-w-0 items-center gap-2.5">
              {!leftSidebarOpen && (
                <button
                  type="button"
                  onClick={() => setLeftSidebarOpen(true)}
                  title="Tampilkan Knowledge Base"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] transition-colors hover:text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                >
                  <PanelLeft className="h-4 w-4" />
                </button>
              )}

              {/* Active Mode Status Indicator */}
              <div className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
                {mode === "strict" ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]" />
                ) : (
                  <Layers className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
                )}
                <span>{mode === "strict" ? "Strict RAG" : "Deep Retrieval"}</span>
              </div>

              <span className="text-[#D4D4D8] dark:text-[#3F3F46]">/</span>

              <h2 className="truncate text-xs font-semibold text-[#111113] sm:text-[13px] dark:text-[#FAFAFA]">
                {currentSessionTitle}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {/* Theme Switcher */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? "Ubah ke Light Mode" : "Ubah ke Dark Mode"}
                title={isDark ? "Mode Terang" : "Mode Gelap Matte"}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:text-[#111113] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA] dark:focus-visible:outline-[#3B82F6]"
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span className="hidden lg:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span className="hidden lg:inline">Dark</span>
                  </>
                )}
              </button>

              {/* Tablet Inspector Drawer Trigger (md..lg) */}
              <button
                type="button"
                onClick={() => setTabletInspectorOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-medium text-[#111113] transition-colors duration-150 hover:border-[#2563EB] xl:hidden dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:border-[#3B82F6]"
              >
                <PanelRight className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
                <span>Inspector</span>
                {retrievedChunkCount > 0 && (
                  <span className="rounded bg-[#EFF6FF] px-1 font-mono text-[10px] font-semibold tabular-nums text-[#2563EB] dark:bg-[#2563EB]/20 dark:text-[#60A5FA]">
                    {retrievedChunkCount}
                  </span>
                )}
              </button>

              {/* Desktop Right Inspector Expand Button (xl+ when collapsed) */}
              {!rightInspectorOpen && (
                <button
                  type="button"
                  onClick={() => setRightInspectorOpen(true)}
                  title="Tampilkan panel Inspector"
                  className="hidden items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-medium text-[#111113] transition-colors hover:border-[#2563EB] xl:inline-flex dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:border-[#3B82F6]"
                >
                  <PanelRight className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
                  <span>Inspector</span>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Stream OR Empty State */}
          <div className="rag-scroll min-h-0 flex-1 overflow-y-auto pb-24">
            {messages.length === 0 ? (
              <EmptyStateView
                activeDocIds={activeDocIds}
                scope={scope}
                mode={mode}
                isStreaming={isStreaming}
                textareaRef={composerTextareaRef}
                onRemoveDocChip={removeDocumentChip}
                onEnableDoc={(docId) => enableDocuments([docId])}
                onEnableAllDocs={enableAllDocuments}
                onChangeScope={setScope}
                onChangeMode={setMode}
                onSubmitQuery={submitQuery}
                onRunScenario={handleRunScenarioAndFocusChat}
                onStopStreaming={stopStreaming}
                onStartNewSession={handleStartNewSession}
              />
            ) : (
              <ChatStream
                messages={messages}
                isDark={isDark}
                selectedMessageId={inspectedMessage?.id ?? null}
                highlightedChunkId={highlightedChunkId}
                onSelectCitation={handleCitationSelect}
                onOpenSummary={handleOpenSummary}
                onRetryWithEnabledDocs={retryWithEnabledDocs}
              />
            )}
          </div>

          {/* Bottom Docked Prompt Composer during Active Conversation */}
          {messages.length > 0 && (
            <div className="shrink-0 border-t border-[#E4E4E7] bg-[#FAFAFA] px-3 py-3 sm:px-6 dark:border-[#27272A] dark:bg-[#09090B]">
              <div className="mx-auto w-full max-w-[780px]">
                <PromptComposer
                  variant="compact"
                  activeDocIds={activeDocIds}
                  scope={scope}
                  mode={mode}
                  isStreaming={isStreaming}
                  textareaRef={composerTextareaRef}
                  onRemoveDocChip={removeDocumentChip}
                  onEnableDoc={(docId) => enableDocuments([docId])}
                  onEnableAllDocs={enableAllDocuments}
                  onChangeScope={setScope}
                  onChangeMode={setMode}
                  onSubmitQuery={submitQuery}
                  onRunScenario={handleRunScenarioAndFocusChat}
                  onStopStreaming={stopStreaming}
                  onStartNewSession={handleStartNewSession}
                />
              </div>
            </div>
          )}
        </main>

        {/* ================= PANE 3: RIGHT INSPECTOR (DESKTOP XL+ & MOBILE TAB) ================= */}
        <div
          className={`${
            mobileView === "inspector" ? "flex w-full" : "hidden"
          } min-h-0 shrink-0 border-l border-[#E4E4E7] dark:border-[#27272A] ${
            rightInspectorOpen ? "xl:flex xl:w-[376px]" : "xl:hidden"
          }`}
        >
          <InspectorPanel
            activeTab={inspectorTab}
            activeDocIds={activeDocIds}
            inspectedMessage={inspectedMessage}
            highlightedChunkId={highlightedChunkId}
            pipelineTelemetry={pipelineTelemetry}
            onChangeTab={setInspectorTab}
            onSelectChunk={setHighlightedChunkId}
            onCollapseDesktop={() => setRightInspectorOpen(false)}
            onCloseMobile={() => setMobileView("chat")}
          />
        </div>
      </div>

      {/* Tablet Slide-Over Drawer for Right Inspector (md..lg: 768px - 1279px) */}
      {tabletInspectorOpen && (
        <div className="fixed inset-0 z-50 hidden md:flex xl:hidden">
          <button
            type="button"
            aria-label="Tutup panel Inspector"
            onClick={() => setTabletInspectorOpen(false)}
            className="flex-1 bg-black/30"
          />
          <div className="flex h-full w-[380px] max-w-[90vw] border-l border-[#E4E4E7] bg-white pb-[64px] dark:border-[#27272A] dark:bg-[#111113]">
            <InspectorPanel
              activeTab={inspectorTab}
              activeDocIds={activeDocIds}
              inspectedMessage={inspectedMessage}
              highlightedChunkId={highlightedChunkId}
              pipelineTelemetry={pipelineTelemetry}
              onChangeTab={setInspectorTab}
              onSelectChunk={setHighlightedChunkId}
              onCloseMobile={() => setTabletInspectorOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Persistent Thin Floating Demo Bar */}
      <RagFloatingBar />
    </div>
  );
}
