"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { HanjaStats, QuizMode, ModeKey } from "@/lib/types";
import { computeNextInterval } from "@/lib/hanja";

interface GradedSubmission {
  hanja: string;
  correct: boolean;
  mode: ModeKey;
}

interface StoreState {
  stats: Record<string, HanjaStats>;
  wrongNotes: string[];
  currentMode: QuizMode;
  darkMode: boolean;
  hanjaTypeface: "haeseo" | "myeongjo";
  selectedLessons: number[] | null;
  setLessons: (lessons: number[]) => void;

  // actions
  setMode: (mode: QuizMode) => void;
  toggleDark: () => void;
  toggleHanjaTypeface: () => void;
  recordResult: (hanja: string, correct: boolean, mode: ModeKey) => () => boolean;
  recordResults: (answers: GradedSubmission[]) => (() => boolean)[];
  addWrongNote: (hanja: string) => void;
  removeWrongNote: (hanja: string) => void;
  clearWrongNotes: () => void;
  resetStats: () => void;
  getHanjaStats: (hanja: string) => HanjaStats;
}

const defaultStats = (): HanjaStats => ({
  correct: 0,
  incorrect: 0,
  lastSeen: 0,
  easeFactor: 2.5,
  interval: 0,
  nextReview: 0,
  modeStats: {
    full: { correct: 0, incorrect: 0 },
    reading: { correct: 0, incorrect: 0 },
    definition: { correct: 0, incorrect: 0 },
    multipleChoice: { correct: 0, incorrect: 0 },
    reverse: { correct: 0, incorrect: 0 },
  },
});

function gradeAnswer(previous: HanjaStats, correct: boolean, mode: ModeKey, time: number): HanjaStats {
  const { easeFactor, interval } = computeNextInterval(previous.easeFactor, previous.interval, correct);
  const modeStats = { ...previous.modeStats };
  if (modeStats[mode]) {
    modeStats[mode] = {
      correct: modeStats[mode].correct + Number(correct),
      incorrect: modeStats[mode].incorrect + Number(!correct),
    };
  }
  return {
    correct: previous.correct + Number(correct),
    incorrect: previous.incorrect + Number(!correct),
    lastSeen: time,
    easeFactor,
    interval,
    nextReview: time + interval * 24 * 60 * 60 * 1000,
    modeStats,
  };
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      stats: {},
      wrongNotes: [],
      currentMode: "flashcard",
      darkMode: false,
      hanjaTypeface: "haeseo",
      selectedLessons: null,
      setLessons: (lessons) => set({ selectedLessons: [...new Set(lessons)].sort((a, b) => a - b) }),

      setMode: (mode) => set({ currentMode: mode }),
      toggleDark: () => set((s) => ({ darkMode: !s.darkMode })),
      toggleHanjaTypeface: () => set((s) => ({
        hanjaTypeface: s.hanjaTypeface === "haeseo" ? "myeongjo" : "haeseo",
      })),

      recordResult: (hanja, correct, mode) => get().recordResults([{ hanja, correct, mode }])[0],

      recordResults: (answers) => {
        const stats = { ...get().stats };
        const wrongNotes = new Set(get().wrongNotes);
        const time = Date.now();
        const corrections = answers.map(({ hanja, correct, mode }) => {
          const previous = stats[hanja] ?? defaultStats();
          const graded = gradeAnswer(previous, correct, mode, time);
          const addedNote = !correct && !wrongNotes.has(hanja);
          stats[hanja] = graded;
          if (addedNote) wrongNotes.add(hanja);

          return () => {
            if (correct || get().stats[hanja] !== graded) return false;
            set((state) => ({
              stats: { ...state.stats, [hanja]: gradeAnswer(previous, true, mode, time) },
              wrongNotes: addedNote ? state.wrongNotes.filter((item) => item !== hanja) : state.wrongNotes,
            }));
            return true;
          };
        });
        set({ stats, wrongNotes: [...wrongNotes] });
        return corrections;
      },

      addWrongNote: (hanja) => {
        set((s) => ({
          wrongNotes: s.wrongNotes.includes(hanja)
            ? s.wrongNotes
            : [...s.wrongNotes, hanja],
        }));
      },

      removeWrongNote: (hanja) => {
        set((s) => ({
          wrongNotes: s.wrongNotes.filter((h) => h !== hanja),
        }));
      },

      clearWrongNotes: () => set({ wrongNotes: [] }),

      resetStats: () => set({ stats: {}, wrongNotes: [] }),

      getHanjaStats: (hanja) => {
        return get().stats[hanja] ?? defaultStats();
      },
    }),
    {
      name: "hanja-study-store",
      version: 1,
      migrate: (saved) => {
        const previous = saved as Partial<Omit<StoreState, "hanjaTypeface">> & {
          hanjaTypeface?: "haeseo" | "gothic";
        };
        return { ...previous, hanjaTypeface: previous.hanjaTypeface === "gothic" ? "myeongjo" : "haeseo" };
      },
      skipHydration: true,
    }
  )
);
