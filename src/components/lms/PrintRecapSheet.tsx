"use client";

import { useSyncExternalStore } from "react";
import { LMS_DEMO_CONFIG } from "./config";
import type {
  ClassRecapSummary,
  LeaderboardEntry,
  NGainResult,
} from "./types";

const emptySubscribe = () => () => {};

function getClientDate(): string {
  return new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getServerDate(): string {
  return "Rekap Nilai";
}

interface PrintRecapSheetProps {
  entries: LeaderboardEntry[];
  summary: ClassRecapSummary;
  preTestScore: number | null;
  postTestScore: number | null;
  nGain: NGainResult;
}

export function PrintRecapSheet({
  entries,
  summary,
  preTestScore,
  postTestScore,
  nGain,
}: PrintRecapSheetProps) {
  const dateLabel = useSyncExternalStore(
    emptySubscribe,
    getClientDate,
    getServerDate
  );

  return (
    <div className="lms-print-only hidden bg-white text-[#111113]">
      <div className="flex items-end justify-between border-b-2 border-[#111113] pb-3">
        <div>
          <h1 className="text-xl font-bold text-[#111113]">
            {LMS_DEMO_CONFIG.appName} — Rekap Nilai &amp; N-Gain
          </h1>
          <p className="text-xs text-[#5B586B]">{LMS_DEMO_CONFIG.courseTitle}</p>
        </div>
        <p className="font-mono text-xs text-[#5B586B]">{dateLabel}</p>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3 text-xs">
        <div className="rounded-xl border border-[#ECEAF2] p-3">
          <p className="text-[#5B586B]">Rata-Rata Pre</p>
          <p className="mt-1 font-mono text-lg font-bold">
            {summary.avgPreTest.toFixed(1)}
          </p>
        </div>
        <div className="rounded-xl border border-[#ECEAF2] p-3">
          <p className="text-[#5B586B]">Rata-Rata Post</p>
          <p className="mt-1 font-mono text-lg font-bold">
            {summary.avgPostTest.toFixed(1)}
          </p>
        </div>
        <div className="rounded-xl border border-[#ECEAF2] p-3">
          <p className="text-[#5B586B]">Rata-Rata N-Gain</p>
          <p className="mt-1 font-mono text-lg font-bold">
            {summary.avgNGain.toFixed(2)} ({summary.avgNGainCategory})
          </p>
        </div>
        <div className="rounded-xl border border-[#ECEAF2] p-3">
          <p className="text-[#5B586B]">{LMS_DEMO_CONFIG.studentProfile.name}</p>
          <p className="mt-1 font-mono text-sm font-bold">
            {preTestScore ?? "—"} → {postTestScore ?? "—"} (g=
            {nGain.score !== null ? nGain.score.toFixed(2) : "—"})
          </p>
        </div>
      </div>

      <table className="mt-5 w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-y border-[#111113] font-mono text-[11px]">
            <th className="px-2 py-2">#</th>
            <th className="px-2 py-2">Nama</th>
            <th className="px-2 py-2 text-right">Pre-Test</th>
            <th className="px-2 py-2 text-right">Post-Test</th>
            <th className="px-2 py-2 text-right">Selisih</th>
            <th className="px-2 py-2 text-right">N-Gain</th>
            <th className="px-2 py-2">Kategori</th>
            <th className="px-2 py-2 text-right">XP</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((row) => (
            <tr key={row.id} className="border-b border-[#ECEAF2]">
              <td className="px-2 py-2 font-mono">{row.rank}</td>
              <td className="px-2 py-2 font-medium">
                {row.name}
                {row.isCurrentUser ? " (Anda)" : ""}
              </td>
              <td className="px-2 py-2 text-right font-mono">
                {row.preTestScore ?? "—"}
              </td>
              <td className="px-2 py-2 text-right font-mono font-bold">
                {row.postTestScore ?? "—"}
              </td>
              <td className="px-2 py-2 text-right font-mono">
                {row.nGain.delta !== null
                  ? `${row.nGain.delta >= 0 ? "+" : ""}${row.nGain.delta}`
                  : "—"}
              </td>
              <td className="px-2 py-2 text-right font-mono font-bold">
                {row.nGain.score !== null ? row.nGain.score.toFixed(2) : "—"}
              </td>
              <td className="px-2 py-2 font-mono">{row.nGain.category}</td>
              <td className="px-2 py-2 text-right font-mono">{row.xp}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
