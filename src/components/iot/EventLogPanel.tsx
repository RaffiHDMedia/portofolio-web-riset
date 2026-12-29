"use client";

import { useState } from "react";
import { Terminal } from "lucide-react";
import type { EventLogEntry, EventLogSource, NodeId } from "./types";

interface EventLogPanelProps {
  logs: EventLogEntry[];
  activeNodeId: NodeId;
}

type LogFilter = "ALL" | "ACTIVE_NODE" | "CONTROL";

function getSourceBadgeClasses(source: EventLogSource): string {
  switch (source) {
    case "MANUAL":
      return "border-blue-200 bg-blue-50 text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]";
    case "AUTO":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400";
    case "TIMER":
      return "border-[#CBD5E1] bg-[#F1F5F9] text-[#0F172A] dark:border-[#3F3F46] dark:bg-[#27272A] dark:text-[#FAFAFA]";
    case "ALERT":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400";
    case "SYSTEM":
      return "border-[#E2E8F0] bg-white text-[#64748B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]";
  }
}

export function EventLogPanel({ logs, activeNodeId }: EventLogPanelProps) {
  const [filter, setFilter] = useState<LogFilter>("ALL");

  const filteredLogs = logs.filter((entry) => {
    if (filter === "ACTIVE_NODE") return entry.nodeId === activeNodeId;
    if (filter === "CONTROL") {
      return (
        entry.source === "MANUAL" ||
        entry.source === "AUTO" ||
        entry.source === "TIMER"
      );
    }
    return true;
  });

  return (
    <section
      id="iot-event-log"
      aria-label="Event Log Real-Time"
      className="flex h-full flex-col rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
                Event Log
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                LIVE
              </span>
            </div>
            <p className="text-xs text-[#64748B] dark:text-[#A1A1AA]">
              Riwayat aksi relai, 3D &amp; pemicu otomatis
            </p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 dark:border-[#27272A] dark:bg-[#18181B]">
          {(
            [
              { id: "ALL", label: "Semua" },
              { id: "ACTIVE_NODE", label: activeNodeId },
              { id: "CONTROL", label: "Aksi" },
            ] as { id: LogFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-2 py-1 font-mono text-[11px] font-medium transition-colors duration-150 ${
                filter === tab.id
                  ? "border border-[#E2E8F0] bg-white font-semibold text-[#0F172A] dark:border-[#3F3F46] dark:bg-[#111113] dark:text-[#FAFAFA]"
                  : "border border-transparent text-[#64748B] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Monospace Log Stream */}
      <div className="mt-4 flex-1 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#27272A] dark:bg-[#18181B]">
        <div className="max-h-[348px] divide-y divide-[#E2E8F0] overflow-y-auto dark:divide-[#27272A]">
          {filteredLogs.length === 0 ? (
            <div className="px-4 py-8 text-center font-mono text-xs text-[#64748B] dark:text-[#A1A1AA]">
              Belum ada event pada filter ini.
            </div>
          ) : (
            filteredLogs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-1 px-3.5 py-2.5 transition-colors duration-150 hover:bg-white dark:hover:bg-[#111113]"
              >
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                  <span className="tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
                    [{entry.timestamp}]
                  </span>
                  <span className="font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                    {entry.nodeId}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${getSourceBadgeClasses(
                      entry.source
                    )}`}
                  >
                    {entry.source}
                  </span>
                </div>
                <p className="font-mono text-xs leading-relaxed text-[#0F172A] dark:text-[#FAFAFA]">
                  {entry.message}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
