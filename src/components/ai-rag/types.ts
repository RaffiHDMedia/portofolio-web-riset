export type DocId = "skripsi" | "umkm" | "klinik";

export type SearchScope = "all" | DocId;

export type RetrievalMode = "strict" | "deep";

export type InspectorTab = "chunks" | "summary" | "architecture";

export type MobileView = "chat" | "documents" | "inspector";

export interface RagDocument {
  id: DocId;
  filename: string;
  shortLabel: string;
  categoryLabel: string;
  fileType: "PDF" | "CSV";
  unitCount: number;
  unitLabel: string;
  metaSummary: string;
  indexTokens: number;
  updatedLabel: string;
}

export interface RagChunk {
  id: string;
  docId: DocId;
  docFilename: string;
  locationLabel: string;
  sectionTitle: string;
  excerpt: string;
  keywords: string[];
  tokenCount: number;
  dateLabel: string;
}

export interface RetrievedChunk extends RagChunk {
  citationIndex: number;
  similarity: number;
  matchedTerms: string[];
}

export interface ChartDataPoint {
  category: string;
  shortCategory: string;
  omzetQ1: number;
  omzetQ2: number;
  marginPct: number;
  growthPct: number;
  ordersQ2: number;
}

export interface AnalyticsChartSpec {
  title: string;
  subtitle: string;
  highlightBadge: string;
  unitLabel: string;
  data: ChartDataPoint[];
}

export interface SummaryMetricsTable {
  headers: string[];
  rows: string[][];
}

export interface SummaryArtifact {
  filename: string;
  title: string;
  version: string;
  generatedAt: string;
  overview: string;
  keyPoints: string[];
  metricsTable?: SummaryMetricsTable;
  risksOrNotes?: string[];
  sources: string[];
}

export interface RetrievalTraceStep {
  label: string;
  detail: string;
  durationMs: number;
}

export interface RetrievalTrace {
  totalSeconds: number;
  chunksScanned: number;
  chunksReturned: number;
  mode: RetrievalMode;
  scopeLabel: string;
  threshold: number;
  topSimilarity: number;
  steps: RetrievalTraceStep[];
}

export interface PipelineTelemetry {
  docsActive: number;
  totalIndexedUnits: number;
  chunksEvaluated: number;
  chunksReranked: number;
  topSimilarity: number;
  mode: RetrievalMode;
  totalLatencyMs: number;
  embeddingModel: string;
  rerankerModel: string;
  llmModel: string;
  status: "idle" | "streaming" | "grounded" | "refused";
}

export interface RefusalContext {
  reason: "disabled_docs" | "out_of_scope" | "out_of_domain";
  missingDocIds: DocId[];
  highestRejectedScore: number;
  suggestion: string;
}

export interface InlineEntity {
  text: string;
  category: "dokumen" | "metrik" | "aturan" | "periode";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  entities?: InlineEntity[];
  scopeUsed?: SearchScope;
  modeUsed?: RetrievalMode;
  trace?: RetrievalTrace;
  retrievedChunks?: RetrievedChunk[];
  chart?: AnalyticsChartSpec;
  summaryArtifact?: SummaryArtifact;
  refusal?: RefusalContext;
  promptTokens?: number;
  chunkTokens?: number;
  outputTokens?: number;
  isStreaming?: boolean;
  sourceQuery?: string;
}

export interface PresetScenario {
  id: string;
  shortTitle: string;
  cardDescription: string;
  badgeLabel: string;
  prompt: string;
  requiredDocIds: DocId[];
  featuredInRefinements: boolean;
  iconKey: "skripsi" | "umkm" | "klinik" | "cross";
  chunkIds: string[];
  answerMarkdown: string;
  chart?: AnalyticsChartSpec;
  summaryArtifact: SummaryArtifact;
}

export interface ContextTokenBreakdown {
  systemTokens: number;
  indexTokens: number;
  promptTokens: number;
  chunkTokens: number;
  outputTokens: number;
  totalTokens: number;
  limitTokens: number;
  usagePercent: number;
}

export interface RagSessionSnapshot {
  id: string;
  title: string;
  updatedAt: string;
  messageCount: number;
  messages: ChatMessage[];
  activeDocIds: DocId[];
  scope: SearchScope;
  mode: RetrievalMode;
}
