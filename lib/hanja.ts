import type { HanjaRaw, HanjaItem, ParsedMeaning } from "./types";
import rawData from "../public/hanja_master.json";

/** "아름다울 미" → { definition: "아름다울", reading: "미" } */
export function parseMeaning(raw: string): ParsedMeaning {
  const parts = raw.trim().split(/\s+/);
  const reading = parts[parts.length - 1];
  const definition = parts.slice(0, parts.length - 1).join(" ");
  return { definition, reading, raw };
}

export const HANJA_LIST: HanjaItem[] = (rawData.hanja as HanjaRaw[]).map(
  (item) => ({
    hanja: item.hanja,
    meanings: item.meaning.map(parseMeaning),
    answerAliases: (item.answerAliases ?? []).map((answer) => parseMeaning(answer).definition),
    lessons: item.lessons,
    occurrences: item.occurrences,
    variantOf: item.variantOf,
  })
);

export const LESSONS = rawData.lessons;

export function filterByLessons(list: HanjaItem[], lessons: number[]): HanjaItem[] {
  return list.filter((item) => item.lessons.some((id) => lessons.includes(id)));
}

export function shuffleHanja(items: HanjaItem[]): HanjaItem[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

export function getRandomItems(arr: HanjaItem[], count: number, exclude?: string): HanjaItem[] {
  const pool = exclude ? arr.filter((h) => h.hanja !== exclude) : arr;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getReadings(item: HanjaItem): string[] {
  return item.meanings.map((m) => m.reading);
}

export function getDefinitions(item: HanjaItem): string[] {
  return item.meanings.map((m) => m.definition);
}

export function normalize(s: string): string {
  return s.trim().toLowerCase();
}

export function checkReading(input: string, item: HanjaItem): boolean {
  const n = normalize(input);
  return getReadings(item).some((r) => normalize(r) === n);
}

export function checkDefinition(input: string, item: HanjaItem): boolean {
  const n = normalize(input);
  return getDefinitions(item).some((d) => normalize(d) === n)
    || item.answerAliases.some((alias) => normalize(alias) === n);
}

export function checkFull(
  defInput: string,
  readInput: string,
  item: HanjaItem
): { defMatch: boolean; readMatch: boolean; allMatch: boolean } {
  const defMatch = checkDefinition(defInput, item);
  const readMatch = checkReading(readInput, item);
  return { defMatch, readMatch, allMatch: defMatch && readMatch };
}

/** SRS: compute next interval using SM-2 algorithm */
export function computeNextInterval(
  easeFactor: number,
  interval: number,
  correct: boolean
): { easeFactor: number; interval: number } {
  if (!correct) {
    return { easeFactor: Math.max(1.3, easeFactor - 0.2), interval: 1 };
  }
  const newInterval =
    interval === 0 ? 1 : interval === 1 ? 3 : Math.round(interval * easeFactor);
  const newEase = Math.max(1.3, easeFactor + 0.1);
  return { easeFactor: newEase, interval: newInterval };
}

/** Pick next item weighted by SRS priority */
export function getNextSRSItem(
  list: HanjaItem[],
  stats: Record<string, import("./types").HanjaStats>
): HanjaItem {
  const now = Date.now();
  // Due items first
  const due = list.filter((h) => {
    const s = stats[h.hanja];
    if (!s) return true;
    return s.nextReview <= now;
  });

  if (due.length > 0) {
    // Among due items, prioritize high error rate
    const scored = due.map((h) => {
      const s = stats[h.hanja];
      if (!s) return { h, score: 1000 };
      const total = s.correct + s.incorrect;
      const errorRate = total === 0 ? 0.5 : s.incorrect / total;
      return { h, score: errorRate * 100 + (now - s.lastSeen) / 1000 / 60 };
    });
    scored.sort((a, b) => b.score - a.score);
    // Weighted random from top 30%
    const top = scored.slice(0, Math.max(1, Math.floor(scored.length * 0.3)));
    return top[Math.floor(Math.random() * top.length)].h;
  }

  // No due items: pick random
  return list[Math.floor(Math.random() * list.length)];
}

export function getFlashcardItem(
  list: HanjaItem[],
  stats: Record<string, import("./types").HanjaStats>
): HanjaItem {
  const unseen = list.filter((item) => !stats[item.hanja]);
  if (unseen.length > 0 && Math.random() < 0.8) {
    return unseen[Math.floor(Math.random() * unseen.length)];
  }
  return getNextSRSItem(list, stats);
}

export const QUIZ_MODE_TYPES: Array<"full" | "reading" | "definition" | "multipleChoice" | "reverse"> =
  ["full", "reading", "definition", "multipleChoice", "reverse"];
