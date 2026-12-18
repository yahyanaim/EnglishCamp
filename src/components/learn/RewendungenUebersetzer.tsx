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
const HEADINGS: Record<Mode, string> = { "idiom-to-meaning": "What does the idiom in this sentence mean?", "meaning-to-idiom": "Which idiom has this meaning?", ar: "Which idiom matches the Arabic?" };

const words = (t: string) => new Set(t.toLowerCase().match(/[a-z]{4,}/g) ?? []);
/** Two meanings that share most of their words (e.g. two ways of saying "reveal a secret") would both be right. */
function similar(a: string, b: string) { const A = words(a), B = words(b); const shared = Array.from(A).filter(w => B.has(w)).length; return shared >= 2 || shared / Math.max(1, Math.min(A.size, B.size)) >= 0.5; }
/** The idiom inside its example sentence when the sentence uses it, so the learner reads it in context. */
const inContext = (x: Idiom) => x.example && x.example.toLowerCase().includes(x.idiom.toLowerCase().replace(/[.!?]$/, "").split(" ").slice(0, 2).join(" ")) ? x.example : x.idiom;

/** Idiom translator: the shared liquid-glass practice card, with three directions. */
export function RedewendungenUebersetzer() {
  const [mode, setMode] = useState<Mode>("idiom-to-meaning");
  // Three wrong answers per idiom, picked once when the page opens.
  // Three wrong answers per idiom, picked once: never a meaning close to the right one (two right answers), and of a
  // similar length so the longest option is not the giveaway (spec section 16).
  const items = useMemo<Item[]>(() => IDIOMS.map(i => ({ ...i, others: shuffled(IDIOMS.filter(o => o.idiom !== i.idiom && !similar(o.meaning, i.meaning)))
    .sort((a, b) => Math.abs(a.meaning.length - i.meaning.length) - Math.abs(b.meaning.length - i.meaning.length)).slice(0, 3) })), []);
  const pool = useMemo(() => mode === "ar" ? items.filter(i => i.arabic) : items, [items, mode]);
  const toChoice = (x: Item): ChoiceItem => mode === "idiom-to-meaning"
    ? { text: inContext(x), options: [x.meaning, ...x.others.map(o => o.meaning)], answer: x.meaning, detail: `Idiom: ${x.idiom}`, why: x.arabic || undefined, speak: inContext(x), key: x.idiom }
    : { text: mode === "ar" ? x.arabic : x.meaning, textLang: mode === "ar" ? "ar" : undefined, options: [x.idiom, ...x.others.map(o => o.idiom)], answer: x.idiom, why: x.example ? `Example: ${x.example}` : undefined, listen: x.idiom, key: x.idiom };
  return <ChoicePractice key={mode} title="Idiom translator" heading={HEADINGS[mode]} items={pool} toChoice={toChoice} count={10} xp={5}
    above={<PracticeChips label="Question" value={mode} onChange={setMode} options={MODES} />}
    progressId={(_, item) => `idiom-translate-${mode}-${(item.key ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60)}`}
    error={{ question: item => item.text, source: "idiom", sourceId: (_, item) => item.key ?? item.answer }} />;
}
