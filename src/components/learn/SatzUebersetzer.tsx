"use client";

import { useMemo, useState } from "react";
import { shuffled } from "@/lib/choiceOrder";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { PracticeChips } from "@/components/learn/PracticeChips";
import { FLASHCARDS } from "@/data/flashcards";
import { VERBS } from "@/data/conjugaise";
import { NOUN_VERB_COLLOCATIONS } from "@/data/nomen-verb-verbindungen";

type TransItem = {
  id: string;
  english: string;
  arabic: string;
  source: string;
};

function shuffleLocal<T>(a: T[]): T[] {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildItems(count: number): TransItem[] {
  const pool: TransItem[] = [];

  for (const v of VERBS) {
    for (const ex of v.examples) {
      if (ex.ar) pool.push({ id: `v-${v.infinitive}-${pool.length}`, english: ex.en, arabic: ex.ar, source: v.infinitive });
    }
  }

  for (const nvv of NOUN_VERB_COLLOCATIONS) {
    pool.push({ id: `nvv-${nvv.verb}-${nvv.noun}-${pool.length}`, english: `${nvv.verb} ${nvv.noun}`, arabic: nvv.arabic, source: `${nvv.verb} ${nvv.noun}` });
  }

  for (const fc of FLASHCARDS) {
    if (fc.example) {
      pool.push({ id: `fc-${fc.id}`, english: fc.example.de, arabic: fc.example.ar || fc.example.en, source: fc.de });
    }
  }

  const english = new Set<string>(), arabic = new Set<string>();
  return shuffleLocal(pool).filter(item => {
    if (english.has(item.english) || arabic.has(item.arabic)) return false;
    english.add(item.english); arabic.add(item.arabic); return true;
  }).slice(0, count);
}

type Mode = "english" | "arabic";
type Item = TransItem & { others: Record<Mode, string[]> };

/** Sentence translator: the shared liquid-glass practice card. Arabic → English or English → Arabic. */
export function SatzUebersetzer() {
  const [mode, setMode] = useState<Mode>("english");
  // Every prompt once; three wrong answers per sentence, picked once when the page opens.
  const items = useMemo<Item[]>(() => {
    const all = buildItems(Number.MAX_SAFE_INTEGER);
    return all.map((x, i) => { const o = shuffled(all.map((_, j) => j).filter(j => j !== i)).slice(0, 3).map(j => all[j]); return { ...x, others: { english: o.map(y => y.english), arabic: o.map(y => y.arabic) } }; });
  }, []);
  return <ChoicePractice key={mode} title="Sentence translator" heading={mode === "english" ? "Choose the English translation" : "Choose the Arabic translation"} items={items} count={10} xp={5}
    above={<PracticeChips label="Direction" value={mode} onChange={setMode} options={[{ id: "english", label: "Arabic → English" }, { id: "arabic", label: "English → Arabic" }]} />}
    toChoice={x => ({ text: mode === "english" ? x.arabic : x.english, textLang: mode === "english" ? "ar" : "en", options: [x[mode], ...x.others[mode]], answer: x[mode], optionsLang: mode === "english" ? "en" : "ar", listen: x.english, key: x.id })}
    progressId={(_, item) => `sentence-translate-${mode}-${item.key}`}
    error={{ question: item => item.text, source: "translation", sourceId: (_, item) => item.key ?? item.answer }} />;
}
