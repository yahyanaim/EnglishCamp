"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { relativeAnswers } from "@/lib/practiceQuestions";

type Item = { sentence: string; blank: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { sentence: "The man ___ helped me is kind.", blank: "who", options: ["who", "whom", "which", "whose"], explanation: "'who' for people as subject of the clause" },
  { sentence: "The woman ___ I know comes from London.", blank: "whom", options: ["who", "whom", "which", "whose"], explanation: "'whom' for people as object of the clause (formal)" },
  { sentence: "The child ___ toy is broken is crying.", blank: "whose", options: ["whose", "who", "which", "whom"], explanation: "'whose' for possession (genitive)" },
  { sentence: "The dog ___ plays in the garden is mine.", blank: "that", options: ["who", "that", "whom", "whose"], explanation: "'that' for animals as subject" },
  { sentence: "The students ___ passed the exam are happy.", blank: "who", options: ["who", "whom", "which", "whose"], explanation: "'who' for people (plural) as subject" },
  { sentence: "The friend ___ I trust is honest.", blank: "whom", options: ["who", "whom", "which", "whose"], explanation: "'whom' for people as object (whom I trust)" },
  { sentence: "The book ___ I am reading is exciting.", blank: "that", options: ["who", "that", "whose", "whom"], explanation: "'that' for things" },
  { sentence: "The lady ___ bag was stolen called the police.", blank: "whose", options: ["whose", "who", "which", "whom"], explanation: "'whose' for possession with a person" },
  { sentence: "The doctor ___ I called will come tomorrow.", blank: "whom", options: ["who", "whom", "which", "whose"], explanation: "'whom' for people as object" },
  { sentence: "The people ___ we invited are all coming.", blank: "whom", options: ["who", "whom", "which", "whose"], explanation: "'whom' for people as object (formal)" },
  { sentence: "The car ___ I bought is very fast.", blank: "that", options: ["who", "that", "whose", "whom"], explanation: "'that' for things as object" },
  { sentence: "The hotel ___ we stayed at was very expensive.", blank: "which", options: ["which", "who", "whom", "whose"], explanation: "'which' refers to the hotel; the preposition 'at' remains at the end" },
  { sentence: "The city ___ I come from is small.", blank: "which", options: ["which", "who", "that", "whose"], explanation: "'which' for things (or 'that')" },
  { sentence: "The movie ___ we saw was boring.", blank: "that", options: ["who", "that", "whose", "whom"], explanation: "'that' for things" },
  { sentence: "The children ___ parents live abroad stay with their grandma.", blank: "whose", options: ["whose", "who", "which", "whom"], explanation: "'whose' for possession with people" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.sentence, options: x.options, answer: x.blank, accept: relativeAnswers(x), why: x.explanation });

/** Relative clauses: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function RelativeClausesTrainer() {
  return <ChoicePractice title="Relative clauses" instruction="Choose the relative pronoun" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `relative-${i}`} error={{ question: x => `Relative pronoun: "${x.text}"`, source: "relative", sourceId: i => `relative-${i}` }} />;
}
