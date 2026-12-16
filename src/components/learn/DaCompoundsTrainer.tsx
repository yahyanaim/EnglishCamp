"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type DaItem = { question: string; answer: string; options: string[]; en: string };

const ITEMS: DaItem[] = [
  { question: "The bus is late. I am still waiting ___ it.", answer: "for", options: ["for", "on", "at", "with"], en: "The bus is late. I am still waiting for it." },
  { question: "That exam was difficult. I still think ___ it.", answer: "about", options: ["about", "at", "on", "for"], en: "That exam was difficult. I still think about it." },
  { question: "The plan sounds sensible. I agree ___ it.", answer: "with", options: ["with", "from", "on", "for"], en: "The plan sounds sensible. I agree with it." },
  { question: "Art is fascinating. I am interested ___ it.", answer: "in", options: ["in", "on", "at", "for"], en: "Art is fascinating. I am interested in it." },
  { question: "I oppose this harmful proposal. I am ___ it.", answer: "against", options: ["against", "for", "with", "about"], en: "I oppose this harmful proposal. I am against it." },
  { question: "Please pay attention. I am speaking directly ___ you.", answer: "to", options: ["to", "at", "on", "for"], en: "Please pay attention. I am speaking directly to you." },
  { question: "There was an accident. I heard ___ it on the news.", answer: "about", options: ["about", "at", "for", "from"], en: "There was an accident. I heard about it on the news." },
  { question: "That song brings back my childhood. It reminds me ___ it.", answer: "of", options: ["of", "at", "for", "with"], en: "That song brings back my childhood. It reminds me of it." },
  { question: "The holiday starts soon. I am looking forward ___ it.", answer: "to", options: ["to", "for", "at", "on"], en: "The holiday starts soon. I am looking forward to it." },
  { question: "This problem is urgent. I am dealing ___ it now.", answer: "with", options: ["with", "about", "for", "on"], en: "This problem is urgent. I am dealing with it now." },
  { question: "I support this idea. I am ___ it.", answer: "for", options: ["for", "with", "about", "in"], en: "I support this idea. I am for it." },
  { question: "They added a clause to the law. You can find it ___ there.", answer: "in", options: ["in", "on", "at", "by"], en: "They added a clause to the law. You can find it in there." },
  { question: "I lent her a book, but I have not heard ___ her since.", answer: "from", options: ["from", "to", "at", "with"], en: "I lent her a book, but I have not heard from her since." },
  { question: "We need to discuss this problem. Let us talk ___ it.", answer: "about", options: ["about", "at", "to", "with"], en: "We need to discuss this problem. Let us talk about it." },
  { question: "I needed details concerning the price, so I asked ___ it.", answer: "about", options: ["about", "at", "after", "of"], en: "I needed details concerning the price, so I asked about it." },
];

const toChoice = (x: DaItem) => ({ text: x.question, options: x.options, answer: x.answer, why: `The correct preposition is "${x.answer}": ${x.en}` });

/** Prepositions with pronouns: the shared liquid-glass practice screen; questions, progress keys and the mistake log are unchanged. */
export function DaCompoundsTrainer() {
  return <ChoicePractice title="Prepositions with pronouns" instruction="Complete with the correct preposition" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `da-${i}`} error={{ question: x => `Preposition: "${x.text}"`, source: "preposition", sourceId: i => `da-${i}` }} />;
}
