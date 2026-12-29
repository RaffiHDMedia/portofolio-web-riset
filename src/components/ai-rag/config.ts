/**
 * Centralized configuration for the DocuMind RAG Interactive Demo.
 * Isolated from other demos while using the same WhatsApp consultation endpoint.
 */
export const RAG_DEMO_CONFIG = {
  appName: "DocuMind RAG",
  appSubtitle: "Workspace Analitik Dokumen & Retrieval",
  whatsappPhone: "6281234567890",
  whatsappMessage:
    "Halo, saya tertarik konsultasi pembuatan sistem Web AI / RAG & Analitik Data untuk skripsi/tesis setelah mencoba Interactive Demo DocuMind RAG.",
  contextWindowLimit: 32000,
  baseSystemPromptTokens: 420,
  strictSimilarityThreshold: 0.76,
  deepSimilarityThreshold: 0.68,
  strictTopK: 3,
  deepTopK: 5,
  streamWordIntervalMs: 24,
  themeStorageKey: "documind-rag-theme",
} as const;

export function getRagWhatsappUrl(): string {
  const encodedMessage = encodeURIComponent(RAG_DEMO_CONFIG.whatsappMessage);
  return `https://wa.me/${RAG_DEMO_CONFIG.whatsappPhone}?text=${encodedMessage}`;
}
