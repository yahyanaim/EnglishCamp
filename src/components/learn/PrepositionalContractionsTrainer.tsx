"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { sentence: string; blank: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { sentence: "I ___ like it.", blank: "don't", options: ["don't", "do not", "dont", "doesnt"], explanation: "do not → don't (negative)" },
  { sentence: "She ___ coming.", blank: "isn't", options: ["isn't", "is not", "arent", "wasn't"], explanation: "is not → isn't (negative)" },
  { sentence: "They ___ arrive on time.", blank: "won't", options: ["won't", "will not", "wouldn't", "wont"], explanation: "will not → won't (future negative)" },
  { sentence: "I ___ seen him.", blank: "haven't", options: ["haven't", "have not", "hasn't", "hadn't"], explanation: "have not → haven't (present perfect)" },
  { sentence: "He ___ finished yet.", blank: "hasn't", options: ["hasn't", "has not", "haven't", "hadn't"], explanation: "has not → hasn't (third person)" },
  { sentence: "We ___ go there.", blank: "can't", options: ["can't", "cannot", "couldn't", "cant"], explanation: "cannot → can't (ability)" },
  { sentence: "You ___ tell anyone.", blank: "mustn't", options: ["mustn't", "must not", "might not", "shouldn't"], explanation: "must not → mustn't (prohibition)" },
  { sentence: "It ___ raining.", blank: "wasn't", options: ["wasn't", "was not", "weren't", "isn't"], explanation: "was not → wasn't (past negative)" },
  { sentence: "___ you help me?", blank: "Couldn't", options: ["Couldn't", "Could not", "Can't", "Cannot"], explanation: "Could not → Couldn't (polite question)" },
  { sentence: "I ___ choose that option.", blank: "wouldn't", options: ["wouldn't", "would not", "won't", "shouldn't"], explanation: "would not → wouldn't (conditional)" },
  { sentence: "___ late!", blank: "Don't be", options: ["Don't be", "Do not be", "Not be", "Don't"], explanation: "Do not be → Don't be (imperative)" },
  { sentence: "She ___ like coffee.", blank: "doesn't", options: ["doesn't", "does not", "don't", "didn't"], explanation: "does not → doesn't (third person present)" },
  { sentence: "I ___ know the answer.", blank: "didn't", options: ["didn't", "did not", "don't", "doesn't"], explanation: "did not → didn't (past simple)" },
  { sentence: "They ___ ready yet.", blank: "aren't", options: ["aren't", "are not", "isn't", "weren't"], explanation: "are not → aren't (present negative)" },
  { sentence: "They ___ watching the film.", blank: "weren't", options: ["weren't", "were not", "wasn't", "aren't"], explanation: "were not → weren't (past continuous negative)" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.sentence, options: x.options, answer: x.blank, why: x.explanation });

/** English contractions: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function EnglishContractionsTrainer() {
  return <ChoicePractice title="English contractions" instruction="Choose the right contraction" items={ITEMS} toChoice={toChoice} count={12} xp={5}
    progressId={i => `prepcontr-${i}`} error={{ question: x => `Prepositional contraction: "${x.text}"`, source: "prepcontr", sourceId: i => `prepcontr-${i}` }} />;
}
