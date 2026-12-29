import type { Metadata } from "next";
import { LmsWorkspace } from "@/components/lms/LmsWorkspace";

export const metadata: Metadata = {
  title: "KarsaLMS — Media Pembelajaran Interaktif, Kuis N-Gain & Gamifikasi",
  description:
    "Interactive Web Demo Media Pembelajaran Interaktif (LMS, Kuis Pre/Post-Test, analisis N-Gain otomatis, simulasi susun blok kode, Leaderboard Podium, dan ekspor rekap nilai siap olah skripsi).",
};

export default function LmsDemoPage() {
  return <LmsWorkspace />;
}
