"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Question = {
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};

const QUESTION_BANK: Question[] = [
  { prompt: "Choose the correct conjunction: 'I stay home ___ it is raining.'", options: ["because", "although", "unless", "so"], correct: 0, explanation: "'because' introduces the reason for staying home." },
  { prompt: "___ it is raining, I go for a walk.", options: ["Because", "Although", "Since", "So"], correct: 1, explanation: "'Although' (or 'Though') expresses contrast — going despite the rain." },
  { prompt: "I study English ___ I can work in London.", options: ["for", "so that", "because", "that"], correct: 1, explanation: "'so that' introduces a purpose clause with a different subject." },
  { prompt: "I study English ___ work in London.", options: ["for", "to", "because", "that"], correct: 1, explanation: "'to + infinitive' — same subject, expressing purpose." },
  { prompt: "Complete: 'I don't know ___ he is coming.'", options: ["that", "if/whether", "when", "because"], correct: 1, explanation: "'if' or 'whether' introduces an indirect yes/no question." },
  { prompt: "Do you know ___ the station is?", options: ["if", "where", "that", "when"], correct: 1, explanation: "'where' introduces an indirect wh-question." },
  { prompt: "___ I was young, I lived in London.", options: ["When", "While", "Whenever", "If"], correct: 0, explanation: "'When' for a specific time in the past. 'While' is also possible here." },
  { prompt: "___ I have time, I like to read.", options: ["When", "Whenever", "While", "If"], correct: 1, explanation: "'Whenever' (or 'When') for habitual/repeated actions." },
  { prompt: "Choose the normal statement word order after He said that.", options: ["He said that he is tired", "He said that is he tired", "both are correct", "He said that tired he is"], correct: 0, explanation: "English subordinate clauses keep normal SVO word order (no verb shift)." },
  { prompt: "___ you have time, please help me.", options: ["If", "Unless", "Although", "Because"], correct: 0, explanation: "'If' introduces a conditional clause." },
  { prompt: "He passed the exam ___ he studied very little.", options: ["because", "although", "so", "since"], correct: 1, explanation: "'although' (or 'even though') — concessive clause expressing contrast." },
  { prompt: "She is taller ___ I thought.", options: ["like", "than", "that", "as"], correct: 1, explanation: "'than' is used after comparative adjectives (taller than)." },
  { prompt: "It is not as bad ___ it looks.", options: ["than", "as", "like", "that"], correct: 1, explanation: "'as...as' for comparisons of equality." },
  { prompt: "The more you learn, ___ better you become.", options: ["the", "than", "as", "so"], correct: 0, explanation: "'the + comparative, the + comparative' — proportional comparison." },
  { prompt: "You can improve your English ___ reading a lot.", options: ["so that", "by", "because", "although"], correct: 1, explanation: "'by + gerund' expresses the means or method." },
];

/** Each question keeps its place in the bank as its key, so progress and mistakes stay tied to the same question. */
const QUESTIONS = QUESTION_BANK.map((q, key) => ({ ...q, key }));
const toChoice = (x: Question & { key?: number }) => ({ text: x.prompt, options: x.options, answer: x.options[x.correct], why: x.explanation, key: String(x.key) });

/** Subordinate clauses: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function SubordinateClausesTrainer() {
  return <ChoicePractice title="Subordinate clauses" instruction="Choose the word that joins the ideas" items={QUESTIONS} toChoice={toChoice} xp={10}
    progressId={(_, x) => `sub-clauses-${x.key}`} error={{ question: x => x.text, source: "subordinate-clauses", sourceId: (_, x) => `subordinate-clauses-${x.key}` }} />;
}
