"use client";

import {
  Activity,
  Box,
  Cpu,
  LayoutDashboard,
  Radio,
  Sliders,
  Terminal,
  Wifi,
  X,
} from "lucide-react";
import type { NodeId, NodeState } from "./types";

interface IotSidebarProps {
  nodes: Record<NodeId, NodeState>;
  activeNodeId: NodeId;
  onSelectNode: (id: NodeId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NODE_ORDER: NodeId[] = ["NODE-01", "NODE-02"];

export function IotSidebar({
  nodes,
  activeNodeId,
  onSelectNode,
  mobileOpen,
  onCloseMobile,
}: IotSidebarProps) {
  const activeNode = nodes[activeNodeId];

  const scrollToSection = (sectionId: string) => {
    onCloseMobile();
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5 transition-colors duration-150 dark:bg-[#111113]">
      <div className="space-y-6">
        {/* Brand mark */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white dark:bg-[#3B82F6]">
              <Radio className="h-4 w-4" strokeWidth={2.2} />
            </div>
            <div>
              <div className="text-[15px] font-bold leading-tight tracking-tight text-[#0F172A] dark:text-[#FAFAFA]">
                AgroNode
              </div>
              <div className="font-mono text-[10px] font-medium tracking-wide text-[#64748B] dark:text-[#A1A1AA]">
                ESP32 TELEMETRY
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup navigasi"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Overview shortcuts */}
        <div>
          <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            Overview
          </div>
          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => scrollToSection("iot-overview")}
              className="flex w-full items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-left text-sm font-semibold text-[#0F172A] transition-colors duration-150 hover:border-[#CBD5E1] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:border-[#3F3F46]"
            >
              <LayoutDashboard className="h-4 w-4 text-[#2563EB] dark:text-[#3B82F6]" />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("iot-digital-twin")}
              className="flex w-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-2 text-left text-sm font-medium text-[#64748B] transition-colors duration-150 hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
            >
              <Box className="h-4 w-4" />
              <span>3D Digital Twin</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("iot-control-panel")}
              className="flex w-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-2 text-left text-sm font-medium text-[#64748B] transition-colors duration-150 hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
            >
              <Sliders className="h-4 w-4" />
              <span>Kontrol Perangkat</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("iot-event-log")}
              className="flex w-full items-center gap-2.5 rounded-xl border border-transparent px-3 py-2 text-left text-sm font-medium text-[#64748B] transition-colors duration-150 hover:bg-[#F8FAFC] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
            >
              <Terminal className="h-4 w-4" />
              <span>Event Log</span>
            </button>
          </nav>
        </div>

        {/* ESP32 Nodes tree (Neuroxy style) */}
        <div>
          <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#A1A1AA]">
            Manajemen Node
          </div>
          <div className="px-2 py-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
              <Cpu className="h-3.5 w-3.5 text-[#64748B] dark:text-[#A1A1AA]" />
              <span>Smart Greenhouse</span>
            </div>

            <div className="mt-2 ml-1.5 space-y-1.5 border-l border-[#E2E8F0] pl-3 dark:border-[#27272A]">
              {NODE_ORDER.map((nodeId) => {
                const node = nodes[nodeId];
                const isActive = nodeId === activeNodeId;
                const isMoistureLow =
                  node.sensors.soilMoisture < node.threshold.minMoisture;

                return (
                  <button
                    key={nodeId}
                    type="button"
                    onClick={() => {
                      onSelectNode(nodeId);
                      onCloseMobile();
                    }}
                    className={`group flex w-full flex-col rounded-xl border px-2.5 py-2 text-left transition-colors duration-150 ${
                      isActive
                        ? "border-[#2563EB] bg-[#EFF6FF]/70 dark:border-[#3B82F6] dark:bg-[#3B82F6]/10"
                        : "border-transparent hover:border-[#E2E8F0] hover:bg-[#F8FAFC] dark:hover:border-[#27272A] dark:hover:bg-[#18181B]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            isActive
                              ? "bg-[#2563EB] dark:bg-[#3B82F6]"
                              : isMoistureLow
                              ? "bg-[#F59E0B]"
                              : "bg-[#10B981]"
                          }`}
                        />
                        <span
                          className={`truncate font-mono text-xs font-semibold ${
                            isActive
                              ? "text-[#1D4ED8] dark:text-[#60A5FA]"
                              : "text-[#0F172A] dark:text-[#FAFAFA]"
                          }`}
                        >
                          {node.id}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-medium tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
                        {node.sensors.soilMoisture.toFixed(0)}%
                      </span>
                    </div>
                    <span className="mt-0.5 truncate pl-4 text-xs font-medium text-[#64748B] dark:text-[#A1A1AA]">
                      {node.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom ESP32 Hardware Diagnostics Card */}
      <div className="mt-6 rounded-[14px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-[#27272A] dark:bg-[#18181B]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#0F172A] dark:text-[#FAFAFA]">
            Status Perangkat
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            ONLINE
          </span>
        </div>

        <dl className="mt-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <dt className="text-[#64748B] dark:text-[#A1A1AA]">MCU</dt>
            <dd className="font-mono font-medium text-[#0F172A] dark:text-[#FAFAFA]">
              {activeNode.hardware.mcu}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-[#64748B] dark:text-[#A1A1AA]">IP Lokal</dt>
            <dd className="font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
              {activeNode.hardware.ip}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-1 text-[#64748B] dark:text-[#A1A1AA]">
              <Wifi className="h-3 w-3" />
              <span>RSSI</span>
            </dt>
            <dd className="font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
              {activeNode.hardware.rssiDbm} dBm
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="flex items-center gap-1 text-[#64748B] dark:text-[#A1A1AA]">
              <Activity className="h-3 w-3" />
              <span>Uptime</span>
            </dt>
            <dd className="font-mono tabular-nums text-[#0F172A] dark:text-[#FAFAFA]">
              {activeNode.hardware.uptimeHours.toLocaleString("id-ID")} jam
            </dd>
          </div>
        </dl>

        <div className="mt-3 truncate border-t border-[#E2E8F0] pt-2.5 font-mono text-[10px] text-[#64748B] dark:border-[#27272A] dark:text-[#A1A1AA]">
          FW {activeNode.hardware.firmware}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block lg:w-[244px] lg:shrink-0 lg:border-r lg:border-[#E2E8F0] lg:bg-white dark:lg:border-[#27272A] dark:lg:bg-[#111113]">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Node IoT"
        >
          <div
            className="fixed inset-0 bg-[#09090B]/55 transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full w-[264px] max-w-[85vw] border-r border-[#E2E8F0] bg-white dark:border-[#27272A] dark:bg-[#111113]">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
