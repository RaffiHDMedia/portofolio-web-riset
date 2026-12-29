"use client";

import {
  Award,
  Check,
  ClipboardCheck,
  Code2,
  Flame,
  GitBranch,
  LayoutGrid,
  Lock,
  Play,
  Terminal,
  Trophy,
} from "lucide-react";
import { LMS_MODULES } from "./mock-lms-data";
import {
  LOCKED_SOLID_BLOCK,
  TILE_3D_STATIC,
  solidBlockClass,
  type PaletteKey,
} from "./palette";
import { PlayfulAvatar } from "./PlayfulAvatar";
import type {
  AchievementBadge,
  LeaderboardEntry,
  LmsLesson,
  LmsTabId,
} from "./types";
import type { ModuleProgressInfo } from "./use-lms-state";

interface LeaderboardBadgesTabProps {
  entries: LeaderboardEntry[];
  activeLesson: LmsLesson;
  moduleProgressMap: Map<string, ModuleProgressInfo>;
  badges: AchievementBadge[];
  postTestScore: number | null;
  onOpenLesson: (lessonId: string) => void;
  onNavigateTab: (tab: LmsTabId) => void;
}

function ModuleGlyph({ id, className }: { id: string; className?: string }) {
  if (id === "mod-1") return <GitBranch className={className} />;
  if (id === "mod-2") return <Terminal className={className} />;
  if (id === "mod-3") return <LayoutGrid className={className} />;
  return <Code2 className={className} />;
}

function BadgeGlyph({
  iconKey,
  className,
}: {
  iconKey: AchievementBadge["iconKey"];
  className?: string;
}) {
  if (iconKey === "flame") return <Flame className={className} />;
  if (iconKey === "code") return <Code2 className={className} />;
  if (iconKey === "award") return <Award className={className} />;
  return <Trophy className={className} />;
}

type PatternVariant = "spotlight" | "mod-1" | "mod-2" | "mod-3" | "mod-4" | "quiz";

/**
 * Subtle decorative geometric SVG corner texture (10%–12% opacity)
 * so solid blocks feel dimensional & tailored rather than flat rectangles.
 */
function CardSurfacePattern({
  variant,
  inkClass = "text-white",
}: {
  variant: PatternVariant;
  inkClass?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${inkClass}`}
    >
      {/* Top-Left Subtle Geometric Accent */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="absolute -top-6 -left-6 h-28 w-28 opacity-[0.11]"
      >
        {variant === "spotlight" && (
          <>
            <circle cx="36" cy="36" r="24" stroke="currentColor" strokeWidth="5" />
            <circle cx="36" cy="36" r="42" stroke="currentColor" strokeWidth="4" />
            <circle cx="36" cy="36" r="60" stroke="currentColor" strokeWidth="3" />
          </>
        )}
        {variant === "mod-1" && (
          <>
            <rect
              x="36"
              y="14"
              width="28"
              height="28"
              rx="5"
              transform="rotate(45 36 14)"
              stroke="currentColor"
              strokeWidth="4.5"
            />
            <path
              d="M36 56V84H68"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="74" cy="84" r="8" fill="currentColor" />
          </>
        )}
        {variant === "mod-2" && (
          <>
            <path
              d="M24 58C24 38 40 22 60 22C76 22 89 32 94 46"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M40 70C40 56 51 45 65 45"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <circle cx="24" cy="58" r="6" fill="currentColor" />
          </>
        )}
        {variant === "mod-3" && (
          <>
            <rect
              x="18"
              y="18"
              width="28"
              height="28"
              rx="6"
              stroke="currentColor"
              strokeWidth="4.5"
            />
            <rect
              x="54"
              y="18"
              width="34"
              height="28"
              rx="6"
              stroke="currentColor"
              strokeWidth="4.5"
            />
            <rect
              x="18"
              y="54"
              width="44"
              height="26"
              rx="6"
              stroke="currentColor"
              strokeWidth="4.5"
            />
          </>
        )}
        {variant === "mod-4" && (
          <>
            <circle cx="30" cy="30" r="10" stroke="currentColor" strokeWidth="4.5" />
            <circle cx="72" cy="34" r="8" stroke="currentColor" strokeWidth="4.5" />
            <circle cx="48" cy="72" r="9" stroke="currentColor" strokeWidth="4.5" />
            <path
              d="M39 33L64 34M34 39L44 64"
              stroke="currentColor"
              strokeWidth="4"
            />
          </>
        )}
        {variant === "quiz" && (
          <>
            <circle
              cx="42"
              cy="42"
              r="28"
              stroke="currentColor"
              strokeWidth="4.5"
              strokeDasharray="10 8"
            />
            <path
              d="M31 42L39 50L55 34"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>

      {/* Bottom-Right Subtle Corner Arc / Dot Matrix */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className="absolute -right-7 -bottom-7 h-28 w-28 opacity-[0.11]"
      >
        <circle cx="88" cy="88" r="32" stroke="currentColor" strokeWidth="5" />
        <circle cx="88" cy="88" r="52" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="42" cy="88" r="4" fill="currentColor" />
        <circle cx="88" cy="42" r="4" fill="currentColor" />
      </svg>
    </div>
  );
}

/** Explicit solid color mapping per module ID */
const MODULE_SOLID_KEY: Record<string, PaletteKey> = {
  "mod-1": "sky", // Algoritma Dasar -> #2563EB
  "mod-2": "coral", // Logika & Loop -> #F95738
  "mod-3": "mint", // HTML & CSS Layout -> #059669
  "mod-4": "pink", // JavaScript DOM -> #E11D74
};

export function LeaderboardBadgesTab({
  entries,
  activeLesson,
  moduleProgressMap,
  badges,
  postTestScore,
  onOpenLesson,
  onNavigateTab,
}: LeaderboardBadgesTabProps) {
  const top3 = entries.slice(0, 3);
  const restEntries = entries.slice(3, 8);

  const podiumOrder = [top3[1], top3[0], top3[2]].filter(
    (item): item is LeaderboardEntry => Boolean(item)
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* LEFT ~65%: Bold Solid 3D Color Blocks with Subtle Corner SVG Patterns */}
      <div className="space-y-6 lg:col-span-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#231E3E] sm:text-[32px] dark:text-white">
          Modul &amp; Pencapaian
        </h1>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {/* Card 1: Active lesson — Sunshine Yellow Solid #FFCA40 */}
          <button
            type="button"
            onClick={() => onOpenLesson(activeLesson.id)}
            className={`group relative flex min-h-[212px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl p-6 text-center ${solidBlockClass(
              "yellow"
            )}`}
          >
            <CardSurfacePattern
              variant="spotlight"
              inkClass="text-[#231E3E]"
            />

            <div className="relative z-10 flex flex-col items-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#231E3E] transition-transform duration-150 group-hover:scale-105">
                <Play className="ml-1 h-6 w-6 fill-current" />
              </span>
              <h2 className="mt-5 text-base font-extrabold leading-snug text-[#231E3E]">
                {activeLesson.title}
              </h2>
              <p className="mt-1 font-mono text-xs font-bold text-[#231E3E]/80">
                Lanjut • {activeLesson.durationLabel}
              </p>
            </div>
          </button>

          {/* Cards 2–5: 4 Full Solid Color Module Blocks (Blue, Coral, Emerald, Berry Pink) */}
          {LMS_MODULES.map((mod) => {
            const key = MODULE_SOLID_KEY[mod.id] ?? "sky";
            const info = moduleProgressMap.get(mod.id);
            const pct = info?.progressPct ?? 0;
            const isLocked = info?.isLocked ?? false;
            const isCompleted = info?.isCompleted ?? false;
            const nextLessonId = info?.nextLessonId ?? mod.lessons[0].id;
            const patternKey = (
              mod.id === "mod-1" ||
              mod.id === "mod-2" ||
              mod.id === "mod-3" ||
              mod.id === "mod-4"
                ? mod.id
                : "mod-1"
            ) as PatternVariant;

            return (
              <button
                key={mod.id}
                type="button"
                disabled={isLocked}
                onClick={() => onOpenLesson(nextLessonId)}
                className={`relative flex min-h-[212px] flex-col items-center justify-between overflow-hidden rounded-3xl p-6 text-center ${solidBlockClass(
                  key,
                  !isLocked
                )} ${isLocked ? "cursor-not-allowed" : "cursor-pointer"}`}
              >
                <CardSurfacePattern variant={patternKey} inkClass="text-white" />

                <div className="relative z-10 flex w-full justify-end">
                  <span className="rounded-full bg-black/20 px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-white">
                    {isLocked ? "Terkunci" : `${pct}%`}
                  </span>
                </div>

                <div className="relative z-10 flex flex-col items-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-white">
                    {isLocked ? (
                      <Lock className="h-6 w-6" />
                    ) : (
                      <ModuleGlyph id={mod.id} className="h-6 w-6" />
                    )}
                  </span>
                  <h3 className="mt-3.5 text-[15px] font-extrabold text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-white/85">
                    {isCompleted
                      ? "Selesai"
                      : `${info?.completedCount ?? 0}/${mod.lessons.length} materi`}
                  </p>
                </div>

                <div className="relative z-10 mt-4 h-2.5 w-full overflow-hidden rounded-full bg-black/20">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-300"
                    style={{ width: `${Math.max(pct, isLocked ? 0 : 12)}%` }}
                  />
                </div>
              </button>
            );
          })}

          {/* Card 6: Kuis Post-Test — Violet Solid #6D28D9 */}
          <button
            type="button"
            onClick={() => onNavigateTab("kuis")}
            className={`relative flex min-h-[212px] cursor-pointer flex-col items-center justify-between overflow-hidden rounded-3xl p-6 text-center ${solidBlockClass(
              "lavender"
            )}`}
          >
            <CardSurfacePattern variant="quiz" inkClass="text-white" />

            <div className="relative z-10 flex w-full justify-end">
              <span className="rounded-full bg-[#FFCA40] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#231E3E]">
                {postTestScore !== null ? `Skor ${postTestScore}` : "+100 XP"}
              </span>
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-white">
                <ClipboardCheck className="h-6 w-6" />
              </span>
              <h3 className="mt-3.5 text-[15px] font-extrabold text-white">
                Kuis Post-Test
              </h3>
              <p className="mt-1 text-xs font-semibold text-white/85">
                {postTestScore !== null ? "Lihat N-Gain" : "4 soal singkat"}
              </p>
            </div>

            <div className="relative z-10 mt-4 h-2.5 w-full overflow-hidden rounded-full bg-black/20">
              <div
                className="h-full rounded-full bg-[#FFCA40]"
                style={{ width: postTestScore !== null ? "100%" : "28%" }}
              />
            </div>
          </button>
        </div>

        {/* Achievement Badges */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {badges.map((badge) => {
            const isYellow = badge.accent === "yellow";
            return (
              <div
                key={badge.id}
                className={`flex flex-col items-center rounded-3xl p-4 text-center ${
                  badge.unlocked
                    ? solidBlockClass(badge.accent, false)
                    : LOCKED_SOLID_BLOCK
                }`}
              >
                <div className="relative">
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-full ${
                      badge.unlocked
                        ? isYellow
                          ? "bg-[#231E3E]/15 text-[#231E3E]"
                          : "bg-white/20 text-white"
                        : "bg-[#D8D0C0] text-[#6E6556] dark:bg-[#393263] dark:text-[#9E96C4]"
                    }`}
                  >
                    <BadgeGlyph iconKey={badge.iconKey} className="h-6 w-6" />
                  </span>
                  {badge.unlocked ? (
                    <span
                      className={`absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full ${
                        isYellow
                          ? "bg-[#231E3E] text-[#FFCA40]"
                          : "bg-[#FFCA40] text-[#231E3E]"
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#8B8170] text-white dark:bg-[#5B5480]">
                      <Lock className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                <p className="mt-2.5 text-xs font-extrabold">{badge.title}</p>
                <p
                  className={`mt-0.5 font-mono text-[10px] font-semibold ${
                    badge.unlocked
                      ? isYellow
                        ? "text-[#231E3E]/80"
                        : "text-white/85"
                      : "opacity-80"
                  }`}
                >
                  {badge.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT ~35%: Leaderboard — Sunshine Yellow Wave Header + Playful Geometric Avatars */}
      <aside
        className={`overflow-hidden rounded-3xl border-b-[#110E22] bg-[#231E3E] text-white lg:col-span-4 ${TILE_3D_STATIC}`}
      >
        <div className="relative overflow-hidden bg-[#FFCA40] px-4 pt-6">
          {/* Subtle decorative contour wave lines across yellow header (11% opacity) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 220"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none select-none absolute inset-0 h-full w-full text-[#231E3E] opacity-[0.11]"
          >
            <path
              d="M-20 42C65 14 135 68 220 38C305 8 360 52 420 28"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M-20 92C75 62 155 118 245 84C320 56 370 96 420 76"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M-20 144C80 118 175 168 265 134C335 108 380 142 420 126"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <h2 className="relative z-10 text-center text-xl font-extrabold tracking-tight text-[#231E3E]">
            Leaderboard
          </h2>

          <div className="relative z-10 mt-6 grid grid-cols-3 items-end gap-1.5">
            {podiumOrder.map((entry) => {
              const isFirst = entry.rank === 1;
              const isSecond = entry.rank === 2;
              const pillarHeight = isFirst
                ? "pt-6 pb-5 min-h-[152px]"
                : isSecond
                ? "pt-5 pb-4 min-h-[126px]"
                : "pt-4 pb-4 min-h-[112px]";

              return (
                <div
                  key={entry.id}
                  className="flex flex-col items-center text-center"
                >
                  <span className="mb-2.5 font-mono text-xs font-extrabold tabular-nums text-[#231E3E]">
                    {entry.xp.toLocaleString("id-ID")}
                  </span>

                  <div
                    className={`relative flex w-full flex-col items-center rounded-t-3xl bg-[#231E3E] px-2 ${pillarHeight}`}
                  >
                    <span className="absolute -top-3.5 flex h-7 w-7 items-center justify-center rounded-xl bg-[#E11D74] font-mono text-xs font-extrabold text-white">
                      {entry.rank}
                    </span>

                    <div className="mt-2 rounded-2xl p-0.5 ring-2 ring-white/20">
                      <PlayfulAvatar
                        studentId={entry.id}
                        sizeClass="h-12 w-12"
                        roundedClass="rounded-2xl"
                        bgOverride={
                          entry.isCurrentUser ? "#34D399" : "#FFCA40"
                        }
                      />
                    </div>

                    <p className="mt-2 w-full truncate text-xs font-bold text-white">
                      {entry.shortName}
                    </p>

                    {entry.isCurrentUser && (
                      <span className="mt-1 rounded-full bg-[#FFCA40] px-2 py-0.5 font-mono text-[9px] font-extrabold text-[#231E3E]">
                        Anda
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5 bg-[#231E3E] p-4 pt-3">
          {restEntries.map((entry) => (
            <div
              key={entry.id}
              className={`flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 transition-colors ${
                entry.isCurrentUser
                  ? "bg-[#342D5C]"
                  : "hover:bg-[#2F2852]"
              }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold tabular-nums ${
                    entry.isCurrentUser
                      ? "bg-[#FFCA40] text-[#231E3E]"
                      : "bg-[#393263] text-[#C8C3E6]"
                  }`}
                >
                  {entry.rank}
                </span>

                <PlayfulAvatar
                  studentId={entry.id}
                  sizeClass="h-7 w-7"
                  roundedClass="rounded-xl"
                />

                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-white">
                    {entry.name}
                  </span>
                  {entry.isCurrentUser && (
                    <span className="shrink-0 rounded-full bg-[#E11D74] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                      Anda
                    </span>
                  )}
                  {entry.isCurrentUser && entry.rankDelta > 0 && (
                    <span className="shrink-0 font-mono text-[10px] font-bold text-[#34D399]">
                      ↑{entry.rankDelta}
                    </span>
                  )}
                </div>
              </div>

              <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-[#E8E5F8]">
                {entry.xp.toLocaleString("id-ID")} XP
              </span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
