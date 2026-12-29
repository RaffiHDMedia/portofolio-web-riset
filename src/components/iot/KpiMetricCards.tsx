"use client";

import { Droplets, Sun, Thermometer, Zap } from "lucide-react";
import type { NodeState } from "./types";

interface KpiMetricCardsProps {
  node: NodeState;
}

export function KpiMetricCards({ node }: KpiMetricCardsProps) {
  const { sensors, previousSensors, actuators, threshold } = node;

  const tempDelta = sensors.temperature - previousSensors.temperature;
  const moistureDelta = sensors.soilMoisture - previousSensors.soilMoisture;
  const activeRelayCount = Object.values(actuators).filter(
    (item) => item.isOn
  ).length;

  const isTempWarning = sensors.temperature >= 30.2;
  const isMoistureLow = sensors.soilMoisture < threshold.minMoisture;
  const isPowerHigh = sensors.powerDraw >= 185;

  return (
    <section
      id="iot-overview"
      aria-label="Ringkasan Sensor Utama"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* 1. Suhu Udara */}
      <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-4 transition-colors duration-150 hover:border-[#CBD5E1] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#3F3F46]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#3B82F6]">
              <Thermometer className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                Suhu Udara
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
                Sensor DHT22
              </div>
            </div>
          </div>
          <span
            className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              isTempWarning
                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400"
            }`}
          >
            {isTempWarning ? "TINGGI" : "NORMAL"}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
              {sensors.temperature.toFixed(1)}
            </span>
            <span className="text-sm font-medium text-[#64748B] dark:text-[#A1A1AA]">
              °C
            </span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
            {tempDelta >= 0 ? "+" : ""}
            {tempDelta.toFixed(1)}°C
          </span>
        </div>
      </div>

      {/* 2. Kelembapan Tanah */}
      <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-4 transition-colors duration-150 hover:border-[#CBD5E1] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#3F3F46]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#3B82F6]">
              <Droplets className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                Kelembapan Tanah
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
                Probe Kapasitif
              </div>
            </div>
          </div>
          <span
            className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              isMoistureLow
                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400"
            }`}
          >
            {isMoistureLow ? "RENDAH" : "OPTIMAL"}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
              {sensors.soilMoisture.toFixed(1)}
            </span>
            <span className="text-sm font-medium text-[#64748B] dark:text-[#A1A1AA]">
              %
            </span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
            {moistureDelta >= 0 ? "+" : ""}
            {moistureDelta.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* 3. Intensitas Cahaya */}
      <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-4 transition-colors duration-150 hover:border-[#CBD5E1] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#3F3F46]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#3B82F6]">
              <Sun className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                Intensitas Cahaya
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
                Sensor BH1750
              </div>
            </div>
          </div>
          <span
            className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              actuators.growlight.isOn
                ? "border-blue-200 bg-blue-50 text-[#2563EB] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/10 dark:text-[#60A5FA]"
                : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]"
            }`}
          >
            {actuators.growlight.isOn ? "LED ON" : "AMBIENT"}
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
              {sensors.lightIntensity.toLocaleString("id-ID")}
            </span>
            <span className="text-sm font-medium text-[#64748B] dark:text-[#A1A1AA]">
              lux
            </span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
            {(sensors.lightIntensity / 1000).toFixed(1)} klx
          </span>
        </div>
      </div>

      {/* 4. Konsumsi Daya */}
      <div className="rounded-[14px] border border-[#E2E8F0] bg-white p-4 transition-colors duration-150 hover:border-[#CBD5E1] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#3F3F46]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#3B82F6]">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                Konsumsi Daya
              </div>
              <div className="text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
                INA219 DC Meter
              </div>
            </div>
          </div>
          <span
            className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              isPowerHigh
                ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400"
                : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]"
            }`}
          >
            {activeRelayCount}/4 RELAI
          </span>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
              {sensors.powerDraw}
            </span>
            <span className="text-sm font-medium text-[#64748B] dark:text-[#A1A1AA]">
              W
            </span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
            {(sensors.powerDraw / 24).toFixed(1)} A @24V
          </span>
        </div>
      </div>
    </section>
  );
}
