"use client";

import { useState } from "react";
import { LESSONS, HANJA_LIST, filterByLessons } from "@/lib/hanja";

export default function ExamRange({ initial, onSave, onCancel, forTest = false }: {
  initial: number[] | null;
  onSave: (lessons: number[]) => void;
  onCancel?: () => void;
  forTest?: boolean;
}) {
  const [selected, setSelected] = useState<number[]>(initial ?? []);
  const count = filterByLessons(HANJA_LIST, selected).length;
  return (
    <section className="w-full max-w-lg mx-auto px-4 py-6" aria-labelledby="range-title">
      <h1 id="range-title" className="text-2xl font-bold">{forTest ? "테스트할 과를 선택하세요" : "시험범위를 선택하세요"}</h1>
      <p className="text-sm mt-2 mb-5" style={{ color: "var(--text-muted)" }}>
        {forTest ? "선택한 과의 한자가 한 번씩 나옵니다. 채점은 마지막에 합니다." : "공부할 과를 모두 골라 주세요. 저장 후에도 설정에서 바꿀 수 있습니다."}
      </p>
      <div className="flex gap-2 mb-4">
        <button className="btn btn-ghost" onClick={() => setSelected(LESSONS.map((l) => l.id))}>전체 선택</button>
        <button className="btn btn-ghost" onClick={() => setSelected([])}>선택 해제</button>
      </div>
      <fieldset className="space-y-2">
        <legend className="sr-only">학습할 과 선택</legend>
        {LESSONS.map((lesson) => (
          <label key={lesson.id} className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer"
            style={{ borderColor: selected.includes(lesson.id) ? "var(--accent)" : "var(--border)", backgroundColor: "var(--bg-card)" }}>
            <input type="checkbox" checked={selected.includes(lesson.id)}
              onChange={(e) => setSelected((prev) => e.target.checked ? [...prev, lesson.id] : prev.filter((id) => id !== lesson.id))} />
            <span>{lesson.id}과. {lesson.title}</span>
          </label>
        ))}
      </fieldset>
      <div className="sticky bottom-0 py-4 mt-4" style={{ backgroundColor: "var(--bg)" }}>
        <p className="text-sm mb-3" aria-live="polite">{selected.length}개 과 · 중복을 제외한 {count}자</p>
        <div className="flex gap-2">
          <button className="btn btn-primary flex-1" disabled={!count} onClick={() => onSave(selected)}>
            {forTest ? "테스트 시작" : initial ? "시험범위 저장" : "선택한 범위로 시작"}
          </button>
          {onCancel && <button className="btn btn-ghost" onClick={onCancel}>취소</button>}
        </div>
      </div>
    </section>
  );
}
