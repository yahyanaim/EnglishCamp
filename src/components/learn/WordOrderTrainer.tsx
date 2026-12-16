"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { WORD_ORDER_PRACTICE } from "@/data/practice-audit-corrections";

type WOEntry = { en: string; options: string[]; correct: string; explanation: string };

const WO: WOEntry[] = WORD_ORDER_PRACTICE;
const toChoice = (x: (typeof WO)[number]) => ({ text: x.en, options: x.options, answer: x.correct, why: x.explanation });

/** Word order: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function WordOrderTrainer() {
  return <ChoicePractice title="Word order" instruction="Read the hint, then choose the correct sentence" items={WO} toChoice={toChoice} xp={5}
    progressId={i => `wo-${i}`} error={{ question: x => `Word order: "${x.text}"`, source: "exercise", sourceId: i => `wo-${i}` }} />;
}
