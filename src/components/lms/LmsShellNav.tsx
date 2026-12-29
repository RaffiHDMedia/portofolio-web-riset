"use client";

import {
  BookOpen,
  ClipboardCheck,
  Code2,
  Flame,
  Moon,
  Sun,
  Trophy,
  Zap,
} from "lucide-react";
import { LMS_DEMO_CONFIG } from "./config";
import {
  INDIGO_ACTIVE,
  TACTILE_SOLID,
  TILE_3D_STATIC,
  WHITE_CARD,
  solidBlockClass,
} from "./palette";
import { PlayfulAvatar } from "./PlayfulAvatar";
import type { LmsTabId, XpFloatBurst } from "./types";

interface LmsShellNavProps {
  activeTab: LmsTabId;
  onSelectTab: (tab: LmsTabId) => void;
  onJumpToSimulator: () => void;
  xp: number;
  xpPulseActive: boolean;
  xpBursts: XpFloatBurst[];
  streakDays: number;
  isDark: boolean;
  onToggleTheme: () => void;
}

const TOP_TABS: { id: LmsTabId; label: string }[] = [
  { id: "belajar", label: "Belajar" },
  { id: "kuis", label: "Kuis" },
  { id: "peringkat", label: "Peringkat" },
];

export function LmsTopPillBar({
  activeTab,
  onSelectTab,
  xp,
  xpPulseActive,
  xpBursts,
  streakDays,
  isDark,
  onToggleTheme,
}: Omit<LmsShellNavProps, "onJumpToSimulator">) {
  const { studentProfile } = LMS_DEMO_CONFIG;

  return (
    <header className="lms-no-print sticky top-0 z-30 bg-[#FBF6EE]/95 px-4 pt-4 pb-3 transition-colors sm:px-6 lg:px-8 dark:bg-[#16132B]/95">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-between gap-3 md:contents">
          {/* Deep Indigo solid squircle logo */}
          <button
            type="button"
            onClick={() => onSelectTab("belajar")}
            className="flex cursor-pointer items-center gap-2.5"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-2xl border-b-[#120F24] bg-[#231E3E] text-[#FFCA40] dark:border-b-[#D49B00] dark:bg-[#FFCA40] dark:text-[#231E3E] ${TACTILE_SOLID}`}
            >
              <Code2 className="h-5 w-5" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-[#231E3E] dark:text-white">
              {LMS_DEMO_CONFIG.appName}
            </span>
          </button>

          {/* Center 3-tab solid pill dock (desktop) */}
          <nav
            aria-label="Navigasi utama"
            className={`hidden items-center gap-1 rounded-full p-1.5 md:flex ${WHITE_CARD}`}
          >
            {TOP_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`cursor-pointer rounded-full px-6 py-2 text-sm font-bold transition-all duration-150 ${
                    isActive
                      ? INDIGO_ACTIVE
                      : "text-[#5C5470] hover:bg-[#F5F0E6] hover:text-[#231E3E] dark:text-[#C8C3E6] dark:hover:bg-[#2F2852] dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Solid XP pill with floating +XP reward animation + theme + playful SVG avatar */}
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => onSelectTab("peringkat")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-extrabold tabular-nums ${solidBlockClass(
                  "yellow"
                )} ${xpPulseActive ? "scale-105" : ""}`}
              >
                <Zap className="h-3.5 w-3.5 fill-current" />
                <span>{xp.toLocaleString("id-ID")} XP</span>
              </button>

              {xpBursts.map((burst) => (
                <span
                  key={burst.id}
                  aria-hidden="true"
                  className="lms-xp-float pointer-events-none absolute -bottom-1.5 left-1/2 z-50 whitespace-nowrap rounded-full border-0 border-b-[3px] border-b-[#064E3B] bg-[#059669] px-2.5 py-0.5 font-mono text-xs font-extrabold text-white"
                >
                  +{burst.amount} XP
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Ganti tema"
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full lg:hidden ${TACTILE_SOLID} border-b-[#DDD4C0] bg-white text-[#231E3E] dark:border-b-[#120F24] dark:bg-[#231E3E] dark:text-[#FFCA40]`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div
              title={`${studentProfile.name} • Streak ${streakDays} hari`}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full border-b-[#1E3A8A] bg-[#2563EB] ${TILE_3D_STATIC}`}
            >
              <PlayfulAvatar
                studentId={studentProfile.id}
                sizeClass="h-full w-full"
                roundedClass="rounded-full"
              />
              <span className="absolute -right-1 -bottom-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#F95738] px-1 font-mono text-[9px] font-bold text-white">
                {streakDays}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile tab dock */}
        <nav
          aria-label="Navigasi mobile"
          className={`grid grid-cols-3 gap-1 rounded-full p-1 md:hidden ${WHITE_CARD}`}
        >
          {TOP_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`cursor-pointer rounded-full py-2 text-xs font-bold transition-colors ${
                  isActive
                    ? INDIGO_ACTIVE
                    : "text-[#5C5470] dark:text-[#C8C3E6]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

export function LmsSlimIconRail({
  activeTab,
  onSelectTab,
  onJumpToSimulator,
  streakDays,
  isDark,
  onToggleTheme,
}: Omit<LmsShellNavProps, "xp" | "xpPulseActive" | "xpBursts">) {
  const railButtons: {
    id: string;
    label: string;
    icon: typeof BookOpen;
    active: boolean;
    hoverCls: string;
    onClick: () => void;
  }[] = [
    {
      id: "belajar",
      label: "Belajar",
      icon: BookOpen,
      active: activeTab === "belajar",
      hoverCls: "hover:bg-[#2563EB] hover:text-white",
      onClick: () => onSelectTab("belajar"),
    },
    {
      id: "latihan",
      label: "Susun Blok",
      icon: Code2,
      active: false,
      hoverCls: "hover:bg-[#F95738] hover:text-white",
      onClick: onJumpToSimulator,
    },
    {
      id: "kuis",
      label: "Kuis",
      icon: ClipboardCheck,
      active: activeTab === "kuis",
      hoverCls: "hover:bg-[#6D28D9] hover:text-white",
      onClick: () => onSelectTab("kuis"),
    },
    {
      id: "peringkat",
      label: "Peringkat",
      icon: Trophy,
      active: activeTab === "peringkat",
      hoverCls: "hover:bg-[#FFCA40] hover:text-[#231E3E]",
      onClick: () => onSelectTab("peringkat"),
    },
  ];

  return (
    <aside className="lms-no-print hidden lg:flex lg:w-14 lg:shrink-0 lg:flex-col lg:items-center lg:justify-between lg:py-2">
      <div
        className={`flex flex-col items-center gap-2 rounded-full p-1.5 ${WHITE_CARD}`}
      >
        {railButtons.map((btn) => {
          const Icon = btn.icon;
          return (
            <button
              key={btn.id}
              type="button"
              title={btn.label}
              aria-label={btn.label}
              onClick={btn.onClick}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-150 ${
                btn.active
                  ? INDIGO_ACTIVE
                  : `bg-[#F5F0E6] text-[#231E3E] ${btn.hoverCls} dark:bg-[#2F2852] dark:text-[#E2DDF7]`
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
            </button>
          );
        })}

        <div
          title={`Streak ${streakDays} hari`}
          className="mt-1 flex h-10 w-10 flex-col items-center justify-center rounded-full bg-[#F95738] text-white"
        >
          <Flame className="h-3.5 w-3.5 fill-current" />
          <span className="font-mono text-[9px] font-extrabold leading-none">
            {streakDays}
          </span>
        </div>
      </div>

      {/* Sun / Moon capsule */}
      <div
        className={`mt-6 flex flex-col items-center gap-1 rounded-full p-1.5 ${WHITE_CARD}`}
      >
        <button
          type="button"
          onClick={() => isDark && onToggleTheme()}
          aria-label="Light Mode"
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
            !isDark
              ? "bg-[#FFCA40] text-[#231E3E]"
              : "text-[#C8C3E6] hover:text-white"
          }`}
        >
          <Sun className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => !isDark && onToggleTheme()}
          aria-label="Dark Mode"
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors ${
            isDark
              ? "bg-[#FFCA40] text-[#231E3E]"
              : "text-[#5C5470] hover:text-[#231E3E]"
          }`}
        >
          <Moon className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
