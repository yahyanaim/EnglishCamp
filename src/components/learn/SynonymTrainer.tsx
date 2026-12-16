"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { word: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { word: "fast", correct: "quick", options: ["quick", "slow", "heavy", "large"], explanation: "fast = quick (both mean rapid)" },
  { word: "happy", correct: "glad", options: ["glad", "sad", "tired", "angry"], explanation: "happy = glad (both mean feeling joy)" },
  { word: "begin", correct: "start", options: ["start", "stop", "finish", "open"], explanation: "begin = start (both mean to commence)" },
  { word: "difficult", correct: "hard", options: ["hard", "easy", "simple", "clear"], explanation: "difficult = hard (both mean not easy)" },
  { word: "pretty", correct: "beautiful", options: ["beautiful", "ugly", "old", "small"], explanation: "pretty = beautiful (both mean attractive)" },
  { word: "answer", correct: "reply", options: ["reply", "ask", "silence", "shout"], explanation: "answer = reply (both mean to respond)" },
  { word: "understand", correct: "comprehend", options: ["comprehend", "forget", "learn", "hear"], explanation: "understand = comprehend (both mean to grasp meaning)" },
  { word: "need", correct: "require", options: ["require", "have", "give", "take"], explanation: "need = require (both mean to necessitate)" },
  { word: "approximately", correct: "roughly", options: ["roughly", "exactly", "never", "always"], explanation: "approximately = roughly (both mean about/around)" },
  { word: "amazing", correct: "astonishing", options: ["astonishing", "boring", "normal", "bad"], explanation: "amazing = astonishing (both mean very surprising)" },
  { word: "probably", correct: "likely", options: ["likely", "certain", "never", "always"], explanation: "probably = likely (both mean high chance)" },
  { word: "use", correct: "utilize", options: ["utilize", "buy", "seek", "find"], explanation: "use = utilize (both mean to employ)" },
  { word: "tiny", correct: "small", options: ["small", "huge", "large", "wide"], explanation: "tiny = small (both mean little)" },
  { word: "hurry", correct: "rush", options: ["rush", "sit", "relax", "wait"], explanation: "hurry = rush (both mean to move quickly)" },
  { word: "free", correct: "complimentary", options: ["complimentary", "expensive", "cheap", "valuable"], explanation: "free = complimentary (both mean at no cost)" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.word, options: x.options, answer: x.correct, why: x.explanation });

/** Synonyms: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function SynonymTrainer() {
  return <ChoicePractice title="Synonyms" instruction="Choose a word with the same meaning" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `synonym-${i}`} error={{ question: x => `Synonym of "${x.text}"`, source: "synonym", sourceId: i => `synonym-${i}` }} />;
}
