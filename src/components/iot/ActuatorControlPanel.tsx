"use client";

import {
  Clock,
  Droplets,
  Fan,
  FlaskConical,
  Lightbulb,
  Sliders,
} from "lucide-react";
import type {
  ActuatorDevice,
  ActuatorKey,
  AutoThresholdConfig,
  NodeState,
} from "./types";

interface ActuatorControlPanelProps {
  node: NodeState;
  isDark: boolean;
  onSelectActuator: (key: ActuatorKey) => void;
  onToggleActuator: (key: ActuatorKey) => void;
  onUpdateThreshold: (
    patch: Partial<AutoThresholdConfig>,
    shouldLog?: boolean
  ) => void;
  onUpdateActuatorTimer: (
    key: ActuatorKey,
    patch: Partial<Pick<ActuatorDevice, "autoOffEnabled" | "autoOffDurationSec">>
  ) => void;
}

const ACTUATOR_ORDER: ActuatorKey[] = ["pump", "growlight", "exhaust", "valve"];

const TIMER_PRESETS = [
  { label: "15 dtk", sec: 15 },
  { label: "30 dtk", sec: 30 },
  { label: "60 dtk", sec: 60 },
  { label: "2 mnt", sec: 120 },
];

function ActuatorIcon({ actuatorKey }: { actuatorKey: ActuatorKey }) {
  switch (actuatorKey) {
    case "pump":
      return <Droplets className="h-4 w-4" />;
    case "growlight":
      return <Lightbulb className="h-4 w-4" />;
    case "exhaust":
      return <Fan className="h-4 w-4" />;
    case "valve":
      return <FlaskConical className="h-4 w-4" />;
  }
}

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ActuatorControlPanel({
  node,
  isDark,
  onSelectActuator,
  onToggleActuator,
  onUpdateThreshold,
  onUpdateActuatorTimer,
}: ActuatorControlPanelProps) {
  const selectedDevice = node.actuators[node.selectedActuator];
  const activeCount = ACTUATOR_ORDER.filter(
    (key) => node.actuators[key].isOn
  ).length;

  const sliderProgress = ((node.threshold.minMoisture - 25) / (80 - 25)) * 100;
  const sliderFill = isDark ? "#3B82F6" : "#2563EB";
  const sliderTrack = isDark ? "#27272A" : "#E2E8F0";

  return (
    <section
      id="iot-control-panel"
      aria-label="Panel Kontrol Perangkat IoT"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
            Panel Kontrol Perangkat
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#A1A1AA]">
            Sakelar relai ESP32 • Sinkron dua arah dengan model 3D Digital Twin
          </p>
        </div>

        <span className="shrink-0 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#0F172A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
          {activeCount}/4 AKTIF
        </span>
      </div>

      {/* 4 Interactive Actuator Cards (Control Panel reference adaptation) */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACTUATOR_ORDER.map((key) => {
          const dev = node.actuators[key];
          const isSelected = node.selectedActuator === key;

          return (
            <div
              key={key}
              role="button"
              tabIndex={0}
              onClick={() => onSelectActuator(key)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectActuator(key);
                }
              }}
              className={`group flex cursor-pointer flex-col justify-between rounded-[14px] border p-3.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#3B82F6] ${
                isSelected
                  ? "border-[#2563EB] bg-[#EFF6FF]/35 dark:border-[#3B82F6] dark:bg-[#3B82F6]/10"
                  : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] dark:border-[#27272A] dark:bg-[#18181B]/60 dark:hover:border-[#3F3F46]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-150 ${
                      dev.isOn
                        ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] dark:border-[#3B82F6]/40 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                    }`}
                  >
                    <ActuatorIcon actuatorKey={key} />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                      {dev.name}
                    </div>
                    <div className="truncate text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
                      {dev.shortDesc}
                    </div>
                  </div>
                </div>

                {/* High-contrast ON / OFF Badge Button */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={dev.isOn}
                  aria-label={`Ubah status ${dev.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleActuator(key);
                  }}
                  className={`shrink-0 rounded-full px-3 py-1 font-mono text-[11px] font-semibold tracking-wide transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#3B82F6] ${
                    dev.isOn
                      ? "bg-[#0F172A] text-white hover:bg-[#1E293B] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
                      : "border border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#71717A] dark:hover:border-[#3F3F46] dark:hover:text-[#FAFAFA]"
                  }`}
                >
                  {dev.isOn ? "ON" : "OFF"}
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-[11px] dark:border-[#27272A]">
                <span className="font-mono text-[#64748B] dark:text-[#A1A1AA]">
                  {dev.channel} • {dev.gpio}
                </span>
                <div className="flex items-center gap-2">
                  {dev.isOn && dev.remainingSec !== null && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]">
                      <Clock className="h-2.5 w-2.5" />
                      {formatCountdown(dev.remainingSec)}
                    </span>
                  )}
                  <span className="font-mono font-medium tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
                    {dev.wattage} W
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Device Configuration + Auto-Threshold & Auto-Off Timer Panel */}
      <div className="mt-5 rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-[#27272A] dark:bg-[#18181B]">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Left: Auto-Threshold Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#2563EB] dark:text-[#3B82F6]" />
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                  Auto-Threshold Kelembapan
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={node.threshold.enabled}
                aria-label="Aktifkan mode Auto-Threshold"
                onClick={() =>
                  onUpdateThreshold(
                    { enabled: !node.threshold.enabled },
                    true
                  )
                }
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150 ${
                  node.threshold.enabled
                    ? "bg-[#0F172A] dark:bg-[#3B82F6]"
                    : "bg-[#CBD5E1] dark:bg-[#3F3F46]"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-150 ${
                    node.threshold.enabled ? "translate-x-4.5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#64748B] dark:text-[#A1A1AA]">
                  Batas Minimum Irigasi
                </span>
                <span className="rounded-md border border-blue-200 bg-[#EFF6FF] px-2 py-0.5 font-mono font-semibold tabular-nums text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]">
                  {node.threshold.minMoisture}%
                </span>
              </div>

              <div className="mt-3">
                <input
                  type="range"
                  min={25}
                  max={80}
                  step={1}
                  aria-label="Slider batas minimum kelembapan tanah"
                  value={node.threshold.minMoisture}
                  onChange={(e) =>
                    onUpdateThreshold(
                      { minMoisture: Number(e.target.value) },
                      false
                    )
                  }
                  onMouseUp={() => onUpdateThreshold({}, true)}
                  onTouchEnd={() => onUpdateThreshold({}, true)}
                  className="iot-slider w-full"
                  style={{
                    background: `linear-gradient(to right, ${sliderFill} 0%, ${sliderFill} ${sliderProgress}%, ${sliderTrack} ${sliderProgress}%, ${sliderTrack} 100%)`,
                  }}
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
                  <span>25% Kering</span>
                  <span>55%</span>
                  <span>80% Basah</span>
                </div>
              </div>

              <p className="mt-2.5 text-[11px] leading-relaxed text-[#64748B] dark:text-[#A1A1AA]">
                {node.threshold.enabled ? (
                  <>
                    Pompa otomatis{" "}
                    <strong className="text-[#0F172A] dark:text-[#FAFAFA]">
                      ON
                    </strong>{" "}
                    saat kelembapan &lt;{" "}
                    <span className="font-mono font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                      {node.threshold.minMoisture}%
                    </span>
                    , berhenti di{" "}
                    <span className="font-mono font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                      {Math.min(
                        92,
                        node.threshold.minMoisture + node.threshold.hysteresis
                      )}
                      %
                    </span>
                    .
                  </>
                ) : (
                  "Mode otomatis nonaktif. Pompa hanya dikendalikan melalui sakelar manual."
                )}
              </p>
            </div>
          </div>

          {/* Right: Selected Actuator Auto-Off Timer */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#3B82F6]" />
                <span className="truncate text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
                  Auto-Off • {selectedDevice.name}
                </span>
              </div>
              <span className="shrink-0 whitespace-nowrap font-mono text-[10px] text-[#64748B] dark:text-[#A1A1AA]">
                {selectedDevice.gpio}
              </span>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5 dark:border-[#27272A] dark:bg-[#111113]">
              <div className="flex items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-[#FAFAFA]">
                  <input
                    type="checkbox"
                    checked={selectedDevice.autoOffEnabled}
                    onChange={(e) =>
                      onUpdateActuatorTimer(selectedDevice.key, {
                        autoOffEnabled: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-[#CBD5E1] accent-[#2563EB] dark:border-[#3F3F46] dark:accent-[#3B82F6]"
                  />
                  <span>Aktifkan auto-off otomatis</span>
                </label>

                <span
                  className={`shrink-0 whitespace-nowrap font-mono text-[11px] font-semibold tabular-nums ${
                    selectedDevice.remainingSec !== null
                      ? "text-[#2563EB] dark:text-[#60A5FA]"
                      : "text-[#64748B] dark:text-[#A1A1AA]"
                  }`}
                >
                  {selectedDevice.remainingSec !== null
                    ? formatCountdown(selectedDevice.remainingSec)
                    : `${selectedDevice.autoOffDurationSec} dtk`}
                </span>
              </div>

              {/* Preset quick buttons */}
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {TIMER_PRESETS.map((preset) => {
                  const isActivePreset =
                    selectedDevice.autoOffDurationSec === preset.sec;
                  return (
                    <button
                      key={preset.sec}
                      type="button"
                      disabled={!selectedDevice.autoOffEnabled}
                      onClick={() =>
                        onUpdateActuatorTimer(selectedDevice.key, {
                          autoOffDurationSec: preset.sec,
                        })
                      }
                      className={`rounded-lg border py-1.5 font-mono text-[11px] font-medium tabular-nums transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${
                        isActivePreset
                          ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8] dark:border-[#3B82F6] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:border-[#3F3F46] dark:hover:text-[#FAFAFA]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
                <span>
                  Status:{" "}
                  <strong className="text-[#0F172A] dark:text-[#FAFAFA]">
                    {selectedDevice.isOn ? "Sedang Berjalan" : "Siaga"}
                  </strong>
                </span>
                <span className="font-mono tabular-nums">
                  Beban {selectedDevice.wattage} W
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
