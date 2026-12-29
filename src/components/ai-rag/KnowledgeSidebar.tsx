"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GitBranch,
  History,
  PanelLeftClose,
  Plus,
  Search,
  X,
} from "lucide-react";
import { PRESET_SCENARIOS, RAG_DOCUMENTS } from "./mock-rag-data";
import { formatNumberId } from "./rag-engine";
import type {
  ContextTokenBreakdown,
  DocId,
  PresetScenario,
  RagSessionSnapshot,
} from "./types";

interface KnowledgeSidebarProps {
  activeDocIds: DocId[];
  sessions: RagSessionSnapshot[];
  activeSessionId: string;
  contextBreakdown: ContextTokenBreakdown;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  onToggleDocument: (docId: DocId) => void;
  onEnableAllDocuments: () => void;
  onStartNewSession: () => void;
  onLoadSession: (sessionId: string) => void;
  onRunScenario: (scenarioId: string) => void;
  onCollapseDesktop?: () => void;
  onCloseMobile?: () => void;
}

function getScenarioIcon(iconKey: PresetScenario["iconKey"]) {
  switch (iconKey) {
    case "skripsi":
      return FileText;
    case "umkm":
      return BarChart3;
    case "klinik":
      return ClipboardCheck;
    case "cross":
      return GitBranch;
  }
}

export function KnowledgeSidebar({
  activeDocIds,
  sessions,
  activeSessionId,
  contextBreakdown,
  searchInputRef,
  onToggleDocument,
  onEnableAllDocuments,
  onStartNewSession,
  onLoadSession,
  onRunScenario,
  onCollapseDesktop,
  onCloseMobile,
}: KnowledgeSidebarProps) {
  const [filterQuery, setFilterQuery] = useState("");

  const filteredDocs = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return RAG_DOCUMENTS;
    return RAG_DOCUMENTS.filter(
      (doc) =>
        doc.filename.toLowerCase().includes(q) ||
        doc.shortLabel.toLowerCase().includes(q) ||
        doc.categoryLabel.toLowerCase().includes(q)
    );
  }, [filterQuery]);

  const filteredScenarios = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return PRESET_SCENARIOS;
    return PRESET_SCENARIOS.filter(
      (scenario) =>
        scenario.shortTitle.toLowerCase().includes(q) ||
        scenario.prompt.toLowerCase().includes(q) ||
        scenario.badgeLabel.toLowerCase().includes(q)
    );
  }, [filterQuery]);

  const allActive = activeDocIds.length === RAG_DOCUMENTS.length;
  const meterColor =
    contextBreakdown.usagePercent >= 80
      ? "bg-[#D97706] dark:bg-[#F59E0B]"
      : "bg-[#2563EB] dark:bg-[#3B82F6]";

  return (
    <aside className="flex h-full w-full flex-col bg-[#F4F4F5] text-[#111113] dark:bg-[#0D0D10] dark:text-[#FAFAFA]">
      {/* Brand Header */}
      <div className="flex h-13 shrink-0 items-center justify-between border-b border-[#E4E4E7] px-3.5 dark:border-[#27272A]">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#111113] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]">
            <Database className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold tracking-tight">
                DocuMind
              </span>
              <span className="rounded border border-[#E4E4E7] bg-white px-1 py-0.5 font-mono text-[10px] font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                RAG
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {onCollapseDesktop && (
            <button
              type="button"
              onClick={onCollapseDesktop}
              title="Sembunyikan sidebar"
              className="hidden h-7 w-7 items-center justify-center rounded-lg text-[#52525B] transition-colors duration-150 hover:bg-[#E4E4E7]/70 hover:text-[#111113] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] md:inline-flex dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA] dark:focus-visible:outline-[#3B82F6]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup panel dokumen"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#52525B] transition-colors duration-150 hover:bg-[#E4E4E7]/70 hover:text-[#111113] md:hidden dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Primary Action (+ Sesi Baru) & Filter */}
      <div className="shrink-0 space-y-2.5 border-b border-[#E4E4E7] p-3 dark:border-[#27272A]">
        <button
          type="button"
          onClick={() => {
            onStartNewSession();
            onCloseMobile?.();
          }}
          className="flex w-full items-center justify-between rounded-xl bg-[#111113] px-3 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] active:scale-[0.99] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7] dark:focus-visible:outline-[#3B82F6]"
        >
          <span className="inline-flex items-center gap-2">
            <Plus className="h-3.5 w-3.5" />
            <span>Sesi Baru</span>
          </span>
          <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/85 dark:bg-black/10 dark:text-[#09090B]/80">
            ESC
          </kbd>
        </button>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]" />
          <input
            ref={searchInputRef}
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter dokumen / skenario..."
            aria-label="Filter dokumen atau skenario"
            className="w-full rounded-lg border border-[#E4E4E7] bg-white py-1.5 pl-8 pr-11 text-xs text-[#111113] placeholder:text-[#71717A] transition-colors duration-150 focus:border-[#2563EB] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:placeholder:text-[#71717A] dark:focus:border-[#3B82F6]"
          />
          {filterQuery ? (
            <button
              type="button"
              onClick={() => setFilterQuery("")}
              aria-label="Hapus filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#52525B] hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            >
              <X className="h-3 w-3" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
              ⌘K
            </kbd>
          )}
        </div>
      </div>

      {/* Scrollable Tree & Quick Scenarios */}
      <div className="rag-scroll min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-3.5">
        {/* Knowledge Base Tree */}
        <section aria-label="Knowledge Base">
          <div className="mb-2 flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Knowledge Base
              </span>
              <span className="rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
                {activeDocIds.length}/{RAG_DOCUMENTS.length}
              </span>
            </div>
            {!allActive && (
              <button
                type="button"
                onClick={onEnableAllDocuments}
                className="text-[11px] font-medium text-[#2563EB] transition-colors hover:underline dark:text-[#3B82F6]"
              >
                Aktifkan semua
              </button>
            )}
          </div>

          {/* Corpus Tree Folder Header */}
          <div className="mb-1.5 flex items-center gap-1.5 px-1.5 py-1 text-[11px] font-medium text-[#52525B] dark:text-[#A1A1AA]">
            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#52525B] dark:text-[#A1A1AA]" />
            <span className="truncate font-mono">corpus-riset-2026/</span>
          </div>

          <div className="ml-2.5 space-y-1.5 border-l border-[#E4E4E7] pl-2.5 dark:border-[#27272A]">
            {filteredDocs.map((doc) => {
              const isActive = activeDocIds.includes(doc.id);
              const Icon = doc.fileType === "CSV" ? FileSpreadsheet : FileText;

              return (
                <div
                  key={doc.id}
                  className={`rounded-xl border p-2.5 transition-colors duration-150 ${
                    isActive
                      ? "border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]"
                      : "border-dashed border-[#D4D4D8] bg-[#F4F4F5]/60 opacity-75 dark:border-[#27272A] dark:bg-[#09090B]/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleDocument(doc.id)}
                      className="flex min-w-0 flex-1 items-start gap-2 text-left focus-visible:outline-none"
                    >
                      <div
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                          isActive
                            ? "border-[#E4E4E7] bg-[#FAFAFA] text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]"
                            : "border-[#E4E4E7] bg-transparent text-[#71717A] dark:border-[#27272A] dark:text-[#71717A]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium leading-tight text-[#111113] dark:text-[#FAFAFA]">
                          {doc.filename}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-medium tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                            {doc.unitLabel}
                          </span>
                          <span className="text-[#D4D4D8] dark:text-[#3F3F46]">
                            •
                          </span>
                          <span className="font-mono text-[10px] tabular-nums text-[#71717A] dark:text-[#71717A]">
                            {doc.metaSummary}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Crisp Tactile Toggle Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isActive}
                      aria-label={`Toggle dokumen ${doc.filename}`}
                      onClick={() => onToggleDocument(doc.id)}
                      className={`mt-0.5 inline-flex h-5 w-8 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#3B82F6] ${
                        isActive
                          ? "border-[#2563EB] bg-[#2563EB] dark:border-[#3B82F6] dark:bg-[#3B82F6]"
                          : "border-[#D4D4D8] bg-[#E4E4E7] dark:border-[#3F3F46] dark:bg-[#18181B]"
                      }`}
                    >
                      <span
                        className={`h-3.5 w-3.5 rounded-full bg-white transition-transform duration-150 ${
                          isActive ? "translate-x-3" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {!isActive && (
                    <div className="mt-2 flex items-center justify-between border-t border-[#E4E4E7] pt-1.5 dark:border-[#27272A]">
                      <span className="font-mono text-[10px] text-[#D97706] dark:text-[#F59E0B]">
                        Dikecualikan dari indeks
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleDocument(doc.id)}
                        className="text-[10px] font-medium text-[#111113] underline-offset-2 hover:underline dark:text-[#FAFAFA]"
                      >
                        Aktifkan
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredDocs.length === 0 && (
              <p className="px-2 py-3 text-xs text-[#71717A]">
                Tidak ada dokumen cocok dengan &ldquo;{filterQuery}&rdquo;.
              </p>
            )}
          </div>
        </section>

        {/* Skenario Prompt Siap Klik (4 Skenario) */}
        <section aria-label="Skenario Siap Klik">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Skenario Uji ({PRESET_SCENARIOS.length})
            </span>
            <span className="font-mono text-[10px] text-[#71717A]">
              1-klik
            </span>
          </div>

          <div className="space-y-1">
            {filteredScenarios.map((scenario) => {
              const Icon = getScenarioIcon(scenario.iconKey);
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => {
                    onRunScenario(scenario.id);
                    onCloseMobile?.();
                  }}
                  className="group flex w-full items-start gap-2 rounded-lg border border-transparent px-2 py-2 text-left transition-colors duration-150 hover:border-[#E4E4E7] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] dark:hover:border-[#27272A] dark:hover:bg-[#111113] dark:focus-visible:outline-[#3B82F6]"
                >
                  <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#52525B] transition-colors group-hover:text-[#2563EB] dark:text-[#A1A1AA] dark:group-hover:text-[#3B82F6]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[#111113] dark:text-[#FAFAFA]">
                      {scenario.shortTitle}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#71717A] dark:text-[#71717A]">
                      {scenario.badgeLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Saved Sessions History (if any) */}
        {sessions.length > 0 && (
          <section aria-label="Riwayat Sesi">
            <div className="mb-2 flex items-center gap-1.5 px-1">
              <History className="h-3 w-3 text-[#52525B] dark:text-[#A1A1AA]" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Riwayat Sesi
              </span>
            </div>
            <div className="space-y-1">
              {sessions.map((session) => {
                const isSelected = session.id === activeSessionId;
                return (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => {
                      onLoadSession(session.id);
                      onCloseMobile?.();
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors duration-150 ${
                      isSelected
                        ? "border-[#E4E4E7] bg-white font-medium text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]"
                        : "border-transparent text-[#52525B] hover:border-[#E4E4E7] hover:bg-white/70 hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#27272A] dark:hover:bg-[#111113] dark:hover:text-[#FAFAFA]"
                    }`}
                  >
                    <span className="truncate">{session.title}</span>
                    <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#71717A]">
                      {session.updatedAt}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Bottom Context Window Meter */}
      <div className="shrink-0 border-t border-[#E4E4E7] p-3 dark:border-[#27272A]">
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-3 dark:border-[#27272A] dark:bg-[#111113]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#111113] dark:text-[#FAFAFA]">
              Context Window
            </span>
            <span className="font-mono text-[11px] font-semibold tabular-nums text-[#2563EB] dark:text-[#3B82F6]">
              {contextBreakdown.usagePercent.toFixed(1)}%
            </span>
          </div>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4E4E7] dark:bg-[#27272A]">
            <div
              className={`h-full rounded-full transition-all duration-200 ease-out ${meterColor}`}
              style={{ width: `${Math.max(3, contextBreakdown.usagePercent)}%` }}
            />
          </div>

          <div className="mt-2 flex items-baseline justify-between gap-2 font-mono text-[11px] tabular-nums">
            <span className="font-medium text-[#111113] dark:text-[#FAFAFA]">
              {formatNumberId(contextBreakdown.totalTokens)}
            </span>
            <span className="text-[#71717A]">
              / {formatNumberId(contextBreakdown.limitTokens)} token
            </span>
          </div>

          <div className="mt-2 grid grid-cols-3 gap-1 border-t border-[#F4F4F5] pt-2 font-mono text-[10px] tabular-nums text-[#52525B] dark:border-[#18181B] dark:text-[#A1A1AA]">
            <div>
              <span className="block text-[9px] uppercase text-[#71717A]">
                Index
              </span>
              {formatNumberId(
                contextBreakdown.systemTokens + contextBreakdown.indexTokens
              )}
            </div>
            <div>
              <span className="block text-[9px] uppercase text-[#71717A]">
                Chunks
              </span>
              {formatNumberId(contextBreakdown.chunkTokens)}
            </div>
            <div>
              <span className="block text-[9px] uppercase text-[#71717A]">
                Thread
              </span>
              {formatNumberId(
                contextBreakdown.promptTokens + contextBreakdown.outputTokens
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
