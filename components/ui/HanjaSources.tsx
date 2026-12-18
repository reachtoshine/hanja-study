import type { HanjaItem, HanjaOccurrence } from "@/lib/types";
import { useStore } from "@/store/useStore";

function locationText({ section, pages }: HanjaOccurrence) {
  const label = section.replace(/^0(?=\d+과)/, "").replace(/ \([^)]*쪽\)$/, "");
  return `${label} · ${pages.replace(/^(\d+(?:, \d+)*)/, "$1쪽")}`;
}

export default function HanjaSources({ item, studyLessons }: { item: HanjaItem; studyLessons?: number[] }) {
  const selectedLessons = useStore((state) => state.selectedLessons);
  const preferred = studyLessons ?? selectedLessons;
  const primary = item.occurrences.find(({ section }) => {
    const lesson = section.match(/^(\d+)과\./);
    return lesson && preferred?.includes(Number(lesson[1]));
  }) ?? item.occurrences[0];
  const style = { color: "var(--text-muted)" };

  if (!primary) {
    return <p className="text-xs leading-relaxed wrap-anywhere" style={style}>
      {item.variantOf ? `교과서에는 ${item.variantOf}로 표기` : "교과서 등장 위치 미확인"}
    </p>;
  }

  if (item.occurrences.length === 1) {
    return <p className="text-xs leading-relaxed wrap-anywhere" style={style}>교과서 · {locationText(primary)}</p>;
  }

  return (
    <details className="text-xs leading-relaxed text-left wrap-anywhere" style={style}>
      <summary className="cursor-pointer">
        교과서 · {locationText(primary)} <span className="font-semibold">외 {item.occurrences.length - 1}곳</span>
      </summary>
      <ul className="mt-1 space-y-1 pl-4 list-disc">
        {item.occurrences.filter((entry) => entry !== primary).map((entry, index) => (
          <li key={index}>{locationText(entry)}</li>
        ))}
      </ul>
    </details>
  );
}
