"use client";

import { useCallback } from "react";
import { Award, Check, Flame, X, Zap } from "lucide-react";
import "./lms-styles.css";
import { LeaderboardBadgesTab } from "./LeaderboardBadgesTab";
import { LearningRoomTab } from "./LearningRoomTab";
import { LmsSlimIconRail, LmsTopPillBar } from "./LmsShellNav";
import { PrintRecapSheet } from "./PrintRecapSheet";
import { QuizRecapTab } from "./QuizRecapTab";
import { useLmsState } from "./use-lms-state";
import { useLmsTheme } from "./use-lms-theme";

export function LmsWorkspace() {
  const { isDark, toggleTheme } = useLmsTheme();
  const state = useLmsState();

  const handleJumpToSimulator = useCallback(() => {
    state.setActiveTab("belajar");
    setTimeout(() => {
      document
        .getElementById("code-block-simulator")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }, [state]);

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#231E3E] transition-colors duration-150 dark:bg-[#16132B] dark:text-white">
      <LmsTopPillBar
        activeTab={state.activeTab}
        onSelectTab={state.setActiveTab}
        xp={state.xp}
        xpPulseActive={state.xpPulseActive}
        xpBursts={state.xpBursts}
        streakDays={state.streakDays}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      {/* Airy Canvas with Slim Left Icon Rail + Main Content */}
      <div className="lms-no-print mx-auto flex max-w-[1320px] gap-6 px-4 pt-3 pb-10 sm:px-6 lg:px-8">
        <LmsSlimIconRail
          activeTab={state.activeTab}
          onSelectTab={state.setActiveTab}
          onJumpToSimulator={handleJumpToSimulator}
          streakDays={state.streakDays}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />

        <main className="min-w-0 flex-1">
          {state.activeTab === "belajar" && (
            <LearningRoomTab
              activeLesson={state.activeLesson}
              allLessons={state.allLessons}
              completedLessonIds={state.completedLessonIds}
              solvedChallengeIds={state.solvedChallengeIds}
              moduleProgressMap={state.moduleProgressMap}
              onSelectLesson={state.selectLessonInRoom}
              onCompleteLesson={state.completeLesson}
              onSolvedChallenge={state.recordChallengeSolved}
            />
          )}

          {state.activeTab === "kuis" && (
            <QuizRecapTab
              preTestScore={state.preTestScore}
              postTestScore={state.postTestScore}
              preTestResult={state.preTestResult}
              postTestResult={state.postTestResult}
              nGain={state.nGain}
              leaderboardEntries={state.leaderboardEntries}
              classSummary={state.classSummary}
              onSubmitQuiz={state.submitQuiz}
            />
          )}

          {state.activeTab === "peringkat" && (
            <LeaderboardBadgesTab
              entries={state.leaderboardEntries}
              activeLesson={state.activeLesson}
              moduleProgressMap={state.moduleProgressMap}
              badges={state.badges}
              postTestScore={state.postTestScore}
              onOpenLesson={state.openLesson}
              onNavigateTab={state.setActiveTab}
            />
          )}
        </main>
      </div>

      {/* Print-Only Academic Report for Cetak PDF */}
      <PrintRecapSheet
        entries={state.leaderboardEntries}
        summary={state.classSummary}
        preTestScore={state.preTestScore}
        postTestScore={state.postTestScore}
        nGain={state.nGain}
      />

      {/* Minimal Playful Floating Toast */}
      {state.toasts.length > 0 && (
        <div
          aria-live="polite"
          className="lms-no-print pointer-events-none fixed right-4 bottom-5 z-40 flex max-w-xs flex-col gap-2"
        >
          {state.toasts.map((toast) => {
            const dotClass =
              toast.tone === "yellow"
                ? "bg-[#FFCA40] text-[#231E3E]"
                : toast.tone === "pink"
                ? "bg-[#E11D74] text-white"
                : toast.tone === "sky"
                ? "bg-[#2563EB] text-white"
                : toast.tone === "coral"
                ? "bg-[#F95738] text-white"
                : toast.tone === "lavender"
                ? "bg-[#6D28D9] text-white"
                : "bg-[#059669] text-white";

            return (
              <div
                key={toast.id}
                className="pointer-events-auto flex items-center gap-3 rounded-2xl border-0 border-b-4 border-b-[#120F24] bg-[#231E3E] px-4 py-3 text-white dark:bg-[#2F2852]"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${dotClass}`}
                >
                  {toast.tone === "yellow" ? (
                    <Zap className="h-4 w-4 fill-current" />
                  ) : toast.tone === "pink" || toast.tone === "coral" ? (
                    <Flame className="h-4 w-4 fill-current" />
                  ) : toast.tone === "sky" || toast.tone === "lavender" ? (
                    <Award className="h-4 w-4" />
                  ) : (
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white">{toast.title}</p>
                  <p className="truncate text-[11px] text-[#C8C3E6]">
                    {toast.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => state.dismissToast(toast.id)}
                  aria-label="Tutup"
                  className="cursor-pointer rounded-full p-1 text-[#A9A3CC] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
