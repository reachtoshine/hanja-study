"use client";

import { useHanjaPool } from "@/lib/HanjaPool";

import { useState, useRef, useEffect, useCallback } from "react";
import { getNextSRSItem, checkDefinition } from "@/lib/hanja";
import { useStore } from "@/store/useStore";
import HanjaCard from "@/components/ui/HanjaCard";
import AnswerReveal from "@/components/ui/AnswerReveal";
import SessionHeader from "@/components/ui/SessionHeader";
import AnswerActions from "@/components/ui/AnswerActions";
import { usePracticeSession } from "@/lib/usePracticeSession";

export default function DefinitionMode() {
  const HANJA_LIST = useHanjaPool();
  const { score, recordAnswer, markCorrect } = usePracticeSession();
  const [current, setCurrent] = useState(() => getNextSRSItem(HANJA_LIST, useStore.getState().stats));
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!submitted) inputRef.current?.focus();
  }, [submitted, current]);

  const submit = useCallback(() => {
    if (submitted || !input.trim()) return;
    const ok = checkDefinition(input, current);
    setCorrect(ok);
    setSubmitted(true);
    recordAnswer(current.hanja, ok, "definition");
  }, [submitted, input, current, recordAnswer]);

  const next = useCallback(() => {
    setCurrent(getNextSRSItem(HANJA_LIST, useStore.getState().stats));
    setInput("");
    setSubmitted(false);
    setCorrect(false);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("summary, [data-answer-action]")) return;
      if (e.key === " " && submitted) {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [submitted, next]);

  return (
    <div className="flex flex-col flex-1">
      <SessionHeader label="📖 훈독 테스트" {...score} />

      <div className="flex-1 flex flex-col items-center justify-start px-4 py-6 gap-4 max-w-lg mx-auto w-full">
        <HanjaCard item={current} />

        {!submitted && (
          <div className="card p-5 w-full space-y-3 animate-fade-in">
            <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              이 한자의 <strong>뜻(훈)</strong>을 입력하세요
            </p>
            <input
              ref={inputRef}
              className="input-field"
              placeholder="예: 아름다울"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
            />
            <button className="btn btn-primary w-full" onClick={submit}>
              제출 (Enter)
            </button>
          </div>
        )}

        {submitted && (
          <div className="w-full space-y-3 animate-fade-in">
            <AnswerReveal item={current} isCorrect={correct} />
            <AnswerActions hanja={current.hanja} correct={correct} onMarkCorrect={() => {
              if (!markCorrect()) return;
              setCorrect(true);
            }} />
            <button className="btn btn-primary w-full" onClick={next}>
              다음 문제 (Space)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
