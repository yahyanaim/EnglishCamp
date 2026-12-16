"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { sentence: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { sentence: "Tomorrow I ___ to Berlin. (travel - will)", correct: "will travel", options: ["will travel", "travel", "travelled", "am travelling"], explanation: "Future with 'will': will + infinitive" },
  { sentence: "Next year they ___ a house. (buy - going to)", correct: "are going to buy", options: ["are going to buy", "buy", "bought", "will buy"], explanation: "'going to' for planned future: be + going to + infinitive" },
  { sentence: "In one hour the film ___. (end - will)", correct: "will end", options: ["will end", "ends", "ended", "is ending"], explanation: "Future with 'will': will + infinitive" },
  { sentence: "You ___ your exam for sure. (pass - will)", correct: "will pass", options: ["will pass", "pass", "passed", "are passing"], explanation: "Future with 'will': will + infinitive" },
  { sentence: "It ___ again soon. (rain - going to)", correct: "is going to rain", options: ["is going to rain", "rains", "rained", "will rain"], explanation: "'going to' for prediction based on evidence" },
  { sentence: "In the future, people ___ longer. (live - will)", correct: "will live", options: ["will live", "live", "lived", "are living"], explanation: "Future with 'will' for predictions about the future" },
  { sentence: "I ___ you tomorrow. (call - will)", correct: "will call", options: ["will call", "call", "called", "am calling"], explanation: "Future with 'will' for spontaneous decisions" },
  { sentence: "The sun ___ early tomorrow. (rise - will)", correct: "will rise", options: ["will rise", "rises", "rose", "is rising"], explanation: "Future with 'will' for factual future events" },
  { sentence: "What ___ you ___ later? (become - will)", correct: "will ... become", options: ["will ... become", "do ... become", "did ... become", "are ... becoming"], explanation: "Future question: will + subject + infinitive" },
  { sentence: "She ___ us next week. (visit - going to)", correct: "is going to visit", options: ["is going to visit", "visits", "visited", "will visit"], explanation: "'going to' for planned arrangements" },
  { sentence: "I ___ you the truth later. (tell - will)", correct: "will tell", options: ["will tell", "tell", "told", "am telling"], explanation: "Future with 'will': will + infinitive" },
  { sentence: "We ___ you at 8 o'clock. (pick up - will)", correct: "will pick up", options: ["will pick up", "pick up", "picked up", "are picking up"], explanation: "Future with 'will' for promises/offers" },
  { sentence: "He ___ next semester in London. (study - going to)", correct: "is going to study", options: ["is going to study", "studies", "studied", "will study"], explanation: "'going to' for future intentions" },
  { sentence: "They ___ a party on Friday. (have - will)", correct: "will have", options: ["will have", "have", "had", "are having"], explanation: "Future with 'will'" },
  { sentence: "I think it ___ tomorrow. (snow - will)", correct: "will snow", options: ["will snow", "snows", "snowed", "is snowing"], explanation: "'I think + will' for predictions based on opinion" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.sentence, options: x.options, answer: x.correct, why: x.explanation });

/** Future tense: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function FutureTenseTrainer() {
  return <ChoicePractice title="Future tense" instruction="Choose the right future form" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `future-${i}`} error={{ question: x => `Future tense: "${x.text}"`, source: "future", sourceId: i => `future-${i}` }} />;
}
