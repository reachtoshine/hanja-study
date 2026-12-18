"use client";

import { useEffect, useState, useMemo } from "react";
import { useStore } from "@/store/useStore";
import Navigation from "@/components/Navigation";
import FlashcardMode from "@/components/modes/FlashcardMode";
import TestMode from "@/components/modes/TestMode";
import MultipleChoiceMode from "@/components/modes/MultipleChoiceMode";
import ReverseMode from "@/components/modes/ReverseMode";
import ReadingMode from "@/components/modes/ReadingMode";
import DefinitionMode from "@/components/modes/DefinitionMode";
import RandomMode from "@/components/modes/RandomMode";
import WrongNotesMode from "@/components/modes/WrongNotesMode";
import SearchMode from "@/components/modes/SearchMode";
import StatsMode from "@/components/modes/StatsMode";

import ExamRange from "@/components/ExamRange";
import { HanjaPoolContext } from "@/lib/HanjaPool";
import { HANJA_LIST, filterByLessons } from "@/lib/hanja";

export default function AppClient() {
  const { currentMode, darkMode, hanjaTypeface, selectedLessons, setLessons } = useStore();
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState(false);
  useEffect(() => { void Promise.resolve(useStore.persist.rehydrate()).then(() => setHydrated(true)); }, []);
  const pool = useMemo(() => filterByLessons(HANJA_LIST, selectedLessons ?? []), [selectedLessons]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const renderMode = () => {
    switch (currentMode) {
      case "flashcard":    return <FlashcardMode />;
      case "test":         return <TestMode />;
      case "multiple":     return <MultipleChoiceMode />;
      case "reverse":      return <ReverseMode />;
      case "reading":      return <ReadingMode />;
      case "particles":    return <ReadingMode key="particles" particlesOnly />;
      case "definition":   return <DefinitionMode />;
      case "random":       return <RandomMode />;
      case "wrongnotes":   return <WrongNotesMode />;
      case "search":       return <SearchMode />;
      case "stats":        return <StatsMode />;
      default:             return <FlashcardMode />;
    }
  };

  if (!hydrated) return <p className="p-6">학습 설정을 불러오는 중…</p>;
  if (!pool.length || settings) return <ExamRange initial={selectedLessons} onSave={(ids) => { setLessons(ids); setSettings(false); }} onCancel={pool.length ? () => setSettings(false) : undefined} />;

  return (
    <HanjaPoolContext.Provider value={pool}>
    <div className="min-h-screen flex flex-col" data-hanja-typeface={hanjaTypeface} style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
      <Navigation onSettings={() => setSettings(true)} />
      <main key={selectedLessons?.join(",")} className="flex-1 flex flex-col">
        {renderMode()}
      </main>
      <footer
        className="text-center py-3 text-xs"
        style={{ color: "var(--text-muted)", borderTop: "1px solid var(--border)" }}
      >
        made by 도영
      </footer>
    </div>
    </HanjaPoolContext.Provider>
  );
}
