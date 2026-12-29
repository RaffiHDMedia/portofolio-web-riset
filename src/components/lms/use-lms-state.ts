"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { LMS_DEMO_CONFIG } from "./config";
import {
  buildClassRecapSummary,
  buildLeaderboard,
  calculateNGain,
  evaluateAchievementBadges,
} from "./lms-utils";
import {
  DEFAULT_ACTIVE_LESSON_ID,
  INITIAL_COMPLETED_LESSON_IDS,
  LMS_MODULES,
  PEER_STUDENTS,
} from "./mock-lms-data";
import type {
  LmsLesson,
  LmsTabId,
  LmsToast,
  QuizMode,
  QuizSubmissionResult,
  XpFloatBurst,
} from "./types";

export interface ModuleProgressInfo {
  moduleId: string;
  completedCount: number;
  totalCount: number;
  progressPct: number;
  isCompleted: boolean;
  isLocked: boolean;
  nextLessonId: string;
}

export function useLmsState() {
  const [activeTab, setActiveTab] = useState<LmsTabId>("belajar");
  const [activeLessonId, setActiveLessonId] = useState<string>(
    DEFAULT_ACTIVE_LESSON_ID
  );
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(
    INITIAL_COMPLETED_LESSON_IDS
  );
  const [solvedChallengeIds, setSolvedChallengeIds] = useState<string[]>([]);
  const [xp, setXp] = useState<number>(LMS_DEMO_CONFIG.initialXp);
  const [xpPulseActive, setXpPulseActive] = useState<boolean>(false);
  const [xpBursts, setXpBursts] = useState<XpFloatBurst[]>([]);
  const [streakDays] = useState<number>(LMS_DEMO_CONFIG.initialStreakDays);

  const [preTestScore, setPreTestScore] = useState<number | null>(
    LMS_DEMO_CONFIG.initialPreTestScore
  );
  const [postTestScore, setPostTestScore] = useState<number | null>(null);
  const [preTestResult, setPreTestResult] =
    useState<QuizSubmissionResult | null>(null);
  const [postTestResult, setPostTestResult] =
    useState<QuizSubmissionResult | null>(null);
  const [claimedQuizXp, setClaimedQuizXp] = useState<Record<QuizMode, boolean>>(
    { pretest: false, posttest: false }
  );
  const [toasts, setToasts] = useState<LmsToast[]>([]);

  const toastSeqRef = useRef(0);
  const burstSeqRef = useRef(0);
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pushToast = useCallback(
    (title: string, detail: string, tone: LmsToast["tone"]) => {
      toastSeqRef.current += 1;
      const id = `toast-${toastSeqRef.current}`;
      setToasts((prev) => [...prev.slice(-1), { id, title, detail, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const triggerXpPulse = useCallback((amount: number) => {
    setXpPulseActive(true);
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = setTimeout(() => setXpPulseActive(false), 800);

    if (amount > 0) {
      burstSeqRef.current += 1;
      const burstId = burstSeqRef.current;
      setXpBursts((prev) => [...prev.slice(-2), { id: burstId, amount }]);
      setTimeout(() => {
        setXpBursts((prev) => prev.filter((b) => b.id !== burstId));
      }, 1250);
    }
  }, []);

  const allLessons = useMemo<LmsLesson[]>(
    () => LMS_MODULES.flatMap((mod) => mod.lessons),
    []
  );

  const lessonById = useMemo(() => {
    const map = new Map<string, LmsLesson>();
    allLessons.forEach((l) => map.set(l.id, l));
    return map;
  }, [allLessons]);

  const moduleProgressMap = useMemo(() => {
    const completedSet = new Set(completedLessonIds);
    const completionByModule = new Map<string, boolean>();

    LMS_MODULES.forEach((mod) => {
      completionByModule.set(
        mod.id,
        mod.lessons.every((l) => completedSet.has(l.id))
      );
    });

    const result = new Map<string, ModuleProgressInfo>();
    LMS_MODULES.forEach((mod) => {
      const completedCount = mod.lessons.filter((l) =>
        completedSet.has(l.id)
      ).length;
      const totalCount = mod.lessons.length;
      const progressPct = Math.round((completedCount / totalCount) * 100);
      const isCompleted = completedCount === totalCount;
      const isLocked = mod.unlockRequirementModuleId
        ? !completionByModule.get(mod.unlockRequirementModuleId)
        : false;
      const firstIncomplete =
        mod.lessons.find((l) => !completedSet.has(l.id)) ?? mod.lessons[0];

      result.set(mod.id, {
        moduleId: mod.id,
        completedCount,
        totalCount,
        progressPct,
        isCompleted,
        isLocked,
        nextLessonId: firstIncomplete.id,
      });
    });
    return result;
  }, [completedLessonIds]);

  const activeLesson = useMemo<LmsLesson>(
    () => lessonById.get(activeLessonId) ?? allLessons[0],
    [activeLessonId, allLessons, lessonById]
  );

  const overallProgressPct = useMemo(() => {
    if (allLessons.length === 0) return 0;
    return Math.round((completedLessonIds.length / allLessons.length) * 100);
  }, [allLessons.length, completedLessonIds.length]);

  const nGain = useMemo(
    () => calculateNGain(preTestScore, postTestScore),
    [preTestScore, postTestScore]
  );

  const leaderboardEntries = useMemo(
    () =>
      buildLeaderboard(PEER_STUDENTS, {
        xp,
        progressPct: overallProgressPct,
        preTestScore,
        postTestScore,
      }),
    [xp, overallProgressPct, preTestScore, postTestScore]
  );

  const currentUserEntry = useMemo(
    () =>
      leaderboardEntries.find((e) => e.isCurrentUser) ?? leaderboardEntries[0],
    [leaderboardEntries]
  );

  const classSummary = useMemo(
    () => buildClassRecapSummary(leaderboardEntries),
    [leaderboardEntries]
  );

  const badges = useMemo(
    () =>
      evaluateAchievementBadges({
        streakDays,
        solvedChallengeCount: solvedChallengeIds.length,
        postTestScore,
        nGainScore: nGain.score,
        currentRank: currentUserEntry.rank,
      }),
    [
      streakDays,
      solvedChallengeIds.length,
      postTestScore,
      nGain.score,
      currentUserEntry.rank,
    ]
  );

  const notifyRankAndBadgeProgress = useCallback(
    (
      nextXp: number,
      nextProgressPct: number,
      nextSolvedCount: number,
      nextPre: number | null,
      nextPost: number | null
    ) => {
      const prevRank = currentUserEntry.rank;
      const nextBoard = buildLeaderboard(PEER_STUDENTS, {
        xp: nextXp,
        progressPct: nextProgressPct,
        preTestScore: nextPre,
        postTestScore: nextPost,
      });
      const nextRank =
        nextBoard.find((e) => e.isCurrentUser)?.rank ?? prevRank;

      if (nextRank < prevRank) {
        pushToast(
          `Naik ke Peringkat #${nextRank}`,
          nextRank <= 3
            ? "Masuk Podium Top 3!"
            : `Naik +${prevRank - nextRank} posisi di Peringkat`,
          "yellow"
        );
      }

      const prevBadgeMap = new Map(badges.map((b) => [b.id, b.unlocked]));
      const nextGain = calculateNGain(nextPre, nextPost);
      const nextBadges = evaluateAchievementBadges({
        streakDays,
        solvedChallengeCount: nextSolvedCount,
        postTestScore: nextPost,
        nGainScore: nextGain.score,
        currentRank: nextRank,
      });

      nextBadges.forEach((b) => {
        if (b.unlocked && !prevBadgeMap.get(b.id)) {
          if (b.id === "badge-podium" && nextRank < prevRank && nextRank <= 3) {
            return;
          }
          pushToast(`Badge Terbuka: ${b.title}`, b.subtitle, b.accent);
        }
      });
    },
    [badges, currentUserEntry.rank, pushToast, streakDays]
  );

  const openLesson = useCallback(
    (lessonId: string) => {
      const lesson = lessonById.get(lessonId);
      if (!lesson) return;
      if (moduleProgressMap.get(lesson.moduleId)?.isLocked) return;
      setActiveLessonId(lessonId);
      setActiveTab("belajar");
    },
    [lessonById, moduleProgressMap]
  );

  const selectLessonInRoom = useCallback(
    (lessonId: string) => {
      const lesson = lessonById.get(lessonId);
      if (!lesson) return;
      if (moduleProgressMap.get(lesson.moduleId)?.isLocked) return;
      setActiveLessonId(lessonId);
    },
    [lessonById, moduleProgressMap]
  );

  const completeLesson = useCallback(
    (lessonId: string) => {
      if (completedLessonIds.includes(lessonId)) return;

      const nextCompleted = [...completedLessonIds, lessonId];
      const nextPct = Math.round(
        (nextCompleted.length / allLessons.length) * 100
      );
      const reward = LMS_DEMO_CONFIG.xpRewards.lessonComplete;
      const nextXp = xp + reward;

      setCompletedLessonIds(nextCompleted);
      setXp(nextXp);
      triggerXpPulse(reward);

      const lesson = lessonById.get(lessonId);
      pushToast(
        `+${reward} XP`,
        lesson ? `${lesson.title} selesai` : "Materi selesai",
        "mint"
      );

      notifyRankAndBadgeProgress(
        nextXp,
        nextPct,
        solvedChallengeIds.length,
        preTestScore,
        postTestScore
      );
    },
    [
      allLessons.length,
      completedLessonIds,
      lessonById,
      notifyRankAndBadgeProgress,
      postTestScore,
      preTestScore,
      pushToast,
      solvedChallengeIds.length,
      triggerXpPulse,
      xp,
    ]
  );

  const recordChallengeSolved = useCallback(
    (challengeId: string, xpReward: number) => {
      if (solvedChallengeIds.includes(challengeId)) return;

      const nextSolved = [...solvedChallengeIds, challengeId];
      const nextXp = xp + xpReward;

      setSolvedChallengeIds(nextSolved);
      setXp(nextXp);
      triggerXpPulse(xpReward);

      pushToast(`+${xpReward} XP`, "Susun blok tepat!", "mint");

      notifyRankAndBadgeProgress(
        nextXp,
        overallProgressPct,
        nextSolved.length,
        preTestScore,
        postTestScore
      );
    },
    [
      notifyRankAndBadgeProgress,
      overallProgressPct,
      postTestScore,
      preTestScore,
      pushToast,
      solvedChallengeIds,
      triggerXpPulse,
      xp,
    ]
  );

  const submitQuiz = useCallback(
    (mode: QuizMode, result: QuizSubmissionResult) => {
      let earnedXp = 0;
      const nextPre = mode === "pretest" ? result.score : preTestScore;
      const nextPost = mode === "posttest" ? result.score : postTestScore;

      if (mode === "pretest") {
        setPreTestScore(result.score);
        setPreTestResult(result);
        if (!claimedQuizXp.pretest) {
          earnedXp = LMS_DEMO_CONFIG.xpRewards.preTestComplete;
          setClaimedQuizXp((prev) => ({ ...prev, pretest: true }));
        }
      } else {
        setPostTestScore(result.score);
        setPostTestResult(result);
        if (!claimedQuizXp.posttest) {
          earnedXp =
            LMS_DEMO_CONFIG.xpRewards.postTestComplete +
            (result.score >= 75
              ? LMS_DEMO_CONFIG.xpRewards.postTestHighScoreBonus
              : 0);
          setClaimedQuizXp((prev) => ({ ...prev, posttest: true }));
        }
      }

      const nextXp = xp + earnedXp;
      if (earnedXp > 0) {
        setXp(nextXp);
        triggerXpPulse(earnedXp);
      }

      const nextGain = calculateNGain(nextPre, nextPost);
      pushToast(
        earnedXp > 0 ? `+${earnedXp} XP • Skor ${result.score}` : `Skor ${result.score}`,
        nextGain.score !== null
          ? `N-Gain ${nextGain.score.toFixed(2)} (${nextGain.category})`
          : "Hasil kuis tersimpan",
        "mint"
      );

      notifyRankAndBadgeProgress(
        nextXp,
        overallProgressPct,
        solvedChallengeIds.length,
        nextPre,
        nextPost
      );
    },
    [
      claimedQuizXp.posttest,
      claimedQuizXp.pretest,
      notifyRankAndBadgeProgress,
      overallProgressPct,
      postTestScore,
      preTestScore,
      pushToast,
      solvedChallengeIds.length,
      triggerXpPulse,
      xp,
    ]
  );

  return {
    activeTab,
    setActiveTab,
    activeLessonId,
    activeLesson,
    allLessons,
    completedLessonIds,
    solvedChallengeIds,
    moduleProgressMap,
    overallProgressPct,
    xp,
    xpPulseActive,
    xpBursts,
    streakDays,
    preTestScore,
    postTestScore,
    preTestResult,
    postTestResult,
    nGain,
    leaderboardEntries,
    currentUserEntry,
    classSummary,
    badges,
    toasts,
    dismissToast,
    openLesson,
    selectLessonInRoom,
    completeLesson,
    recordChallengeSolved,
    submitQuiz,
  };
}
