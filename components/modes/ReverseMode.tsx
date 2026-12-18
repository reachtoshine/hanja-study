"use client";

import { useHanjaPool } from "@/lib/HanjaPool";

import { useState, useRef, useEffect, useCallback } from "react";
import { getNextSRSItem, normalize } from "@/lib/hanja";
import { useStore } from "@/store/useStore";
import AnswerReveal from "@/components/ui/AnswerReveal";
import SessionHeader from "@/components/ui/SessionHeader";
import AnswerActions from "@/components/ui/AnswerActions";
import { usePracticeSession } from "@/lib/usePracticeSession";

export default function ReverseMode() {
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
    const ok = normalize(input) === normalize(current.hanja);
    setCorrect(ok);
    setSubmitted(true);
    recordAnswer(current.hanja, ok, "reverse");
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

  const primaryMeaning = current.meanings[0];

  return (
    <div className="flex flex-col flex-1">
      <SessionHeader label="🔁 역방향" {...score} />

      <div className="flex-1 flex flex-col items-center justify-start px-4 py-6 gap-4 max-w-lg mx-auto w-full">
        {/* Show meaning, ask for hanja */}
        <div
          className="card w-full flex flex-col items-center justify-center py-10 px-6"
          style={{ minHeight: "220px" }}
        >
          <div className="text-center space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              이 뜻+음에 해당하는 한자는?
            </p>
            <div className="flex flex-col items-center gap-2">
              {current.meanings.map((m, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span
                    className="font-bold"
                    style={{ fontSize: "clamp(1.4rem, 5vw, 2rem)", color: "var(--text)" }}
                  >
                    {m.definition}
                  </span>
                  <span
                    className="px-3 py-1 rounded-full font-bold"
                    style={{
                      fontSize: "clamp(1.2rem, 4vw, 1.6rem)",
                      backgroundColor: "var(--accent-light)",
                      color: "var(--accent)",
                    }}
                  >
                    {m.reading}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {!submitted && (
          <div className="card p-5 w-full space-y-3 animate-fade-in">
            <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              한자를 입력하세요
            </p>
            <input
              ref={inputRef}
              className="input-field text-center"
              style={{ fontSize: "2.5rem", fontFamily: "var(--hanja-font)", letterSpacing: "0" }}
              placeholder="한자"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
              maxLength={1}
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
