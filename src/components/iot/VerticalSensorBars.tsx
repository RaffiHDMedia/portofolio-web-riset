"use client";

import { AlertTriangle } from "lucide-react";
import type { NodeState } from "./types";

interface VerticalSensorBarsProps {
  node: NodeState;
}

interface BarChannel {
  key: string;
  label: string;
  displayValue: string;
  fillPercent: number;
  isWarning: boolean;
}

export function VerticalSensorBars({ node }: VerticalSensorBarsProps) {
  const { sensors, threshold } = node;

  const channels: BarChannel[] = [
    {
      key: "temp",
      label: "Suhu",
      displayValue: `${sensors.temperature.toFixed(1)}°C`,
      fillPercent: Math.min(
        100,
        Math.max(12, ((sensors.temperature - 15) / 28) * 100)
      ),
      isWarning: sensors.temperature >= 30.2,
    },
    {
      key: "moisture",
      label: "Tanah",
      displayValue: `${sensors.soilMoisture.toFixed(0)}%`,
      fillPercent: Math.min(100, Math.max(10, sensors.soilMoisture)),
      isWarning: sensors.soilMoisture < threshold.minMoisture,
    },
    {
      key: "light",
      label: "Cahaya",
      displayValue: `${(sensors.lightIntensity / 1000).toFixed(1)}k`,
      fillPercent: Math.min(
        100,
        Math.max(10, (sensors.lightIntensity / 22000) * 100)
      ),
      isWarning: false,
    },
    {
      key: "power",
      label: "Daya",
      displayValue: `${sensors.powerDraw}W`,
      fillPercent: Math.min(100, Math.max(10, (sensors.powerDraw / 240) * 100)),
      isWarning: sensors.powerDraw >= 185,
    },
  ];

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
            Indikator Sensor Kanal
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#A1A1AA]">
            Normalisasi beban &amp; kondisi real-time
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-[11px] font-medium text-[#64748B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
          4 CH LIVE
        </span>
      </div>

      {/* Hydrolix-adapted vertical bars on clean matte surface */}
      <div className="mt-5 grid grid-cols-4 gap-3">
        {channels.map((ch) => (
          <div key={ch.key} className="flex flex-col items-center">
            <span className="mb-2 font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
              {ch.displayValue}
            </span>

            <div className="relative flex h-36 w-full max-w-[56px] flex-col justify-end overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-[#27272A] dark:bg-[#18181B]">
              <div
                className={`relative flex w-full items-center justify-center rounded-lg border transition-all duration-300 ease-out ${
                  ch.isWarning
                    ? "border-[#F59E0B]/50 bg-[#F59E0B]/20 dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15"
                    : "border-[#2563EB]/35 bg-[#2563EB]/20 dark:border-[#3B82F6]/45 dark:bg-[#3B82F6]/20"
                }`}
                style={{ height: `${ch.fillPercent}%` }}
              >
                {/* Solid crisp top cap hairline */}
                <div
                  className={`absolute inset-x-0 top-0 h-1 rounded-t-lg ${
                    ch.isWarning
                      ? "bg-[#F59E0B]"
                      : "bg-[#2563EB] dark:bg-[#3B82F6]"
                  }`}
                />
                {ch.isWarning && (
                  <span
                    title="Melewati ambang normal"
                    className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F59E0B] text-[#09090B]"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            </div>

            <span className="mt-2 text-xs font-medium text-[#64748B] dark:text-[#A1A1AA]">
              {ch.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
