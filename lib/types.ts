export interface HanjaRaw {
  hanja: string;
  meaning: string[];
  answerAliases?: string[];
  lessons: number[];
  occurrences: HanjaOccurrence[];
  variantOf?: string;
}

export interface HanjaOccurrence {
  section: string;
  pages: string;
}

export interface ParsedMeaning {
  definition: string;
  reading: string;
  raw: string;
}

export interface HanjaItem {
  hanja: string;
  meanings: ParsedMeaning[];
  answerAliases: string[];
  lessons: number[];
  occurrences: HanjaOccurrence[];
  variantOf?: string;
}

export type QuizMode =
  | "flashcard"    // 뜻+음 직접 입력
  | "test"         // 과별 테스트
  | "multiple"     // 4지선다
  | "reverse"      // 뜻+음 → 한자 입력
  | "reading"      // 음만 입력
  | "particles"    // 어조사의 음만 입력
  | "definition"   // 뜻만 입력
  | "random"       // 통합 랜덤
  | "wrongnotes"   // 오답노트
  | "search"       // 검색
  | "stats";       // 통계

export type ModeKey = "full" | "reading" | "definition" | "multipleChoice" | "reverse";

export interface HanjaStats {
  correct: number;
  incorrect: number;
  lastSeen: number;
  easeFactor: number; // SRS: starts at 2.5
  interval: number;   // SRS: days until next review
  nextReview: number; // timestamp
  modeStats: Record<ModeKey, { correct: number; incorrect: number }>;
}

export interface AppState {
  stats: Record<string, HanjaStats>;
  wrongNotes: string[]; // hanja characters
  currentMode: QuizMode;
  darkMode: boolean;
}
