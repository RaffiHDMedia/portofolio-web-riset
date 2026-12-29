"use client";

import { useState } from "react";
import { Check, ChevronDown, Code2, Lock, Play } from "lucide-react";
import { LMS_MODULES } from "./mock-lms-data";
import {
  SOLID_PALETTE,
  TACTILE_SOLID,
  WHITE_CARD,
  solidBlockClass,
  type PaletteKey,
} from "./palette";
import type { ModuleProgressInfo } from "./use-lms-state";

interface ModuleAccordionSidebarProps {
  activeLessonId: string;
  completedLessonIds: string[];
  moduleProgressMap: Map<string, ModuleProgressInfo>;
  onSelectLesson: (lessonId: string) => void;
}

const MODULE_SOLID_KEY: Record<string, PaletteKey> = {
  "mod-1": "sky", // Algoritma Dasar -> #2563EB
  "mod-2": "coral", // Logika & Loop -> #F95738
  "mod-3": "mint", // HTML & CSS Layout -> #059669
  "mod-4": "pink", // JavaScript DOM -> #E11D74
};

export function ModuleAccordionSidebar({
  activeLessonId,
  completedLessonIds,
  moduleProgressMap,
  onSelectLesson,
}: ModuleAccordionSidebarProps) {
  const activeModId =
    LMS_MODULES.find((m) => m.lessons.some((l) => l.id === activeLessonId))
      ?.id ?? "mod-2";

  const [openModuleId, setOpenModuleId] = useState<string | null>(activeModId);
  const completedSet = new Set(completedLessonIds);

  const toggleModule = (modId: string) => {
    setOpenModuleId((prev) => (prev === modId ? null : modId));
  };

  return (
    <aside className="space-y-3">
      {LMS_MODULES.map((mod) => {
        const key = MODULE_SOLID_KEY[mod.id] ?? "sky";
        const solidTone = SOLID_PALETTE[key];
        const info = moduleProgressMap.get(mod.id);
        const pct = info?.progressPct ?? 0;
        const isCompleted = info?.isCompleted ?? false;
        const isLocked = info?.isLocked ?? false;
        const isExpanded = !isLocked && openModuleId === mod.id;

        const r = 15;
        const circ = 2 * Math.PI * r;
        const dashOffset = circ * (1 - pct / 100);

        /* Expanded module = Clean Pure White Solid #FFFFFF card without colored outline;
           Collapsed / Locked module = Full Bold Solid Color Block (#2563EB / #F95738 / #059669 / #E11D74) */
        const cardStyle = isExpanded
          ? WHITE_CARD
          : solidBlockClass(key, !isLocked);

        return (
          <div
            key={mod.id}
            className={`overflow-hidden rounded-3xl ${cardStyle}`}
          >
            <button
              type="button"
              disabled={isLocked}
              onClick={() => toggleModule(mod.id)}
              className={`flex w-full items-center justify-between gap-3 px-4 py-4 text-left ${
                isLocked ? "cursor-not-allowed" : "cursor-pointer"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                {isLocked ? (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white">
                    <Lock className="h-4 w-4" />
                  </span>
                ) : isCompleted ? (
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      isExpanded
                        ? `${solidTone.block}`
                        : "bg-white/20 text-white"
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[3]" />
                  </span>
                ) : (
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                    <svg viewBox="0 0 38 38" className="h-full w-full -rotate-90">
                      <circle
                        cx="19"
                        cy="19"
                        r={r}
                        fill="none"
                        stroke="currentColor"
                        className={
                          isExpanded
                            ? "text-[#EAE4D9] dark:text-[#393263]"
                            : "text-white/25"
                        }
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="19"
                        cy="19"
                        r={r}
                        fill="none"
                        stroke={isExpanded ? solidTone.hex : "#FFFFFF"}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={dashOffset}
                      />
                    </svg>
                    <span
                      className={`absolute font-mono text-[10px] font-extrabold tabular-nums ${
                        isExpanded
                          ? "text-[#231E3E] dark:text-white"
                          : "text-white"
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                )}

                <span
                  className={`truncate text-[15px] font-extrabold ${
                    isExpanded
                      ? "text-[#231E3E] dark:text-white"
                      : "text-white"
                  }`}
                >
                  {mod.title}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    isExpanded
                      ? "text-[#6E6556] dark:text-[#C8C3E6]"
                      : "text-white/85"
                  }`}
                >
                  {mod.estimatedMinutes} mnt
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    isExpanded
                      ? "rotate-180 text-[#231E3E] dark:text-white"
                      : "text-white"
                  }`}
                />
              </div>
            </button>

            {isExpanded && (
              <div className="px-3 pb-3.5">
                <div className="space-y-2 rounded-2xl bg-[#FBF6EE] p-2 dark:bg-[#1A1633]">
                  {mod.lessons.map((lesson) => {
                    const isActive = lesson.id === activeLessonId;
                    const isDone = completedSet.has(lesson.id);

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onSelectLesson(lesson.id)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl px-3 py-3 text-left ${
                          isActive
                            ? `${TACTILE_SOLID} border-b-[#120F24] bg-[#231E3E] text-white dark:border-b-[#D49B00] dark:bg-[#FFCA40] dark:text-[#231E3E]`
                            : "bg-[#F5F0E6] text-[#231E3E] transition-colors hover:bg-[#EAE4D9] dark:bg-[#2B254A] dark:text-white dark:hover:bg-[#352E59]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                              isActive
                                ? "bg-[#FFCA40] text-[#231E3E] dark:bg-[#231E3E] dark:text-[#FFCA40]"
                                : "bg-white text-[#231E3E] dark:bg-[#231E3E] dark:text-white"
                            }`}
                          >
                            {isActive ? (
                              <Code2 className="h-3.5 w-3.5" />
                            ) : (
                              <Play className="h-3.5 w-3.5" />
                            )}
                            {isDone && !isActive && (
                              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563EB] text-white">
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                            )}
                          </span>

                          <span className="truncate text-[13px] font-bold">
                            {lesson.title}
                          </span>
                        </div>

                        <span
                          className={`shrink-0 font-mono text-[11px] font-bold tabular-nums ${
                            isActive
                              ? "text-[#FFCA40] dark:text-[#231E3E]"
                              : "text-[#6E6556] dark:text-[#C8C3E6]"
                          }`}
                        >
                          {lesson.durationLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </aside>
  );
}
