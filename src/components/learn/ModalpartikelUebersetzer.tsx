"use client";

import { useState } from "react";
import { stableOrder } from "@/lib/choiceOrder";
import { ChoicePractice, type ChoiceItem } from "@/components/learn/ChoicePractice";
import { PracticeChips } from "@/components/learn/PracticeChips";
import { DISCOURSE_MARKERS } from "@/data/modalpartikel";
import { maskPracticeTarget } from "@/lib/practiceQuestions";

type Direction = "sentence" | "meaning" | "ar";
type Item = { particle: string; meaning: string; usage: string; sentence: string; sentenceEn: string; ar?: string };

const ITEMS: Item[] = DISCOURSE_MARKERS.map(mp => ({ particle: mp.marker, meaning: mp.meaning, usage: mp.function, sentence: mp.example, sentenceEn: mp.exampleEn, ar: mp.arabic }));
const HEADINGS: Record<Direction, string> = { sentence: "Choose the missing marker", meaning: "What does this marker mean here?", ar: "Which marker matches the Arabic?" };

/** Wrong answers: markers with another function, or other meanings; the same three every time for one marker. */
function question(x: Item, direction: Direction): ChoiceItem {
  if (direction === "meaning") {
    const others = stableOrder(Array.from(new Set(ITEMS.map(i => i.meaning).filter(m => m !== x.meaning))), x.particle).slice(0, 3);
    return { text: x.sentence, options: [x.meaning, ...others], answer: x.meaning, why: x.sentenceEn !== x.sentence ? x.sentenceEn : x.usage, key: x.particle };
  }
  const others = stableOrder(Array.from(new Set(DISCOURSE_MARKERS.filter(m => m.function !== x.usage).map(m => m.marker).filter(m => m !== x.particle))), x.particle).slice(0, 3);
  return direction === "ar"
    ? { text: maskPracticeTarget(x.ar || "", x.particle), textLang: "ar", options: [x.particle, ...others], answer: x.particle, why: x.sentence, key: x.particle }
    : { text: maskPracticeTarget(x.sentence, x.particle), detail: `Meaning to express: ${x.meaning}`, options: [x.particle, ...others], answer: x.particle, listen: x.sentence, key: x.particle };
}

/** Discourse markers: the shared liquid-glass practice card, in three directions. */
export function ModalpartikelUebersetzer() {
  const [direction, setDirection] = useState<Direction>("sentence");
  const items = direction === "ar" ? ITEMS.filter(i => i.ar) : ITEMS;
  return <ChoicePractice key={direction} title="Discourse markers" heading={HEADINGS[direction]} items={items} toChoice={x => question(x, direction)} count={10} xp={5}
    above={<PracticeChips label="Question" value={direction} onChange={setDirection} options={[{ id: "sentence", label: "Fill the gap" }, { id: "meaning", label: "Marker → meaning" }, { id: "ar", label: "Arabic → marker" }]} />}
    progressId={(_, item) => `marker-${direction}-${(item.key ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} />;
}
