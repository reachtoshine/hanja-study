"use client";

import { useStore } from "@/store/useStore";
import type { HanjaItem } from "@/lib/types";
import HanjaSources from "@/components/ui/HanjaSources";

interface HanjaCardProps {
  item: HanjaItem;
  showStats?: boolean;
  studyLessons?: number[];
}

export default function HanjaCard({ item, showStats = true, studyLessons }: HanjaCardProps) {
  const stats = useStore((s) => s.stats[item.hanja]);
  const hanjaTypeface = useStore((s) => s.hanjaTypeface);
  const toggleHanjaTypeface = useStore((s) => s.toggleHanjaTypeface);

  return (
    <div
      className="card relative flex flex-col items-center justify-center px-6 pt-9 pb-5 w-full"
      style={{ minHeight: "220px" }}
    >
      <button
        type="button"
        className="absolute right-3 top-2 min-h-7 rounded-full border px-2.5 text-xs"
        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
        aria-label="해서 / 명조 전환"
        title="MS명조가 설치되어 있으면 사용하고, 그 외에는 본명조를 사용합니다."
        aria-pressed={hanjaTypeface === "myeongjo"}
        onClick={toggleHanjaTypeface}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") event.stopPropagation();
        }}
      >
        <span className={hanjaTypeface === "haeseo" ? "text-[var(--accent)]" : undefined}>해서</span>
        {" / "}
        <span className={hanjaTypeface === "myeongjo" ? "text-[var(--accent)]" : undefined}>명조</span>
      </button>
      <div
        className="hanja-char hanja-card-glyph select-none"
      >
        {item.hanja}
      </div>
      {showStats && stats && (
        <div className="mt-4 flex gap-3 text-xs" style={{ color: "var(--text-muted)" }}>
          <span className="flex items-center gap-1">
            <span style={{ color: "var(--correct)" }}>✓</span> {stats.correct}
          </span>
          <span className="flex items-center gap-1">
            <span style={{ color: "var(--incorrect)" }}>✗</span> {stats.incorrect}
          </span>
          {stats.correct + stats.incorrect > 0 && (
            <span>
              정답률 {Math.round((stats.correct / (stats.correct + stats.incorrect)) * 100)}%
            </span>
          )}
        </div>
      )}
      <div className="hanja-card-source">
        <HanjaSources item={item} studyLessons={studyLessons} />
      </div>
    </div>
  );
}
