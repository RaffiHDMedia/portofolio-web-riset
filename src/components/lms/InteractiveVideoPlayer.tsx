"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import { LMS_DEMO_CONFIG } from "./config";
import { formatSeconds } from "./lms-utils";
import {
  INDIGO_ACTIVE,
  TACTILE_SOLID,
  TILE_3D_STATIC,
  solidBlockClass,
} from "./palette";
import type { LmsLesson } from "./types";

interface InteractiveVideoPlayerProps {
  lesson: LmsLesson;
  isCompleted: boolean;
  onMarkComplete: (lessonId: string) => void;
}

export function InteractiveVideoPlayer({
  lesson,
  isCompleted,
  onMarkComplete,
}: InteractiveVideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentSec((prev) => {
        if (prev + 1 >= lesson.durationSec) {
          setIsPlaying(false);
          return lesson.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, lesson.durationSec]);

  const activeChapterIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < lesson.chapters.length; i += 1) {
      if (currentSec >= lesson.chapters[i].startSec) idx = i;
    }
    return idx;
  }, [currentSec, lesson.chapters]);

  const activeChapter = lesson.chapters[activeChapterIndex] ?? lesson.chapters[0];
  const progressPct = Math.min(
    100,
    Math.round((currentSec / Math.max(1, lesson.durationSec)) * 100)
  );

  const dynamicHighlightLine = useMemo(() => {
    const count = activeChapter.codeLines.length;
    if (!isPlaying || count <= 1) return activeChapter.highlightLine;
    const elapsed = Math.max(0, currentSec - activeChapter.startSec);
    return (activeChapter.highlightLine + Math.floor(elapsed / 3)) % count;
  }, [activeChapter, currentSec, isPlaying]);

  const handleTogglePlay = () => {
    if (currentSec >= lesson.durationSec) {
      setCurrentSec(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handleScrub = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width))
    );
    setCurrentSec(Math.round(ratio * lesson.durationSec));
  };

  return (
    <section className="space-y-3">
      {/* Deep Indigo solid canvas without side outlines */}
      <div
        className={`relative overflow-hidden rounded-3xl border-b-[#120F24] bg-[#231E3E] text-white dark:bg-[#2B254A] ${TILE_3D_STATIC}`}
      >
        <div className="flex items-center justify-between gap-2 px-5 pt-4 sm:px-6 sm:pt-5">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#FFCA40] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#231E3E]">
              {activeChapter.label}
            </span>
            <span className="text-xs font-semibold text-[#F0ECFF] sm:text-sm">
              {activeChapter.title}
            </span>
          </div>

          {isCompleted ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-3 py-1 text-[11px] font-bold text-white">
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              Selesai
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onMarkComplete(lesson.id)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${solidBlockClass(
                "mint"
              )}`}
            >
              <Check className="h-3.5 w-3.5" />
              <span>
                Tandai Selesai (+{LMS_DEMO_CONFIG.xpRewards.lessonComplete} XP)
              </span>
            </button>
          )}
        </div>

        <div className="px-5 py-6 sm:px-7 sm:py-8">
          <div className="lms-scroll overflow-x-auto rounded-2xl bg-[#171330] p-4 font-mono text-xs leading-relaxed sm:p-5 sm:text-[13px]">
            {activeChapter.codeLines.map((line, idx) => {
              const isFocused = idx === dynamicHighlightLine;
              return (
                <div
                  key={`${activeChapter.id}-${idx}`}
                  className={`flex items-start gap-3 rounded-xl px-3 py-1.5 transition-colors duration-150 ${
                    isFocused
                      ? "bg-[#2F2852] text-[#FFCA40]"
                      : "text-[#C5BFE3]"
                  }`}
                >
                  <span className="w-4 shrink-0 select-none text-right tabular-nums text-[#776FA3]">
                    {idx + 1}
                  </span>
                  <code className="whitespace-pre">{line}</code>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs font-medium text-[#E4DEFF] sm:text-sm">
            {activeChapter.caption}
          </p>
        </div>

        <div className="mx-3 mb-3 flex items-center gap-3 rounded-2xl bg-black/30 px-3.5 py-2.5 sm:mx-4 sm:mb-4">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? "Jeda" : "Putar"}
            className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full ${solidBlockClass(
              "yellow"
            )}`}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
            )}
          </button>

          <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-[#F0ECFF]">
            {formatSeconds(currentSec)} / {formatSeconds(lesson.durationSec)}
          </span>

          <div
            role="slider"
            tabIndex={0}
            aria-label="Progres video"
            aria-valuemin={0}
            aria-valuemax={lesson.durationSec}
            aria-valuenow={currentSec}
            onClick={handleScrub}
            className="relative flex h-5 flex-1 cursor-pointer items-center"
          >
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-[#F95738] transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span
              style={{ left: `${progressPct}%` }}
              className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
            />
          </div>
        </div>
      </div>

      {lesson.chapters.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 px-1">
          {lesson.chapters.map((ch, idx) => {
            const active = idx === activeChapterIndex;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  setCurrentSec(ch.startSec);
                  setIsPlaying(true);
                }}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  active
                    ? `${TACTILE_SOLID} border-b-[#120F24] ${INDIGO_ACTIVE}`
                    : `${TACTILE_SOLID} border-b-[#DDD3BE] bg-white text-[#231E3E] hover:bg-[#FFCA40] dark:border-b-[#110E22] dark:bg-[#231E3E] dark:text-white dark:hover:bg-[#352E59]`
                }`}
              >
                {ch.label} {ch.title}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
