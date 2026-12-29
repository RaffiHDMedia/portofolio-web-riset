"use client";

import { useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  Zap,
} from "lucide-react";
import {
  CYCLE_KEYS,
  INDIGO_BTN,
  TACTILE_SOLID,
  WARM_NEUTRAL_BLOCK,
  WHITE_CARD,
  solidBlockClass,
} from "./palette";
import type { CodeBlockChallenge } from "./types";

interface CodeBlockSimulatorProps {
  lessonNumber: number;
  challenge: CodeBlockChallenge;
  isSolved: boolean;
  onSolved: (challengeId: string, xpReward: number) => void;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export function CodeBlockSimulator({
  lessonNumber,
  challenge,
  isSolved,
  onSolved,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
}: CodeBlockSimulatorProps) {
  const slotCount = challenge.expectedTokens.length;
  const [filledSlots, setFilledSlots] = useState<(string | null)[]>(() =>
    isSolved
      ? [...challenge.expectedTokens]
      : Array.from({ length: slotCount }, () => null)
  );
  const [checkedStatus, setCheckedStatus] = useState<
    ("idle" | "correct" | "wrong")[]
  >(() =>
    Array.from({ length: slotCount }, () => (isSolved ? "correct" : "idle"))
  );
  const [feedback, setFeedback] = useState<"idle" | "correct" | "wrong">(
    isSolved ? "correct" : "idle"
  );

  const nextEmptyIndex = filledSlots.findIndex((val) => val === null);
  const allFilled = nextEmptyIndex === -1;

  const usedCounts = new Map<string, number>();
  filledSlots.forEach((token) => {
    if (token !== null) {
      usedCounts.set(token, (usedCounts.get(token) ?? 0) + 1);
    }
  });

  const handlePickToken = (token: string) => {
    const idx = filledSlots.findIndex((v) => v === null);
    if (idx === -1) return;
    const next = [...filledSlots];
    next[idx] = token;
    setFilledSlots(next);
    setCheckedStatus(Array.from({ length: slotCount }, () => "idle"));
    setFeedback("idle");
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (filledSlots[slotIdx] === null) return;
    const next = [...filledSlots];
    next[slotIdx] = null;
    setFilledSlots(next);
    setCheckedStatus(Array.from({ length: slotCount }, () => "idle"));
    setFeedback("idle");
  };

  const handleReset = () => {
    setFilledSlots(Array.from({ length: slotCount }, () => null));
    setCheckedStatus(Array.from({ length: slotCount }, () => "idle"));
    setFeedback("idle");
  };

  const handleVerify = () => {
    if (!allFilled) return;
    const res = filledSlots.map((token, idx) =>
      token === challenge.expectedTokens[idx] ? "correct" : "wrong"
    ) as ("correct" | "wrong")[];
    setCheckedStatus(res);

    if (res.every((r) => r === "correct")) {
      setFeedback("correct");
      onSolved(challenge.id, challenge.xpReward);
    } else {
      setFeedback("wrong");
    }
  };

  const bankSeenCounts = new Map<string, number>();

  return (
    <section
      id="code-block-simulator"
      className={`rounded-3xl p-5 sm:p-6 ${WHITE_CARD}`}
    >
      {/* Header: number + prompt + prev/next */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#231E3E] font-mono text-xs font-extrabold text-[#FFCA40] dark:bg-[#FFCA40] dark:text-[#231E3E]">
            {lessonNumber}
          </span>
          <h2 className="pt-0.5 text-base font-bold leading-snug text-[#231E3E] sm:text-lg dark:text-white">
            {challenge.prompt}
          </h2>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={onPrev}
            aria-label="Materi sebelumnya"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-35 ${WARM_NEUTRAL_BLOCK}`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={onNext}
            aria-label="Materi berikutnya"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-35 ${WARM_NEUTRAL_BLOCK}`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Code stage: solid #F5F0E6 without colored outlines */}
      <div className="lms-scroll mt-5 overflow-x-auto rounded-2xl bg-[#F5F0E6] p-4 font-mono text-xs leading-loose sm:p-5 sm:text-sm dark:bg-[#1A1633]">
        <div className="space-y-2.5">
          {challenge.lines.map((segments, lineIdx) => (
            <div key={lineIdx} className="flex flex-wrap items-center gap-1.5">
              {segments.map((seg, segIdx) => {
                if (seg.type === "text") {
                  return (
                    <span
                      key={segIdx}
                      className="whitespace-pre text-[#231E3E] dark:text-[#E8E5F8]"
                    >
                      {seg.content}
                    </span>
                  );
                }

                const slotIdx = seg.slotIndex ?? 0;
                const value = filledSlots[slotIdx];
                const status = checkedStatus[slotIdx];
                const isNext = slotIdx === nextEmptyIndex;

                let pillStyle = `${TACTILE_SOLID} border-b-[#CFC5AE] bg-[#E5DEC9] text-[#5C5346] dark:border-b-[#19152E] dark:bg-[#2F2852] dark:text-[#C8C3E6]`;
                if (value !== null) {
                  if (status === "correct") {
                    pillStyle = solidBlockClass("mint", false);
                  } else if (status === "wrong") {
                    pillStyle = solidBlockClass("pink", false);
                  } else {
                    pillStyle = `${TACTILE_SOLID} border-b-[#120F24] bg-[#231E3E] text-[#FFCA40] hover:bg-[#2F2852] dark:border-b-[#D49B00] dark:bg-[#FFCA40] dark:text-[#231E3E]`;
                  }
                } else if (isNext) {
                  pillStyle = solidBlockClass("pink", false);
                }

                return (
                  <button
                    key={segIdx}
                    type="button"
                    onClick={() => handleRemoveSlot(slotIdx)}
                    className={`inline-flex h-9 min-w-[82px] cursor-pointer items-center justify-center gap-1 rounded-2xl px-3.5 text-xs font-extrabold ${pillStyle}`}
                  >
                    {value ? (
                      <>
                        <span>{value}</span>
                        {status === "correct" && (
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                        )}
                        {status === "wrong" && (
                          <X className="h-3.5 w-3.5 stroke-[2.5]" />
                        )}
                      </>
                    ) : (
                      <span>•••</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* High-contrast Bold Solid Color token pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {challenge.tokenBank.map((token, idx) => {
          const seen = bankSeenCounts.get(token) ?? 0;
          bankSeenCounts.set(token, seen + 1);
          const used = usedCounts.get(token) ?? 0;
          const isConsumed = seen < used;
          const key = CYCLE_KEYS[idx % CYCLE_KEYS.length];

          return (
            <button
              key={`${token}-${idx}`}
              type="button"
              disabled={isConsumed || allFilled}
              onClick={() => handlePickToken(token)}
              className={`h-10 rounded-2xl px-4 font-mono text-xs font-extrabold ${
                isConsumed
                  ? "cursor-not-allowed border-0 border-b-[5px] border-b-[#CFC6B2] bg-[#EAE4D9] text-[#9C9280] line-through dark:border-b-[#19152E] dark:bg-[#2B2548] dark:text-[#6B6491]"
                  : allFilled
                  ? `cursor-not-allowed opacity-50 ${solidBlockClass(key, false)}`
                  : `cursor-pointer ${solidBlockClass(key, true)}`
              }`}
            >
              {token}
            </button>
          );
        })}
      </div>

      {/* Action bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!allFilled}
            onClick={handleVerify}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold disabled:cursor-not-allowed disabled:opacity-45 ${TACTILE_SOLID} ${INDIGO_BTN}`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Periksa Jawaban</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full ${solidBlockClass(
              "coral"
            )}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {feedback === "correct" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-3.5 py-1.5 font-mono text-xs font-extrabold text-white">
            <Check className="h-3.5 w-3.5 stroke-[2.5]" />
            Tepat! +{challenge.xpReward} XP
          </span>
        ) : feedback === "wrong" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E11D74] px-3.5 py-1.5 text-xs font-bold text-white">
            <X className="h-3.5 w-3.5 stroke-[2.5]" />
            Klik blok salah untuk ganti
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFCA40] px-3 py-1 font-mono text-xs font-extrabold text-[#231E3E]">
            <Zap className="h-3 w-3 fill-current" />+{challenge.xpReward} XP
          </span>
        )}
      </div>
    </section>
  );
}
