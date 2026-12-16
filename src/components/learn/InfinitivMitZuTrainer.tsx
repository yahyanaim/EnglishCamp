"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { prompt: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { prompt: "I study English ___ work in London.", correct: "to", options: ["to", "for", "so", "with"], explanation: "'to + infinitive' to express purpose." },
  { prompt: "He went to the party ___ being invited.", correct: "without", options: ["without", "to", "for", "in"], explanation: "'without + gerund' — he went even though he wasn't invited." },
  { prompt: "___ staying home, he went to the cinema.", correct: "Instead of", options: ["Instead of", "To", "Without", "For"], explanation: "'Instead of + gerund' — he chose one thing over another." },
  { prompt: "She saves money ___ buy a car.", correct: "to", options: ["to", "for", "so", "with"], explanation: "'to + infinitive' to express purpose." },
  { prompt: "He left ___ saying goodbye.", correct: "without", options: ["without", "to", "for", "in"], explanation: "'without + gerund' — he didn't say goodbye." },
  { prompt: "___ working, he went for a walk.", correct: "Instead of", options: ["Instead of", "To", "Without", "For"], explanation: "'Instead of + gerund' — choosing one action over another." },
  { prompt: "I am calling ___ inform you.", correct: "to", options: ["to", "for", "so", "with"], explanation: "'to + infinitive' to express the purpose of an action." },
  { prompt: "She took a taxi ___ miss the bus.", correct: "to not", options: ["to not", "for not", "without", "instead of"], explanation: "'to not + infinitive' — purpose expressed with negative." },
  { prompt: "He walked past ___ seeing me.", correct: "without", options: ["without", "to", "for", "in"], explanation: "'without + gerund' — he didn't see me." },
  { prompt: "___ asking, he decided alone.", correct: "Without", options: ["Without", "To", "Instead of", "For"], explanation: "'Without + gerund' — he didn't ask anyone." },
  { prompt: "I drink water ___ quench my thirst.", correct: "to", options: ["to", "for", "so", "with"], explanation: "'to + infinitive' to express purpose." },
  { prompt: "___ studying, he played video games.", correct: "Instead of", options: ["Instead of", "To", "Without", "For"], explanation: "'Instead of + gerund' — he chose fun over work." },
  { prompt: "She opened the window ___ let in fresh air.", correct: "to", options: ["to", "for", "so", "with"], explanation: "'to + infinitive' — purpose of the action." },
  { prompt: "He read the book ___ understand it.", correct: "to", options: ["to", "for", "so", "with"], explanation: "'to + infinitive' to express purpose." },
  { prompt: "She left ___ saying anything.", correct: "without", options: ["without", "to", "for", "in"], explanation: "'without + gerund' — she didn't say anything." },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.prompt, options: x.options, answer: x.correct, why: x.explanation });

/** Infinitive phrases: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function InfinitivMitZuTrainer() {
  return <ChoicePractice title="Infinitive phrases" instruction="Choose the right form" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `infinitiv-${i}`} error={{ question: x => `Infinitive: "${x.text}"`, source: "infinitive", sourceId: i => `infinitive-${i}` }} />;
}
