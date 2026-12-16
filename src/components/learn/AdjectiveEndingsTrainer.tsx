"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { ADJECTIVE_QUESTIONS } from "@/data/adjective-questions";

const toChoice = (x: (typeof ADJECTIVE_QUESTIONS)[number]) => ({ text: x.sentence, options: x.options, answer: x.answer, why: x.explain, key: x.id });

/** Adjective forms: the shared liquid-glass practice screen; questions, progress keys and the mistake log are unchanged. */
export function AdjectiveEndingsTrainer() {
  return <ChoicePractice title="Adjective forms" instruction="Choose the right form of the word" items={ADJECTIVE_QUESTIONS} toChoice={toChoice} count={10} xp={5}
    progressId={(_, x) => `adjective:${x.key}`} error={{ question: x => x.text, source: "exercise", sourceId: (_, x) => `adjective:${x.key}` }} />;
}
