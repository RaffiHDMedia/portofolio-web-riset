export type LmsTabId = "belajar" | "kuis" | "peringkat";

export type LmsTheme = "light" | "dark";

export type QuizMode = "pretest" | "posttest";

export type NGainCategory = "Tinggi" | "Sedang" | "Rendah" | "Belum Uji";

export type ModuleAccent = "sky" | "coral" | "mint" | "pink" | "yellow" | "lavender";

export interface VideoChapter {
  id: string;
  label: string;
  title: string;
  startSec: number;
  codeLines: string[];
  highlightLine: number;
  caption: string;
}

export interface CodeBlockSegment {
  type: "text" | "slot";
  content?: string;
  slotIndex?: number;
}

export interface CodeBlockChallenge {
  id: string;
  prompt: string;
  lines: CodeBlockSegment[][];
  expectedTokens: string[];
  tokenBank: string[];
  hint: string;
  xpReward: number;
}

export interface LmsLesson {
  id: string;
  moduleId: string;
  orderNumber: number;
  title: string;
  durationSec: number;
  durationLabel: string;
  chapters: VideoChapter[];
  challenge: CodeBlockChallenge;
}

export interface LmsModule {
  id: string;
  title: string;
  shortTag: string;
  accent: ModuleAccent;
  estimatedMinutes: number;
  unlockRequirementModuleId?: string;
  lessons: LmsLesson[];
}

export interface McqQuizQuestion {
  id: string;
  type: "mcq";
  question: string;
  codeSnippet?: string;
  options: { id: string; label: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface OrderQuizQuestion {
  id: string;
  type: "order";
  question: string;
  items: { id: string; code: string; label: string }[];
  initialOrder: string[];
  correctOrder: string[];
  explanation: string;
}

export interface MatchQuizQuestion {
  id: string;
  type: "match";
  question: string;
  pairs: {
    leftId: string;
    leftLabel: string;
    rightId: string;
    rightLabel: string;
  }[];
  explanation: string;
}

export type QuizQuestion =
  | McqQuizQuestion
  | OrderQuizQuestion
  | MatchQuizQuestion;

export interface QuizSubmissionResult {
  mode: QuizMode;
  score: number;
  correctCount: number;
  totalQuestions: number;
  questionCorrectMap: Record<string, boolean>;
}

export interface PeerStudent {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  xp: number;
  progressPct: number;
  preTestScore: number;
  postTestScore: number;
}

export interface NGainResult {
  score: number | null;
  delta: number | null;
  category: NGainCategory;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  xp: number;
  progressPct: number;
  preTestScore: number | null;
  postTestScore: number | null;
  nGain: NGainResult;
  isCurrentUser: boolean;
  rank: number;
  initialRank: number;
  rankDelta: number;
}

export interface ClassRecapSummary {
  studentCount: number;
  postTestCompletedCount: number;
  avgPreTest: number;
  avgPostTest: number;
  avgDelta: number;
  avgNGain: number;
  avgNGainCategory: NGainCategory;
  avgXp: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  subtitle: string;
  iconKey: "flame" | "code" | "award" | "trophy";
  accent: "coral" | "sky" | "mint" | "yellow" | "lavender" | "pink";
  unlocked: boolean;
}

export interface LmsToast {
  id: string;
  title: string;
  detail: string;
  tone: "yellow" | "mint" | "pink" | "sky" | "coral" | "lavender";
}

export interface XpFloatBurst {
  id: number;
  amount: number;
}
