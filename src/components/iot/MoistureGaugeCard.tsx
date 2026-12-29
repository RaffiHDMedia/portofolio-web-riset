"use client";

import { AlertTriangle, CheckCircle2, Droplets } from "lucide-react";
import type { NodeState } from "./types";

interface MoistureGaugeCardProps {
  node: NodeState;
  secondsSinceSync: number;
  isDark: boolean;
  onTriggerManualIrrigation: () => void;
}

export function MoistureGaugeCard({
  node,
  secondsSinceSync,
  isDark,
  onTriggerManualIrrigation,
}: MoistureGaugeCardProps) {
  const moisture = node.sensors.soilMoisture;
  const minThreshold = node.threshold.minMoisture;
  const isCritical = moisture < minThreshold - 8;
  const isWarning = moisture < minThreshold && !isCritical;
  const isManualRunning = node.manualPulseRemainingSec !== null;

  // Semi-circular arc geometry (radius = 104, circumference / 2 = pi * r)
  const radius = 104;
  const cx = 140;
  const cy = 136;
  const halfCircumference = Math.PI * radius;
  const clampedPct = Math.min(100, Math.max(0, moisture));
  const strokeOffset = halfCircumference * (1 - clampedPct / 100);

  // Needle angle: 0% -> -90 deg (left), 100% -> +90 deg (right)
  const needleAngleDeg = -90 + (clampedPct / 100) * 180;

  // Threshold marker coordinates on the arc
  const thresholdRad = Math.PI - (minThreshold / 100) * Math.PI;
  const txOuter = cx + (radius + 11) * Math.cos(thresholdRad);
  const tyOuter = cy - (radius + 11) * Math.sin(thresholdRad);
  const txInner = cx + (radius - 11) * Math.cos(thresholdRad);
  const tyInner = cy - (radius - 11) * Math.sin(thresholdRad);

  const primaryBlue = isDark ? "#3B82F6" : "#2563EB";
  const trackColor = isDark ? "#27272A" : "#F1F5F9";
  const thresholdMarkerColor = isDark ? "#FAFAFA" : "#0F172A";
  const hubInnerColor = isDark ? "#111113" : "#FFFFFF";

  const arcColor = isCritical
    ? "#EF4444"
    : isWarning
    ? "#F59E0B"
    : primaryBlue;

  const statusConfig = isCritical
    ? {
        label: "Kritis",
        classes:
          "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-400",
      }
    : isWarning
    ? {
        label: "Perlu Irigasi",
        classes:
          "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400",
      }
    : {
        label: "Normal",
        classes:
          "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400",
      };

  const scaleTicks = [
    { label: "0", pct: 0 },
    { label: "25", pct: 25 },
    { label: "50", pct: 50 },
    { label: "75", pct: 75 },
    { label: "100", pct: 100 },
  ];

  return (
    <div className="flex h-full flex-col gap-5 rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113]">
      <div>
        {/* Card header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
              Gauge Kelembapan Media
            </h2>
            <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
              Diperbarui {secondsSinceSync}d lalu • {node.id}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold ${statusConfig.classes}`}
          >
            {isCritical || isWarning ? (
              <AlertTriangle className="h-3.5 w-3.5" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            <span>{statusConfig.label}</span>
          </span>
        </div>

        {/* Semi-Circular Gauge SVG (Neuroxy adaptation) */}
        <div className="mt-3 flex flex-col items-center">
          <svg
            viewBox="0 0 280 156"
            className="w-full max-w-[290px] overflow-visible"
            role="img"
            aria-label={`Gauge kelembapan tanah ${moisture.toFixed(1)} persen`}
          >
            {/* Outer subtle scale labels */}
            {scaleTicks.map((tick) => {
              const rad = Math.PI - (tick.pct / 100) * Math.PI;
              const lx = cx + (radius + 24) * Math.cos(rad);
              const ly = cy - (radius + 24) * Math.sin(rad);
              return (
                <text
                  key={tick.label}
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  className="fill-[#64748B] font-mono text-[10px] font-medium dark:fill-[#A1A1AA]"
                >
                  {tick.label}
                </text>
              );
            })}

            {/* Background semicircular track */}
            <path
              d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${
                cx + radius
              } ${cy}`}
              fill="none"
              stroke={trackColor}
              strokeWidth="15"
              strokeLinecap="round"
            />

            {/* Active value arc */}
            <path
              d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${
                cx + radius
              } ${cy}`}
              fill="none"
              stroke={arcColor}
              strokeWidth="15"
              strokeLinecap="round"
              strokeDasharray={halfCircumference}
              strokeDashoffset={strokeOffset}
              style={{
                transition:
                  "stroke-dashoffset 400ms ease-out, stroke 200ms ease-out",
              }}
            />

            {/* Auto-threshold marker tick on arc */}
            <line
              x1={txInner}
              y1={tyInner}
              x2={txOuter}
              y2={tyOuter}
              stroke={thresholdMarkerColor}
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Dynamic needle */}
            <g
              transform={`translate(${cx}, ${cy}) rotate(${needleAngleDeg})`}
              style={{ transition: "transform 400ms ease-out" }}
            >
              <polygon points="-3.5,0 0,-74 3.5,0" fill={primaryBlue} />
              <circle cx="0" cy="0" r="7" fill={primaryBlue} />
              <circle cx="0" cy="0" r="3" fill={hubInnerColor} />
            </g>
          </svg>
        </div>

        {/* Readout + Primary Action Button */}
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-[32px] font-bold leading-none tracking-tight tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
                {moisture.toFixed(1)}
              </span>
              <span className="text-sm font-medium text-[#64748B] dark:text-[#A1A1AA]">
                % RH
              </span>
            </div>
            <div className="mt-1 font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
              Batas Auto-Irigasi:{" "}
              <span className="font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                {minThreshold}%
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onTriggerManualIrrigation}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#3B82F6] ${
              isManualRunning
                ? "border border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE] dark:border-[#3B82F6] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA] dark:hover:bg-[#3B82F6]/25"
                : "bg-[#2563EB] text-white hover:bg-[#1D4ED8] active:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB]"
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            {isManualRunning ? (
              <span className="font-mono tabular-nums">
                Menyiram • {node.manualPulseRemainingSec}d
              </span>
            ) : (
              <span>Siram Manual</span>
            )}
          </button>
        </div>
      </div>

      {/* Alert Information Block (Neuroxy adaptation) */}
      <div className="border-t border-[#E2E8F0] pt-4 dark:border-[#27272A]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-[#FAFAFA]">
            Alert Information
          </h3>
          <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
            {node.alerts.length} aktif
          </span>
        </div>

        <div className="space-y-2.5">
          {node.alerts.map((alert) => {
            const isCrit = alert.severity === "critical";
            return (
              <div
                key={alert.id}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#27272A] dark:bg-[#18181B]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isCrit ? "text-[#EF4444]" : "text-[#F59E0B]"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                        {alert.title}
                      </p>
                      <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
                        {alert.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
                      {alert.currentText}
                    </p>
                    <p className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
                      {alert.recommendedText}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#64748B] dark:text-[#A1A1AA]">
                      {alert.recommendation}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
