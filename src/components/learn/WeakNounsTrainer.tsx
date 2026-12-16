"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { sentence: string; options: string[]; correct: string; explanation: string; noun: string };

const ITEMS: Item[] = [
  { noun: "student", sentence: "I see three ___ in the library.", correct: "students", options: ["student", "students", "student's", "students'"], explanation: "Regular plural: student + s → students" },
  { noun: "name", sentence: "My ___ is John.", correct: "name", options: ["name", "names", "name's", "names'"], explanation: "Singular: 'my name' refers to one name." },
  { noun: "name", sentence: "Do you know their ___?", correct: "names", options: ["name", "names", "name's", "names'"], explanation: "Plural: 'their names' means more than one name." },
  { noun: "child", sentence: "The ___ are playing in the garden.", correct: "children", options: ["child", "children", "childs", "child's"], explanation: "Irregular plural: child → children" },
  { noun: "child", sentence: "I gave the ___ a ball.", correct: "child", options: ["child", "children", "childs", "child's"], explanation: "Singular: 'the child' refers to one child." },
  { noun: "man", sentence: "Good morning, ___ Smith!", correct: "Mr", options: ["Mr", "Mrs", "Ms", "Sir"], explanation: "'Mr' is used before a man's surname." },
  { noun: "man", sentence: "The ___ are working hard.", correct: "men", options: ["man", "men", "mans", "man's"], explanation: "Irregular plural: man → men" },
  { noun: "colleague", sentence: "My ___ name is Peter.", correct: "colleague's", options: ["colleague", "colleagues", "colleague's", "colleagues'"], explanation: "Possessive: colleague + 's → colleague's (one colleague)" },
  { noun: "colleague", sentence: "I help my ___ with their work.", correct: "colleagues", options: ["colleague", "colleagues", "colleague's", "colleagues'"], explanation: "Plural: more than one colleague." },
  { noun: "person", sentence: "All ___ are mortal.", correct: "people", options: ["person", "people", "persons", "person's"], explanation: "Irregular plural: person → people" },
  { noun: "person", sentence: "That is a friendly ___.", correct: "person", options: ["person", "people", "persons", "person's"], explanation: "Singular: 'a person' refers to one individual." },
  { noun: "neighbor", sentence: "Our ___ has a dog.", correct: "neighbor", options: ["neighbor", "neighbors", "neighbor's", "neighbors'"], explanation: "Singular: one neighbor." },
  { noun: "neighbor", sentence: "We visit our ___ house.", correct: "neighbor's", options: ["neighbor", "neighbors", "neighbor's", "neighbors'"], explanation: "Possessive singular: neighbor + 's → neighbor's house" },
  { noun: "president", sentence: "The ___ is giving a speech.", correct: "president", options: ["president", "presidents", "president's", "presidents'"], explanation: "Singular: one president." },
  { noun: "president", sentence: "The speech of the ___ was great.", correct: "president", options: ["president", "presidents", "president's", "presidents'"], explanation: "Singular: 'the president' (no change after 'of the')." },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.sentence, options: x.options, answer: x.correct, why: x.explanation, key: x.noun });

/** Noun forms: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function WeakNounsTrainer() {
  return <ChoicePractice title="Noun forms" instruction="Choose the right form of the noun" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={(i, x) => `weak-${x.key}-${i}`} error={{ question: x => `Weak noun: "${x.text}"`, source: "weaknoun", sourceId: (i, x) => `weak-${x.key}-${i}` }} />;
}
