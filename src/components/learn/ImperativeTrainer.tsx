"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type ImperativeQuestion = {
  category: "Affirmative" | "Negative (Don't)" | "Inclusive (Let's)" | "Polite (Please)";
  prompt: string;
  verb: string;
  meaning: string;
  correct: string;
  options: string[];
  explanation: string;
};

const IMPERATIVE_QUESTIONS: ImperativeQuestion[] = [
  {
    category: "Affirmative",
    prompt: "___ carefully to the instructions!",
    verb: "listen",
    meaning: "to listen",
    correct: "Listen",
    options: ["Listen", "Listens", "Listening", "To listen"],
    explanation: "Affirmative imperative uses the bare base form of the verb without 'to' or '-s'.",
  },
  {
    category: "Affirmative",
    prompt: "___ quiet, the baby is asleep!",
    verb: "be",
    meaning: "to be",
    correct: "Be",
    options: ["Be", "Are", "Is", "Being"],
    explanation: "For the imperative of 'to be', use the base form 'Be' (never 'Are' or 'Is').",
  },
  {
    category: "Negative (Don't)",
    prompt: "___ that hot stove!",
    verb: "touch",
    meaning: "not to touch",
    correct: "Don't touch",
    options: ["Don't touch", "Not touch", "No touch", "Doesn't touch"],
    explanation: "Negative imperatives in English are formed with 'Don't' + base verb.",
  },
  {
    category: "Negative (Don't)",
    prompt: "___ to lock the front door!",
    verb: "forget",
    meaning: "not to forget",
    correct: "Don't forget",
    options: ["Don't forget", "Not forget", "Don't forgetting", "Forget not"],
    explanation: "Negative imperative always uses 'Don't' followed by the base infinitive without 'to'.",
  },
  {
    category: "Negative (Don't)",
    prompt: "___ late for your job interview!",
    verb: "be",
    meaning: "not to be late",
    correct: "Don't be",
    options: ["Don't be", "Aren't", "Not be", "Don't being"],
    explanation: "Negative imperative with 'be' is 'Don't be' (never 'Aren't').",
  },
  {
    category: "Inclusive (Let's)",
    prompt: "___ a break and grab some coffee.",
    verb: "take",
    meaning: "let us take",
    correct: "Let's take",
    options: ["Let's take", "Let's to take", "Let take", "We take"],
    explanation: "'Let's' (let us) is used for inclusive 1st-person imperatives and takes the bare verb.",
  },
  {
    category: "Inclusive (Let's)",
    prompt: "___ any more time on this issue.",
    verb: "waste",
    meaning: "let us not waste",
    correct: "Let's not waste",
    options: ["Let's not waste", "Let's don't waste", "Let not to waste", "Don't let's waste"],
    explanation: "The negative inclusive imperative is 'Let's not' + base verb.",
  },
  {
    category: "Polite (Please)",
    prompt: "Please ___ a seat in the waiting area.",
    verb: "have",
    meaning: "please take/have",
    correct: "have",
    options: ["have", "having", "to have", "had"],
    explanation: "After 'please', use the base verb form for polite commands and instructions.",
  },
  {
    category: "Affirmative",
    prompt: "___ off your shoes before entering.",
    verb: "take",
    meaning: "to remove",
    correct: "Take",
    options: ["Take", "Takes", "Taking", "To take"],
    explanation: "Commands and instructions always start with the base form: 'Take off'.",
  },
  {
    category: "Affirmative",
    prompt: "___ your seatbelt before departure.",
    verb: "fasten",
    meaning: "to buckle/fasten",
    correct: "Fasten",
    options: ["Fasten", "Fastening", "Fastens", "To fasten"],
    explanation: "Use the base form 'Fasten' for direct safety commands.",
  },
  {
    category: "Negative (Don't)",
    prompt: "___ , everything will be fine!",
    verb: "worry",
    meaning: "not to worry",
    correct: "Don't worry",
    options: ["Don't worry", "Not worry", "Don't worrying", "No worry"],
    explanation: "Form negative commands with 'Don't' + base verb: 'Don't worry!'.",
  },
  {
    category: "Inclusive (Let's)",
    prompt: "___ to the new Italian restaurant tonight.",
    verb: "go",
    meaning: "let us go",
    correct: "Let's go",
    options: ["Let's go", "Let's to go", "Let's going", "We go"],
    explanation: "'Let's go' is the standard inclusive command suggestion.",
  },
  {
    category: "Polite (Please)",
    prompt: "Please ___ this application form in blue ink.",
    verb: "fill out",
    meaning: "to complete",
    correct: "fill out",
    options: ["fill out", "filling out", "to fill out", "filled out"],
    explanation: "'Please' softens a command but the verb remains in base infinitive form.",
  },
  {
    category: "Negative (Don't)",
    prompt: "___ up now, you are almost at the finish line!",
    verb: "give",
    meaning: "not to quit",
    correct: "Don't give",
    options: ["Don't give", "No give", "Not give", "Don't giving"],
    explanation: "The negative command is 'Don't give up!'.",
  },
  {
    category: "Affirmative",
    prompt: "___ me what happened yesterday.",
    verb: "tell",
    meaning: "to explain/tell",
    correct: "Tell",
    options: ["Tell", "Telling", "Tells", "To tell"],
    explanation: "Direct instructions begin with base verb 'Tell'.",
  },
];

const toChoice = (x: ImperativeQuestion) => ({ text: x.prompt, options: x.options, answer: x.correct, why: `${x.explanation} (verb: ${x.verb}, ${x.meaning})`, detail: x.category, key: x.verb });

/** Imperative: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function ImperativeTrainer() {
  return <ChoicePractice title="Imperative" instruction="Choose the right command" items={IMPERATIVE_QUESTIONS} toChoice={toChoice} count={10} xp={5}
    progressId={(i, x) => `imperative-${x.key}-${i}`} error={{ question: x => `Imperative: ${x.text} (verb: ${x.key})`, source: "imperative", sourceId: (i, x) => `imperative-${x.key}-${i}` }} />;
}
