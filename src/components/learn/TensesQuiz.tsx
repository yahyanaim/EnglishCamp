"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

import { TENSE_IDENTIFICATION_PRACTICE, type PracticeTense } from "@/data/practice-audit-corrections";

type Tense = PracticeTense;
type TenseItem = (typeof TENSE_IDENTIFICATION_PRACTICE)[number];


const ALL_TENSES: Tense[] = ["Present Simple", "Present Continuous", "Past Simple", "Present Perfect", "Past Perfect", "Future"];


const ITEMS = TENSE_IDENTIFICATION_PRACTICE.map((item, key) => ({ ...item, key }));
const toChoice = (current: TenseItem & { key?: number }) => ({ text: current.sentence, detail: `Verb: ${current.verb}`, options: ALL_TENSES, answer: current.tense,
  why: current.explanation, key: String(current.key) });

/** Tenses quiz: which tense is it? The shared liquid-glass practice screen, ten sentences a round. */
export function TensesQuiz() {
  return <ChoicePractice title="Tenses quiz" instruction="Which tense is used in this sentence?" items={ITEMS} toChoice={toChoice} count={10} xp={10}
    progressId={(_, x) => `tenses-${x.key}`} error={{ question: x => `Tense of: "${x.text}"`, source: "tenses", sourceId: (_, x) => `tenses-${x.key}` }} />;
}
