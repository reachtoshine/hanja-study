"use client";

import { useState, type FormEvent } from "react";
import ExamRange from "@/components/ExamRange";
import AnswerActions from "@/components/ui/AnswerActions";
import HanjaCard from "@/components/ui/HanjaCard";
import HanjaSources from "@/components/ui/HanjaSources";
import { checkFull, filterByLessons, HANJA_LIST, shuffleHanja } from "@/lib/hanja";
import type { HanjaItem } from "@/lib/types";
import { useStore } from "@/store/useStore";

interface TestAnswer {
  item: HanjaItem;
  definition: string;
  reading: string;
  correct: boolean;
}

interface GradedAnswer extends TestAnswer {
  markCorrect: () => boolean;
}

export default function TestMode() {
  const [lessons, setLessons] = useState(() => useStore.getState().selectedLessons ?? []);
  const [questions, setQuestions] = useState<HanjaItem[]>([]);
  const [answers, setAnswers] = useState<TestAnswer[]>([]);
  const [results, setResults] = useState<GradedAnswer[] | null>(null);

  function start(ids: number[]) {
    setLessons(ids);
    setQuestions(shuffleHanja(filterByLessons(HANJA_LIST, ids)));
    setAnswers([]);
    setResults(null);
  }

  function answer(definition: string, reading: string) {
    const item = questions[answers.length];
    const { allMatch: correct } = checkFull(definition, reading, item);
    const nextAnswers = [...answers, { item, definition, reading, correct }];
    setAnswers(nextAnswers);
    if (nextAnswers.length === questions.length) {
      const corrections = useStore.getState().recordResults(nextAnswers.map(({ item, correct }) => ({
        hanja: item.hanja, correct, mode: "full",
      })));
      setResults(nextAnswers.map((entry, index) => ({ ...entry, markCorrect: corrections[index] })));
      window.scrollTo(0, 0);
    }
  }

  if (questions.length === 0) {
    return <ExamRange forTest initial={lessons} onSave={start} />;
  }

  if (results) {
    const wrong = results.filter((entry) => !entry.correct);
    const correct = results.filter((entry) => entry.correct);

    function resultRow(entry: GradedAnswer) {
      return (
        <li key={entry.item.hanja} className="card p-4 space-y-2">
          <div className="flex items-baseline gap-3">
            <span className="hanja-char text-3xl">{entry.item.hanja}</span>
            <p className="text-sm">{entry.item.meanings.map((meaning) => meaning.raw).join(" / ")}</p>
          </div>
          <HanjaSources item={entry.item} studyLessons={lessons} />
          {!entry.correct && (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              내 답 · 뜻 {entry.definition || "미입력"} / 음 {entry.reading || "미입력"}
            </p>
          )}
          <AnswerActions hanja={entry.item.hanja} correct={entry.correct} onMarkCorrect={() => {
            if (!entry.markCorrect()) return;
            setResults((previous) => previous?.map((item) => item === entry ? { ...item, correct: true } : item) ?? null);
          }} />
        </li>
      );
    }

    return (
      <section className="w-full max-w-lg mx-auto px-4 py-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold">테스트 결과</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>{lessons.join(", ")}과</p>
          <p className="text-lg font-bold mt-3" aria-live="polite">{results.length}문제 중 {correct.length}개 정답 · {wrong.length}개 오답</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={() => useStore.getState().setMode("wrongnotes")}>오답노트 보기</button>
          <button className="btn btn-ghost" onClick={() => setQuestions([])}>다시 테스트</button>
        </div>
        {wrong.length > 0 ? (
          <section aria-label="틀린 한자" className="space-y-2">
            <h2 className="font-bold">틀린 한자</h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>오답을 오답노트에 저장했어요.</p>
            <ul className="space-y-2">{wrong.map(resultRow)}</ul>
          </section>
        ) : <p>모두 맞혔어요!</p>}
        {correct.length > 0 && (
          <details>
            <summary className="cursor-pointer font-bold">맞힌 한자 {correct.length}개</summary>
            <ul className="mt-2 space-y-2">{correct.map(resultRow)}</ul>
          </details>
        )}
      </section>
    );
  }

  return <TestQuestion key={answers.length} item={questions[answers.length]} index={answers.length} total={questions.length} lessons={lessons} onAnswer={answer} />;
}

function TestQuestion({ item, index, total, lessons, onAnswer }: {
  item: HanjaItem;
  index: number;
  total: number;
  lessons: number[];
  onAnswer: (definition: string, reading: string) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onAnswer(String(form.get("definition") ?? "").trim(), String(form.get("reading") ?? "").trim());
  }

  return (
    <section className="w-full max-w-lg mx-auto px-4 py-6 space-y-4">
      <div className="flex justify-between items-baseline gap-2">
        <h1 className="text-xl font-bold">과별 테스트</h1>
        <p className="text-sm tabular-nums" aria-live="polite">{index + 1} / {total}</p>
      </div>
      <HanjaCard item={item} showStats={false} studyLessons={lessons} />
      <form className="card p-5 space-y-3" onSubmit={submit}>
        <label className="block text-sm font-bold" htmlFor="test-definition">뜻 (훈)</label>
        <input id="test-definition" name="definition" className="input-field" autoComplete="off" autoFocus onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          event.currentTarget.form?.querySelector<HTMLInputElement>("#test-reading")?.focus();
        }} />
        <label className="block text-sm font-bold" htmlFor="test-reading">음</label>
        <input id="test-reading" name="reading" className="input-field" autoComplete="off" />
        <button className="btn btn-primary w-full" type="submit">
          {index + 1 === total ? "제출하고 결과 보기" : "다음 문제"}
        </button>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>모르는 답은 빈칸으로 제출할 수 있어요.</p>
      </form>
    </section>
  );
}
