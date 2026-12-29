"use client";

import { useState } from "react";
import {
  ACTIVE_HEATMAP_CELL,
  HEATMAP_DAY_LABELS,
  HEATMAP_TIME_LABELS,
} from "./mock-data";
import type { NodeState } from "./types";

interface CycleHeatmapCardProps {
  node: NodeState;
  isDark: boolean;
}

function getHeatmapCellColor(value: number, isDark: boolean): string {
  if (isDark) {
    if (value <= 1) return "bg-[#18181B] border border-[#27272A]";
    if (value <= 3) return "bg-[#172554]";
    if (value <= 5) return "bg-[#1E3A8A]";
    if (value <= 7) return "bg-[#1D4ED8]";
    return "bg-[#3B82F6]";
  }
  if (value <= 1) return "bg-[#EFF6FF] border border-[#E2E8F0]/70";
  if (value <= 3) return "bg-[#DBEAFE]";
  if (value <= 5) return "bg-[#93C5FD]";
  if (value <= 7) return "bg-[#3B82F6]";
  return "bg-[#2563EB]";
}

function getIntensityStatus(value: number): string {
  if (value <= 2) return "Rendah";
  if (value <= 6) return "Normal";
  return "Intensif";
}

export function CycleHeatmapCard({ node, isDark }: CycleHeatmapCardProps) {
  const [selectedCell, setSelectedCell] = useState<{
    row: number;
    col: number;
  }>({ row: ACTIVE_HEATMAP_CELL.row, col: ACTIVE_HEATMAP_CELL.col });

  const totalWeeklyCycles = node.heatmap.reduce(
    (sum, row) => sum + row.reduce((rowSum, val) => rowSum + val, 0),
    0
  );

  const inspectedValue = node.heatmap[selectedCell.row]?.[selectedCell.col] ?? 0;
  const inspectedTime = HEATMAP_TIME_LABELS[selectedCell.row];
  const inspectedDay = HEATMAP_DAY_LABELS[selectedCell.col];

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113]">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
              Cycle Count
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#A1A1AA]">
              Frekuensi siklus irigasi mingguan
            </p>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-[11px] font-medium tabular-nums text-[#0F172A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
            {totalWeeklyCycles} siklus
          </span>
        </div>

        {/* Active inspected cell pill */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs dark:border-[#27272A] dark:bg-[#18181B]">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" />
            <span className="shrink-0 font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
              {getIntensityStatus(inspectedValue)}
            </span>
            <span className="text-[#CBD5E1] dark:text-[#3F3F46]">•</span>
            <span className="whitespace-nowrap font-mono text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
              {inspectedDay} {inspectedTime}
            </span>
          </div>
          <span className="shrink-0 whitespace-nowrap font-mono text-[11px] font-semibold tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
            {inspectedValue} siklus/jam
          </span>
        </div>

        {/* 7x6 Weekly Matrix */}
        <div className="mt-3.5 space-y-1.5">
          {node.heatmap.map((rowValues, rIdx) => (
            <div key={HEATMAP_TIME_LABELS[rIdx]} className="flex items-center gap-2">
              <span className="w-9 shrink-0 font-mono text-[10px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
                {HEATMAP_TIME_LABELS[rIdx]}
              </span>
              <div className="grid flex-1 grid-cols-7 gap-1.5">
                {rowValues.map((value, cIdx) => {
                  const isFocused =
                    selectedCell.row === rIdx && selectedCell.col === cIdx;
                  const isLiveSlot =
                    rIdx === ACTIVE_HEATMAP_CELL.row &&
                    cIdx === ACTIVE_HEATMAP_CELL.col;

                  return (
                    <button
                      key={`${rIdx}-${cIdx}`}
                      type="button"
                      onMouseEnter={() => setSelectedCell({ row: rIdx, col: cIdx })}
                      onFocus={() => setSelectedCell({ row: rIdx, col: cIdx })}
                      onClick={() => setSelectedCell({ row: rIdx, col: cIdx })}
                      aria-label={`${HEATMAP_DAY_LABELS[cIdx]} ${HEATMAP_TIME_LABELS[rIdx]}: ${value} siklus per jam`}
                      className={`h-6 rounded-md transition-all duration-150 ${getHeatmapCellColor(
                        value,
                        isDark
                      )} ${
                        isFocused
                          ? "ring-2 ring-[#0F172A] ring-offset-1 dark:ring-[#FAFAFA] dark:ring-offset-[#111113]"
                          : isLiveSlot
                          ? "ring-1 ring-[#2563EB] ring-offset-1 dark:ring-[#3B82F6] dark:ring-offset-[#111113]"
                          : "hover:opacity-90"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          ))}

          {/* Day axis labels */}
          <div className="flex items-center gap-2 pt-1">
            <span className="w-9 shrink-0" />
            <div className="grid flex-1 grid-cols-7 gap-1.5 text-center">
              {HEATMAP_DAY_LABELS.map((day, idx) => (
                <span
                  key={day}
                  className={`font-mono text-[10px] font-medium ${
                    idx === ACTIVE_HEATMAP_CELL.col
                      ? "font-semibold text-[#2563EB] dark:text-[#3B82F6]"
                      : "text-[#64748B] dark:text-[#A1A1AA]"
                  }`}
                >
                  {day}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compact legend */}
      <div className="mt-3.5 flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-[11px] text-[#64748B] dark:border-[#27272A] dark:text-[#A1A1AA]">
        <span>Intensitas</span>
        <div className="flex items-center gap-1">
          <span className="mr-1 font-mono text-[10px]">0</span>
          {[1, 2, 4, 6, 9].map((level) => (
            <span
              key={level}
              className={`h-2.5 w-3.5 rounded-sm ${getHeatmapCellColor(
                level,
                isDark
              )}`}
            />
          ))}
          <span className="ml-1 font-mono text-[10px]">10</span>
        </div>
      </div>
    </div>
  );
}
