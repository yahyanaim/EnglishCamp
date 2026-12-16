"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { questionWordAnswers } from "@/lib/practiceQuestions";

type Item = { purpose:string; question: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { purpose: 'Ask for a person’s identity.', question: "___ are you?", correct: "Who", options: ["Who", "What", "Where", "When"], explanation: "Who = asks about a person" },
  { purpose: 'Ask about the action in progress.', question: "___ are you doing?", correct: "What", options: ["What", "Who", "Where", "When"], explanation: "What = asks about things/actions" },
  { purpose: 'Ask for the location of someone’s home.', question: "___ do you live?", correct: "Where", options: ["Where", "Why", "How", "When"], explanation: "Where = asks about location" },
  { purpose: 'Ask about a destination.', question: "___ are you going?", correct: "Where", options: ["Where", "Why", "How", "When"], explanation: "Where = asks about direction/destination" },
  { purpose: 'Ask about someone’s place of origin.', question: "___ are you from?", correct: "Where", options: ["Where", "Why", "How", "When"], explanation: "Where...from = asks about origin" },
  { purpose: 'Ask about the arrival time.', question: "___ will you come?", correct: "When", options: ["When", "How", "Why", "Where"], explanation: "When = asks about time" },
  { purpose: 'Ask about the method of spelling a name.', question: "___ do you spell your name?", correct: "How", options: ["How", "What", "Who", "Where"], explanation: "How = asks about manner/way" },
  { purpose: 'Ask for the reason for learning English.', question: "___ do you learn English?", correct: "Why", options: ["Why", "When", "How", "Where"], explanation: "Why = asks about reason" },
  { purpose: 'Ask for the reason for an action.', question: "___ did you do that?", correct: "Why", options: ["Why", "When", "How", "Where"], explanation: "Why = asks for a reason" },
  { purpose: 'Ask about someone’s age.', question: "___ old are you?", correct: "How", options: ["How", "What", "Which", "Where"], explanation: "How + adjective = asks about degree" },
  { purpose: 'Use the question word for a limited choice of books.', question: "___ book are you reading?", correct: "Which", options: ["Which", "What", "Who", "How"], explanation: "Which = asks for a specific choice from a group" },
  { purpose: 'Choose a particular person from a group.', question: "___ one is your brother?", correct: "Which", options: ["Which", "Who", "What", "How"], explanation: "Which = asks for a specific person/thing" },
  { purpose: 'Ask about a person seen; either the everyday or formal object form is acceptable.', question: "___ did you see?", correct: "Who", options: ["Who", "Whom", "Whose", "What"], explanation: "Who = asks about the object of the sentence" },
  { purpose: 'Ask about the person receiving an item.', question: "___ did you give it to?", correct: "Who", options: ["Who", "Whom", "Whose", "What"], explanation: "Who...to = asks about the recipient" },
  { purpose: 'Ask about frequency.', question: "___ often do you go to the cinema?", correct: "How", options: ["How", "When", "What", "Where"], explanation: "How often = asks about frequency" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.question, options: x.options, answer: x.correct, accept: questionWordAnswers(x), why: x.explanation, detail: x.purpose });

/** Question words: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function FragewörterTrainer() {
  return <ChoicePractice title="Question words" instruction="Choose the question word" items={ITEMS} toChoice={toChoice} count={12} xp={5}
    progressId={i => `frage-${i}`} error={{ question: x => `Question word: "${x.text}"`, source: "frage", sourceId: i => `frage-${i}` }} />;
}
