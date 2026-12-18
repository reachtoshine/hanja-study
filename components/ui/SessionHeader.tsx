"use client";

interface SessionHeaderProps {
  label: string;
  correct: number;
  total: number;
  streak: number;
}

export default function SessionHeader({ label, correct, total, streak }: SessionHeaderProps) {
  const rate = total === 0 ? 0 : Math.round((correct / total) * 100);
  return (
    <div
      className="flex items-center justify-between px-4 py-2 text-sm font-medium border-b"
      style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
    >
      <span>{label}</span>
      <div className="flex items-center gap-4">
        {streak >= 3 && (
          <span style={{ color: "var(--partial)" }}>🔥 {streak}</span>
        )}
        <span>
          <span style={{ color: "var(--correct)" }}>{correct}</span>
          /{total}
          {total > 0 && <span className="ml-1">({rate}%)</span>}
        </span>
      </div>
    </div>
  );
}
