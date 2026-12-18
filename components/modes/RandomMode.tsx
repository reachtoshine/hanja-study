"use client";

import { useHanjaPool } from "@/lib/HanjaPool";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  getNextSRSItem, checkReading, checkDefinition,
  checkFull, getRandomItems, normalize,
} from "@/lib/hanja";
import { useStore } from "@/store/useStore";
import type { ModeKey, HanjaItem } from "@/lib/types";
import HanjaCard from "@/components/ui/HanjaCard";
import AnswerReveal from "@/components/ui/AnswerReveal";
import SessionHeader from "@/components/ui/SessionHeader";
import AnswerActions from "@/components/ui/AnswerActions";
import { usePracticeSession } from "@/lib/usePracticeSession";

type SubMode = "full" | "reading" | "definition" | "multipleChoice" | "reverse";

function pickRandomSubMode(): SubMode {
  const modes: SubMode[] = ["full", "reading", "definition", "multipleChoice", "reverse"];
  return modes[Math.floor(Math.random() * modes.length)];
}

function buildMCOptions(correct: HanjaItem, pool: HanjaItem[]): HanjaItem[] {
  const distractors = getRandomItems(pool, 3, correct.hanja);
  return [...distractors, correct].sort(() => Math.random() - 0.5);
}

const MODE_LABELS: Record<SubMode, string> = {
  full: "📝 뜻+음 입력",
  reading: "🔤 음 입력",
  definition: "📖 뜻 입력",
  multipleChoice: "🎯 객관식",
  reverse: "🔁 역방향",
};

export default function RandomMode() {
  const HANJA_LIST = useHanjaPool();
  const { score, recordAnswer, markCorrect } = usePracticeSession();
  const [current, setCurrent] = useState(() => getNextSRSItem(HANJA_LIST, useStore.getState().stats));
  const [subMode, setSubMode] = useState<SubMode>(pickRandomSubMode);
  const [mcOptions, setMCOptions] = useState<HanjaItem[]>([]);
  const [defInput, setDefInput] = useState("");
  const [readInput, setReadInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [partialDef, setPartialDef] = useState(false);
  const [partialRead, setPartialRead] = useState(false);
  const defRef = useRef<HTMLInputElement>(null);
  const readRef = useRef<HTMLInputElement>(null);
  const singleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (subMode === "multipleChoice") {
      setMCOptions(buildMCOptions(current, HANJA_LIST));
    }
    if (!submitted) {
      setTimeout(() => {
        if (subMode === "full") defRef.current?.focus();
        else if (subMode !== "multipleChoice") singleRef.current?.focus();
      }, 50);
    }
  }, [current, subMode, submitted]);

  const submitResult = useCallback((ok: boolean, modeKey: ModeKey, defOk?: boolean, readOk?: boolean) => {
    setCorrect(ok);
    setSubmitted(true);
    recordAnswer(current.hanja, ok, modeKey);
    if (defOk !== undefined) setPartialDef(defOk);
    if (readOk !== undefined) setPartialRead(readOk);
  }, [current.hanja, recordAnswer]);

  const handleSubmitText = useCallback(() => {
    if (submitted) return;
    if (subMode === "full") {
      if (!defInput.trim() && !readInput.trim()) return;
      const r = checkFull(defInput, readInput, current);
      setPartialDef(r.defMatch);
      setPartialRead(r.readMatch);
      submitResult(r.allMatch, "full");
    } else if (subMode === "reading") {
      if (!readInput.trim()) return;
      submitResult(checkReading(readInput, current), "reading");
    } else if (subMode === "definition") {
      if (!defInput.trim()) return;
      submitResult(checkDefinition(defInput, current), "definition");
    } else if (subMode === "reverse") {
      if (!readInput.trim()) return;
      submitResult(normalize(readInput) === normalize(current.hanja), "reverse");
    }
  }, [submitted, subMode, defInput, readInput, current, submitResult]);

  const handleMCChoice = useCallback((opt: HanjaItem) => {
    if (submitted) return;
    submitResult(opt.hanja === current.hanja, "multipleChoice");
    setReadInput(opt.hanja); // store selection
  }, [submitted, current.hanja, submitResult]);

  const next = useCallback(() => {
    const n = getNextSRSItem(HANJA_LIST, useStore.getState().stats);
    setCurrent(n);
    setSubMode(pickRandomSubMode());
    setDefInput("");
    setReadInput("");
    setSubmitted(false);
    setCorrect(false);
    setPartialDef(false);
    setPartialRead(false);
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("summary, [data-answer-action]")) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT") return;
      if (e.key === " " && submitted) { e.preventDefault(); next(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [submitted, next]);

  const mcSelected = submitted ? readInput : null;

  return (
    <div className="flex flex-col flex-1">
      <SessionHeader label="🎲 랜덤 통합" {...score} />

      <div className="flex-1 flex flex-col items-center justify-start px-4 py-6 gap-4 max-w-lg mx-auto w-full">
        {/* Mode badge */}
        <div
          className="text-xs font-bold px-3 py-1 rounded-full self-start"
          style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
        >
          {MODE_LABELS[subMode]}
        </div>

        {/* Show hanja or show meaning depending on mode */}
        {subMode !== "reverse" ? (
          <HanjaCard item={current} />
        ) : (
          <div className="card w-full flex flex-col items-center justify-center py-10 px-6" style={{ minHeight: "220px" }}>
            <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>
              이 뜻+음에 해당하는 한자는?
            </p>
            {current.meanings.map((m, i) => (
              <div key={i} className="flex items-center gap-3 mb-2">
                <span className="font-bold text-2xl">{m.definition}</span>
                <span className="px-3 py-1 rounded-full font-bold text-xl"
                  style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}>
                  {m.reading}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Input area */}
        {!submitted && (
          <div className="card p-5 w-full space-y-3 animate-fade-in">
            {subMode === "full" && (
              <>
                <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>뜻과 음을 입력하세요</p>
                <input ref={defRef} className="input-field" placeholder="뜻 (예: 아름다울)" value={defInput}
                  onChange={(e) => setDefInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") readRef.current?.focus(); }} />
                <input ref={readRef} className="input-field" placeholder="음 (예: 미)" value={readInput}
                  onChange={(e) => setReadInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSubmitText(); }} />
              </>
            )}
            {subMode === "reading" && (
              <>
                <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>음을 입력하세요</p>
                <input ref={singleRef} className="input-field" placeholder="예: 미" value={readInput}
                  onChange={(e) => setReadInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSubmitText(); }} />
              </>
            )}
            {subMode === "definition" && (
              <>
                <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>뜻을 입력하세요</p>
                <input ref={singleRef} className="input-field" placeholder="예: 아름다울" value={defInput}
                  onChange={(e) => setDefInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSubmitText(); }} />
              </>
            )}
            {subMode === "reverse" && (
              <>
                <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>한자를 입력하세요</p>
                <input ref={singleRef} className="input-field text-center" maxLength={1}
                  style={{ fontSize: "2.5rem", fontFamily: "var(--hanja-font)" }}
                  placeholder="한자" value={readInput}
                  onChange={(e) => setReadInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSubmitText(); }} />
              </>
            )}

            {subMode === "multipleChoice" && (
              <div className="space-y-2 -m-1">
                <p className="text-sm font-medium mb-2" style={{ color: "var(--text-muted)" }}>올바른 뜻+음을 고르세요</p>
                {mcOptions.map((opt, i) => (
                  <button key={opt.hanja} className="w-full text-left p-4 rounded-2xl border-2 transition-all"
                    style={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: "var(--border)",
                      color: "var(--text)",
                    }}
                    onClick={() => handleMCChoice(opt)}>
                    <span className="text-xs mr-2" style={{ color: "var(--text-muted)" }}>{i + 1}.</span>
                    {opt.meanings.map((m, mi) => (
                      <span key={mi} className="font-medium text-sm mr-2">
                        {m.definition} <strong>{m.reading}</strong>
                      </span>
                    ))}
                  </button>
                ))}
              </div>
            )}

            {subMode !== "multipleChoice" && (
              <button className="btn btn-primary w-full" onClick={handleSubmitText}>
                제출 (Enter)
              </button>
            )}
          </div>
        )}

        {submitted && (
          <div className="w-full space-y-3 animate-fade-in">
            {subMode === "full" && (
              <div className="flex gap-2 flex-wrap">
                <span className={partialDef ? "badge-correct" : "badge-incorrect"}>
                  뜻: {partialDef ? "✓ 맞음" : "✗ 틀림"}
                </span>
                <span className={partialRead ? "badge-correct" : "badge-incorrect"}>
                  음: {partialRead ? "✓ 맞음" : "✗ 틀림"}
                </span>
              </div>
            )}
            <AnswerReveal item={current} isCorrect={correct} />
            <AnswerActions hanja={current.hanja} correct={correct} onMarkCorrect={() => {
              if (!markCorrect()) return;
              setCorrect(true);
              setPartialDef(true);
              setPartialRead(true);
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
