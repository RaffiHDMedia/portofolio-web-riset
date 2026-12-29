"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Cpu,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  PanelRightClose,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { RAG_CHUNKS, RAG_DOCUMENTS } from "./mock-rag-data";
import { formatNumberId, generateMarkdownExport } from "./rag-engine";
import type {
  ChatMessage,
  DocId,
  InspectorTab,
  PipelineTelemetry,
  SummaryArtifact,
} from "./types";

interface InspectorPanelProps {
  activeTab: InspectorTab;
  activeDocIds: DocId[];
  inspectedMessage: ChatMessage | null;
  highlightedChunkId: string | null;
  pipelineTelemetry: PipelineTelemetry;
  onChangeTab: (tab: InspectorTab) => void;
  onSelectChunk: (chunkId: string) => void;
  onCollapseDesktop?: () => void;
  onCloseMobile?: () => void;
}

function getSimilarityPillClass(score: number): string {
  if (score >= 0.85) {
    return "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669] dark:border-[#10B981]/30 dark:bg-[#10B981]/15 dark:text-[#10B981]";
  }
  return "border-[#FDE68A] bg-[#FFFBEB] text-[#D97706] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]";
}

function highlightMatchedExcerpt(
  excerpt: string,
  matchedTerms: string[]
): React.ReactNode {
  if (!matchedTerms || matchedTerms.length === 0) return excerpt;

  const escaped = matchedTerms
    .filter((t) => t.trim().length >= 3)
    .sort((a, b) => b.length - a.length)
    .slice(0, 5)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (escaped.length === 0) return excerpt;

  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const segments = excerpt.split(regex);

  return segments.map((segment, idx) => {
    const isMatch = escaped.some(
      (term) => segment.toLowerCase() === term.replace(/\\/g, "").toLowerCase()
    );
    if (isMatch) {
      return (
        <mark
          key={idx}
          className="rounded bg-[#EFF6FF] px-0.5 font-medium text-[#1D4ED8] dark:bg-[#2563EB]/25 dark:text-[#93C5FD]"
        >
          {segment}
        </mark>
      );
    }
    return <Fragment key={idx}>{segment}</Fragment>;
  });
}

function buildDefaultCorpusArtifact(activeDocIds: DocId[]): SummaryArtifact {
  const activeDocs = RAG_DOCUMENTS.filter((doc) =>
    activeDocIds.includes(doc.id)
  );

  return {
    filename: "ringkasan-knowledge-base-documind.md",
    title: "Ringkasan Indeks Knowledge Base",
    version: "v2.4",
    generatedAt: "Indeks Siap",
    overview:
      "Status inventaris dokumen aktif yang siap ditelusuri melalui hybrid vector retrieval (Dense bge-m3 + BM25) dan cross-encoder reranking.",
    keyPoints:
      activeDocs.length > 0
        ? activeDocs.map(
            (doc) =>
              `${doc.filename} (${doc.unitLabel}) — ${doc.categoryLabel}, ${doc.metaSummary}.`
          )
        : [
            "Belum ada dokumen aktif. Aktifkan minimal 1 dokumen di panel Knowledge Base untuk memulai retrieval.",
          ],
    metricsTable: {
      headers: ["Dokumen", "Unit Indeks", "Status"],
      rows: RAG_DOCUMENTS.map((doc) => [
        doc.shortLabel,
        doc.unitLabel,
        activeDocIds.includes(doc.id) ? "Aktif" : "Nonaktif",
      ]),
    },
    risksOrNotes: [
      "Klik salah satu skenario prompt atau kirim pertanyaan bebas untuk menghasilkan ringkasan bersitasi spesifik dan mengunduhnya sebagai file .md.",
    ],
    sources: activeDocs.map((doc) => doc.filename),
  };
}

export function InspectorPanel({
  activeTab,
  activeDocIds,
  inspectedMessage,
  highlightedChunkId,
  pipelineTelemetry,
  onChangeTab,
  onSelectChunk,
  onCollapseDesktop,
  onCloseMobile,
}: InspectorPanelProps) {
  const [copiedMd, setCopiedMd] = useState(false);
  const [exportedMd, setExportedMd] = useState(false);
  const chunkRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const retrievedChunks = useMemo(
    () => inspectedMessage?.retrievedChunks ?? [],
    [inspectedMessage]
  );

  const previewChunks = useMemo(() => {
    return RAG_CHUNKS.filter((chunk) =>
      activeDocIds.includes(chunk.docId)
    ).slice(0, 6);
  }, [activeDocIds]);

  const activeArtifact: SummaryArtifact = useMemo(() => {
    if (inspectedMessage?.summaryArtifact) {
      return inspectedMessage.summaryArtifact;
    }
    return buildDefaultCorpusArtifact(activeDocIds);
  }, [activeDocIds, inspectedMessage]);

  useEffect(() => {
    if (activeTab !== "chunks" || !highlightedChunkId) return;
    const node = chunkRefs.current[highlightedChunkId];
    if (node) {
      node.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeTab, highlightedChunkId]);

  const handleExportMarkdown = () => {
    const markdown = generateMarkdownExport(activeArtifact, retrievedChunks);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = activeArtifact.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportedMd(true);
    window.setTimeout(() => setExportedMd(false), 2000);
  };

  const handleCopyMarkdown = async () => {
    const markdown = generateMarkdownExport(activeArtifact, retrievedChunks);
    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      // clipboard unavailable
    }
  };

  const pipelineStages = [
    {
      index: "01",
      title: "Dokumen",
      spec: "PDF & CSV Ingestion",
      metric: `${pipelineTelemetry.docsActive}/3 aktif`,
      icon: FileText,
    },
    {
      index: "02",
      title: "Chunking",
      spec: "Recursive 512 tok • 64 overlap",
      metric: `${formatNumberId(pipelineTelemetry.totalIndexedUnits)} unit`,
      icon: Layers,
    },
    {
      index: "03",
      title: "Embedding",
      spec: `${pipelineTelemetry.embeddingModel} + BM25`,
      metric: "Hybrid vector",
      icon: Cpu,
    },
    {
      index: "04",
      title: "Vector DB",
      spec: "HNSW Cosine Index • Metadata Filter",
      metric:
        pipelineTelemetry.chunksEvaluated > 0
          ? `${formatNumberId(pipelineTelemetry.chunksEvaluated)} scan`
          : "Siap",
      icon: Database,
    },
    {
      index: "05",
      title: "Reranker",
      spec: pipelineTelemetry.rerankerModel,
      metric:
        pipelineTelemetry.chunksReranked > 0
          ? `Top-${pipelineTelemetry.chunksReranked}`
          : pipelineTelemetry.status === "refused"
          ? "0 lolos"
          : "Top-K",
      icon: Search,
    },
    {
      index: "06",
      title: "LLM",
      spec: `${pipelineTelemetry.llmModel} • ${
        pipelineTelemetry.mode === "strict" ? "Strict RAG" : "Deep Retrieval"
      }`,
      metric:
        pipelineTelemetry.status === "refused" ? "Refusal aktif" : "Grounded",
      icon: ShieldCheck,
    },
    {
      index: "07",
      title: "Jawaban Bersitasi",
      spec: "Inline citation [1] + Artifact .md",
      metric:
        pipelineTelemetry.totalLatencyMs > 0
          ? `${(pipelineTelemetry.totalLatencyMs / 1000).toFixed(2)}s`
          : "Menunggu",
      icon: BookOpen,
    },
  ];

  const tabs: Array<{ id: InspectorTab; label: string; count?: number }> = [
    {
      id: "chunks",
      label: "Chunks",
      count: retrievedChunks.length > 0 ? retrievedChunks.length : undefined,
    },
    { id: "summary", label: "Ringkasan" },
    { id: "architecture", label: "Arsitektur" },
  ];

  return (
    <aside className="flex h-full w-full flex-col bg-white text-[#111113] dark:bg-[#111113] dark:text-[#FAFAFA]">
      {/* Top Tab Bar */}
      <div className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-[#E4E4E7] px-3 dark:border-[#27272A]">
        <div
          role="tablist"
          aria-label="Inspector Tabs"
          className="flex items-center gap-1 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 dark:border-[#27272A] dark:bg-[#18181B]"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                  isActive
                    ? "bg-white text-[#2563EB] ring-1 ring-[#E4E4E7] dark:bg-[#111113] dark:text-[#3B82F6] dark:ring-[#3F3F46]"
                    : "text-[#52525B] hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                }`}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="rounded bg-[#EFF6FF] px-1 font-mono text-[10px] font-semibold tabular-nums text-[#2563EB] dark:bg-[#2563EB]/20 dark:text-[#60A5FA]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          {onCollapseDesktop && (
            <button
              type="button"
              onClick={onCollapseDesktop}
              title="Tutup panel Inspector"
              className="hidden h-7 w-7 items-center justify-center rounded-lg text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#111113] xl:inline-flex dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
            >
              <PanelRightClose className="h-4 w-4" />
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Kembali ke chat"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4E4E7] px-2 py-1 text-[11px] font-medium text-[#52525B] transition-colors hover:text-[#111113] xl:hidden dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            >
              <ArrowLeft className="h-3.5 w-3.5 md:hidden" />
              <X className="hidden h-3.5 w-3.5 md:inline" />
              <span className="md:hidden">Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Tab Content */}
      <div className="rag-scroll min-h-0 flex-1 overflow-y-auto p-3.5">
        {/* ================= TAB 1: CHUNKS ================= */}
        {activeTab === "chunks" && (
          <div className="space-y-3">
            {retrievedChunks.length > 0 ? (
              <>
                <div className="flex items-center justify-between rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-[11px] dark:border-[#27272A] dark:bg-[#18181B]">
                  <span className="font-medium text-[#52525B] dark:text-[#A1A1AA]">
                    Retrieved Context ({retrievedChunks.length})
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#059669] dark:text-[#10B981]">
                    Peak {retrievedChunks[0].similarity.toFixed(2)}
                  </span>
                </div>

                {retrievedChunks.map((chunk) => {
                  const isHighlighted = highlightedChunkId === chunk.id;
                  const Icon = chunk.docFilename.endsWith(".csv")
                    ? FileSpreadsheet
                    : FileText;

                  return (
                    <div
                      key={chunk.id}
                      ref={(el) => {
                        chunkRefs.current[chunk.id] = el;
                      }}
                      onClick={() => onSelectChunk(chunk.id)}
                      className={`cursor-pointer rounded-xl border p-3 transition-colors duration-150 ${
                        isHighlighted
                          ? "border-[#2563EB] bg-[#FAFAFA] ring-2 ring-[#2563EB]/15 dark:border-[#3B82F6] dark:bg-[#18181B] dark:ring-[#3B82F6]/20"
                          : "border-[#E4E4E7] bg-white hover:border-[#D4D4D8] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#3F3F46]"
                      }`}
                    >
                      {/* Top Metadata Row */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                              isHighlighted
                                ? "bg-[#2563EB] text-white dark:bg-[#3B82F6] dark:text-[#09090B]"
                                : "border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
                            }`}
                          >
                            [{chunk.citationIndex}]
                          </span>
                          <span className="truncate font-mono text-[10px] text-[#71717A]">
                            {chunk.id}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="font-mono text-[10px] tabular-nums text-[#71717A]">
                            {chunk.tokenCount} tok
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${getSimilarityPillClass(
                              chunk.similarity
                            )}`}
                            title="Skor Cosine Similarity"
                          >
                            {chunk.similarity.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Source File & Location */}
                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate font-medium text-[#111113] dark:text-[#FAFAFA]">
                          {chunk.docFilename}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[10px] text-[#71717A]">
                        {chunk.locationLabel}
                      </p>

                      {/* Section Title + Verbatim Paragraph */}
                      <h4 className="mt-2 text-xs font-semibold leading-snug text-[#111113] dark:text-[#FAFAFA]">
                        {chunk.sectionTitle}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                        {highlightMatchedExcerpt(
                          chunk.excerpt,
                          chunk.matchedTerms
                        )}
                      </p>
                    </div>
                  );
                })}
              </>
            ) : inspectedMessage?.refusal ? (
              <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-4 dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#92400E] dark:text-[#FBBF24]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>0 Chunks Lolos Threshold</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#B45309] dark:text-[#FDE68A]/90">
                  Skor kemiripan tertinggi hanya{" "}
                  <span className="font-mono font-semibold tabular-nums">
                    {inspectedMessage.refusal.highestRejectedScore.toFixed(2)}
                  </span>{" "}
                  sehingga sistem mengaktifkan guardrail anti-halusinasi dan
                  tidak meneruskan konteks ke LLM.
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs dark:border-[#27272A] dark:bg-[#18181B]">
                  <p className="font-semibold text-[#111113] dark:text-[#FAFAFA]">
                    Sampel Indeks Aktif ({previewChunks.length})
                  </p>
                  <p className="mt-1 leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    Pilih skenario atau ajukan kueri untuk melihat potongan
                    konteks terambil lengkap dengan skor Cosine Similarity.
                  </p>
                </div>

                {previewChunks.map((chunk) => (
                  <div
                    key={chunk.id}
                    className="rounded-xl border border-[#E4E4E7] bg-white p-3 dark:border-[#27272A] dark:bg-[#111113]"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#71717A]">
                      <span>{chunk.id}</span>
                      <span className="tabular-nums">{chunk.tokenCount} tok</span>
                    </div>
                    <p className="mt-1 truncate text-[11px] font-medium text-[#2563EB] dark:text-[#3B82F6]">
                      {chunk.docFilename} • {chunk.locationLabel}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#111113] dark:text-[#FAFAFA]">
                      {chunk.sectionTitle}
                    </p>
                    <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {chunk.excerpt}
                    </p>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* ================= TAB 2: RINGKASAN ================= */}
        {activeTab === "summary" && (
          <div className="space-y-4">
            {/* Artifact File Header */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2.5 dark:border-[#27272A] dark:bg-[#18181B]">
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#3B82F6]" />
                <div className="min-w-0">
                  <p className="truncate font-mono text-[11px] font-semibold text-[#111113] dark:text-[#FAFAFA]">
                    {activeArtifact.filename}
                  </p>
                  <p className="font-mono text-[10px] text-[#71717A]">
                    {activeArtifact.generatedAt} • {activeArtifact.version}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyMarkdown}
                title="Salin sebagai Markdown"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#52525B] transition-colors hover:text-[#111113] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
              >
                {copiedMd ? (
                  <Check className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {/* Structured Document Preview (01-nova-3pane adaptation) */}
            <div className="space-y-4 rounded-xl border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]">
              <div>
                <h3 className="text-[15px] font-semibold tracking-tight leading-snug text-[#111113] dark:text-[#FAFAFA]">
                  {activeArtifact.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                  {activeArtifact.overview}
                </p>
              </div>

              {/* Key Points */}
              <div>
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Temuan &amp; Ketentuan Kunci
                </h4>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[#27272A] dark:text-[#D4D4D8]">
                  {activeArtifact.keyPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Structured Metrics Table */}
              {activeArtifact.metricsTable && (
                <div>
                  <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Tabel Terstruktur
                  </h4>
                  <div className="rag-scroll overflow-x-auto rounded-lg border border-[#E4E4E7] dark:border-[#27272A]">
                    <table className="w-full border-collapse text-left text-[11px]">
                      <thead>
                        <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#18181B]">
                          {activeArtifact.metricsTable.headers.map((header) => (
                            <th
                              key={header}
                              className="px-2.5 py-2 font-semibold text-[#52525B] dark:text-[#A1A1AA]"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F4F5] dark:divide-[#18181B]">
                        {activeArtifact.metricsTable.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => {
                              const isNumeric = /^([+-]?\d|<=|>=|Rp)/.test(
                                cell.trim()
                              );
                              const isPositive = cell.trim().startsWith("+");
                              return (
                                <td
                                  key={cIdx}
                                  className={`px-2.5 py-2 ${
                                    cIdx === 0
                                      ? "font-medium text-[#111113] dark:text-[#FAFAFA]"
                                      : isPositive
                                      ? "font-mono font-semibold tabular-nums text-[#059669] dark:text-[#10B981]"
                                      : isNumeric
                                      ? "font-mono tabular-nums text-[#111113] dark:text-[#FAFAFA]"
                                      : "text-[#52525B] dark:text-[#A1A1AA]"
                                  }`}
                                >
                                  {cell}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Risks / Verification Notes */}
              {activeArtifact.risksOrNotes &&
                activeArtifact.risksOrNotes.length > 0 && (
                  <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#18181B]">
                    <h4 className="mb-1.5 text-[11px] font-semibold text-[#111113] dark:text-[#FAFAFA]">
                      Catatan Verifikasi
                    </h4>
                    <ul className="space-y-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {activeArtifact.risksOrNotes.map((note, idx) => (
                        <li key={idx}>• {note}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {/* Cited Sources */}
              {activeArtifact.sources.length > 0 && (
                <div className="border-t border-[#F4F4F5] pt-2.5 dark:border-[#18181B]">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#71717A]">
                    Sumber Rujukan
                  </span>
                  <div className="mt-1 space-y-0.5 font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                    {activeArtifact.sources.map((src) => (
                      <p key={src} className="truncate">
                        {src}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3: ARSITEKTUR ================= */}
        {activeTab === "architecture" && (
          <div className="space-y-3.5">
            {/* Live Pipeline Telemetry Header */}
            <div className="rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#18181B]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#111113] dark:text-[#FAFAFA]">
                  Pipeline RAG Teknis
                </span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                    pipelineTelemetry.status === "grounded"
                      ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669] dark:border-[#10B981]/30 dark:bg-[#10B981]/15 dark:text-[#10B981]"
                      : pipelineTelemetry.status === "refused"
                      ? "border-[#FDE68A] bg-[#FFFBEB] text-[#D97706] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]"
                      : pipelineTelemetry.status === "streaming"
                      ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
                      : "border-[#E4E4E7] bg-white text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]"
                  }`}
                >
                  {pipelineTelemetry.status === "grounded"
                    ? "Grounded"
                    : pipelineTelemetry.status === "refused"
                    ? "Refused"
                    : pipelineTelemetry.status === "streaming"
                    ? "Streaming"
                    : "Idle"}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                Alur eksekusi retrieval deterministik dari dokumen sumber hingga
                sintesis jawaban bersitasi dengan guardrail anti-halusinasi.
              </p>

              <div className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-[#E4E4E7] pt-2.5 font-mono text-[10px] tabular-nums dark:border-[#27272A]">
                <div>
                  <span className="block text-[9px] uppercase text-[#71717A]">
                    Latency
                  </span>
                  <span className="font-semibold text-[#111113] dark:text-[#FAFAFA]">
                    {pipelineTelemetry.totalLatencyMs > 0
                      ? `${pipelineTelemetry.totalLatencyMs} ms`
                      : "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase text-[#71717A]">
                    Top Cosine
                  </span>
                  <span className="font-semibold text-[#059669] dark:text-[#10B981]">
                    {pipelineTelemetry.topSimilarity > 0
                      ? pipelineTelemetry.topSimilarity.toFixed(2)
                      : "—"}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase text-[#71717A]">
                    Mode
                  </span>
                  <span className="font-semibold text-[#2563EB] dark:text-[#3B82F6]">
                    {pipelineTelemetry.mode === "strict" ? "Strict" : "Deep"}
                  </span>
                </div>
              </div>
            </div>

            {/* 7-Stage Vertical Engineering Pipeline */}
            <ol className="space-y-1.5">
              {pipelineStages.map((stage, idx) => {
                const Icon = stage.icon;
                const isLast = idx === pipelineStages.length - 1;
                const isRefusedEnd =
                  pipelineTelemetry.status === "refused" && idx >= 5;
                const isActiveStage =
                  pipelineTelemetry.status === "grounded" ||
                  pipelineTelemetry.status === "streaming";

                return (
                  <li key={stage.index} className="flex flex-col items-stretch">
                    <div
                      className={`rounded-xl border px-3 py-2.5 transition-colors duration-150 ${
                        isRefusedEnd
                          ? "border-[#F59E0B]/40 bg-[#FFFBEB]/60 dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10"
                          : isActiveStage && idx === 6
                          ? "border-[#2563EB] bg-[#EFF6FF]/40 dark:border-[#3B82F6] dark:bg-[#2563EB]/10"
                          : "border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="font-mono text-[10px] font-semibold tabular-nums text-[#71717A]">
                            {stage.index}
                          </span>
                          <Icon className="h-3.5 w-3.5 shrink-0 text-[#2563EB] dark:text-[#3B82F6]" />
                          <span className="truncate text-xs font-semibold text-[#111113] dark:text-[#FAFAFA]">
                            {stage.title}
                          </span>
                        </div>
                        <span className="shrink-0 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                          {stage.metric}
                        </span>
                      </div>
                      <p className="mt-1 pl-6 font-mono text-[10px] text-[#71717A]">
                        {stage.spec}
                      </p>
                    </div>

                    {!isLast && (
                      <div className="flex justify-center py-0.5 text-[#A1A1AA] dark:text-[#52525B]">
                        <ArrowDown className="h-3 w-3" />
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>

      {/* Pinned Bottom Export Action Footer (Monochrome High Contrast, ZERO purple) */}
      <div className="shrink-0 border-t border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#0D0D10]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#111113] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7] dark:focus-visible:outline-[#3B82F6]"
          >
            {exportedMd ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#10B981] dark:text-[#059669]" />
                <span>File .md Diunduh</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                <span>Export .md</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-medium text-[#111113] transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
          >
            {copiedMd ? (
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
        </div>
      </div>
    </aside>
  );
}
