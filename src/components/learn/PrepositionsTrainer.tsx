"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

const PREPOSITIONS: { prep: string; case: "time" | "place" | "movement" | "manner"; meaning: string; example: string }[] = [
  { prep: "at", case: "place", meaning: "at a specific location", example: "Wait at the bus stop." },
  { prep: "in", case: "place", meaning: "inside something", example: "The children are in the room." },
  { prep: "on", case: "place", meaning: "on a surface", example: "The keys are on the table." },
  { prep: "under", case: "place", meaning: "below something", example: "The bag is under the bed." },
  { prep: "next to", case: "place", meaning: "beside something", example: "The library is next to the school." },
  { prep: "between", case: "place", meaning: "in the middle of two things", example: "A tree stands between the houses." },
  { prep: "behind", case: "place", meaning: "at the back of", example: "The coat hangs behind the door." },
  { prep: "in front of", case: "place", meaning: "before something", example: "I am standing in front of the cinema." },
  { prep: "to", case: "movement", meaning: "going towards", example: "We walk to the park." },
  { prep: "from", case: "movement", meaning: "coming away from", example: "The train travels from London to York." },
  { prep: "into", case: "movement", meaning: "entering", example: "She walks into the house." },
  { prep: "out of", case: "movement", meaning: "leaving", example: "He steps out of the car." },
  { prep: "in", case: "time", meaning: "months, years, seasons", example: "The course begins in July." },
  { prep: "on", case: "time", meaning: "days and dates", example: "We meet on Monday." },
  { prep: "at", case: "time", meaning: "specific times", example: "The class starts at 5 o'clock." },
  { prep: "since", case: "time", meaning: "from a point in time", example: "She has worked here since 2020." },
  { prep: "for", case: "time", meaning: "duration of time", example: "They practise for two hours." },
  { prep: "by", case: "manner", meaning: "method of transport", example: "We travel by bus." },
  { prep: "with", case: "manner", meaning: "together or using", example: "I study with my friend." },
  { prep: "without", case: "manner", meaning: "not having", example: "She drinks tea without sugar." },
];

const CASE_LABELS: Record<string, string> = { time: "Time", place: "Place", movement: "Movement", manner: "Other relationship" };

const CASES = ["time", "place", "movement", "manner"] as const;

const toChoice = (x: (typeof PREPOSITIONS)[number]) => ({ text: x.prep, detail: `e.g. ${x.example}`, options: CASES.map(c => CASE_LABELS[c]), answer: CASE_LABELS[x.case],
  why: `"${x.prep}" (${x.meaning}) expresses ${CASE_LABELS[x.case].toLowerCase()}.`, key: x.prep });

/** Prepositions: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function PrepositionsTrainer() {
  return <ChoicePractice title="Prepositions" instruction="How is the preposition used in this phrase?" items={PREPOSITIONS} toChoice={toChoice} xp={5}
    progressId={(_, x) => `prep-${x.key}`} error={{ question: x => `Use of "${x.key}" in "${x.detail?.slice(5)}"`, source: "exercise", sourceId: (_, x) => `prep-${x.key}` }} />;
}
