"use client";

import { useHanjaPool } from "@/lib/HanjaPool";

import { useState, useMemo } from "react";
import { normalize } from "@/lib/hanja";
import type { HanjaItem } from "@/lib/types";
import HanjaSources from "@/components/ui/HanjaSources";
import { useStore } from "@/store/useStore";

type SearchField = "all" | "hanja" | "definition" | "reading";

export default function SearchMode() {
  const HANJA_LIST = useHanjaPool();
  const { stats } = useStore();
  const [query, setQuery] = useState("");
  const [field, setField] = useState<SearchField>("all");

  const results = useMemo(() => {
    if (!query.trim()) return HANJA_LIST;
    const q = normalize(query);
    return HANJA_LIST.filter((item) => {
      if (field === "hanja" || field === "all") {
        if (normalize(item.hanja).includes(q)) return true;
      }
      if (field === "definition" || field === "all") {
        if (item.meanings.some((m) => normalize(m.definition).includes(q))) return true;
      }
      if (field === "reading" || field === "all") {
        if (item.meanings.some((m) => normalize(m.reading).includes(q))) return true;
      }
      return false;
    });
  }, [query, field, HANJA_LIST]);

  return (
    <div className="flex-1 flex flex-col px-4 py-6 max-w-lg mx-auto w-full gap-4">
      <h2 className="text-xl font-bold">검색</h2>

      {/* Search input */}
      <input
        className="input-field"
        placeholder="한자, 뜻, 음으로 검색..."
        value={query}
        autoFocus
        onChange={(e) => setQuery(e.target.value)}
      />

      {/* Filter chips */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "hanja", "definition", "reading"] as SearchField[]).map((f) => (
          <button
            key={f}
            className="px-3 py-1.5 rounded-full text-sm font-medium transition-all border"
            style={{
              backgroundColor: field === f ? "var(--accent)" : "var(--bg-card)",
              color: field === f ? "#fff" : "var(--text-muted)",
              borderColor: field === f ? "var(--accent)" : "var(--border)",
            }}
            onClick={() => setField(f)}
          >
            {f === "all" ? "전체" : f === "hanja" ? "한자" : f === "definition" ? "뜻" : "음"}
          </button>
        ))}
      </div>

      <p className="text-sm" style={{ color: "var(--text-muted)" }}>
        {results.length}개 결과
      </p>

      {/* Results */}
      <div className="space-y-2 overflow-y-auto pb-6">
        {results.map((item) => {
          const s = stats[item.hanja];
          const total = s ? s.correct + s.incorrect : 0;
          const rate = total > 0 ? Math.round((s!.correct / total) * 100) : null;

          return (
            <SearchCard key={item.hanja} item={item} rate={rate} total={total} query={normalize(query)} />
          );
        })}
      </div>
    </div>
  );
}

function highlight(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const idx = normalize(text).indexOf(query);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark
        style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)", borderRadius: "3px" }}
      >
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function SearchCard({
  item, rate, total, query
}: {
  item: HanjaItem; rate: number | null; total: number; query: string;
}) {
  return (
    <div className="card p-4 flex items-start gap-3">
      <span
        className="hanja-char flex-shrink-0"
        style={{ fontSize: "3.5rem", color: "var(--text)", minWidth: "4rem", textAlign: "center" }}
      >
        {item.hanja}
      </span>
      <div className="flex-1 min-w-0 space-y-1">
        {item.meanings.map((m, i) => (
          <div key={i} className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{highlight(m.definition, query)}</span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-bold"
              style={{ backgroundColor: "var(--accent-light)", color: "var(--accent)" }}
            >
              {highlight(m.reading, query)}
            </span>
          </div>
        ))}
        <HanjaSources item={item} />
      </div>
      {total > 0 && rate !== null && (
        <div className="flex-shrink-0 text-right">
          <div
            className="text-sm font-bold"
            style={{ color: rate >= 70 ? "var(--correct)" : rate >= 40 ? "var(--partial)" : "var(--incorrect)" }}
          >
            {rate}%
          </div>
          <div className="text-xs" style={{ color: "var(--text-muted)" }}>{total}회</div>
        </div>
      )}
    </div>
  );
}
