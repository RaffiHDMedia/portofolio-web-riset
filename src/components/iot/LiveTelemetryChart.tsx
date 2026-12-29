"use client";

import { useState, useSyncExternalStore } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { NodeState } from "./types";

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface LiveTelemetryChartProps {
  node: NodeState;
  isDark: boolean;
}

type ChartChannel = "climate" | "energy";

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}

function TelemetryTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs dark:border-[#27272A] dark:bg-[#111113]">
      <div className="mb-1.5 border-b border-[#F1F5F9] pb-1 font-mono text-[11px] font-semibold tabular-nums text-[#64748B] dark:border-[#27272A] dark:text-[#A1A1AA]">
        {label}
      </div>
      <div className="space-y-1">
        {payload.map((entry) => {
          const unit =
            entry.dataKey === "soilMoisture"
              ? "%"
              : entry.dataKey === "temperature"
              ? " °C"
              : entry.dataKey === "lightIntensity"
              ? " lux"
              : " W";
          const formatted =
            entry.dataKey === "lightIntensity"
              ? Number(entry.value ?? 0).toLocaleString("id-ID")
              : entry.dataKey === "powerDraw"
              ? Math.round(Number(entry.value ?? 0))
              : Number(entry.value ?? 0).toFixed(1);

          return (
            <div
              key={entry.dataKey}
              className="flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-1.5 text-[#64748B] dark:text-[#A1A1AA]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                <span>{entry.name}</span>
              </div>
              <span className="font-mono font-semibold tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
                {formatted}
                {unit}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LiveTelemetryChart({ node, isDark }: LiveTelemetryChartProps) {
  const [channel, setChannel] = useState<ChartChannel>("climate");
  const isClient = useIsClient();

  const primaryStroke = isDark ? "#3B82F6" : "#2563EB";
  const powerStroke = isDark ? "#FAFAFA" : "#0F172A";
  const gridStroke = isDark ? "#27272A" : "#F1F5F9";
  const axisLineStroke = isDark ? "#27272A" : "#E2E8F0";
  const tickFill = isDark ? "#A1A1AA" : "#64748B";
  const dotOutline = isDark ? "#111113" : "#FFFFFF";

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113]">
      {/* Header & metric toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
            Live Telemetry Stream
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#A1A1AA]">
            Sampling interval{" "}
            <span className="font-mono font-medium text-[#0F172A] dark:text-[#FAFAFA]">
              2.5s
            </span>{" "}
            • {node.id} ({node.name})
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-[#27272A] dark:bg-[#18181B]">
          <button
            type="button"
            onClick={() => setChannel("climate")}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
              channel === "climate"
                ? "border border-[#E2E8F0] bg-white font-semibold text-[#0F172A] dark:border-[#3F3F46] dark:bg-[#111113] dark:text-[#FAFAFA]"
                : "border border-transparent text-[#64748B] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            }`}
          >
            Kelembapan &amp; Suhu
          </button>
          <button
            type="button"
            onClick={() => setChannel("energy")}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
              channel === "energy"
                ? "border border-[#E2E8F0] bg-white font-semibold text-[#0F172A] dark:border-[#3F3F46] dark:bg-[#111113] dark:text-[#FAFAFA]"
                : "border border-transparent text-[#64748B] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            }`}
          >
            Cahaya &amp; Daya
          </button>
        </div>
      </div>

      {/* Inline crisp legend */}
      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#64748B] dark:text-[#A1A1AA]">
        {channel === "climate" ? (
          <>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" />
              <span>Kelembapan Tanah (%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span>Suhu Udara (°C)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-0 w-4 border-t border-dashed border-[#F59E0B]" />
              <span className="font-mono text-[11px] tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
                Auto-Threshold {node.threshold.minMoisture}%
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2563EB] dark:bg-[#3B82F6]" />
              <span>Intensitas Cahaya (lux)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0F172A] dark:bg-[#FAFAFA]" />
              <span>Konsumsi Daya (W)</span>
            </div>
          </>
        )}
      </div>

      {/* Chart Canvas */}
      <div className="mt-4 h-[236px] w-full">
        {!isClient ? (
          <div className="flex h-full w-full items-center justify-center rounded-xl border border-dashed border-[#E2E8F0] bg-[#F8FAFC] font-mono text-xs text-[#64748B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
            Memuat grafik telemetri...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={node.history}
              margin={{ top: 8, right: 6, left: -14, bottom: 0 }}
            >
              <defs>
                <linearGradient id="iotMoistureFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={primaryStroke}
                    stopOpacity={isDark ? 0.18 : 0.14}
                  />
                  <stop offset="95%" stopColor={primaryStroke} stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                stroke={gridStroke}
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="time"
                tick={{
                  fontSize: 10,
                  fill: tickFill,
                  fontFamily: "var(--font-mono)",
                }}
                axisLine={{ stroke: axisLineStroke }}
                tickLine={false}
                minTickGap={24}
              />

              {channel === "climate" ? (
                <>
                  <YAxis
                    yAxisId="left"
                    domain={[15, 100]}
                    tick={{
                      fontSize: 10,
                      fill: tickFill,
                      fontFamily: "var(--font-mono)",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[18, 40]}
                    tick={{
                      fontSize: 10,
                      fill: tickFill,
                      fontFamily: "var(--font-mono)",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}°`}
                  />
                  <Tooltip content={<TelemetryTooltip />} />
                  <ReferenceLine
                    yAxisId="left"
                    y={node.threshold.minMoisture}
                    stroke="#F59E0B"
                    strokeDasharray="5 4"
                    strokeWidth={1.5}
                  />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="soilMoisture"
                    name="Kelembapan Tanah"
                    stroke={primaryStroke}
                    strokeWidth={2}
                    fill="url(#iotMoistureFill)"
                    dot={false}
                    activeDot={{
                      r: 4,
                      fill: primaryStroke,
                      stroke: dotOutline,
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="temperature"
                    name="Suhu Udara"
                    stroke="#10B981"
                    strokeWidth={1.75}
                    dot={false}
                    activeDot={{
                      r: 4,
                      fill: "#10B981",
                      stroke: dotOutline,
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                </>
              ) : (
                <>
                  <YAxis
                    yAxisId="left"
                    domain={[0, 24000]}
                    tick={{
                      fontSize: 10,
                      fill: tickFill,
                      fontFamily: "var(--font-mono)",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 250]}
                    tick={{
                      fontSize: 10,
                      fill: tickFill,
                      fontFamily: "var(--font-mono)",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}W`}
                  />
                  <Tooltip content={<TelemetryTooltip />} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="lightIntensity"
                    name="Intensitas Cahaya"
                    stroke={primaryStroke}
                    strokeWidth={2}
                    fill="url(#iotMoistureFill)"
                    dot={false}
                    activeDot={{
                      r: 4,
                      fill: primaryStroke,
                      stroke: dotOutline,
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="powerDraw"
                    name="Konsumsi Daya"
                    stroke={powerStroke}
                    strokeWidth={1.75}
                    dot={false}
                    activeDot={{
                      r: 4,
                      fill: powerStroke,
                      stroke: dotOutline,
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
