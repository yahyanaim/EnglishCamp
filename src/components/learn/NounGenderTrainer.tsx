"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

const NOUNS: { noun: string; article: "a" | "an" }[] = [
  { noun: "apple", article: "an" },
  { noun: "banana", article: "a" },
  { noun: "hour", article: "an" },
  { noun: "university", article: "a" },
  { noun: "umbrella", article: "an" },
  { noun: "dog", article: "a" },
  { noun: "honest person", article: "an" },
  { noun: "European", article: "a" },
  { noun: "orange", article: "an" },
  { noun: "cat", article: "a" },
  { noun: "elephant", article: "an" },
  { noun: "house", article: "a" },
  { noun: "ice cream", article: "an" },
  { noun: "book", article: "a" },
  { noun: "animal", article: "an" },
  { noun: "car", article: "a" },
  { noun: "airport", article: "an" },
  { noun: "table", article: "a" },
  { noun: "egg", article: "an" },
  { noun: "chair", article: "a" },
  { noun: "island", article: "an" },
  { noun: "school", article: "a" },
  { noun: "honor", article: "an" },
  { noun: "one-way street", article: "a" },
  { noun: "office", article: "an" },
  { noun: "garden", article: "a" },
  { noun: "answer", article: "an" },
  { noun: "tree", article: "a" },
  { noun: "interesting job", article: "an" },
  { noun: "friend", article: "a" },
];

const ARTICLES = ["a", "an"] as const;

const toChoice = (x: (typeof NOUNS)[number]) => ({ text: x.noun, speak: x.noun, options: [...ARTICLES], answer: x.article, why: `"${x.noun}" takes "${x.article}": ${x.article} ${x.noun}.`, key: x.noun });

/** Articles a / an: the shared liquid-glass practice screen; questions, progress keys and the mistake log are unchanged. */
export function NounGenderTrainer() {
  return <ChoicePractice title="Articles (a / an)" instruction="Choose a or an" items={NOUNS} toChoice={toChoice} count={15} xp={5}
    progressId={(_, x) => `gender-${x.key}`} error={{ question: x => `Article for "${x.key}"`, source: "gender", sourceId: (_, x) => `gender-${x.key}` }} />;
}
