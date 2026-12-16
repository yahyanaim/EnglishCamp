"use client";

import { useMemo } from "react";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { FLASHCARDS } from "@/data/flashcards";

type Question = {
  id: string;
  sentence: string;
  correctAnswer: string;
  options: string[];
};

function shuffle<T>(a: T[]): T[] {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestions(count: number): Question[] {
  const pool = shuffle(FLASHCARDS).flatMap(c => {
    if (!c.example) return [];
    const escaped = c.de.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`\\b${escaped}\\b`, "i");
    if (!pattern.test(c.example.de)) return [];
    const sentence = c.example.de.replace(pattern, "___");
    const wrong = shuffle(Array.from(new Set(FLASHCARDS.map(x => x.de))).filter(x => x.toLowerCase() !== c.de.toLowerCase())).slice(0, 3);
    return [{ id: c.id, sentence, correctAnswer: c.de, options: shuffle([c.de, ...wrong]) }];
  });
  return pool.slice(0, count);
}

const DURATION = 60;

/** Sprint: the shared liquid-glass practice card with a 60-second clock. */
export function Sprint() {
  const items = useMemo(() => buildQuestions(80), []);
  return <ChoicePractice title="Sprint" heading="Answer as many questions as you can in 60 seconds" items={items} count={items.length} xp={5} timeLimit={DURATION}
    toChoice={q => ({ text: q.sentence, options: q.options, answer: q.correctAnswer, key: q.id })}
    progressId={(_, item) => `sprint-${item.key}`} />;
}
