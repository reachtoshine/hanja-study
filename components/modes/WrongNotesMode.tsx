"use client";

import { useState } from "react";
import { HANJA_LIST, shuffleHanja } from "@/lib/hanja";
import { useStore } from "@/store/useStore";
import type { HanjaItem } from "@/lib/types";
import FlashcardMode from "@/components/modes/FlashcardMode";
import HanjaSources from "@/components/ui/HanjaSources";

export default function WrongNotesMode() {
  const { wrongNotes, removeWrongNote, clearWrongNotes, setMode } = useStore();
  const [reviewItems, setReviewItems] = useState<HanjaItem[] | null>(null);

  const wrongItems = HANJA_LIST.filter((item) => wrongNotes.includes(item.hanja));

  if (reviewItems) {
    return <FlashcardMode review={{ items: reviewItems, onBack: () => setReviewItems(null) }} />;
  }

  if (wrongItems.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 text-center gap-4">
        <div className="text-6xl">🎉</div>
        <h2 className="text-2xl font-bold">오답노트가 비었어요!</h2>
        <p style={{ color: "var(--text-muted)" }}>틀린 문제가 없거나 모두 삭제했어요.</p>
        <button className="btn btn-primary" onClick={() => setMode("flashcard")}>
          플래시카드 시작
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col px-4 py-6 max-w-lg mx-auto w-full gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">오답노트</h2>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
            {wrongItems.length}개의 한자
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-ghost text-sm" onClick={clearWrongNotes}>
            전체 삭제
          </button>
          <button className="btn btn-primary" onClick={() => setReviewItems(shuffleHanja(wrongItems))}>
            복습 시작
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {wrongItems.map((item) => (
          <div
            key={item.hanja}
            className="card p-3 flex flex-col items-center gap-1 relative"
          >
            <span className="hanja-char text-4xl">{item.hanja}</span>
            <span className="text-xs text-center leading-tight" style={{ color: "var(--text-muted)" }}>
              {item.meanings.map((m) => m.raw).join(" / ")}
            </span>
            <HanjaSources item={item} />
            <button
              className="absolute top-1 right-1 text-xs w-5 h-5 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "var(--bg-input)", color: "var(--text-muted)" }}
              onClick={() => removeWrongNote(item.hanja)}
              title="삭제"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
