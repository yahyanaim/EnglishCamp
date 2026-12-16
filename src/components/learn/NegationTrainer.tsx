"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type NegEntry = { sentence: string; answer: string; options: string[]; en: string };

const NEG: NegEntry[] = [
  { sentence: "I have ____ time.", answer: "no", options: ["not", "no", "don’t", "doesn’t"], en: "I have no time." },
  { sentence: "That is ____ correct.", answer: "not", options: ["not", "no", "don’t", "doesn’t"], en: "That is not correct." },
  { sentence: "He has ____ dog.", answer: "no", options: ["not", "no", "don’t", "doesn’t"], en: "He has no dog." },
  { sentence: "She eats ____ meat.", answer: "no", options: ["not", "no", "don’t", "doesn’t"], en: "She eats no meat." },
  { sentence: "We do ____ live in London.", answer: "not", options: ["not", "no", "don’t", "doesn’t"], en: "We do not live in London." },
  { sentence: "I have ____ money.", answer: "no", options: ["not", "no", "don’t", "doesn’t"], en: "I have no money." },
  { sentence: "The book is ____ interesting.", answer: "not", options: ["not", "no", "don’t", "doesn’t"], en: "The book is not interesting." },
  { sentence: "She has ____ siblings.", answer: "no", options: ["not", "no", "don’t", "doesn’t"], en: "She has no siblings." },
  { sentence: "I drink ____ coffee.", answer: "no", options: ["not", "no", "don’t", "doesn’t"], en: "I drink no coffee." },
  { sentence: "He does ____ work on Sunday.", answer: "not", options: ["not", "no", "don’t", "doesn’t"], en: "He does not work on Sunday." },
];

const toChoice = (x: NegEntry) => ({ text: x.sentence, options: x.options, answer: x.answer, why: `"${x.answer}" corrects the sentence: ${x.en}` });

/** Negation: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function NegationTrainer() {
  return <ChoicePractice title="Negation" instruction="Choose the word that makes the sentence negative" items={NEG} toChoice={toChoice} xp={5}
    progressId={i => `neg-${i}`} error={{ question: x => `Negation: "${x.text}"`, source: "exercise", sourceId: i => `neg-${i}` }} />;
}
