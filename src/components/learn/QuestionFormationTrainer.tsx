"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Question = {
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
};

const QUESTION_BANK: Question[] = [
  { prompt: "Which is the correct question for 'I live in London'?", options: ["Where do you live?", "What do you live?", "When do you live?", "Who do you live?"], correct: 0, explanation: "'Where' asks about a place/location." },
  { prompt: "Which is the correct indirect question?", options: ["I know where is the station.", "I know where the station is.", "I know where the station?", "Do you know where is the station?"], correct: 1, explanation: "Indirect question: subject + verb (no inversion)." },
  { prompt: "Which question tag is correct? 'You like coffee, ___?'", options: ["isn't it?", "don't you?", "aren't you?", "doesn't it?"], correct: 1, explanation: "Positive statement → negative tag. 'You like' → 'don't you?'" },
  { prompt: "Which is correct? '___ are you talking to?'", options: ["Who", "Whom", "Which", "What"], correct: 0, explanation: "'Who' is common in informal English for object questions. 'Whom' is formal." },
  { prompt: "Correct word order for a direct yes/no question:", options: ["You are coming tomorrow?", "Are you coming tomorrow?", "Tomorrow you are coming?", "You coming tomorrow?"], correct: 1, explanation: "Yes/no question: auxiliary verb FIRST, then subject." },
  { prompt: "Subject question: '___ called you?'", options: ["Who", "Whom", "Which", "What"], correct: 0, explanation: "Subject question: the question word IS the subject, no auxiliary needed." },
  { prompt: "Object question: '___ did you call?'", options: ["Who", "Whom", "Which", "What"], correct: 0, explanation: "Object question: auxiliary + subject + main verb." },
  { prompt: "Direct: 'Where is the station?' → Indirect: 'Could you tell me ___'", options: ["where is the station", "where the station is", "where the station?", "if the station is"], correct: 1, explanation: "Indirect W-question: W-word + subject + verb (no inversion)." },
  { prompt: "Direct: 'Is the course expensive?' → Indirect: 'I'd like to know ___'", options: ["is the course expensive", "if the course is expensive", "that the course is expensive", "the course is expensive"], correct: 1, explanation: "Indirect yes/no question: 'if/whether' + subject + verb (no inversion)." },
  { prompt: "'How often do you exercise?' asks about...", options: ["Method", "Frequency", "Reason", "Time"], correct: 1, explanation: "'How often' asks about frequency (once a week, every day, etc.)." },
  { prompt: "Which is correct? 'She can swim, ___?'", options: ["can she?", "can't she?", "does she?", "isn't she?"], correct: 1, explanation: "With modal verbs, the tag uses the same modal: can → can't." },
  { prompt: "'Let's go, ___?'", options: ["shall we?", "don't we?", "will you?", "isn't it?"], correct: 0, explanation: "'Let's' suggestions take the tag 'shall we?'" },
  { prompt: "'You haven't finished, ___?'", options: ["have you?", "haven't you?", "did you?", "are you?"], correct: 0, explanation: "Negative statement → positive tag." },
  { prompt: "'How far is the station?' asks about...", options: ["Direction", "Distance", "Time", "Method"], correct: 1, explanation: "'How far' asks about distance." },
  { prompt: "'Which book are you reading?' vs 'What kind of book are you reading?' — difference?", options: ["No difference", "'Which' = specific one, 'What kind of' = type/category", "'Which' = type, 'What kind of' = specific", "'Which' is wrong"], correct: 1, explanation: "'Which' asks for a specific item; 'What kind of' asks about the type." },
];

/** Each question keeps its place in the bank as its key, so progress and mistakes stay tied to the same question. */
const QUESTIONS = QUESTION_BANK.map((q, key) => ({ ...q, key }));
const toChoice = (x: Question & { key?: number }) => ({ text: x.prompt, options: x.options, answer: x.options[x.correct], why: x.explanation, key: String(x.key) });

/** Question formation: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function QuestionFormationTrainer() {
  return <ChoicePractice title="Question formation" instruction="Choose the correct question" items={QUESTIONS} toChoice={toChoice} xp={10}
    progressId={(_, x) => `questions-${x.key}`} error={{ question: x => x.text, source: "question-formation", sourceId: (_, x) => `question-formation-${x.key}` }} />;
}
