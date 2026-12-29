"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AnalyticsChartSpec, ChartDataPoint } from "./types";

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface InlineAnalyticsChartProps {
  spec: AnalyticsChartSpec;
  isDark: boolean;
}

type ChartView = "omzet" | "margin";

interface TooltipPayloadEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: ChartDataPoint;
}

interface CustomChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}

function AnalyticsTooltip({ active, payload }: CustomChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="rounded-xl border border-[#E4E4E7] bg-white px-3 py-2.5 text-xs dark:border-[#27272A] dark:bg-[#111113]">
      <div className="mb-1.5 flex items-center justify-between gap-4 border-b border-[#F4F4F5] pb-1 dark:border-[#27272A]">
        <span className="font-semibold text-[#111113] dark:text-[#FAFAFA]">
          {row.category}
        </span>
        <span className="font-mono text-[11px] font-semibold tabular-nums text-[#059669] dark:text-[#10B981]">
          +{row.growthPct.toFixed(1)}%
        </span>
      </div>

      <div className="space-y-1 font-mono text-[11px] tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-[#52525B] dark:text-[#A1A1AA]">
            Omzet Q1 2026
          </span>
          <span className="font-medium text-[#111113] dark:text-[#FAFAFA]">
            Rp {row.omzetQ1.toFixed(1)} jt
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-[#52525B] dark:text-[#A1A1AA]">
            Omzet Q2 2026
          </span>
          <span className="font-semibold text-[#2563EB] dark:text-[#3B82F6]">
            Rp {row.omzetQ2.toFixed(1)} jt
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-[#52525B] dark:text-[#A1A1AA]">
            Margin Bersih
          </span>
          <span className="font-semibold text-[#111113] dark:text-[#FAFAFA]">
            {row.marginPct.toFixed(1)}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-sans text-[#52525B] dark:text-[#A1A1AA]">
            Volume Order Q2
          </span>
          <span className="text-[#52525B] dark:text-[#A1A1AA]">
            {row.ordersQ2} order
          </span>
        </div>
      </div>
    </div>
  );
}

export function InlineAnalyticsChart({
  spec,
  isDark,
}: InlineAnalyticsChartProps) {
  const [view, setView] = useState<ChartView>("omzet");
  const isClient = useIsClient();

  const cobaltFill = isDark ? "#3B82F6" : "#2563EB";
  const baselineFill = isDark ? "#3F3F46" : "#D4D4D8";
  const gridStroke = isDark ? "#27272A" : "#F4F4F5";
  const axisStroke = isDark ? "#27272A" : "#E4E4E7";
  const tickColor = isDark ? "#A1A1AA" : "#52525B";

  return (
    <div className="my-3.5 rounded-xl border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-[13px] font-semibold tracking-tight text-[#111113] dark:text-[#FAFAFA]">
              {spec.title}
            </h4>
            <span className="rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#059669] dark:border-[#10B981]/30 dark:bg-[#10B981]/15 dark:text-[#10B981]">
              {spec.highlightBadge}
            </span>
          </div>
          <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
            {spec.subtitle}
          </p>
        </div>

        {/* Metric Toggle */}
        <div className="inline-flex items-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 dark:border-[#27272A] dark:bg-[#18181B]">
          <button
            type="button"
            onClick={() => setView("omzet")}
            className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
              view === "omzet"
                ? "bg-white text-[#111113] ring-1 ring-[#E4E4E7] dark:bg-[#111113] dark:text-[#FAFAFA] dark:ring-[#3F3F46]"
                : "text-[#52525B] hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            }`}
          >
            Omzet Q1 vs Q2
          </button>
          <button
            type="button"
            onClick={() => setView("margin")}
            className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-150 ${
              view === "margin"
                ? "bg-white text-[#111113] ring-1 ring-[#E4E4E7] dark:bg-[#111113] dark:text-[#FAFAFA] dark:ring-[#3F3F46]"
                : "text-[#52525B] hover:text-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            }`}
          >
            Margin (%)
          </button>
        </div>
      </div>

      {/* Inline Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
        {view === "omzet" ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#D4D4D8] dark:bg-[#3F3F46]" />
              <span>Omzet Q1 2026 (Rp Jt)</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-xs bg-[#2563EB] dark:bg-[#3B82F6]" />
              <span>Omzet Q2 2026 (Rp Jt)</span>
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[#2563EB] dark:bg-[#3B82F6]" />
            <span>Margin Bersih per Kategori (%)</span>
          </span>
        )}
      </div>

      {/* Recharts BarChart */}
      <div className="mt-3 h-[215px] w-full">
        {!isClient ? (
          <div className="flex h-full w-full items-center justify-center rounded-lg border border-dashed border-[#E4E4E7] bg-[#FAFAFA] font-mono text-xs text-[#71717A] dark:border-[#27272A] dark:bg-[#18181B]">
            Memuat grafik analitik CSV...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={spec.data}
              margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                stroke={gridStroke}
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="shortCategory"
                tick={{
                  fontSize: 11,
                  fill: tickColor,
                  fontFamily: "var(--font-sans)",
                }}
                axisLine={{ stroke: axisStroke }}
                tickLine={false}
              />
              <YAxis
                tick={{
                  fontSize: 10,
                  fill: tickColor,
                  fontFamily: "var(--font-mono)",
                }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) =>
                  view === "omzet" ? `${val}jt` : `${val}%`
                }
              />
              <Tooltip
                content={<AnalyticsTooltip />}
                cursor={{
                  fill: isDark
                    ? "rgba(255,255,255,0.03)"
                    : "rgba(17,17,19,0.03)",
                }}
              />
              {view === "omzet" ? (
                <>
                  <Bar
                    dataKey="omzetQ1"
                    name="Omzet Q1"
                    fill={baselineFill}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="omzetQ2"
                    name="Omzet Q2"
                    fill={cobaltFill}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={24}
                    isAnimationActive={false}
                  />
                </>
              ) : (
                <Bar
                  dataKey="marginPct"
                  name="Margin Bersih"
                  fill={cobaltFill}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                  isAnimationActive={false}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Concise Bottom Summary Strip */}
      <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[#F4F4F5] pt-2.5 text-[11px] sm:grid-cols-2 dark:border-[#18181B]">
        <div className="flex items-center justify-between rounded-lg bg-[#FAFAFA] px-2.5 py-1.5 dark:bg-[#18181B]">
          <span className="text-[#52525B] dark:text-[#A1A1AA]">
            Pertumbuhan tertinggi
          </span>
          <span className="font-mono font-semibold tabular-nums text-[#059669] dark:text-[#10B981]">
            Kuliner +34,0%
          </span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-[#FAFAFA] px-2.5 py-1.5 dark:bg-[#18181B]">
          <span className="text-[#52525B] dark:text-[#A1A1AA]">
            Margin tertinggi
          </span>
          <span className="font-mono font-semibold tabular-nums text-[#2563EB] dark:text-[#3B82F6]">
            Kopi 38,2%
          </span>
        </div>
      </div>
    </div>
  );
}
