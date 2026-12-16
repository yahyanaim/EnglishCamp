"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Question = {
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};

const QUESTION_BANK: Question[] = [
  { prompt: "Yesterday I ___ to the cinema. (go)", options: ["goed", "went", "gone", "go"], correct: 1, explanation: "go → went (irregular past tense)" },
  { prompt: "He ___ for a long time yesterday. (work)", options: ["worked", "workt", "works", "was work"], correct: 0, explanation: "work → worked (regular past tense: verb + -ed)" },
  { prompt: "After I ___ breakfast, I drove to work. (have)", options: ["have", "had", "was having", "have had"], correct: 1, explanation: "have → had (irregular past tense)" },
  { prompt: "We ___ on vacation last week. (be)", options: ["were", "had", "was", "been"], correct: 0, explanation: "be → was/were (irregular: we were)" },
  { prompt: "She ___ a cake yesterday. (bake)", options: ["baked", "bakte", "bakes", "was bake"], correct: 0, explanation: "bake → baked (regular past: bake + -d)" },
  { prompt: "Before he ___ to work, he had eaten breakfast. (drive)", options: ["drives", "drove", "drived", "is driving"], correct: 1, explanation: "drive → drove (irregular past tense)" },
  { prompt: "___ you at the cinema yesterday?", options: ["Was", "Were", "Are", "Did"], correct: 1, explanation: "be in past: you → were" },
  { prompt: "He ___ up at 8 o'clock yesterday. (get)", options: ["gets", "gotted", "got", "get"], correct: 2, explanation: "get → got (irregular past tense)" },
  { prompt: "After the film ___ , we went home. (end)", options: ["ended", "had ended", "ends", "has ended"], correct: 0, explanation: "end → ended (regular past, or past perfect 'had ended')"},
  { prompt: "I ___ already read the book before the film came.", options: ["have", "had", "was", "did"], correct: 1, explanation: "Past perfect 'had + read' shows the earlier action" },
  { prompt: "Once upon a time there ___ a king. (be)", options: ["was", "had", "is", "has"], correct: 0, explanation: "'Once upon a time there was...' — narrative past with was" },
  { prompt: "The police ___ yesterday that the thief was caught. (report)", options: ["reports", "reported", "report", "was report"], correct: 1, explanation: "report → reported (regular past tense)" },
  { prompt: "He ___ speak German very well. (can - past)", options: ["could", "can", "canned", "was can"], correct: 0, explanation: "can → could (irregular modal in past)" },
  { prompt: "I ___ work for a long time yesterday. (must - past)", options: ["musted", "had to", "must", "was must"], correct: 1, explanation: "must → had to (past form of must)" },
  { prompt: "By the time the doctor came, the patient ___ already ___ for a long time. (wait)", options: ["has...waited", "had...waited", "was...waiting", "waited"], correct: 1, explanation: "Past perfect 'had waited' for action completed before another past action" },
];

/** Each question keeps its place in the bank as its key, so progress and mistakes stay tied to the same question. */
const QUESTIONS = QUESTION_BANK.map((q, key) => ({ ...q, key }));
const toChoice = (x: Question & { key?: number }) => ({ text: x.prompt, options: x.options, answer: x.options[x.correct], why: x.explanation, key: String(x.key) });

/** Narrative past: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function NarrativePastTrainer() {
  return <ChoicePractice title="Narrative past" instruction="Choose the right past form" items={QUESTIONS} toChoice={toChoice} xp={10}
    progressId={(_, x) => `narrative-past-${x.key}`} error={{ question: x => x.text, source: "narrative-past", sourceId: (_, x) => `narrative-past-${x.key}` }} />;
}
