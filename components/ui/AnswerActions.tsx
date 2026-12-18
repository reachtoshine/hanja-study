"use client";

import { useStore } from "@/store/useStore";

export default function AnswerActions({ hanja, correct, onMarkCorrect, onKeepNote }: {
  hanja: string;
  correct: boolean;
  onMarkCorrect: () => void;
  onKeepNote?: () => void;
}) {
  const saved = useStore((state) => state.wrongNotes.includes(hanja));
  const addWrongNote = useStore((state) => state.addWrongNote);

  if (!correct) {
    return <button data-answer-action className="btn btn-ghost text-sm" onClick={onMarkCorrect}>정답으로 처리</button>;
  }

  return (
    <button data-answer-action className="btn btn-ghost text-sm" disabled={saved && !onKeepNote} onClick={() => {
      addWrongNote(hanja);
      onKeepNote?.();
    }}>
      {saved && !onKeepNote ? "오답노트에 저장됨" : "오답노트에 넣기"}
    </button>
  );
}
