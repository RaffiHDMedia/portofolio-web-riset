"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Link2,
  Printer,
  RotateCcw,
  X,
} from "lucide-react";
import { exportRecapCsv } from "./lms-utils";
import { LMS_QUIZZES } from "./mock-lms-data";
import {
  INDIGO_BTN,
  SOLID_PALETTE,
  TACTILE_SOLID,
  WARM_NEUTRAL_BLOCK,
  WHITE_CARD,
  solidBlockClass,
  type PaletteKey,
} from "./palette";
import type {
  ClassRecapSummary,
  LeaderboardEntry,
  MatchQuizQuestion,
  McqQuizQuestion,
  NGainResult,
  OrderQuizQuestion,
  QuizMode,
  QuizQuestion,
  QuizSubmissionResult,
} from "./types";

interface QuizRecapTabProps {
  preTestScore: number | null;
  postTestScore: number | null;
  preTestResult: QuizSubmissionResult | null;
  postTestResult: QuizSubmissionResult | null;
  nGain: NGainResult;
  leaderboardEntries: LeaderboardEntry[];
  classSummary: ClassRecapSummary;
  onSubmitQuiz: (mode: QuizMode, result: QuizSubmissionResult) => void;
}

interface ModeDraftState {
  mcq: Record<string, string>;
  order: Record<string, string[]>;
  match: Record<string, Record<string, string>>;
}

function createInitialDraft(mode: QuizMode): ModeDraftState {
  const questions = LMS_QUIZZES[mode];
  const order: Record<string, string[]> = {};
  const match: Record<string, Record<string, string>> = {};

  questions.forEach((q) => {
    if (q.type === "order") order[q.id] = [...q.initialOrder];
    if (q.type === "match") match[q.id] = {};
  });

  return { mcq: {}, order, match };
}

function evaluateQuestion(
  question: QuizQuestion,
  draft: ModeDraftState
): boolean {
  if (question.type === "mcq") {
    return draft.mcq[question.id] === question.correctOptionId;
  }
  if (question.type === "order") {
    const current = draft.order[question.id] ?? question.initialOrder;
    return question.correctOrder.every((id, idx) => current[idx] === id);
  }
  const map = draft.match[question.id] ?? {};
  return question.pairs.every((pair) => map[pair.leftId] === pair.rightId);
}

/* Bright solid segmented progress: Coral / Yellow / Emerald / Blue */
const PROGRESS_SEGMENT_COLORS = [
  "bg-[#F95738]",
  "bg-[#FFCA40]",
  "bg-[#059669]",
  "bg-[#2563EB]",
];

/* Solid option letter badges: A Blue, B Coral, C Emerald, D Violet */
const OPTION_LETTER_TONES: PaletteKey[] = ["sky", "coral", "mint", "lavender"];

/**
 * Parses inline backtick code spans (e.g. `i <= nilai.length`) into crisp
 * monospace `<code>` badges so raw backticks never render on screen.
 */
function renderInlineCode(
  text: string,
  variant: "heading" | "option" | "optionActive"
): ReactNode {
  if (!text.includes("`")) return text;

  const codeClass =
    variant === "heading"
      ? "mx-0.5 inline-block rounded-lg bg-[#231E3E] px-2 py-0.5 font-mono text-[0.88em] font-bold text-[#FFCA40] dark:bg-[#16132B]"
      : variant === "optionActive"
      ? "mx-0.5 inline-block rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[0.9em] font-extrabold text-[#FFCA40] dark:bg-[#231E3E]/15 dark:text-[#231E3E]"
      : "mx-0.5 inline-block rounded-md bg-[#E4DCC8] px-1.5 py-0.5 font-mono text-[0.9em] font-extrabold text-[#231E3E] dark:bg-[#1A1633] dark:text-[#FFCA40]";

  const parts = text.split(/`([^`]+)`/g);
  return parts.map((segment, index) => {
    if (index % 2 === 1) {
      return (
        <code key={index} className={codeClass}>
          {segment}
        </code>
      );
    }
    return segment;
  });
}

export function QuizRecapTab({
  preTestScore,
  postTestScore,
  preTestResult,
  postTestResult,
  nGain,
  leaderboardEntries,
  classSummary,
  onSubmitQuiz,
}: QuizRecapTabProps) {
  const [mode, setMode] = useState<QuizMode>("posttest");
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [drafts, setDrafts] = useState<Record<QuizMode, ModeDraftState>>(() => ({
    pretest: createInitialDraft("pretest"),
    posttest: createInitialDraft("posttest"),
  }));
  const [selectedLeftByQ, setSelectedLeftByQ] = useState<
    Record<string, string | null>
  >({});
  const [finishedModes, setFinishedModes] = useState<Record<QuizMode, boolean>>(
    { pretest: false, posttest: false }
  );
  const [csvDone, setCsvDone] = useState(false);

  const questions = LMS_QUIZZES[mode];
  const currentDraft = drafts[mode];
  const activeResult = mode === "pretest" ? preTestResult : postTestResult;
  const isFinished = finishedModes[mode] && activeResult !== null;
  const currentQuestion = questions[currentIdx] ?? questions[0];

  const handleSwitchMode = (nextMode: QuizMode) => {
    setMode(nextMode);
    setCurrentIdx(0);
  };

  const handleSelectMcq = (questionId: string, optionId: string) => {
    setDrafts((prev) => ({
      ...prev,
      [mode]: {
        ...prev[mode],
        mcq: { ...prev[mode].mcq, [questionId]: optionId },
      },
    }));
  };

  const handleMoveOrderItem = (
    questionId: string,
    index: number,
    direction: -1 | 1
  ) => {
    setDrafts((prev) => {
      const list = [...(prev[mode].order[questionId] ?? [])];
      const target = index + direction;
      if (target < 0 || target >= list.length) return prev;
      [list[index], list[target]] = [list[target], list[index]];
      return {
        ...prev,
        [mode]: {
          ...prev[mode],
          order: { ...prev[mode].order, [questionId]: list },
        },
      };
    });
  };

  const handleMatchRight = (questionId: string, rightId: string) => {
    const activeLeft = selectedLeftByQ[questionId];
    if (!activeLeft) return;

    setDrafts((prev) => {
      const map = { ...(prev[mode].match[questionId] ?? {}) };
      Object.keys(map).forEach((k) => {
        if (map[k] === rightId) delete map[k];
      });
      map[activeLeft] = rightId;
      return {
        ...prev,
        [mode]: {
          ...prev[mode],
          match: { ...prev[mode].match, [questionId]: map },
        },
      };
    });
    setSelectedLeftByQ((prev) => ({ ...prev, [questionId]: null }));
  };

  const handleClearMatch = (questionId: string, leftId: string) => {
    setDrafts((prev) => {
      const map = { ...(prev[mode].match[questionId] ?? {}) };
      delete map[leftId];
      return {
        ...prev,
        [mode]: {
          ...prev[mode],
          match: { ...prev[mode].match, [questionId]: map },
        },
      };
    });
  };

  const handleFinish = () => {
    const questionCorrectMap: Record<string, boolean> = {};
    let correctCount = 0;

    questions.forEach((q) => {
      const ok = evaluateQuestion(q, currentDraft);
      questionCorrectMap[q.id] = ok;
      if (ok) correctCount += 1;
    });

    const score = Math.round((correctCount / questions.length) * 100);
    onSubmitQuiz(mode, {
      mode,
      score,
      correctCount,
      totalQuestions: questions.length,
      questionCorrectMap,
    });
    setFinishedModes((prev) => ({ ...prev, [mode]: true }));
  };

  const handleRetake = () => {
    setDrafts((prev) => ({ ...prev, [mode]: createInitialDraft(mode) }));
    setSelectedLeftByQ({});
    setFinishedModes((prev) => ({ ...prev, [mode]: false }));
    setCurrentIdx(0);
  };

  const handleExportCsv = () => {
    exportRecapCsv(leaderboardEntries, classSummary);
    setCsvDone(true);
    setTimeout(() => setCsvDone(false), 2600);
  };

  /* Solid type badge: Pilihan Ganda #2563EB, Susun Urutan #6D28D9, Cocokkan Konsep #059669 */
  const typeTone: PaletteKey =
    currentQuestion.type === "mcq"
      ? "sky"
      : currentQuestion.type === "order"
      ? "lavender"
      : "mint";
  const typeLabel =
    currentQuestion.type === "mcq"
      ? "Pilihan Ganda"
      : currentQuestion.type === "order"
      ? "Susun Urutan"
      : "Cocokkan Konsep";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Mode switcher + step count */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className={`inline-flex rounded-full p-1 ${WHITE_CARD}`}
        >
          {(["pretest", "posttest"] as const).map((m) => {
            const active = mode === m;
            const score = m === "pretest" ? preTestScore : postTestScore;
            return (
              <button
                key={m}
                type="button"
                onClick={() => handleSwitchMode(m)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#231E3E] text-[#FFCA40] dark:bg-[#FFCA40] dark:text-[#231E3E]"
                    : "text-[#5C5470] hover:text-[#231E3E] dark:text-[#C8C3E6] dark:hover:text-white"
                }`}
              >
                {m === "pretest" ? "Pre-Test" : "Post-Test"}
                {score !== null ? ` (${score})` : ""}
              </button>
            );
          })}
        </div>

        {!isFinished && (
          <span className="rounded-full bg-[#FFCA40] px-3.5 py-1 font-mono text-xs font-extrabold tabular-nums text-[#231E3E]">
            Soal {currentIdx + 1} / {questions.length}
          </span>
        )}
      </div>

      {/* Bright solid segmented progress */}
      <div className="grid grid-cols-4 gap-2">
        {questions.map((q, idx) => {
          const filled = isFinished || idx <= currentIdx;
          return (
            <div
              key={q.id}
              className={`h-2.5 rounded-full transition-colors duration-200 ${
                filled
                  ? PROGRESS_SEGMENT_COLORS[idx % PROGRESS_SEGMENT_COLORS.length]
                  : "bg-[#EAE4D9] dark:bg-[#2B2548]"
              }`}
            />
          );
        })}
      </div>

      {isFinished && activeResult ? (
        <section
          className={`rounded-3xl p-6 text-center sm:p-8 ${WHITE_CARD}`}
        >
          <span className="inline-block rounded-full bg-[#059669] px-3.5 py-1 text-xs font-extrabold text-white">
            {mode === "pretest" ? "Pre-Test Selesai" : "Post-Test Selesai"}
          </span>

          <div className="mt-4 flex items-baseline justify-center gap-1">
            <span className="font-mono text-5xl font-extrabold tracking-tight tabular-nums text-[#231E3E] dark:text-white">
              {activeResult.score}
            </span>
            <span className="font-mono text-lg font-bold text-[#6E6556] dark:text-[#C8C3E6]">
              /100
            </span>
          </div>

          {/* 3 Bold Solid Result Blocks */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className={`rounded-2xl p-4 ${solidBlockClass("lavender", false)}`}
            >
              <p className="text-[11px] font-bold text-white/85">Pre → Post</p>
              <p className="mt-1 font-mono text-lg font-extrabold tabular-nums text-white">
                {preTestScore ?? "—"} → {postTestScore ?? "—"}
              </p>
            </div>

            <div className={`rounded-2xl p-4 ${solidBlockClass("mint", false)}`}>
              <p className="text-[11px] font-bold text-white/85">N-Gain</p>
              <p className="mt-1 font-mono text-lg font-extrabold tabular-nums text-white">
                {nGain.score !== null
                  ? `${nGain.score.toFixed(2)} • ${nGain.category}`
                  : "Menunggu Post"}
              </p>
            </div>

            <div
              className={`rounded-2xl p-4 ${solidBlockClass("yellow", false)}`}
            >
              <p className="text-[11px] font-bold text-[#231E3E]/80">
                Jawaban Benar
              </p>
              <p className="mt-1 font-mono text-lg font-extrabold tabular-nums text-[#231E3E]">
                {activeResult.correctCount} / {activeResult.totalQuestions}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {questions.map((q, idx) => {
              const ok = activeResult.questionCorrectMap[q.id];
              return (
                <span
                  key={q.id}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-extrabold text-white ${
                    ok ? "bg-[#059669]" : "bg-[#E11D74]"
                  }`}
                >
                  {ok ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  ) : (
                    <X className="h-3.5 w-3.5 stroke-[2.5]" />
                  )}
                  Soal {idx + 1}
                </span>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleExportCsv}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold ${TACTILE_SOLID} ${INDIGO_BTN}`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>{csvDone ? "CSV Terunduh ✓" : "Export CSV"}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold ${solidBlockClass(
                "yellow"
              )}`}
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Cetak PDF</span>
            </button>

            <button
              type="button"
              onClick={handleRetake}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-extrabold ${solidBlockClass(
                "coral"
              )}`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi</span>
            </button>
          </div>
        </section>
      ) : (
        /* Clean Pure White Solid #FFFFFF Question Card without any colored outline */
        <section className={`rounded-3xl p-6 sm:p-8 ${WHITE_CARD}`}>
          <span
            className={`inline-block rounded-full px-3.5 py-1 text-xs font-extrabold ${SOLID_PALETTE[typeTone].block}`}
          >
            {typeLabel}
          </span>

          <h1 className="mt-4 text-lg font-bold leading-relaxed text-[#231E3E] sm:text-xl dark:text-white">
            {renderInlineCode(currentQuestion.question, "heading")}
          </h1>

          {currentQuestion.type === "mcq" && (
            <McqBody
              question={currentQuestion}
              selectedId={currentDraft.mcq[currentQuestion.id]}
              onSelect={(id) => handleSelectMcq(currentQuestion.id, id)}
            />
          )}

          {currentQuestion.type === "order" && (
            <OrderBody
              question={currentQuestion}
              order={
                currentDraft.order[currentQuestion.id] ??
                currentQuestion.initialOrder
              }
              onMove={(idx, dir) =>
                handleMoveOrderItem(currentQuestion.id, idx, dir)
              }
            />
          )}

          {currentQuestion.type === "match" && (
            <MatchBody
              question={currentQuestion}
              mapping={currentDraft.match[currentQuestion.id] ?? {}}
              selectedLeft={selectedLeftByQ[currentQuestion.id] ?? null}
              onSelectLeft={(leftId) =>
                setSelectedLeftByQ((prev) => ({
                  ...prev,
                  [currentQuestion.id]:
                    prev[currentQuestion.id] === leftId ? null : leftId,
                }))
              }
              onSelectRight={(rightId) =>
                handleMatchRight(currentQuestion.id, rightId)
              }
              onClear={(leftId) => handleClearMatch(currentQuestion.id, leftId)}
            />
          )}

          <div className="mt-8 flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-35 ${WARM_NEUTRAL_BLOCK}`}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Sebelumnya</span>
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-extrabold ${solidBlockClass(
                  "coral"
                )}`}
              >
                <span>Lanjut</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-extrabold ${TACTILE_SOLID} ${INDIGO_BTN}`}
              >
                <Check className="h-4 w-4 stroke-[2.5]" />
                <span>Selesai &amp; Hitung</span>
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

/* ---------- Question bodies (100% Solid Blocks, zero pastel outlines) ---------- */

function McqBody({
  question,
  selectedId,
  onSelect,
}: {
  question: McqQuizQuestion;
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="mt-5 space-y-3">
      {question.codeSnippet && (
        <pre className="lms-scroll overflow-x-auto rounded-2xl bg-[#231E3E] p-4 font-mono text-xs text-[#F0ECFF] dark:bg-[#16132B]">
          <code>{question.codeSnippet}</code>
        </pre>
      )}

      <div className="space-y-2.5">
        {question.options.map((opt, idx) => {
          const active = selectedId === opt.id;
          const letterTone = SOLID_PALETTE[OPTION_LETTER_TONES[idx % 4]];
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelect(opt.id)}
              className={`flex w-full cursor-pointer items-center gap-3.5 rounded-2xl px-4 py-3.5 text-left text-sm font-bold ${
                active
                  ? `${TACTILE_SOLID} border-b-[#120F24] bg-[#231E3E] text-white dark:border-b-[#D49B00] dark:bg-[#FFCA40] dark:text-[#231E3E]`
                  : WARM_NEUTRAL_BLOCK
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                  active
                    ? "bg-[#FFCA40] text-[#231E3E] dark:bg-[#231E3E] dark:text-[#FFCA40]"
                    : letterTone.block
                }`}
              >
                {opt.label}
              </span>
              <span className="leading-snug">
                {renderInlineCode(
                  opt.text,
                  active ? "optionActive" : "option"
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OrderBody({
  question,
  order,
  onMove,
}: {
  question: OrderQuizQuestion;
  order: string[];
  onMove: (index: number, dir: -1 | 1) => void;
}) {
  const itemMap = new Map(question.items.map((item) => [item.id, item]));

  return (
    <div className="mt-5 space-y-2.5">
      {order.map((itemId, idx) => {
        const item = itemMap.get(itemId);
        if (!item) return null;

        return (
          <div
            key={itemId}
            className="flex items-center justify-between gap-3 rounded-2xl border-0 border-b-4 border-b-[#DDD4C0] bg-[#F5F0E6] px-4 py-3 dark:border-b-[#19152E] dark:bg-[#2F2852]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#6D28D9] font-mono text-xs font-extrabold text-white">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <code className="block truncate font-mono text-xs font-bold text-[#231E3E] sm:text-sm dark:text-white">
                  {item.code}
                </code>
                <p className="text-xs text-[#6E6556] dark:text-[#C8C3E6]">
                  {item.label}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => onMove(idx, -1)}
                aria-label="Naik"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-[#231E3E] hover:bg-[#6D28D9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 dark:bg-[#231E3E] dark:text-white dark:hover:bg-[#6D28D9] ${TACTILE_SOLID} border-b-[#D5CCB8] dark:border-b-[#120F24]`}
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={idx === order.length - 1}
                onClick={() => onMove(idx, 1)}
                aria-label="Turun"
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-[#231E3E] hover:bg-[#6D28D9] hover:text-white disabled:cursor-not-allowed disabled:opacity-30 dark:bg-[#231E3E] dark:text-white dark:hover:bg-[#6D28D9] ${TACTILE_SOLID} border-b-[#D5CCB8] dark:border-b-[#120F24]`}
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function MatchBody({
  question,
  mapping,
  selectedLeft,
  onSelectLeft,
  onSelectRight,
  onClear,
}: {
  question: MatchQuizQuestion;
  mapping: Record<string, string>;
  selectedLeft: string | null;
  onSelectLeft: (leftId: string) => void;
  onSelectRight: (rightId: string) => void;
  onClear: (leftId: string) => void;
}) {
  const rightChoices = useMemo(() => {
    const items = question.pairs.map((p) => ({
      rightId: p.rightId,
      rightLabel: p.rightLabel,
    }));
    return items.length > 1 ? [...items.slice(1), items[0]] : items;
  }, [question.pairs]);

  const leftNum = new Map(question.pairs.map((p, i) => [p.leftId, i + 1]));
  const reverse = new Map<string, string>();
  Object.entries(mapping).forEach(([l, r]) => reverse.set(r, l));

  return (
    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="space-y-2.5">
        {question.pairs.map((pair, idx) => {
          const isSelected = selectedLeft === pair.leftId;
          const isPaired = Boolean(mapping[pair.leftId]);

          return (
            <div
              key={pair.leftId}
              className={`flex items-center justify-between gap-2 rounded-2xl p-3 ${
                isSelected
                  ? solidBlockClass("yellow", false)
                  : isPaired
                  ? solidBlockClass("mint", false)
                  : WARM_NEUTRAL_BLOCK
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectLeft(pair.leftId)}
                className="flex flex-1 cursor-pointer items-center gap-2.5 text-left"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                    isPaired
                      ? "bg-white/20 text-white"
                      : "bg-[#231E3E] text-[#FFCA40]"
                  }`}
                >
                  {idx + 1}
                </span>
                <span
                  className={`font-mono text-xs font-bold ${
                    isPaired
                      ? "text-white"
                      : isSelected
                      ? "text-[#231E3E]"
                      : "text-[#231E3E] dark:text-white"
                  }`}
                >
                  {pair.leftLabel}
                </span>
              </button>

              {isPaired && (
                <button
                  type="button"
                  onClick={() => onClear(pair.leftId)}
                  aria-label="Lepas"
                  className="cursor-pointer rounded-lg p-1 text-white/85 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="space-y-2.5">
        {rightChoices.map((target) => {
          const pairedLeft = reverse.get(target.rightId);
          const num = pairedLeft ? leftNum.get(pairedLeft) : null;

          return (
            <button
              key={target.rightId}
              type="button"
              disabled={!selectedLeft}
              onClick={() => onSelectRight(target.rightId)}
              className={`flex w-full items-center justify-between gap-2.5 rounded-2xl p-3 text-left text-xs font-bold ${
                selectedLeft
                  ? `cursor-pointer ${solidBlockClass("sky", true)}`
                  : num
                  ? solidBlockClass("mint", false)
                  : WARM_NEUTRAL_BLOCK
              }`}
            >
              <span>{target.rightLabel}</span>
              {num ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white/20 px-2.5 py-1 font-mono text-[11px] font-extrabold text-white">
                  <Link2 className="h-3 w-3" />#{num}
                </span>
              ) : (
                <span
                  className={`font-mono text-[11px] ${
                    selectedLeft ? "text-white/90" : "text-[#8B7F6A]"
                  }`}
                >
                  {selectedLeft ? "Pilih" : "—"}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
