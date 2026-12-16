"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type ConjunctionItem = { clause1: string; clause2: string; conjunction: string; en: string };

const ITEMS: ConjunctionItem[] = [
  { clause1: "I like tea", clause2: "my brother likes coffee", conjunction: "but", en: "I like tea, but my brother likes coffee" },
  { clause1: "He studies medicine", clause2: "she studies law", conjunction: "and", en: "He studies medicine and she studies law" },
  { clause1: "Do you take the bus", clause2: "do you walk", conjunction: "or", en: "Do you take the bus or walk?" },
  { clause1: "He didn't come to the party", clause2: "he was sick", conjunction: "because", en: "He didn't come to the party because he was sick" },
  { clause1: "That is not green", clause2: "blue", conjunction: "but rather", en: "That is not green but rather blue" },
  { clause1: "I learn English", clause2: "my friend learns French", conjunction: "and", en: "I learn English and my friend learns French" },
  { clause1: "She is tired", clause2: "she continues", conjunction: "but", en: "She is tired but she continues" },
  { clause1: "Do we go to the cinema", clause2: "do we stay at home", conjunction: "or", en: "Do we go to the cinema or stay at home?" },
  { clause1: "We must hurry", clause2: "the train is coming soon", conjunction: "because", en: "We must hurry because the train is coming soon" },
  { clause1: "That is not a table", clause2: "a desk", conjunction: "but rather", en: "That is not a table but rather a desk" },
  { clause1: "He has little money", clause2: "he is happy", conjunction: "but", en: "He has little money but he is happy" },
  { clause1: "I cook dinner", clause2: "you set the table", conjunction: "and", en: "I cook dinner and you set the table" },
  { clause1: "Would you like coffee", clause2: "tea", conjunction: "or", en: "Would you like coffee or tea?" },
  { clause1: "She speaks English well", clause2: "she practices every day", conjunction: "because", en: "She speaks English well because she practices every day" },
  { clause1: "That is not expensive", clause2: "very cheap", conjunction: "but rather", en: "That is not expensive but rather very cheap" },
];

const CONJUNCTIONS = ["and", "but", "or", "because", "but rather"];

const PURPOSE: Record<string, string> = { and: "add a second fact", but: "contrast two ideas", or: "offer alternatives", because: "give a reason", "but rather": "correct the first idea" };
const toChoice = (x: ConjunctionItem) => ({ text: `${x.clause1} ___ ${x.clause2}`, detail: `Purpose: ${PURPOSE[x.conjunction]}`, options: CONJUNCTIONS, answer: x.conjunction, why: `"${x.conjunction}" connects: ${x.en}` });

/** Linking ideas: the shared liquid-glass practice screen; questions, progress keys and the mistake log are unchanged. */
export function CoordinatingConjunctionsTrainer() {
  return <ChoicePractice title="Linking ideas" instruction="Choose a linker for the stated relationship" items={ITEMS} toChoice={toChoice} count={12} xp={5}
    progressId={i => `conj-${i}`} error={{ question: x => `Conjunction: "${x.text}"`, source: "conjunction", sourceId: i => `conj-${i}` }} />;
}
