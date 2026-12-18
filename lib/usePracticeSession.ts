"use client";

import { useCallback, useRef, useState } from "react";
import type { ModeKey } from "@/lib/types";
import { useStore } from "@/store/useStore";

export function usePracticeSession() {
  const recordResult = useStore((state) => state.recordResult);
  const [score, setScore] = useState({ correct: 0, total: 0, streak: 0 });
  const latest = useRef<{ correctAnswer: () => boolean; previousStreak: number } | null>(null);

  const recordAnswer = useCallback((hanja: string, correct: boolean, mode: ModeKey) => {
    latest.current = { correctAnswer: recordResult(hanja, correct, mode), previousStreak: score.streak };
    setScore((previous) => ({
      correct: previous.correct + Number(correct),
      total: previous.total + 1,
      streak: correct ? previous.streak + 1 : 0,
    }));
  }, [recordResult, score.streak]);

  const markCorrect = () => {
    const answer = latest.current;
    if (!answer?.correctAnswer()) return false;
    setScore((previous) => ({ ...previous, correct: previous.correct + 1, streak: answer.previousStreak + 1 }));
    return true;
  };

  return { score, recordAnswer, markCorrect };
}
