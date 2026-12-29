"use client";

import { Menu, Moon, Radio, Sun } from "lucide-react";
import type { NodeId, NodeState } from "./types";

interface IotTopbarProps {
  nodes: Record<NodeId, NodeState>;
  activeNodeId: NodeId;
  secondsSinceSync: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onSelectNode: (id: NodeId) => void;
  onOpenMobileMenu: () => void;
}

const NODE_ORDER: NodeId[] = ["NODE-01", "NODE-02"];

export function IotTopbar({
  nodes,
  activeNodeId,
  secondsSinceSync,
  isDark,
  onToggleTheme,
  onSelectNode,
  onOpenMobileMenu,
}: IotTopbarProps) {
  const activeNode = nodes[activeNodeId];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white transition-colors duration-150 dark:border-[#27272A] dark:bg-[#111113]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Mobile menu + active node heading */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu sidebar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] transition-colors duration-150 hover:bg-[#F8FAFC] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:border-[#3F3F46] lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-bold tracking-tight text-[#0F172A] dark:text-[#FAFAFA] sm:text-lg">
                Smart Greenhouse &amp; Irigasi
              </h1>
              <span className="hidden rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#64748B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] sm:inline-block">
                {activeNode.id}
              </span>
            </div>
            <p className="truncate font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
              Sinkronisasi {secondsSinceSync}d lalu, {activeNode.lastUpdated} •{" "}
              <span className="font-sans">{activeNode.subtitle}</span>
            </p>
          </div>
        </div>

        {/* Center: Industrial Monitoring-inspired Node Tab Switcher */}
        <div
          role="tablist"
          aria-label="Pilih Node Lokasi"
          className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-[#27272A] dark:bg-[#18181B]"
        >
          {NODE_ORDER.map((nodeId) => {
            const node = nodes[nodeId];
            const isSelected = nodeId === activeNodeId;
            return (
              <button
                key={nodeId}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectNode(nodeId)}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  isSelected
                    ? "border border-[#2563EB] bg-white font-semibold text-[#0F172A] dark:border-[#3B82F6] dark:bg-[#111113] dark:text-[#FAFAFA]"
                    : "border border-transparent text-[#64748B] hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSelected
                      ? "bg-[#2563EB] dark:bg-[#3B82F6]"
                      : "bg-[#10B981]"
                  }`}
                />
                <span className="font-mono text-[11px] font-semibold">
                  {node.code}
                </span>
                <span className="hidden text-[#CBD5E1] dark:text-[#3F3F46] sm:inline">
                  —
                </span>
                <span className="truncate">{node.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right: MQTT Live badge + Matte Dark Engineering Theme Toggle */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 dark:border-[#27272A] dark:bg-[#18181B] xl:flex">
            <Radio className="h-3.5 w-3.5 text-[#10B981]" />
            <span className="text-xs font-medium text-[#0F172A] dark:text-[#FAFAFA]">
              MQTT Live
            </span>
            <span className="text-[#CBD5E1] dark:text-[#3F3F46]">|</span>
            <span className="font-mono text-xs font-medium tabular-nums text-[#64748B] dark:text-[#A1A1AA]">
              {activeNode.hardware.pingMs} ms
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              isDark ? "Beralih ke Light Mode" : "Beralih ke Dark Mode"
            }
            title={isDark ? "Light Mode" : "Matte Dark Mode"}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-[#0F172A] transition-colors duration-150 hover:border-[#CBD5E1] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:border-[#3F3F46] dark:hover:bg-[#27272A]/60 dark:focus-visible:outline-[#3B82F6]"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span className="hidden font-mono text-[11px] sm:inline">
                  Light
                </span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#64748B]" />
                <span className="hidden font-mono text-[11px] sm:inline">
                  Dark
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
