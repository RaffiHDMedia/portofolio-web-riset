/**
 * Clean, minimal configuration for KarsaLMS (/demo/lms).
 */
export const LMS_DEMO_CONFIG = {
  appName: "Karsa",
  courseTitle: "Algoritma & Web",
  initialXp: 1120,
  initialStreakDays: 8,
  initialPreTestScore: 50,
  themeStorageKey: "karsalms-theme",
  xpRewards: {
    lessonComplete: 25,
    codeBlockSolved: 50,
    preTestComplete: 60,
    postTestComplete: 100,
    postTestHighScoreBonus: 25,
  },
  studentProfile: {
    id: "student-self",
    name: "Rafi Pratama",
    shortName: "Rafi P.",
    initials: "RP",
  },
} as const;
