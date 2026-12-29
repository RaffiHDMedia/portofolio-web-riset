"use client";

import { useMemo } from "react";
import { CodeBlockSimulator } from "./CodeBlockSimulator";
import { InteractiveVideoPlayer } from "./InteractiveVideoPlayer";
import { ModuleAccordionSidebar } from "./ModuleAccordionSidebar";
import type { LmsLesson } from "./types";
import type { ModuleProgressInfo } from "./use-lms-state";

interface LearningRoomTabProps {
  activeLesson: LmsLesson;
  allLessons: LmsLesson[];
  completedLessonIds: string[];
  solvedChallengeIds: string[];
  moduleProgressMap: Map<string, ModuleProgressInfo>;
  onSelectLesson: (lessonId: string) => void;
  onCompleteLesson: (lessonId: string) => void;
  onSolvedChallenge: (challengeId: string, xpReward: number) => void;
}

export function LearningRoomTab({
  activeLesson,
  allLessons,
  completedLessonIds,
  solvedChallengeIds,
  moduleProgressMap,
  onSelectLesson,
  onCompleteLesson,
  onSolvedChallenge,
}: LearningRoomTabProps) {
  const unlockedLessons = useMemo(
    () =>
      allLessons.filter(
        (lesson) => !moduleProgressMap.get(lesson.moduleId)?.isLocked
      ),
    [allLessons, moduleProgressMap]
  );

  const currentIdx = unlockedLessons.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = currentIdx > 0 ? unlockedLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx + 1 < unlockedLessons.length
      ? unlockedLessons[currentIdx + 1]
      : null;

  const isLessonCompleted = completedLessonIds.includes(activeLesson.id);
  const isChallengeSolved = solvedChallengeIds.includes(
    activeLesson.challenge.id
  );

  return (
    <div className="space-y-5">
      {/* Big Clean Editorial Title Directly Above 2-Column Workspace (exact 01-player-layout.webp) */}
      <h1 className="text-2xl font-bold tracking-tight text-[#231E3E] sm:text-[32px] dark:text-white">
        {activeLesson.title}
      </h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left ~65%: Video + Block Exercise */}
        <div className="space-y-5 lg:col-span-8">
          <InteractiveVideoPlayer
            key={activeLesson.id}
            lesson={activeLesson}
            isCompleted={isLessonCompleted}
            onMarkComplete={onCompleteLesson}
          />

          <CodeBlockSimulator
            key={activeLesson.challenge.id}
            lessonNumber={activeLesson.orderNumber}
            challenge={activeLesson.challenge}
            isSolved={isChallengeSolved}
            onSolved={onSolvedChallenge}
            hasPrev={Boolean(prevLesson)}
            hasNext={Boolean(nextLesson)}
            onPrev={() => prevLesson && onSelectLesson(prevLesson.id)}
            onNext={() => nextLesson && onSelectLesson(nextLesson.id)}
          />
        </div>

        {/* Right ~35%: Clean White Module Accordion */}
        <div className="lg:col-span-4">
          <ModuleAccordionSidebar
            activeLessonId={activeLesson.id}
            completedLessonIds={completedLessonIds}
            moduleProgressMap={moduleProgressMap}
            onSelectLesson={onSelectLesson}
          />
        </div>
      </div>
    </div>
  );
}
