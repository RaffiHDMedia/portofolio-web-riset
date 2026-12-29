"use client";

import {
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  Database,
  FileText,
  GitBranch,
} from "lucide-react";
import { PRESET_SCENARIOS, RAG_DOCUMENTS } from "./mock-rag-data";
import { extractQueryEntities, formatNumberId } from "./rag-engine";
import { PromptComposer } from "./PromptComposer";
import type { DocId, PresetScenario, RetrievalMode, SearchScope } from "./types";

interface EmptyStateViewProps {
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

function getCardIcon(iconKey: PresetScenario["iconKey"]) {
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

export function EmptyStateView({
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
}: EmptyStateViewProps) {
  const featuredScenarios = PRESET_SCENARIOS.filter(
    (scenario) => scenario.featuredInRefinements
  );
  const crossScenario = PRESET_SCENARIOS.find(
    (scenario) => !scenario.featuredInRefinements
  );

  const activePdfChunks = RAG_DOCUMENTS.filter(
    (doc) => doc.fileType === "PDF" && activeDocIds.includes(doc.id)
  ).reduce((sum, doc) => sum + doc.unitCount, 0);

  const activeCsvRows = RAG_DOCUMENTS.filter(
    (doc) => doc.fileType === "CSV" && activeDocIds.includes(doc.id)
  ).reduce((sum, doc) => sum + doc.unitCount, 0);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[760px] flex-col justify-center px-4 py-8 sm:px-6 sm:py-10">
      {/* Focused Workspace Header */}
      <div className="mb-6 text-center">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-[11px] text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
          <Database className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#3B82F6]" />
          <span className="font-mono tabular-nums">
            {activeDocIds.length} dokumen aktif • {formatNumberId(activePdfChunks)}{" "}
            chunks PDF • {formatNumberId(activeCsvRows)} baris CSV
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight leading-[1.15] text-[#111113] sm:text-[28px] dark:text-[#FAFAFA]">
          Tanya pedoman skripsi, dataset UMKM, atau SOP klinik
        </h1>
        <p className="mx-auto mt-2 max-w-[56ch] text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
          Setiap jawaban ditelusuri dari vektor dokumen aktif lengkap dengan
          skor Cosine Similarity, sitasi inline, dan guardrail anti-halusinasi.
        </p>
      </div>

      {/* Focused Prompt Composer (02-excited-composer adaptation, crisp neutral hairline) */}
      <PromptComposer
        variant="empty"
        activeDocIds={activeDocIds}
        scope={scope}
        mode={mode}
        isStreaming={isStreaming}
        textareaRef={textareaRef}
        onRemoveDocChip={onRemoveDocChip}
        onEnableDoc={onEnableDoc}
        onEnableAllDocs={onEnableAllDocs}
        onChangeScope={onChangeScope}
        onChangeMode={onChangeMode}
        onSubmitQuery={onSubmitQuery}
        onRunScenario={onRunScenario}
        onStopStreaming={onStopStreaming}
        onStartNewSession={onStartNewSession}
      />

      {/* 3 Flat Suggested Refinements Cards (02-excited-composer adaptation) */}
      <section className="mt-6" aria-label="Suggested Refinements">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-xs font-semibold text-[#52525B] dark:text-[#A1A1AA]">
            Suggested Refinements
          </h2>
          <span className="font-mono text-[10px] text-[#71717A]">
            Klik untuk simulasi retrieval
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
          {featuredScenarios.map((scenario) => {
            const Icon = getCardIcon(scenario.iconKey);
            const previewEntities = extractQueryEntities(scenario.prompt).slice(
              0,
              2
            );

            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => onRunScenario(scenario.id)}
                className="group flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-3.5 text-left transition-colors duration-150 hover:border-[#2563EB] hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#3B82F6] dark:hover:bg-[#18181B] dark:focus-visible:outline-[#3B82F6]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Icon className="h-4 w-4 shrink-0 text-[#52525B] transition-colors group-hover:text-[#2563EB] dark:text-[#A1A1AA] dark:group-hover:text-[#3B82F6]" />
                    <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                      {scenario.badgeLabel}
                    </span>
                  </div>

                  <p className="mt-2.5 text-[13px] font-semibold leading-snug text-[#111113] dark:text-[#FAFAFA]">
                    {scenario.shortTitle}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    {scenario.cardDescription}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-[#F4F4F5] pt-2.5 dark:border-[#18181B]">
                  {previewEntities.map((entity) => (
                    <span
                      key={entity.text}
                      className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                    >
                      {entity.text}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* 4th Ready-to-Click Scenario: Cross-Document Synthesis */}
        {crossScenario && (
          <button
            type="button"
            onClick={() => onRunScenario(crossScenario.id)}
            className="group mt-2.5 flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E4E7] bg-white px-3.5 py-3 text-left transition-colors duration-150 hover:border-[#2563EB] hover:bg-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#3B82F6] dark:hover:bg-[#18181B] dark:focus-visible:outline-[#3B82F6]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] transition-colors group-hover:text-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:group-hover:text-[#3B82F6]">
                <GitBranch className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-[#111113] dark:text-[#FAFAFA]">
                    {crossScenario.shortTitle}
                  </span>
                  <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                    {crossScenario.badgeLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  {crossScenario.cardDescription}
                </p>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-[#2563EB] dark:text-[#3B82F6]">
              <span>Jalankan</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
            </span>
          </button>
        )}
      </section>
    </div>
  );
}
