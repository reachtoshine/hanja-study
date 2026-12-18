"use client";

import { useHanjaPool } from "@/lib/HanjaPool";
import HanjaSources from "@/components/ui/HanjaSources";

import { useMemo } from "react";

import { useStore } from "@/store/useStore";
import type { ModeKey } from "@/lib/types";

const MODE_LABELS: Record<ModeKey, string> = {
  full: "📝 플래시카드",
  reading: "🔤 음독",
  definition: "📖 훈독",
  multipleChoice: "🎯 객관식",
  reverse: "🔁 역방향",
};

export default function StatsMode() {
  const HANJA_LIST = useHanjaPool();
  const { stats, resetStats } = useStore();

  const data = useMemo(() => {
    const entries = Object.entries(stats).filter(([ch]) => HANJA_LIST.some((item) => item.hanja === ch));
    const totalSeen = entries.length;
    const totalCorrect = entries.reduce((s, [, v]) => s + v.correct, 0);
    const totalAttempts = entries.reduce((s, [, v]) => s + v.correct + v.incorrect, 0);
    const overallRate = totalAttempts === 0 ? 0 : Math.round((totalCorrect / totalAttempts) * 100);
    const progress = Math.round((totalSeen / HANJA_LIST.length) * 100);

    // Mode-specific stats
    const modeKeys: ModeKey[] = ["full", "reading", "definition", "multipleChoice", "reverse"];
    const modeStats = modeKeys.map((key) => {
      let c = 0, inc = 0;
      entries.forEach(([, v]) => {
        c += v.modeStats[key]?.correct ?? 0;
        inc += v.modeStats[key]?.incorrect ?? 0;
      });
      const total = c + inc;
      return { key, correct: c, incorrect: inc, rate: total === 0 ? null : Math.round((c / total) * 100) };
    });

    // Top 20 most wrong
    const topWrong = entries
      .map(([hanja, v]) => ({
        hanja,
        item: HANJA_LIST.find((h) => h.hanja === hanja)!,
        incorrect: v.incorrect,
        correct: v.correct,
        rate: v.correct + v.incorrect > 0
          ? Math.round((v.incorrect / (v.correct + v.incorrect)) * 100)
          : 0,
      }))
      .filter((e) => e.incorrect > 0 && e.item)
      .sort((a, b) => b.incorrect - a.incorrect || b.rate - a.rate)
      .slice(0, 20);

    return { totalSeen, totalCorrect, totalAttempts, overallRate, progress, modeStats, topWrong };
  }, [stats, HANJA_LIST]);

  return (
    <div className="flex-1 flex flex-col px-4 py-6 max-w-lg mx-auto w-full gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">학습 통계</h2>
        <button
          className="btn btn-ghost text-sm"
          style={{ color: "var(--incorrect)" }}
          onClick={() => { if (confirm("모든 통계를 초기화할까요?")) resetStats(); }}
        >
          초기화
        </button>
      </div>

      {/* Overall progress */}
      <div className="card p-5 space-y-4">
        <h3 className="font-bold text-sm uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
          전체 진도
        </h3>
        <div className="flex items-end gap-3">
          <span className="text-5xl font-black" style={{ color: "var(--accent)" }}>
            {data.progress}%
          </span>
          <span className="text-sm mb-2" style={{ color: "var(--text-muted)" }}>
            {data.totalSeen} / {HANJA_LIST.length}자
          </span>
        </div>
        <div className="progress-bar" style={{ height: "8px" }}>
          <div className="progress-fill" style={{ width: `${data.progress}%` }} />
        </div>
      </div>

      {/* Overall accuracy */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="전체 정답률" value={`${data.overallRate}%`} accent />
        <StatCard label="총 시도" value={data.totalAttempts.toString()} />
        <StatCard label="맞힌 횟수" value={data.totalCorrect.toString()} color="var(--correct)" />
      </div>

      {/* Mode breakdown */}
      <div className="card p-5 space-y-3">
        <h3 className="font-bold text-sm uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
          모드별 정답률
        </h3>
        {data.modeStats.map((m) => (
          <div key={m.key} className="flex items-center gap-3">
            <span className="text-sm flex-1">{MODE_LABELS[m.key]}</span>
            {m.rate === null ? (
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>미응시</span>
            ) : (
              <>
                <div className="flex-1 progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${m.rate}%`,
                      backgroundColor:
                        m.rate >= 70 ? "var(--correct)" : m.rate >= 40 ? "var(--partial)" : "var(--incorrect)",
                    }}
                  />
                </div>
                <span
                  className="text-sm font-bold w-10 text-right"
                  style={{
                    color: m.rate >= 70 ? "var(--correct)" : m.rate >= 40 ? "var(--partial)" : "var(--incorrect)",
                  }}
                >
                  {m.rate}%
                </span>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Top 20 most wrong */}
      {data.topWrong.length > 0 && (
        <div className="card p-5 space-y-3">
          <h3 className="font-bold text-sm uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
            가장 많이 틀린 한자 TOP {Math.min(20, data.topWrong.length)}
          </h3>
          <div className="space-y-2">
            {data.topWrong.map((e, i) => (
              <div
                key={e.hanja}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{ backgroundColor: "var(--bg-input)" }}
              >
                <span
                  className="w-6 text-xs font-bold text-center"
                  style={{ color: "var(--text-muted)" }}
                >
                  {i + 1}
                </span>
                <span
                  className="hanja-char text-3xl"
                  style={{ minWidth: "2.5rem", textAlign: "center" }}
                >
                  {e.hanja}
                </span>
                <div className="flex-1 min-w-0">
                  {e.item?.meanings.map((m, mi) => (
                    <p key={mi} className="text-xs leading-tight">
                      {m.definition} <strong>{m.reading}</strong>
                    </p>
                  ))}
                  <HanjaSources item={e.item} />
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-bold" style={{ color: "var(--incorrect)" }}>
                    {e.rate}%
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                    틀림 {e.incorrect}회
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.totalAttempts === 0 && (
        <div className="text-center py-8" style={{ color: "var(--text-muted)" }}>
          <p className="text-4xl mb-3">📊</p>
          <p>아직 학습 기록이 없어요.</p>
          <p className="text-sm mt-1">문제를 풀면 통계가 쌓입니다!</p>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label, value, accent, color,
}: {
  label: string; value: string; accent?: boolean; color?: string;
}) {
  return (
    <div className="card p-4 text-center">
      <div
        className="text-2xl font-black"
        style={{ color: color ?? (accent ? "var(--accent)" : "var(--text)") }}
      >
        {value}
      </div>
      <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{label}</div>
    </div>
  );
}
