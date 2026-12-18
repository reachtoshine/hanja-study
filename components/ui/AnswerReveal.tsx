"use client";

import type { HanjaItem } from "@/lib/types";
import HanjaSources from "@/components/ui/HanjaSources";

interface AnswerRevealProps {
  item: HanjaItem;
  isCorrect: boolean;
  label?: string;
}

export default function AnswerReveal({ item, isCorrect, label }: AnswerRevealProps) {
  return (
    <div
      className="card p-5 w-full animate-fade-in"
      style={{
        borderColor: isCorrect ? "var(--correct)" : "var(--incorrect)",
        borderWidth: "2px",
        backgroundColor: isCorrect ? "var(--correct-bg)" : "var(--incorrect-bg)",
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{isCorrect ? "✅" : "❌"}</span>
        <span className="font-bold text-sm" style={{ color: isCorrect ? "var(--correct)" : "var(--incorrect)" }}>
          {label ?? (isCorrect ? "정답!" : "오답")}
        </span>
      </div>

      <div className="space-y-2">
        {item.meanings.map((m, i) => (
          <div key={i} className="flex items-baseline gap-3">
            <span
              className="hanja-char text-2xl"
              style={{ color: "var(--text)", minWidth: "2rem" }}
            >
              {i === 0 ? item.hanja : ""}
            </span>
            <span className="font-bold text-base" style={{ color: "var(--text)" }}>
              {m.definition}
            </span>
            <span
              className="text-sm px-2 py-0.5 rounded-full font-bold"
              style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
            >
              {m.reading}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2"><HanjaSources item={item} /></div>
    </div>
  );
}
