import { RAG_DEMO_CONFIG } from "./config";
import {
  DOMAIN_ENTITY_DICTIONARY,
  PRESET_SCENARIOS,
  RAG_CHUNKS,
  RAG_DOCUMENTS,
  UMKM_ANALYTICS_CHART,
} from "./mock-rag-data";
import type {
  AnalyticsChartSpec,
  DocId,
  InlineEntity,
  PipelineTelemetry,
  RagChunk,
  RefusalContext,
  RetrievalMode,
  RetrievalTrace,
  RetrievedChunk,
  SearchScope,
  SummaryArtifact,
} from "./types";

const INDONESIAN_STOPWORDS = new Set([
  "apa",
  "apakah",
  "bagaimana",
  "berapa",
  "siapa",
  "kapan",
  "dimana",
  "mengapa",
  "yang",
  "dan",
  "atau",
  "di",
  "ke",
  "dari",
  "untuk",
  "pada",
  "dengan",
  "dalam",
  "oleh",
  "adalah",
  "itu",
  "ini",
  "saya",
  "kami",
  "kita",
  "tolong",
  "jelaskan",
  "sebutkan",
  "berikan",
  "buat",
  "buatkan",
  "coba",
  "tentang",
  "mengenai",
  "serta",
  "lalu",
  "agar",
  "bisa",
  "dapat",
  "saat",
  "jika",
  "bila",
  "sebagai",
  "menjadi",
  "secara",
  "ada",
  "tidak",
  "akan",
  "telah",
  "sudah",
  "harus",
  "wajib",
  "berdasarkan",
  "menurut",
  "per",
]);

const SYNONYM_MAP: Record<string, string[]> = {
  pendapatan: ["omzet", "penjualan", "umkm"],
  revenue: ["omzet", "penjualan", "umkm"],
  penjualan: ["omzet", "umkm", "kategori"],
  untung: ["margin", "laba", "profitabilitas"],
  profit: ["margin", "laba", "profitabilitas"],
  grafik: ["omzet", "kategori", "umkm", "chart"],
  chart: ["omzet", "kategori", "umkm", "grafik"],
  batas: ["margin", "kertas", "turnitin"],
  plagiasi: ["turnitin", "plagiarisme", "kemiripan"],
  referensi: ["sitasi", "daftar pustaka", "apa", "jurnal"],
  pustaka: ["sitasi", "apa", "daftar pustaka"],
  igd: ["triase", "gawat darurat", "sla", "dokter jaga"],
  darurat: ["triase", "gawat darurat", "merah", "sla"],
  dokter: ["dokter jaga", "sla", "triase", "rujukan"],
  pasien: ["triase", "klinik", "rekam medis", "sop"],
  obat: ["farmasi", "resep", "high-alert", "apoteker"],
  rs: ["rujukan", "rumah sakit", "sisrute"],
  data: ["dataset", "csv", "umkm", "kolom", "prapemrosesan"],
  metode: ["metodologi", "bab iii", "evaluasi"],
};

export function formatNumberId(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function getScopeLabel(scope: SearchScope): string {
  if (scope === "all") return "Semua Dokumen Aktif";
  const doc = RAG_DOCUMENTS.find((item) => item.id === scope);
  return doc ? doc.shortLabel : "Semua Dokumen Aktif";
}

export function getDocFilename(docId: DocId): string {
  return (
    RAG_DOCUMENTS.find((doc) => doc.id === docId)?.filename ?? `${docId}.pdf`
  );
}

export function getEffectiveDocIds(
  activeDocIds: DocId[],
  scope: SearchScope
): DocId[] {
  if (scope === "all") {
    return activeDocIds;
  }
  return activeDocIds.includes(scope) ? [scope] : [];
}

export function estimateTokens(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(8, Math.round(words * 1.45));
}

export function extractQueryEntities(query: string): InlineEntity[] {
  const lower = query.toLowerCase();
  const occupied: Array<[number, number]> = [];
  const found: Array<{ index: number; entity: InlineEntity }> = [];

  const sortedDict = [...DOMAIN_ENTITY_DICTIONARY].sort(
    (a, b) => b.pattern.length - a.pattern.length
  );

  for (const entry of sortedDict) {
    const idx = lower.indexOf(entry.pattern);
    if (idx === -1) continue;
    const end = idx + entry.pattern.length;
    const overlaps = occupied.some(([s, e]) => idx < e && end > s);
    if (overlaps) continue;
    occupied.push([idx, end]);
    found.push({
      index: idx,
      entity: {
        text: query.slice(idx, end),
        category: entry.category,
      },
    });
  }

  return found
    .sort((a, b) => a.index - b.index)
    .slice(0, 6)
    .map((item) => item.entity);
}

function tokenizeQuery(query: string): string[] {
  const rawTokens = query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s%-]/gu, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 2 && !INDONESIAN_STOPWORDS.has(token));

  const expanded = new Set<string>(rawTokens);
  for (const token of rawTokens) {
    const synonyms = SYNONYM_MAP[token];
    if (synonyms) {
      for (const syn of synonyms) {
        expanded.add(syn);
      }
    }
  }
  return Array.from(expanded);
}

interface ScoredChunk {
  chunk: RagChunk;
  similarity: number;
  matchedTerms: string[];
}

function scoreChunk(chunk: RagChunk, queryLower: string, tokens: string[]): ScoredChunk {
  const haystack = `${chunk.sectionTitle} ${chunk.excerpt} ${chunk.docFilename}`.toLowerCase();
  const matchedTerms: string[] = [];
  let weightedScore = 0;

  // Keyword hits (exact or phrase match)
  for (const kw of chunk.keywords) {
    if (queryLower.includes(kw)) {
      weightedScore += kw.includes(" ") ? 2.4 : 1.7;
      if (!matchedTerms.includes(kw)) matchedTerms.push(kw);
    }
  }

  // Individual token hits against keywords and excerpt
  for (const token of tokens) {
    const inKeyword = chunk.keywords.some(
      (kw) => kw === token || kw.includes(token) || token.includes(kw)
    );
    if (inKeyword) {
      weightedScore += 1.15;
      if (!matchedTerms.includes(token)) matchedTerms.push(token);
    } else if (haystack.includes(token)) {
      weightedScore += 0.65;
      if (!matchedTerms.includes(token)) matchedTerms.push(token);
    }
  }

  // Normalize into realistic cosine similarity range (0.31 – 0.94)
  if (weightedScore <= 0) {
    return { chunk, similarity: 0.31, matchedTerms: [] };
  }

  const normalized = Math.min(0.94, 0.56 + Math.min(weightedScore, 9.5) * 0.041);
  const rounded = Math.round(normalized * 100) / 100;

  return {
    chunk,
    similarity: rounded,
    matchedTerms: matchedTerms.slice(0, 6),
  };
}

export interface RagExecutionInput {
  query: string;
  activeDocIds: DocId[];
  scope: SearchScope;
  mode: RetrievalMode;
  scenarioId?: string;
}

export interface RagExecutionResult {
  answerMarkdown: string;
  trace: RetrievalTrace;
  retrievedChunks: RetrievedChunk[];
  chart?: AnalyticsChartSpec;
  summaryArtifact?: SummaryArtifact;
  refusal?: RefusalContext;
  telemetry: PipelineTelemetry;
  promptTokens: number;
  chunkTokens: number;
  outputTokens: number;
}

function buildRefusalResult(params: {
  query: string;
  activeDocIds: DocId[];
  scope: SearchScope;
  mode: RetrievalMode;
  reason: RefusalContext["reason"];
  missingDocIds: DocId[];
  highestRejectedScore: number;
}): RagExecutionResult {
  const {
    query,
    activeDocIds,
    scope,
    mode,
    reason,
    missingDocIds,
    highestRejectedScore,
  } = params;

  const threshold =
    mode === "strict"
      ? RAG_DEMO_CONFIG.strictSimilarityThreshold
      : RAG_DEMO_CONFIG.deepSimilarityThreshold;

  const effectiveDocs = getEffectiveDocIds(activeDocIds, scope);
  const scannedCount = RAG_DOCUMENTS.filter((doc) =>
    effectiveDocs.includes(doc.id)
  ).reduce((sum, doc) => sum + doc.unitCount, 0);

  const missingNames = missingDocIds.map(getDocFilename);
  let answerMarkdown = "";
  let suggestion = "";

  if (reason === "disabled_docs") {
    const fileList = missingNames.map((name) => `**${name}**`).join(" dan ");
    answerMarkdown = `**Permintaan ditolak oleh Guardrail Anti-Halusinasi (${mode === "strict" ? "Strict RAG" : "Deep Retrieval"}):**

Tidak ditemukan potongan konteks relevan pada dokumen yang sedang aktif saat ini. Namun, sistem mendeteksi bahwa informasi yang diminta merujuk pada ${fileList} yang **sedang dinonaktifkan** di Knowledge Base.

DocuMind RAG tidak menghasilkan jawaban dari asumsi luar dokumen agar seluruh angka dan aturan tetap dapat diverifikasi. Aktifkan kembali dokumen tersebut di panel kiri atau klik tombol pemulihan di bawah untuk menjalankan ulang kueri.`;
    suggestion = `Aktifkan ${missingNames.join(", ")} untuk menjawab kueri ini secara bersitasi.`;
  } else if (reason === "out_of_scope") {
    const fileList = missingNames.map((name) => `**${name}**`).join(" dan ");
    answerMarkdown = `**Tidak ditemukan konteks pada cakupan \`${getScopeLabel(scope)}\`:**

Potongan relevan sebenarnya tersedia pada ${fileList}, tetapi file tersebut sedang dikecualikan oleh filter cakupan \`Searching in: ${getScopeLabel(scope)}\`.

Ubah cakupan ke **Semua Dokumen Aktif** atau klik tombol di bawah untuk mengaktifkan cakupan penuh dan mengulang retrieval tanpa halusinasi.`;
    suggestion = "Ubah cakupan pencarian ke Semua Dokumen Aktif.";
  } else {
    const activeNames =
      effectiveDocs.length > 0
        ? effectiveDocs.map((id) => `\`${getDocFilename(id)}\``).join(", ")
        : "tidak ada dokumen aktif";

    answerMarkdown = `**Tidak ditemukan dukungan konteks di Knowledge Base (${mode === "strict" ? "Strict RAG" : "Deep Retrieval"}):**

Kueri Anda tidak memiliki potongan paragraf atau baris data yang lolos ambang batas *Cosine Similarity* (\`>= ${threshold.toFixed(2)}\`) pada sumber aktif (${activeNames}). Skor kemiripan tertinggi yang tercatat hanya \`${highestRejectedScore.toFixed(2)}\`.

Untuk mencegah halusinasi, DocuMind RAG menghentikan generasi jawaban. Coba ajukan pertanyaan seputar **aturan format/sitasi skripsi**, **omzet & margin UMKM Q1–Q2 2026**, atau **SOP triase & SLA layanan klinik**.`;
    suggestion =
      "Pilih salah satu skenario siap klik atau tanyakan topik yang tercakup pada 3 dokumen aktif.";
  }

  const totalLatencyMs = reason === "out_of_domain" ? 210 : 190;
  const trace: RetrievalTrace = {
    totalSeconds: Number((totalLatencyMs / 1000).toFixed(2)),
    chunksScanned: scannedCount,
    chunksReturned: 0,
    mode,
    scopeLabel: getScopeLabel(scope),
    threshold,
    topSimilarity: highestRejectedScore,
    steps: [
      {
        label: "Query Embedding",
        detail: "bge-m3 • 1024-dim dense vector",
        durationMs: 42,
      },
      {
        label: "Vector Search (HNSW)",
        detail: `${formatNumberId(scannedCount)} unit dipindai • scope ${getScopeLabel(scope)}`,
        durationMs: 78,
      },
      {
        label: "Threshold Guardrail",
        detail: `0 chunk lolos >= ${threshold.toFixed(2)} (maks ${highestRejectedScore.toFixed(2)}) • Refusal aktif`,
        durationMs: totalLatencyMs - 120,
      },
    ],
  };

  const promptTokens = estimateTokens(query);
  const outputTokens = estimateTokens(answerMarkdown);

  return {
    answerMarkdown,
    trace,
    retrievedChunks: [],
    refusal: {
      reason,
      missingDocIds,
      highestRejectedScore,
      suggestion,
    },
    telemetry: {
      docsActive: effectiveDocs.length,
      totalIndexedUnits: scannedCount,
      chunksEvaluated: scannedCount,
      chunksReranked: 0,
      topSimilarity: highestRejectedScore,
      mode,
      totalLatencyMs,
      embeddingModel: "bge-m3 (1024d)",
      rerankerModel: "bge-reranker-v2-m3",
      llmModel: "DocuMind-Grounded-70B",
      status: "refused",
    },
    promptTokens,
    chunkTokens: 0,
    outputTokens,
  };
}

export function executeRagQuery(input: RagExecutionInput): RagExecutionResult {
  const { query, activeDocIds, scope, mode, scenarioId } = input;
  const trimmed = query.trim();
  const queryLower = trimmed.toLowerCase();
  const threshold =
    mode === "strict"
      ? RAG_DEMO_CONFIG.strictSimilarityThreshold
      : RAG_DEMO_CONFIG.deepSimilarityThreshold;
  const topK =
    mode === "strict" ? RAG_DEMO_CONFIG.strictTopK : RAG_DEMO_CONFIG.deepTopK;
  const effectiveDocs = getEffectiveDocIds(activeDocIds, scope);

  // 1. Check if query matches one of the 4 curated preset scenarios
  const matchedScenario = PRESET_SCENARIOS.find(
    (scenario) =>
      scenario.id === scenarioId ||
      scenario.prompt.toLowerCase() === queryLower
  );

  if (matchedScenario) {
    const missingFromActive = matchedScenario.requiredDocIds.filter(
      (id) => !activeDocIds.includes(id)
    );
    const missingFromScope = matchedScenario.requiredDocIds.filter(
      (id) => activeDocIds.includes(id) && !effectiveDocs.includes(id)
    );

    if (missingFromActive.length > 0) {
      return buildRefusalResult({
        query: trimmed,
        activeDocIds,
        scope,
        mode,
        reason: "disabled_docs",
        missingDocIds: missingFromActive,
        highestRejectedScore: 0.41,
      });
    }

    if (missingFromScope.length > 0) {
      return buildRefusalResult({
        query: trimmed,
        activeDocIds,
        scope,
        mode,
        reason: "out_of_scope",
        missingDocIds: missingFromScope,
        highestRejectedScore: 0.44,
      });
    }

    // Build preset retrieved chunks (+ optional extra chunk in Deep Retrieval)
    const baseChunks = matchedScenario.chunkIds
      .map((id) => RAG_CHUNKS.find((c) => c.id === id))
      .filter((c): c is RagChunk => Boolean(c));

    const expandedChunks = [...baseChunks];
    if (mode === "deep" && expandedChunks.length < topK) {
      const extraCandidate = RAG_CHUNKS.find(
        (c) =>
          matchedScenario.requiredDocIds.includes(c.docId) &&
          !expandedChunks.some((existing) => existing.id === c.id)
      );
      if (extraCandidate) {
        expandedChunks.push(extraCandidate);
      }
    }

    const baseScores = [0.94, 0.91, 0.86, 0.82, 0.78];
    const queryTokens = tokenizeQuery(trimmed);

    const retrievedChunks: RetrievedChunk[] = expandedChunks.map((chunk, idx) => {
      const matchedTerms = chunk.keywords
        .filter((kw) => queryLower.includes(kw) || queryTokens.includes(kw))
        .slice(0, 5);
      return {
        ...chunk,
        citationIndex: idx + 1,
        similarity: baseScores[idx] ?? 0.79,
        matchedTerms,
      };
    });

    const scannedCount = RAG_DOCUMENTS.filter((doc) =>
      effectiveDocs.includes(doc.id)
    ).reduce((sum, doc) => sum + doc.unitCount, 0);

    const latencyMs =
      mode === "deep"
        ? 560 + retrievedChunks.length * 28
        : 340 + retrievedChunks.length * 24;

    const topSimilarity = retrievedChunks[0]?.similarity ?? 0.91;

    const trace: RetrievalTrace = {
      totalSeconds: Number((latencyMs / 1000).toFixed(2)),
      chunksScanned: scannedCount,
      chunksReturned: retrievedChunks.length,
      mode,
      scopeLabel: getScopeLabel(scope),
      threshold,
      topSimilarity,
      steps: [
        {
          label: "Query Embedding",
          detail: "bge-m3 • 1024-dim dense + BM25 sparse hybrid",
          durationMs: 54,
        },
        {
          label: "Vector Search (HNSW)",
          detail: `${formatNumberId(scannedCount)} unit dipindai pada ${effectiveDocs.length} dokumen aktif`,
          durationMs: mode === "deep" ? 190 : 122,
        },
        {
          label: "Cross-Encoder Reranker",
          detail: `Top-${retrievedChunks.length} dipilih • Cosine tertinggi ${topSimilarity.toFixed(2)}`,
          durationMs: mode === "deep" ? 168 : 96,
        },
        {
          label: "Grounded Citation Synthesis",
          detail: `${mode === "strict" ? "Strict Grounding" : "Deep Multi-Chunk"} • ${retrievedChunks.length} sitasi terverifikasi`,
          durationMs: latencyMs - (mode === "deep" ? 412 : 272),
        },
      ],
    };

    const promptTokens = estimateTokens(trimmed);
    const chunkTokens = retrievedChunks.reduce((sum, c) => sum + c.tokenCount, 0);
    const outputTokens = estimateTokens(matchedScenario.answerMarkdown);

    return {
      answerMarkdown: matchedScenario.answerMarkdown,
      trace,
      retrievedChunks,
      chart: matchedScenario.chart,
      summaryArtifact: matchedScenario.summaryArtifact,
      telemetry: {
        docsActive: effectiveDocs.length,
        totalIndexedUnits: scannedCount,
        chunksEvaluated: scannedCount,
        chunksReranked: retrievedChunks.length,
        topSimilarity,
        mode,
        totalLatencyMs: latencyMs,
        embeddingModel: "bge-m3 (1024d)",
        rerankerModel: "bge-reranker-v2-m3",
        llmModel: "DocuMind-Grounded-70B",
        status: "grounded",
      },
      promptTokens,
      chunkTokens,
      outputTokens,
    };
  }

  // 2. Free-text query retrieval against all mock chunks
  const tokens = tokenizeQuery(trimmed);
  const allScored = RAG_CHUNKS.map((chunk) =>
    scoreChunk(chunk, queryLower, tokens)
  ).sort((a, b) => b.similarity - a.similarity);

  const eligibleMatches = allScored.filter(
    (item) =>
      effectiveDocs.includes(item.chunk.docId) && item.similarity >= threshold
  );

  const blockedMatches = allScored.filter(
    (item) =>
      !effectiveDocs.includes(item.chunk.docId) && item.similarity >= threshold
  );

  // Guardrail Case B: Relevant doc exists but is deactivated or out of scope
  if (eligibleMatches.length === 0 && blockedMatches.length > 0) {
    const missingIds = Array.from(
      new Set(blockedMatches.slice(0, 2).map((item) => item.chunk.docId))
    );
    const isDisabled = missingIds.some((id) => !activeDocIds.includes(id));
    return buildRefusalResult({
      query: trimmed,
      activeDocIds,
      scope,
      mode,
      reason: isDisabled ? "disabled_docs" : "out_of_scope",
      missingDocIds: missingIds,
      highestRejectedScore: Math.min(0.49, allScored[0]?.similarity ?? 0.42),
    });
  }

  // Guardrail Case C: Out of domain / below threshold
  if (eligibleMatches.length === 0) {
    const highestActiveScore =
      allScored.find((item) => effectiveDocs.includes(item.chunk.docId))
        ?.similarity ?? 0.31;

    return buildRefusalResult({
      query: trimmed,
      activeDocIds,
      scope,
      mode,
      reason: "out_of_domain",
      missingDocIds: [],
      highestRejectedScore: Math.min(highestActiveScore, threshold - 0.08),
    });
  }

  // Grounded free-text synthesis
  const selected = eligibleMatches.slice(0, topK);
  const retrievedChunks: RetrievedChunk[] = selected.map((item, idx) => ({
    ...item.chunk,
    citationIndex: idx + 1,
    similarity: item.similarity,
    matchedTerms: item.matchedTerms,
  }));

  const uniqueSources = Array.from(
    new Set(retrievedChunks.map((c) => c.docFilename))
  );

  const shouldAttachUmkmChart =
    retrievedChunks.some((c) => c.docId === "umkm") &&
    /(omzet|margin|kategori|grafik|chart|banding|penjualan|q1|q2|pertumbuhan)/i.test(
      trimmed
    );

  const introSourceNames = uniqueSources
    .map((filename) => `**${filename}**`)
    .join(" dan ");

  const bulletLines = retrievedChunks.map((chunk) => {
    return `${chunk.citationIndex}. **${chunk.sectionTitle}** (${chunk.locationLabel}): ${chunk.excerpt} [${chunk.citationIndex}]`;
  });

  const answerMarkdown = `Berdasarkan penelusuran **${mode === "strict" ? "Strict RAG" : "Deep Retrieval"}** pada ${introSourceNames}, ditemukan **${retrievedChunks.length} potongan konteks relevan** yang menjawab pertanyaan Anda:

${bulletLines.join("\n\n")}

Seluruh kutipan di atas bersumber langsung dari indeks aktif tanpa penambahan fakta di luar dokumen. Klik chip sitasi \`[1]\` untuk memeriksa potongan asli dan skor *Cosine Similarity* di panel kanan.`;

  const summaryArtifact: SummaryArtifact = {
    filename: `ringkasan-kueri-${retrievedChunks[0]?.docId ?? "rag"}.md`,
    title: `Ringkasan Temuan: ${trimmed.slice(0, 64)}${trimmed.length > 64 ? "..." : ""}`,
    version: "v1.0",
    generatedAt: "Baru saja",
    overview: `Sintesis otomatis dari ${retrievedChunks.length} chunk terverifikasi pada ${uniqueSources.join(", ")} dengan skor kemiripan tertinggi ${retrievedChunks[0].similarity.toFixed(2)}.`,
    keyPoints: retrievedChunks.map(
      (chunk) =>
        `[${chunk.citationIndex}] ${chunk.sectionTitle} (${chunk.locationLabel}) — Cosine ${chunk.similarity.toFixed(2)}`
    ),
    metricsTable: {
      headers: ["Sitasi", "ID Chunk", "Lokasi Sumber", "Cosine"],
      rows: retrievedChunks.map((chunk) => [
        `[${chunk.citationIndex}]`,
        chunk.id,
        `${chunk.docFilename} (${chunk.locationLabel})`,
        chunk.similarity.toFixed(2),
      ]),
    },
    sources: uniqueSources,
  };

  const scannedCount = RAG_DOCUMENTS.filter((doc) =>
    effectiveDocs.includes(doc.id)
  ).reduce((sum, doc) => sum + doc.unitCount, 0);

  const latencyMs =
    mode === "deep"
      ? 510 + retrievedChunks.length * 32
      : 320 + retrievedChunks.length * 26;

  const topSimilarity = retrievedChunks[0].similarity;

  const trace: RetrievalTrace = {
    totalSeconds: Number((latencyMs / 1000).toFixed(2)),
    chunksScanned: scannedCount,
    chunksReturned: retrievedChunks.length,
    mode,
    scopeLabel: getScopeLabel(scope),
    threshold,
    topSimilarity,
    steps: [
      {
        label: "Query Embedding",
        detail: "bge-m3 • 1024-dim dense + keyword lexical boost",
        durationMs: 48,
      },
      {
        label: "Vector Search (HNSW)",
        detail: `${formatNumberId(scannedCount)} unit dipindai • ${eligibleMatches.length} kandidat lolos >= ${threshold.toFixed(2)}`,
        durationMs: mode === "deep" ? 174 : 118,
      },
      {
        label: "Cross-Encoder Reranker",
        detail: `Top-${retrievedChunks.length} dipertahankan • Cosine puncak ${topSimilarity.toFixed(2)}`,
        durationMs: mode === "deep" ? 152 : 88,
      },
      {
        label: "Grounded Generation",
        detail: `Strict citation binding • ${retrievedChunks.length} rujukan aktif`,
        durationMs: latencyMs - (mode === "deep" ? 374 : 254),
      },
    ],
  };

  const promptTokens = estimateTokens(trimmed);
  const chunkTokens = retrievedChunks.reduce((sum, c) => sum + c.tokenCount, 0);
  const outputTokens = estimateTokens(answerMarkdown);

  return {
    answerMarkdown,
    trace,
    retrievedChunks,
    chart: shouldAttachUmkmChart ? UMKM_ANALYTICS_CHART : undefined,
    summaryArtifact,
    telemetry: {
      docsActive: effectiveDocs.length,
      totalIndexedUnits: scannedCount,
      chunksEvaluated: scannedCount,
      chunksReranked: retrievedChunks.length,
      topSimilarity,
      mode,
      totalLatencyMs: latencyMs,
      embeddingModel: "bge-m3 (1024d)",
      rerankerModel: "bge-reranker-v2-m3",
      llmModel: "DocuMind-Grounded-70B",
      status: "grounded",
    },
    promptTokens,
    chunkTokens,
    outputTokens,
  };
}

export function generateMarkdownExport(
  artifact: SummaryArtifact,
  chunks: RetrievedChunk[]
): string {
  const lines: string[] = [
    `# ${artifact.title}`,
    "",
    `> Diekspor dari **DocuMind RAG** • Versi ${artifact.version} • Sumber: ${artifact.sources.join(", ")}`,
    "",
    "## Ringkasan Eksekutif",
    artifact.overview,
    "",
    "## Poin Utama",
    ...artifact.keyPoints.map((point) => `- ${point}`),
    "",
  ];

  if (artifact.metricsTable) {
    lines.push("## Tabel Metrik & Ketentuan");
    lines.push(`| ${artifact.metricsTable.headers.join(" | ")} |`);
    lines.push(
      `| ${artifact.metricsTable.headers.map(() => "---").join(" | ")} |`
    );
    for (const row of artifact.metricsTable.rows) {
      lines.push(`| ${row.join(" | ")} |`);
    }
    lines.push("");
  }

  if (artifact.risksOrNotes && artifact.risksOrNotes.length > 0) {
    lines.push("## Catatan & Risiko Verifikasi");
    for (const note of artifact.risksOrNotes) {
      lines.push(`- ${note}`);
    }
    lines.push("");
  }

  if (chunks.length > 0) {
    lines.push("## Lampiran Potongan Sumber (Retrieved Chunks)");
    for (const chunk of chunks) {
      lines.push(
        `### [${chunk.citationIndex}] ${chunk.docFilename} — ${chunk.locationLabel} (Cosine ${chunk.similarity.toFixed(2)})`
      );
      lines.push(`**${chunk.sectionTitle}** (\`${chunk.id}\`)`);
      lines.push("");
      lines.push(`> ${chunk.excerpt}`);
      lines.push("");
    }
  }

  return lines.join("\n");
}
