"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type TwoWayEntry = { sentence: string; answer: "in" | "into"; en: string; hint: string };

const TWO_WAY: TwoWayEntry[] = [
  { sentence: "I go ____ the cinema.", answer: "into", en: "movement toward the interior", hint: "direction or location?" },
  { sentence: "I am ____ the cinema.", answer: "in", en: "location inside", hint: "direction or location?" },
  { sentence: "The book lies ____ the drawer.", answer: "in", en: "location inside the drawer", hint: "direction or location?" },
  { sentence: "I put the book ____ the drawer.", answer: "into", en: "movement toward the interior", hint: "direction or location?" },
  { sentence: "She goes ____ the school.", answer: "into", en: "movement toward", hint: "direction or location?" },
  { sentence: "She studies ____ the school.", answer: "in", en: "location", hint: "direction or location?" },
  { sentence: "The cat jumps ____ the box.", answer: "into", en: "movement toward the interior", hint: "direction or location?" },
  { sentence: "The cat sleeps ____ the box.", answer: "in", en: "location inside", hint: "direction or location?" },
  { sentence: "We drive ____ the city.", answer: "into", en: "movement toward", hint: "direction or location?" },
  { sentence: "We live ____ the city.", answer: "in", en: "location", hint: "direction or location?" },
  { sentence: "He threw the ball ____ the water.", answer: "into", en: "movement", hint: "direction or location?" },
  { sentence: "The fish swim ____ the water.", answer: "in", en: "location", hint: "direction or location?" },
];

const LABEL = { into: "into (movement)", in: "in (location)" } as const;
const toChoice = (x: TwoWayEntry) => ({ text: x.sentence, detail: x.hint, options: [LABEL.into, LABEL.in], answer: LABEL[x.answer], why: x.en });

/** Direction vs location: the shared liquid-glass practice screen; questions, progress keys and the mistake log are unchanged. */
export function TwoWayPrepositionsTrainer() {
  return <ChoicePractice title="Direction vs location" instruction="Movement into a place, or a position in it?" items={TWO_WAY} toChoice={toChoice} count={8} xp={5}
    progressId={i => `twoway-${i}`} error={{ question: x => `Preposition: "${x.text}"`, source: "exercise", sourceId: i => `twoway-${i}` }} />;
}
