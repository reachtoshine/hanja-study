"use client";

import { useState, useCallback } from "react";
import type { HanjaItem, ModeKey } from "@/lib/types";
import { getNextSRSItem } from "@/lib/hanja";
import { useHanjaPool } from "@/lib/HanjaPool";
import { useStore } from "@/store/useStore";

interface QuizState {
  current: HanjaItem;
  submitted: boolean;
  isCorrect: boolean | null;
  streak: number;
  sessionCorrect: number;
  sessionTotal: number;
}

export function useQuiz({ modeKey, itemPool }: { modeKey: ModeKey; itemPool?: HanjaItem[] }) {
  const { stats, recordResult } = useStore();
  const selectedPool = useHanjaPool();
  const pool = itemPool ?? selectedPool;

  const [state, setState] = useState<QuizState>(() => ({
    current: getNextSRSItem(pool, stats),
    submitted: false,
    isCorrect: null,
    streak: 0,
    sessionCorrect: 0,
    sessionTotal: 0,
  }));

  const advance = useCallback(
    (correct: boolean) => {
      recordResult(state.current.hanja, correct, modeKey);
      setState((prev) => ({
        ...prev,
        submitted: true,
        isCorrect: correct,
        streak: correct ? prev.streak + 1 : 0,
        sessionCorrect: prev.sessionCorrect + (correct ? 1 : 0),
        sessionTotal: prev.sessionTotal + 1,
      }));
    },
    [state.current.hanja, modeKey, recordResult]
  );

  const next = useCallback(() => {
    setState((prev) => ({
      ...prev,
      current: getNextSRSItem(pool, useStore.getState().stats),
      submitted: false,
      isCorrect: null,
    }));
  }, [pool]);

  return { state, advance, next };
}
