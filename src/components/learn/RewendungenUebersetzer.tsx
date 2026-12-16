"use client";

import { useMemo, useState } from "react";
import { shuffled } from "@/lib/choiceOrder";
import { ChoicePractice, type ChoiceItem } from "@/components/learn/ChoicePractice";
import { PracticeChips } from "@/components/learn/PracticeChips";
import { IDIOMS } from "@/data/redewendungen";

type Mode = "idiom-to-meaning" | "meaning-to-idiom" | "ar";
type Idiom = (typeof IDIOMS)[number];
type Item = Idiom & { others: Idiom[] };

const MODES: { id: Mode; label: string }[] = [{ id: "idiom-to-meaning", label: "Idiom → meaning" }, { id: "meaning-to-idiom", label: "Meaning → idiom" }, { id: "ar", label: "Arabic → idiom" }];
const HEADINGS: Record<Mode, string> = { "idiom-to-meaning": "What does this idiom mean?", "meaning-to-idiom": "Which idiom has this meaning?", ar: "Which idiom matches the Arabic?" };

/** Idiom translator: the shared liquid-glass practice card, with three directions. */
export function RedewendungenUebersetzer() {
  const [mode, setMode] = useState<Mode>("idiom-to-meaning");
  // Three wrong answers per idiom, picked once when the page opens.
  const items = useMemo<Item[]>(() => IDIOMS.map(i => ({ ...i, others: shuffled(IDIOMS.filter(o => o.idiom !== i.idiom && o.meaning !== i.meaning)).slice(0, 3) })), []);
  const pool = useMemo(() => mode === "ar" ? items.filter(i => i.arabic) : items, [items, mode]);
  const toChoice = (x: Item): ChoiceItem => mode === "idiom-to-meaning"
    ? { text: x.idiom, options: [x.meaning, ...x.others.map(o => o.meaning)], answer: x.meaning, why: x.example ? `Example: ${x.example}` : undefined, speak: x.idiom, key: x.idiom }
    : { text: mode === "ar" ? x.arabic : x.meaning, textLang: mode === "ar" ? "ar" : undefined, options: [x.idiom, ...x.others.map(o => o.idiom)], answer: x.idiom, why: x.example ? `Example: ${x.example}` : undefined, listen: x.idiom, key: x.idiom };
  return <ChoicePractice key={mode} title="Idiom translator" heading={HEADINGS[mode]} items={pool} toChoice={toChoice} count={10} xp={5}
    above={<PracticeChips label="Question" value={mode} onChange={setMode} options={MODES} />}
    progressId={(_, item) => `idiom-translate-${mode}-${(item.key ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60)}`}
    error={{ question: item => item.text, source: "idiom", sourceId: (_, item) => item.key ?? item.answer }} />;
}
