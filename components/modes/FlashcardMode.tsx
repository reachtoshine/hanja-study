"use client";

import { useHanjaPool } from "@/lib/HanjaPool";

import { useState, useRef, useEffect, useCallback } from "react";
import { getFlashcardItem, checkFull } from "@/lib/hanja";
import { useStore } from "@/store/useStore";
import HanjaCard from "@/components/ui/HanjaCard";
import AnswerReveal from "@/components/ui/AnswerReveal";
import SessionHeader from "@/components/ui/SessionHeader";
import AnswerActions from "@/components/ui/AnswerActions";
import { usePracticeSession } from "@/lib/usePracticeSession";
import type { HanjaItem } from "@/lib/types";

type State = "input" | "result";

interface PartialResult {
  defMatch: boolean;
  readMatch: boolean;
  allMatch: boolean;
}

export default function FlashcardMode({ review }: {
  review?: { items: HanjaItem[]; onBack: () => void };
}) {
  const HANJA_LIST = useHanjaPool();
  const stats = useStore((state) => state.stats);
  const { score, recordAnswer, markCorrect } = usePracticeSession();
  const [current, setCurrent] = useState(() => review?.items[0] ?? getFlashcardItem(HANJA_LIST, stats));
  const [reviewIndex, setReviewIndex] = useState(0);
  const [keepNote, setKeepNote] = useState(false);
  const [def, setDef] = useState("");
  const [read, setRead] = useState("");
  const [phase, setPhase] = useState<State>("input");
  const [result, setResult] = useState<PartialResult | null>(null);

  const defRef = useRef<HTMLInputElement>(null);
  const readRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (phase === "input") defRef.current?.focus();
  }, [phase, current]);

  const submit = useCallback(() => {
    if (phase !== "input") return;
    if (!def.trim() && !read.trim()) return;

    const r = checkFull(def, read, current);
    setResult(r);
    setPhase("result");
    recordAnswer(current.hanja, r.allMatch, "full");
  }, [phase, def, read, current, recordAnswer]);

  const next = useCallback(() => {
    if (review) {
      if (result?.allMatch && !keepNote) useStore.getState().removeWrongNote(current.hanja);
      if (reviewIndex + 1 >= review.items.length) {
        review.onBack();
        return;
      }
      setCurrent(review.items[reviewIndex + 1]);
      setReviewIndex(reviewIndex + 1);
      setKeepNote(false);
    } else {
      setCurrent(getFlashcardItem(HANJA_LIST, useStore.getState().stats));
    }
    setDef("");
    setRead("");
    setPhase("input");
    setResult(null);
  }, [HANJA_LIST, review, reviewIndex, result, keepNote, current.hanja]);

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("summary, [data-answer-action]")) return;
      if (e.key === " " && phase === "result") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [phase, next]);

  const getLabel = () => {
    if (!result) return "";
    if (result.allMatch) return "완벽한 정답! 🎉";
    if (result.defMatch && !result.readMatch) return "뜻은 맞았어요 — 음을 확인하세요";
    if (!result.defMatch && result.readMatch) return "음은 맞았어요 — 뜻을 확인하세요";
    return "오답 — 정답을 확인하세요";
  };

  return (
    <div className="flex flex-col flex-1">
      <SessionHeader
        label={review ? `오답노트 복습 · ${reviewIndex + 1}/${review.items.length}` : "📝 플래시카드"}
        {...score}
      />

      <div className="flex-1 flex flex-col items-center justify-start px-4 py-6 gap-4 max-w-lg mx-auto w-full">
        {review && <button className="btn btn-ghost self-start text-sm" onClick={review.onBack}>← 목록</button>}
        <HanjaCard item={current} />

        {phase === "input" && (
          <div className="card p-5 w-full space-y-4 animate-fade-in">
            <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              뜻과 음을 모두 입력하세요
            </p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: "var(--text-muted)" }}>
                  뜻 (훈)
                </label>
                <input
                  ref={defRef}
                  className="input-field"
                  placeholder="예: 아름다울"
                  value={def}
                  onChange={(e) => setDef(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") readRef.current?.focus();
                  }}
                />
              </div>
              <div>
                <label className="text-xs font-bold mb-1 block" style={{ color: "var(--text-muted)" }}>
                  음
                </label>
                <input
                  ref={readRef}
                  className="input-field"
                  placeholder="예: 미"
                  value={read}
                  onChange={(e) => setRead(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") submit();
                  }}
                />
              </div>
            </div>
            <button className="btn btn-primary w-full" onClick={submit}>
              제출 (Enter)
            </button>
          </div>
        )}

        {phase === "result" && result && (
          <div className="w-full space-y-3 animate-fade-in">
            {/* Partial result badges */}
            <div className="flex gap-2 flex-wrap">
              <span className={result.defMatch ? "badge-correct" : "badge-incorrect"}>
                뜻: {result.defMatch ? "✓ 맞음" : "✗ 틀림"}
              </span>
              <span className={result.readMatch ? "badge-correct" : "badge-incorrect"}>
                음: {result.readMatch ? "✓ 맞음" : "✗ 틀림"}
              </span>
            </div>

            <AnswerReveal
              item={current}
              isCorrect={result.allMatch}
              label={getLabel()}
            />
            <AnswerActions hanja={current.hanja} correct={result.allMatch} onMarkCorrect={() => {
              if (markCorrect()) {
                setResult({ defMatch: true, readMatch: true, allMatch: true });
                if (review) setKeepNote(true);
              }
            }} onKeepNote={review && !keepNote ? () => setKeepNote(true) : undefined} />

            <button className="btn btn-primary w-full" onClick={next}>
              {review && reviewIndex + 1 === review.items.length ? "완료 (Space)" : "다음 문제 (Space)"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
