"use client";

import { useHanjaPool } from "@/lib/HanjaPool";

import { useState, useEffect, useCallback } from "react";
import { getNextSRSItem, getRandomItems } from "@/lib/hanja";
import { useStore } from "@/store/useStore";
import type { HanjaItem } from "@/lib/types";
import HanjaCard from "@/components/ui/HanjaCard";
import SessionHeader from "@/components/ui/SessionHeader";
import AnswerActions from "@/components/ui/AnswerActions";
import { usePracticeSession } from "@/lib/usePracticeSession";

function buildOptions(correct: HanjaItem, all: HanjaItem[]): HanjaItem[] {
  const distractors = getRandomItems(all, 3, correct.hanja);
  const options = [...distractors, correct].sort(() => Math.random() - 0.5);
  return options;
}

export default function MultipleChoiceMode() {
  const HANJA_LIST = useHanjaPool();
  const { score, recordAnswer, markCorrect } = usePracticeSession();
  const [current, setCurrent] = useState(() => getNextSRSItem(HANJA_LIST, useStore.getState().stats));
  const [options, setOptions] = useState(() => buildOptions(current, HANJA_LIST));
  const [selected, setSelected] = useState<string | null>(null);
  const [manuallyCorrect, setManuallyCorrect] = useState(false);
  const correct = manuallyCorrect || selected === current.hanja;

  const next = useCallback(() => {
    const n = getNextSRSItem(HANJA_LIST, useStore.getState().stats);
    setCurrent(n);
    setOptions(buildOptions(n, HANJA_LIST));
    setSelected(null);
    setManuallyCorrect(false);
  }, []);

  const choose = useCallback((h: HanjaItem) => {
    if (selected) return;
    const ok = h.hanja === current.hanja;
    setSelected(h.hanja);
    recordAnswer(current.hanja, ok, "multipleChoice");
  }, [selected, current.hanja, recordAnswer]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("summary, [data-answer-action]")) return;
      if (selected && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        next();
      }
      if (!selected) {
        const num = parseInt(e.key);
        if (num >= 1 && num <= 4) choose(options[num - 1]);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [selected, next, choose, options]);

  const getOptionStyle = (h: HanjaItem) => {
    if (!selected) {
      return {
        backgroundColor: "var(--bg-card)",
        borderColor: "var(--border)",
        color: "var(--text)",
      };
    }
    if (h.hanja === current.hanja) {
      return {
        backgroundColor: "var(--correct-bg)",
        borderColor: "var(--correct)",
        color: "var(--correct)",
      };
    }
    if (!correct && h.hanja === selected) {
      return {
        backgroundColor: "var(--incorrect-bg)",
        borderColor: "var(--incorrect)",
        color: "var(--incorrect)",
      };
    }
    return {
      backgroundColor: "var(--bg-card)",
      borderColor: "var(--border)",
      color: "var(--text-muted)",
      opacity: 0.5,
    };
  };

  return (
    <div className="flex flex-col flex-1">
      <SessionHeader label="🎯 객관식" {...score} />

      <div className="flex-1 flex flex-col items-center justify-start px-4 py-6 gap-4 max-w-lg mx-auto w-full">
        <HanjaCard item={current} />

        <div className="w-full space-y-2">
          <p className="text-sm font-medium mb-2" style={{ color: "var(--text-muted)" }}>
            뜻과 음이 올바른 것을 고르세요
          </p>
          {options.map((opt, i) => (
            <button
              key={opt.hanja}
              className="w-full text-left p-4 rounded-2xl border-2 transition-all"
              style={getOptionStyle(opt)}
              onClick={() => choose(opt)}
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 border"
                  style={{ borderColor: "currentColor" }}
                >
                  {i + 1}
                </span>
                <div>
                  {opt.meanings.map((m, mi) => (
                    <div key={mi} className="font-medium text-sm">
                      {m.definition} <span className="font-bold">{m.reading}</span>
                    </div>
                  ))}
                </div>
                {selected && opt.hanja === current.hanja && (
                  <span className="ml-auto text-lg">✅</span>
                )}
                {selected && !correct && opt.hanja === selected && opt.hanja !== current.hanja && (
                  <span className="ml-auto text-lg">❌</span>
                )}
              </div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="w-full space-y-3">
            <AnswerActions hanja={current.hanja} correct={correct} onMarkCorrect={() => {
              if (markCorrect()) setManuallyCorrect(true);
            }} />
            <button className="btn btn-primary w-full animate-fade-in" onClick={next}>다음 문제 (Space / Enter)</button>
          </div>
        )}
      </div>
    </div>
  );
}
