"use client";

import { useHanjaPool } from "@/lib/HanjaPool";

import { useState, useRef, useEffect, useCallback } from "react";
import { HANJA_LIST, getNextSRSItem, checkReading } from "@/lib/hanja";
import { useStore } from "@/store/useStore";
import HanjaCard from "@/components/ui/HanjaCard";
import AnswerReveal from "@/components/ui/AnswerReveal";
import SessionHeader from "@/components/ui/SessionHeader";
import AnswerActions from "@/components/ui/AnswerActions";
import { usePracticeSession } from "@/lib/usePracticeSession";

const particles = HANJA_LIST.flatMap((item) => {
  const meanings = item.meanings.filter(({ definition }) => /^어조사(?:$|\()/.test(definition));
  return meanings.length ? [{ ...item, meanings }] : [];
});

export default function ReadingMode({ particlesOnly = false }: { particlesOnly?: boolean }) {
  const studyPool = useHanjaPool();
  const items = particlesOnly ? particles : studyPool;
  const { score, recordAnswer, markCorrect } = usePracticeSession();
  const [current, setCurrent] = useState(() => getNextSRSItem(items, useStore.getState().stats));
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!submitted) inputRef.current?.focus();
  }, [submitted, current]);

  const submit = useCallback(() => {
    if (submitted || !input.trim()) return;
    const ok = checkReading(input, current);
    setCorrect(ok);
    setSubmitted(true);
    recordAnswer(current.hanja, ok, "reading");
  }, [submitted, input, current, recordAnswer]);

  const next = useCallback(() => {
    setCurrent(getNextSRSItem(items, useStore.getState().stats));
    setInput("");
    setSubmitted(false);
    setCorrect(false);
  }, [items]);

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
      <SessionHeader label={particlesOnly ? "助 어조사 모드" : "🔤 음독 테스트"} {...score} />

      <div className="flex-1 flex flex-col items-center justify-start px-4 py-6 gap-4 max-w-lg mx-auto w-full">
        <HanjaCard item={current} />

        {!submitted && (
          <div className="card p-5 w-full space-y-3 animate-fade-in">
            <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              {particlesOnly ? "이 어조사의 " : "이 한자의 "}<strong>음</strong>을 입력하세요
            </p>
            <input
              ref={inputRef}
              className="input-field"
              placeholder="예: 미"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) submit(); }}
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
