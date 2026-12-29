import { LMS_DEMO_CONFIG } from "./config";
import type {
  AchievementBadge,
  ClassRecapSummary,
  LeaderboardEntry,
  NGainCategory,
  NGainResult,
  PeerStudent,
} from "./types";

/**
 * N-Gain Hake (1999): g = (Post - Pre) / (100 - Pre)
 */
export function calculateNGain(
  preScore: number | null,
  postScore: number | null
): NGainResult {
  if (preScore === null || postScore === null) {
    return { score: null, delta: null, category: "Belum Uji" };
  }

  const delta = postScore - preScore;
  const raw =
    preScore >= 100
      ? postScore >= 100
        ? 1
        : 0
      : delta / (100 - preScore);

  const clamped = Math.max(-1, Math.min(1, raw));
  const score = Number(clamped.toFixed(2));
  return { score, delta, category: classifyNGain(score) };
}

export function classifyNGain(score: number): NGainCategory {
  if (score >= 0.7) return "Tinggi";
  if (score >= 0.3) return "Sedang";
  return "Rendah";
}

export function formatSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export interface CurrentStudentSnapshot {
  xp: number;
  progressPct: number;
  preTestScore: number | null;
  postTestScore: number | null;
}

function sortByXpDesc<T extends { xp: number; progressPct: number; name: string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    if (b.progressPct !== a.progressPct) return b.progressPct - a.progressPct;
    return a.name.localeCompare(b.name, "id");
  });
}

export function buildLeaderboard(
  peers: PeerStudent[],
  currentUser: CurrentStudentSnapshot
): LeaderboardEntry[] {
  const profile = LMS_DEMO_CONFIG.studentProfile;

  const baselinePool = [
    ...peers.map((p) => ({
      id: p.id,
      xp: p.xp,
      progressPct: p.progressPct,
      name: p.name,
    })),
    {
      id: profile.id,
      xp: LMS_DEMO_CONFIG.initialXp,
      progressPct: 40,
      name: profile.name,
    },
  ];

  const initialRankMap = new Map<string, number>();
  sortByXpDesc(baselinePool).forEach((item, index) => {
    initialRankMap.set(item.id, index + 1);
  });

  const combined = [
    ...peers.map((p) => ({
      id: p.id,
      name: p.name,
      shortName: p.shortName,
      initials: p.initials,
      xp: p.xp,
      progressPct: p.progressPct,
      preTestScore: p.preTestScore as number | null,
      postTestScore: p.postTestScore as number | null,
      nGain: calculateNGain(p.preTestScore, p.postTestScore),
      isCurrentUser: false,
    })),
    {
      id: profile.id,
      name: profile.name,
      shortName: profile.shortName,
      initials: profile.initials,
      xp: currentUser.xp,
      progressPct: currentUser.progressPct,
      preTestScore: currentUser.preTestScore,
      postTestScore: currentUser.postTestScore,
      nGain: calculateNGain(currentUser.preTestScore, currentUser.postTestScore),
      isCurrentUser: true,
    },
  ];

  return sortByXpDesc(combined).map((entry, index) => {
    const rank = index + 1;
    const initialRank = initialRankMap.get(entry.id) ?? rank;
    return {
      ...entry,
      rank,
      initialRank,
      rankDelta: initialRank - rank,
    };
  });
}

export function buildClassRecapSummary(
  entries: LeaderboardEntry[]
): ClassRecapSummary {
  const count = entries.length;
  const preScores = entries
    .map((e) => e.preTestScore)
    .filter((v): v is number => v !== null);
  const postEntries = entries.filter(
    (e) => e.postTestScore !== null && e.preTestScore !== null
  );

  const avgPreTest =
    preScores.length > 0
      ? Number(
          (preScores.reduce((sum, v) => sum + v, 0) / preScores.length).toFixed(1)
        )
      : 0;

  const avgPostTest =
    postEntries.length > 0
      ? Number(
          (
            postEntries.reduce((sum, e) => sum + (e.postTestScore ?? 0), 0) /
            postEntries.length
          ).toFixed(1)
        )
      : 0;

  const avgDelta = Number((avgPostTest - avgPreTest).toFixed(1));

  const validGains = postEntries
    .map((e) => e.nGain.score)
    .filter((g): g is number => g !== null);

  const avgNGain =
    validGains.length > 0
      ? Number(
          (validGains.reduce((sum, g) => sum + g, 0) / validGains.length).toFixed(
            2
          )
        )
      : 0;

  const avgXp =
    count > 0
      ? Math.round(entries.reduce((sum, e) => sum + e.xp, 0) / count)
      : 0;

  return {
    studentCount: count,
    postTestCompletedCount: postEntries.length,
    avgPreTest,
    avgPostTest,
    avgDelta,
    avgNGain,
    avgNGainCategory:
      validGains.length > 0 ? classifyNGain(avgNGain) : "Belum Uji",
    avgXp,
  };
}

export function evaluateAchievementBadges(params: {
  streakDays: number;
  solvedChallengeCount: number;
  postTestScore: number | null;
  nGainScore: number | null;
  currentRank: number;
}): AchievementBadge[] {
  const {
    streakDays,
    solvedChallengeCount,
    postTestScore,
    nGainScore,
    currentRank,
  } = params;

  const quizUnlocked =
    postTestScore !== null &&
    (postTestScore >= 75 || (nGainScore !== null && nGainScore >= 0.3));

  return [
    {
      id: "badge-streak",
      title: "Streak 8 Hari",
      subtitle: `${streakDays} hari aktif`,
      iconKey: "flame",
      accent: "coral",
      unlocked: streakDays >= 7,
    },
    {
      id: "badge-code",
      title: "Arsitek Blok",
      subtitle:
        solvedChallengeCount > 0 ? `${solvedChallengeCount} lab selesai` : "0/1 lab",
      iconKey: "code",
      accent: "sky",
      unlocked: solvedChallengeCount >= 1,
    },
    {
      id: "badge-quiz",
      title: "Juara Post-Test",
      subtitle: postTestScore !== null ? `Skor ${postTestScore}` : "Belum uji",
      iconKey: "award",
      accent: "mint",
      unlocked: quizUnlocked,
    },
    {
      id: "badge-podium",
      title: "Top 3 Podium",
      subtitle: currentRank <= 3 ? `Peringkat #${currentRank}` : `Saat ini #${currentRank}`,
      iconKey: "trophy",
      accent: "yellow",
      unlocked: currentRank <= 3,
    },
  ];
}

function csvEscape(value: string | number): string {
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRecapCsv(
  entries: LeaderboardEntry[],
  summary: ClassRecapSummary
): void {
  const header = [
    "Peringkat",
    "Nama",
    "Pre-Test",
    "Post-Test",
    "Selisih",
    "N-Gain",
    "Kategori",
    "Progres (%)",
    "XP",
  ];

  const rows = entries.map((row) => [
    row.rank,
    row.isCurrentUser ? `${row.name} (Anda)` : row.name,
    row.preTestScore ?? "-",
    row.postTestScore ?? "-",
    row.nGain.delta !== null
      ? `${row.nGain.delta >= 0 ? "+" : ""}${row.nGain.delta}`
      : "-",
    row.nGain.score !== null ? row.nGain.score.toFixed(2) : "-",
    row.nGain.category,
    row.progressPct,
    row.xp,
  ]);

  const footer = [
    "",
    "Rata-Rata",
    summary.avgPreTest.toFixed(1),
    summary.avgPostTest.toFixed(1),
    `${summary.avgDelta >= 0 ? "+" : ""}${summary.avgDelta.toFixed(1)}`,
    summary.avgNGain.toFixed(2),
    summary.avgNGainCategory,
    "",
    summary.avgXp,
  ];

  const lines = [header, ...rows, [], footer].map((cols) =>
    cols.map(csvEscape).join(",")
  );

  const blob = new Blob([`\uFEFF${lines.join("\r\n")}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "rekap-nilai-karsa-lms.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
