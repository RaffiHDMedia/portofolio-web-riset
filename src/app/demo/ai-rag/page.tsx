import type { Metadata } from "next";
import { RagWorkspace } from "@/components/ai-rag/RagWorkspace";

export const metadata: Metadata = {
  title: "DocuMind RAG — Interactive AI & Data Analytics Demo",
  description:
    "Interactive Web Demo untuk Web Berbasis AI & Analitik Data (RAG): penelusuran dokumen skripsi, analitik penjualan UMKM CSV, dan SOP klinik dengan sitasi inline, skor Cosine Similarity, dan guardrail anti-halusinasi.",
};

export default function AiRagDemoPage() {
  return <RagWorkspace />;
}
