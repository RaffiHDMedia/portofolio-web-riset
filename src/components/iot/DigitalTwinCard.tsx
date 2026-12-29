"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  Box,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Unlock,
} from "lucide-react";
import type { ActuatorKey, NodeId, NodeState } from "./types";
import type { CameraPreset } from "./twin/types";

const DigitalTwinCanvas = dynamic(
  () =>
    import("./twin/DigitalTwinCanvas").then((mod) => mod.DigitalTwinCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F8FAFC] font-mono text-xs text-[#64748B] dark:bg-[#0D0D10] dark:text-[#A1A1AA]">
        <Box className="h-5 w-5 text-[#2563EB] dark:text-[#3B82F6]" />
        <span>Memuat scene CAD 3D Digital Twin...</span>
      </div>
    ),
  }
);

interface DigitalTwinCardProps {
  node: NodeState;
  activeNodeId: NodeId;
  isDark: boolean;
  onToggleActuator: (key: ActuatorKey, origin?: "panel" | "3d") => void;
}

const PRESET_OPTIONS: { id: CameraPreset; label: string }[] = [
  { id: "iso", label: "Isometrik" },
  { id: "top", label: "Atas" },
  { id: "pipe", label: "Fokus Pipa" },
];

const LEGEND_ITEMS: { key: ActuatorKey; shortLabel: string; activeColor: string }[] = [
  { key: "pump", shortLabel: "Pompa Irigasi", activeColor: "bg-[#2563EB] dark:bg-[#3B82F6]" },
  { key: "valve", shortLabel: "Valve Nutrisi", activeColor: "bg-[#10B981]" },
  { key: "exhaust", shortLabel: "Kipas Exhaust", activeColor: "bg-[#2563EB] dark:bg-[#3B82F6]" },
  { key: "growlight", shortLabel: "Lampu Growlight", activeColor: "bg-[#F59E0B]" },
];

export function DigitalTwinCard({
  node,
  activeNodeId,
  isDark,
  onToggleActuator,
}: DigitalTwinCardProps) {
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("iso");
  const [resetToken, setResetToken] = useState(0);
  const [zoomStepSignal, setZoomStepSignal] = useState<{
    dir: -1 | 1;
    seq: number;
  } | null>(null);
  const [scrollZoomEnabled, setScrollZoomEnabled] = useState(false);

  const handleResetCamera = () => {
    setCameraPreset("iso");
    setResetToken((prev) => prev + 1);
  };

  const triggerZoomStep = (dir: -1 | 1) => {
    setZoomStepSignal((prev) => ({ dir, seq: (prev?.seq ?? 0) + 1 }));
  };

  return (
    <section
      id="iot-digital-twin"
      aria-label="3D Digital Twin Live Hardware View"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113]"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#3B82F6]">
            <Box className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
                3D Digital Twin • Live Hardware View
              </h2>
              <span className="shrink-0 whitespace-nowrap rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#64748B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                {activeNodeId} • {node.name}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#A1A1AA]">
              Model CAD interaktif • Klik langsung komponen 3D untuk toggle relai
            </p>
          </div>
        </div>

        {/* Camera Preset Switcher + Reset Button */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Preset sudut kamera 3D"
            className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-[#27272A] dark:bg-[#18181B]"
          >
            {PRESET_OPTIONS.map((option) => {
              const isSelected = cameraPreset === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setCameraPreset(option.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                    isSelected
                      ? "border border-[#2563EB] bg-white font-semibold text-[#0F172A] dark:border-[#3B82F6] dark:bg-[#111113] dark:text-[#FAFAFA]"
                      : "border border-transparent text-[#64748B] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] transition-colors duration-150 hover:border-[#CBD5E1] hover:bg-[#F8FAFC] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:border-[#3F3F46]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#64748B] dark:text-[#A1A1AA]" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 3D Viewport Container */}
      <div className="relative mt-4 h-[360px] w-full overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#27272A] dark:bg-[#0D0D10] sm:h-[420px]">
        <DigitalTwinCanvas
          node={node}
          activeNodeId={activeNodeId}
          isDark={isDark}
          cameraPreset={cameraPreset}
          resetToken={resetToken}
          zoomStepSignal={zoomStepSignal}
          scrollZoomEnabled={scrollZoomEnabled}
          onToggleActuator={onToggleActuator}
        />

        {/* Top-left CAD viewport HUD tag */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white/95 px-2.5 py-1 font-mono text-[10px] font-medium text-[#64748B] dark:border-[#27272A] dark:bg-[#111113]/95 dark:text-[#A1A1AA]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
          <span>CAD LIVE SYNC</span>
          <span className="text-[#CBD5E1] dark:text-[#3F3F46]">•</span>
          <span>
            {activeNodeId === "NODE-01" ? "FOKUS GREENHOUSE" : "FOKUS SKID POMPA"}
          </span>
        </div>

        {/* Bottom-right safe Zoom Controls (prevents page-scroll hijack by default) */}
        <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScrollZoomEnabled((v) => !v)}
            title={
              scrollZoomEnabled
                ? "Scroll zoom aktif (klik untuk kunci agar tidak mengganggu scroll halaman)"
                : "Scroll zoom terkunci (klik untuk aktifkan scroll wheel zoom)"
            }
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10px] font-medium transition-colors duration-150 ${
              scrollZoomEnabled
                ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6] dark:bg-[#3B82F6]/15 dark:text-[#60A5FA]"
                : "border-[#E2E8F0] bg-white/95 text-[#64748B] hover:text-[#0F172A] dark:border-[#27272A] dark:bg-[#111113]/95 dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            }`}
          >
            {scrollZoomEnabled ? (
              <Unlock className="h-3 w-3" />
            ) : (
              <Lock className="h-3 w-3" />
            )}
            <span className="hidden sm:inline">
              {scrollZoomEnabled ? "Scroll Zoom ON" : "Scroll Zoom"}
            </span>
          </button>

          <div className="flex items-center overflow-hidden rounded-lg border border-[#E2E8F0] bg-white/95 dark:border-[#27272A] dark:bg-[#111113]/95">
            <button
              type="button"
              onClick={() => triggerZoomStep(1)}
              aria-label="Perbesar kamera 3D"
              className="flex h-8 w-8 items-center justify-center text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <span className="h-4 w-px bg-[#E2E8F0] dark:bg-[#27272A]" />
            <button
              type="button"
              onClick={() => triggerZoomStep(-1)}
              aria-label="Perkecil kamera 3D"
              className="flex h-8 w-8 items-center justify-center text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Status Legend Footer */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F5F9] pt-3 dark:border-[#27272A]">
        <div className="flex flex-wrap items-center gap-2">
          {LEGEND_ITEMS.map((item) => {
            const dev = node.actuators[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggleActuator(item.key, "3d")}
                className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1 text-xs transition-colors duration-150 ${
                  dev.isOn
                    ? "border-[#CBD5E1] bg-[#F8FAFC] font-medium text-[#0F172A] hover:border-[#2563EB] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:border-[#3B82F6]"
                    : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#3F3F46] dark:hover:text-[#FAFAFA]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    dev.isOn
                      ? item.activeColor
                      : "bg-[#CBD5E1] dark:bg-[#3F3F46]"
                  }`}
                />
                <span>{item.shortLabel}</span>
                <span className="font-mono text-[10px] font-semibold">
                  {dev.isOn ? "ON" : "OFF"}
                </span>
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] text-[#64748B] dark:text-[#A1A1AA]">
          Seret untuk putar • Hover objek untuk inspeksi
        </span>
      </div>
    </section>
  );
}
