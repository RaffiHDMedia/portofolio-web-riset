"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUp,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  Layers,
  Plus,
  Search,
  ShieldCheck,
  Square,
  Terminal,
  X,
} from "lucide-react";
import { PRESET_SCENARIOS, RAG_DOCUMENTS } from "./mock-rag-data";
import { extractQueryEntities, getScopeLabel } from "./rag-engine";
import type { DocId, RetrievalMode, SearchScope } from "./types";

interface PromptComposerProps {
  variant?: "empty" | "compact";
  activeDocIds: DocId[];
  scope: SearchScope;
  mode: RetrievalMode;
  isStreaming: boolean;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  onRemoveDocChip: (docId: DocId) => void;
  onEnableDoc: (docId: DocId) => void;
  onEnableAllDocs: () => void;
  onChangeScope: (scope: SearchScope) => void;
  onChangeMode: (mode: RetrievalMode) => void;
  onSubmitQuery: (query: string) => void;
  onRunScenario: (scenarioId: string) => void;
  onStopStreaming: () => void;
  onStartNewSession: () => void;
}

const SCOPE_OPTIONS: Array<{ value: SearchScope; label: string; hint: string }> =
  [
    {
      value: "all",
      label: "Semua Dokumen Aktif",
      hint: "Lintas semua file yang diaktifkan",
    },
    {
      value: "skripsi",
      label: "Skripsi",
      hint: "pedoman-penulisan-skripsi.pdf",
    },
    {
      value: "umkm",
      label: "UMKM CSV",
      hint: "dataset-penjualan-umkm-2026.csv",
    },
    {
      value: "klinik",
      label: "SOP Klinik",
      hint: "sop-layanan-klinik.pdf",
    },
  ];

export function PromptComposer({
  variant = "compact",
  activeDocIds,
  scope,
  mode,
  isStreaming,
  textareaRef,
  onRemoveDocChip,
  onEnableDoc,
  onEnableAllDocs,
  onChangeScope,
  onChangeMode,
  onSubmitQuery,
  onRunScenario,
  onStopStreaming,
  onStartNewSession,
}: PromptComposerProps) {
  const [draft, setDraft] = useState("");
  const [scopeOpen, setScopeOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [slashDismissed, setSlashDismissed] = useState(false);

  const internalTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const activeTextareaRef = textareaRef ?? internalTextareaRef;
  const scopeMenuRef = useRef<HTMLDivElement | null>(null);
  const attachMenuRef = useRef<HTMLDivElement | null>(null);

  const activeDocs = useMemo(
    () => RAG_DOCUMENTS.filter((doc) => activeDocIds.includes(doc.id)),
    [activeDocIds]
  );

  const inactiveDocs = useMemo(
    () => RAG_DOCUMENTS.filter((doc) => !activeDocIds.includes(doc.id)),
    [activeDocIds]
  );

  const detectedEntities = useMemo(() => extractQueryEntities(draft), [draft]);

  const showSlashMenu =
    draft.startsWith("/") && !slashDismissed && !draft.includes("\n");

  const slashFilter = draft.slice(1).trim().toLowerCase();

  const slashCommands = useMemo(() => {
    const scenarioCmds = PRESET_SCENARIOS.map((sc) => ({
      id: sc.id,
      command: `/${sc.id.replace("scenario-", "")}`,
      label: sc.shortTitle,
      detail: sc.badgeLabel,
      action: () => {
        setDraft("");
        setSlashDismissed(false);
        onRunScenario(sc.id);
      },
    }));

    const modeCmds = [
      {
        id: "cmd-strict",
        command: "/strict",
        label: "Aktifkan Strict RAG",
        detail: "Threshold 0.76 • Anti-halusinasi ketat",
        action: () => {
          onChangeMode("strict");
          setDraft("");
        },
      },
      {
        id: "cmd-deep",
        command: "/deep",
        label: "Aktifkan Deep Retrieval",
        detail: "Top-5 reranking • Cakupan luas",
        action: () => {
          onChangeMode("deep");
          setDraft("");
        },
      },
      {
        id: "cmd-reset",
        command: "/reset",
        label: "Mulai Sesi Baru",
        detail: "Simpan thread saat ini ke riwayat",
        action: () => {
          setDraft("");
          onStartNewSession();
        },
      },
    ];

    const all = [...scenarioCmds, ...modeCmds];
    if (!slashFilter) return all;
    return all.filter(
      (item) =>
        item.command.toLowerCase().includes(slashFilter) ||
        item.label.toLowerCase().includes(slashFilter) ||
        item.detail.toLowerCase().includes(slashFilter)
    );
  }, [onChangeMode, onRunScenario, onStartNewSession, slashFilter]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (scopeMenuRef.current && !scopeMenuRef.current.contains(target)) {
        setScopeOpen(false);
      }
      if (attachMenuRef.current && !attachMenuRef.current.contains(target)) {
        setAttachOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const handleSubmit = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (trimmed === "/strict") {
      onChangeMode("strict");
      setDraft("");
      return;
    }
    if (trimmed === "/deep") {
      onChangeMode("deep");
      setDraft("");
      return;
    }
    if (trimmed === "/reset") {
      setDraft("");
      onStartNewSession();
      return;
    }
    onSubmitQuery(trimmed);
    setDraft("");
    setSlashDismissed(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      if (showSlashMenu) {
        event.preventDefault();
        setSlashDismissed(true);
        return;
      }
      if (scopeOpen) {
        setScopeOpen(false);
        return;
      }
      if (attachOpen) {
        setAttachOpen(false);
        return;
      }
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (showSlashMenu && slashCommands.length > 0) {
        slashCommands[0].action();
        return;
      }
      handleSubmit();
    }
  };

  const canSubmit = draft.trim().length > 0 && !isStreaming;

  return (
    <div className="relative w-full">
      {/* Slash Command Popover (adapted from 04-kirri-thread-kb.webp) */}
      {showSlashMenu && (
        <div
          role="listbox"
          aria-label="Perintah cepat"
          className="absolute inset-x-0 bottom-full z-30 mb-2 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-[11px] dark:border-[#27272A] dark:bg-[#18181B]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#111113] dark:text-[#FAFAFA]">
              <Terminal className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
              Perintah Cepat &amp; Skenario RAG
            </span>
            <span className="font-mono text-[10px] text-[#71717A]">
              ESC tutup
            </span>
          </div>
          <div className="rag-scroll max-h-56 divide-y divide-[#F4F4F5] overflow-y-auto dark:divide-[#18181B]">
            {slashCommands.length > 0 ? (
              slashCommands.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                      {item.command}
                    </span>
                    <span className="mx-2 text-xs font-medium text-[#111113] dark:text-[#FAFAFA]">
                      {item.label}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-[#71717A]">
                    {item.detail}
                  </span>
                </button>
              ))
            ) : (
              <p className="px-3 py-2.5 text-xs text-[#71717A]">
                Tidak ada perintah cocok. Tekan ESC untuk menulis pertanyaan
                bebas.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Main Crisp Neutral Hairline Composer Frame (NO blue gradient border) */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white transition-colors duration-150 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15 dark:border-[#27272A] dark:bg-[#111113] dark:focus-within:border-[#3B82F6] dark:focus-within:ring-[#3B82F6]/20">
        {/* Top Row: Two-Way Synced Active Document Chips */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#F4F4F5] px-3 py-2.5 dark:border-[#18181B]">
          {activeDocs.length > 0 ? (
            activeDocs.map((doc) => {
              const Icon = doc.fileType === "CSV" ? FileSpreadsheet : FileText;
              const isScopedOut = scope !== "all" && scope !== doc.id;

              return (
                <div
                  key={doc.id}
                  className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] transition-colors duration-150 ${
                    isScopedOut
                      ? "border-dashed border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A] opacity-65 dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#71717A]"
                      : "border-[#E4E4E7] bg-[#FAFAFA] text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#52525B] dark:text-[#A1A1AA]" />
                  <span className="max-w-[165px] truncate font-medium sm:max-w-[210px]">
                    {doc.filename}
                  </span>
                  <span className="hidden font-mono text-[10px] tabular-nums text-[#71717A] sm:inline">
                    {doc.unitLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveDocChip(doc.id)}
                    aria-label={`Lepas ${doc.filename} dari konteks aktif`}
                    title={`Nonaktifkan ${doc.filename}`}
                    className="ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-[#71717A] transition-colors hover:bg-[#E4E4E7] hover:text-[#111113] dark:hover:bg-[#27272A] dark:hover:text-[#FAFAFA]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              );
            })
          ) : (
            <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#F59E0B]/40 bg-[#FFFBEB] px-2.5 py-1 text-[11px] text-[#B45309] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10 dark:text-[#FBBF24]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>0 dokumen aktif (mode uji penolakan anti-halusinasi)</span>
              <button
                type="button"
                onClick={onEnableAllDocs}
                className="font-semibold underline underline-offset-2"
              >
                Aktifkan semua
              </button>
            </div>
          )}

          {/* Re-attach inactive documents directly from composer */}
          {inactiveDocs.length > 0 && (
            <div ref={attachMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAttachOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#D4D4D8] px-2 py-1 text-[11px] font-medium text-[#52525B] transition-colors duration-150 hover:border-[#2563EB] hover:text-[#111113] dark:border-[#3F3F46] dark:text-[#A1A1AA] dark:hover:border-[#3B82F6] dark:hover:text-[#FAFAFA]"
              >
                <Plus className="h-3 w-3" />
                <span>Dokumen ({inactiveDocs.length})</span>
              </button>

              {attachOpen && (
                <div className="absolute left-0 top-full z-30 mt-1.5 w-64 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-1 dark:border-[#27272A] dark:bg-[#111113]">
                  <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Aktifkan Kembali Dokumen
                  </div>
                  {inactiveDocs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => {
                        onEnableDoc(doc.id);
                        setAttachOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-[#111113] transition-colors hover:bg-[#F4F4F5] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
                    >
                      <span className="truncate font-medium">
                        {doc.filename}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#71717A]">
                        {doc.unitLabel}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Native Textarea */}
        <div className="px-3.5 pt-2.5 pb-2">
          <textarea
            ref={activeTextareaRef}
            rows={variant === "empty" ? 3 : 2}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setSlashDismissed(false);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              variant === "empty"
                ? 'Tanya isi skripsi, analitik penjualan UMKM Q1–Q2 2026, atau SOP klinik... (ketik "/" untuk perintah cepat)'
                : 'Tanyakan lanjutan atau ketik "/" untuk skenario cepat...'
            }
            aria-label="Input pertanyaan dokumen RAG"
            className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#111113] placeholder:text-[#71717A] focus:outline-none dark:text-[#FAFAFA] dark:placeholder:text-[#71717A]"
          />

          {/* Live Inline Entity Pills for Detected Prompt Keywords (02-excited-composer adaptation) */}
          {detectedEntities.length > 0 && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-[#F4F4F5] pt-2 dark:border-[#18181B]">
              <span className="font-mono text-[10px] uppercase tracking-wide text-[#71717A]">
                Entitas kueri:
              </span>
              {detectedEntities.map((entity) => (
                <span
                  key={`${entity.category}-${entity.text}`}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 text-[11px] font-medium text-[#111113] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" />
                  <span>{entity.text}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F4F4F5] px-3 py-2 dark:border-[#18181B]">
          {/* Left: Scope Dropdown + Strict/Deep Retrieval Switch */}
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {/* Searching in: Dropdown */}
            <div ref={scopeMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setScopeOpen((prev) => !prev)}
                aria-expanded={scopeOpen}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-1 text-[11px] text-[#52525B] transition-colors duration-150 hover:border-[#D4D4D8] hover:text-[#111113] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:border-[#3F3F46] dark:hover:text-[#FAFAFA] dark:focus-visible:outline-[#3B82F6]"
              >
                <Search className="h-3.5 w-3.5 shrink-0 text-[#52525B] dark:text-[#A1A1AA]" />
                <span className="hidden text-[#71717A] xl:inline">
                  Searching in:
                </span>
                <span className="max-w-[130px] truncate font-semibold text-[#111113] sm:max-w-none dark:text-[#FAFAFA]">
                  {getScopeLabel(scope)}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#71717A]" />
              </button>

              {scopeOpen && (
                <div className="absolute bottom-full left-0 z-30 mb-1.5 w-64 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white p-1 dark:border-[#27272A] dark:bg-[#111113]">
                  <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Cakupan Retrieval
                  </div>
                  {SCOPE_OPTIONS.map((option) => {
                    const isSelected = scope === option.value;
                    const isDocDisabled =
                      option.value !== "all" &&
                      !activeDocIds.includes(option.value);

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          onChangeScope(option.value);
                          setScopeOpen(false);
                        }}
                        className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 ${
                          isSelected
                            ? "bg-[#EFF6FF] text-[#111113] dark:bg-[#2563EB]/15 dark:text-[#FAFAFA]"
                            : "text-[#111113] hover:bg-[#F4F4F5] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-medium">
                            <span>{option.label}</span>
                            {isDocDisabled && (
                              <span className="font-mono text-[10px] text-[#D97706] dark:text-[#F59E0B]">
                                (nonaktif)
                              </span>
                            )}
                          </div>
                          <p className="truncate font-mono text-[10px] text-[#71717A]">
                            {option.hint}
                          </p>
                        </div>
                        {isSelected && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Strict RAG / Deep Retrieval Toggle Switch */}
            <div
              role="group"
              aria-label="Mode Retrieval"
              className="inline-flex items-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 dark:border-[#27272A] dark:bg-[#18181B]"
            >
              <button
                type="button"
                onClick={() => onChangeMode("strict")}
                title="Strict RAG: Cosine >= 0.76, Top-3, tolak jika di luar dokumen"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
                  mode === "strict"
                    ? "bg-white text-[#111113] ring-1 ring-[#E4E4E7] dark:bg-[#111113] dark:text-[#FAFAFA] dark:ring-[#3F3F46]"
                    : "text-[#52525B] hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                }`}
              >
                <ShieldCheck
                  className={`h-3 w-3 ${
                    mode === "strict"
                      ? "text-[#2563EB] dark:text-[#3B82F6]"
                      : "text-[#71717A]"
                  }`}
                />
                <span>Strict RAG</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode("deep")}
                title="Deep Retrieval: Cosine >= 0.68, Top-5 cross-encoder reranking"
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
                  mode === "deep"
                    ? "bg-white text-[#111113] ring-1 ring-[#E4E4E7] dark:bg-[#111113] dark:text-[#FAFAFA] dark:ring-[#3F3F46]"
                    : "text-[#52525B] hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                }`}
              >
                <Layers
                  className={`h-3 w-3 ${
                    mode === "deep"
                      ? "text-[#2563EB] dark:text-[#3B82F6]"
                      : "text-[#71717A]"
                  }`}
                />
                <span>Deep Retrieval</span>
              </button>
            </div>
          </div>

          {/* Right: High-Contrast Submit / Stop Button pinned cleanly to bottom-right */}
          <div className="ml-auto flex shrink-0 items-center">
            {isStreaming ? (
              <button
                type="button"
                onClick={onStopStreaming}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-[#F4F4F5] px-3 py-1.5 text-xs font-semibold text-[#111113] transition-colors duration-150 hover:bg-[#E4E4E7] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:bg-[#27272A]"
              >
                <Square className="h-3 w-3 fill-current" />
                <span>Hentikan</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#111113] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7] dark:focus-visible:outline-[#3B82F6]"
              >
                <span>{variant === "empty" ? "Analisis" : "Kirim"}</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Micro-Disclaimer + Concise Keyboard Hints */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#71717A]">
        <p className="min-w-0 flex-1 text-center sm:text-left">
          DocuMind RAG hanya menjawab dari potongan dokumen aktif. Verifikasi
          sitasi{" "}
          <span className="font-mono text-[#52525B] dark:text-[#A1A1AA]">
            [1]
          </span>{" "}
          dan skor Cosine sebelum digunakan.
        </p>
        <div className="hidden shrink-0 items-center gap-1.5 font-mono text-[10px] text-[#71717A] sm:flex">
          <kbd className="rounded border border-[#E4E4E7] bg-white px-1 py-0.5 text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
            /
          </kbd>
          <span>perintah</span>
          <span className="text-[#D4D4D8] dark:text-[#3F3F46]">•</span>
          <kbd className="rounded border border-[#E4E4E7] bg-white px-1 py-0.5 text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
            ESC
          </kbd>
        </div>
      </div>
    </div>
  );
}
