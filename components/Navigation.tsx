"use client";

import { useHanjaPool } from "@/lib/HanjaPool";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import type { QuizMode } from "@/lib/types";


interface NavItem {
  mode: QuizMode;
  icon: string;
  label: string;
  desc: string;
}

const NAV_ITEMS: NavItem[] = [
  { mode: "flashcard",  icon: "📝", label: "플래시카드", desc: "뜻+음 직접 입력" },
  { mode: "test",       icon: "筆", label: "과별 테스트", desc: "과 선택 · 한 번씩 풀고 채점" },
  { mode: "reading",    icon: "🔤", label: "음독 테스트", desc: "한자 → 음" },
  { mode: "particles",  icon: "助", label: "어조사 모드", desc: "어조사 → 음" },
  { mode: "definition", icon: "📖", label: "훈독 테스트", desc: "한자 → 뜻" },
  { mode: "multiple",   icon: "🎯", label: "객관식",    desc: "4지선다" },
  { mode: "reverse",    icon: "🔁", label: "역방향",    desc: "뜻+음 → 한자" },
  { mode: "random",     icon: "🎲", label: "랜덤 통합", desc: "모든 유형 랜덤" },
  { mode: "wrongnotes", icon: "❌", label: "오답노트",  desc: "틀린 문제 복습" },
  { mode: "search",     icon: "🔍", label: "검색",      desc: "한자/뜻/음 검색" },
  { mode: "stats",      icon: "📊", label: "통계",      desc: "학습 진도 & 정답률" },
];

export default function Navigation({ onSettings }: { onSettings: () => void }) {
  const HANJA_LIST = useHanjaPool();
  const { currentMode, setMode, darkMode, toggleDark, wrongNotes } = useStore();
  const [open, setOpen] = useState(false);

  const seenCount = HANJA_LIST.filter((item) => useStore.getState().stats[item.hanja]).length;
  const progress = Math.round((seenCount / HANJA_LIST.length) * 100);

  return (
    <>
      {/* Top bar */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-4 h-14 border-b"
        style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border)" }}
      >
        <button
          className="btn btn-ghost px-3 py-2 text-lg"
          onClick={() => setOpen(true)}
          aria-label="메뉴 열기"
        >
          ☰
        </button>

        <div className="flex items-center gap-3">
          <span className="hanja-char text-xl" style={{ color: "var(--accent)" }}>漢</span>
          <span className="font-bold text-base tracking-tight">한자 마스터</span>
        </div>

        <div className="flex items-center gap-2">
          {wrongNotes.length > 0 && (
            <button
              className="text-xs px-2 py-1 rounded-full font-bold"
              style={{ backgroundColor: "var(--incorrect-bg)", color: "var(--incorrect)" }}
              onClick={() => { setMode("wrongnotes"); }}
            >
              {wrongNotes.length}
            </button>
          )}
          <button
            className="btn btn-ghost px-3 py-2"
            onClick={toggleDark}
            aria-label="다크모드 전환"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      <button className="btn btn-ghost text-sm" onClick={onSettings}>설정 · 시험범위 변경</button>

      {/* Progress bar */}
      <div className="progress-bar" style={{ borderRadius: 0 }}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Sidebar drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="flex-1 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          {/* Panel */}
          <div
            className="w-72 h-full overflow-y-auto flex flex-col py-4 shadow-2xl animate-fade-in"
            style={{ backgroundColor: "var(--bg-card)" }}
          >
            <div className="px-4 mb-4 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="hanja-char text-2xl" style={{ color: "var(--accent)" }}>漢</span>
                  <span className="font-bold text-lg">한자 마스터</span>
                </div>
                <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                  {seenCount}/{HANJA_LIST.length}자 학습 · {progress}%
                </p>
              </div>
              <button className="btn btn-ghost p-2" onClick={() => setOpen(false)}>✕</button>
            </div>

            <div className="progress-bar mx-4 mb-5">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>

            <nav className="flex-1 px-3 space-y-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.mode}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all"
                  style={{
                    backgroundColor:
                      currentMode === item.mode ? "var(--accent-light)" : "transparent",
                    color:
                      currentMode === item.mode ? "var(--accent)" : "var(--text)",
                    fontWeight: currentMode === item.mode ? 700 : 400,
                  }}
                  onClick={() => { setMode(item.mode); setOpen(false); }}
                >
                  <span className="text-xl w-7 text-center">{item.icon}</span>
                  <div>
                    <div className="text-sm font-semibold">{item.label}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {item.desc}
                    </div>
                  </div>
                  {item.mode === "wrongnotes" && wrongNotes.length > 0 && (
                    <span
                      className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: "var(--incorrect-bg)", color: "var(--incorrect)" }}
                    >
                      {wrongNotes.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            <div className="px-4 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
              <button
                className="w-full btn btn-ghost text-sm"
                onClick={toggleDark}
              >
                {darkMode ? "☀️ 라이트 모드" : "🌙 다크 모드"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
