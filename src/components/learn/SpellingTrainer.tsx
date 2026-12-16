"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { prompt: string; correct: string; options: string[]; rule: string };

const ITEMS: Item[] = [
  { prompt: "The opposite of 'hot' is ___.", correct: "cold", options: ["cold", "cool", "could", "call"], rule: "cold = not hot. Remember: c-o-l-d" },
  { prompt: "Another word for 'big' is ___.", correct: "large", options: ["large", "lodge", "lounge", "lunge"], rule: "large = big. L-a-r-g-e." },
  { prompt: "You write on a ___.", correct: "paper", options: ["paper", "pepper", "puppet", "popper"], rule: "paper: p-a-p-e-r. Double p, single e, single r." },
  { prompt: "The color of the sky is ___.", correct: "blue", options: ["blue", "blow", "blew", "bloo"], rule: "blue: b-l-u-e. Not 'bloo'!" },
  { prompt: "The number after nine is ___.", correct: "ten", options: ["ten", "tin", "tan", "ton"], rule: "ten: t-e-n. Simple three-letter word." },
  { prompt: "The past tense of 'eat' is ___.", correct: "ate", options: ["ate", "eat", "eaten", "eight"], rule: "ate = past of eat. A-t-e. Not 'eight' (8)!" },
  { prompt: "A baby cat is called a ___.", correct: "kitten", options: ["kitten", "kitchen", "kiting", "kittin"], rule: "kitten: k-i-t-t-e-n. Double t, then -en." },
  { prompt: "The opposite of 'day' is ___.", correct: "night", options: ["night", "knight", "nite", "nit"], rule: "night: n-i-g-h-t. Silent 'gh'." },
  { prompt: "Something that tells the time is a ___.", correct: "clock", options: ["clock", "block", "clerk", "crock"], rule: "clock: c-l-o-c-k. Not 'clerk' (a person who works in an office)." },
  { prompt: "The past tense of 'run' is ___.", correct: "ran", options: ["ran", "run", "runned", "ron"], rule: "ran = past of run. 'Run' → 'ran' (irregular)." },
  { prompt: "A round fruit that is red or green is an ___.", correct: "apple", options: ["apple", "applaud", "april", "ample"], rule: "apple: a-p-p-l-e. Double p." },
  { prompt: "The opposite of 'begin' is ___.", correct: "finish", options: ["finish", "Finnish", "furnish", "finite"], rule: "finish: f-i-n-i-s-h. Not to be confused with 'Finnish' (from Finland)." },
  { prompt: "You use this to cut paper: ___.", correct: "scissors", options: ["scissors", "scissor", "sisters", "sensors"], rule: "scissors: s-c-i-s-s-o-r-s. Always plural." },
  { prompt: "The plural of 'child' is ___.", correct: "children", options: ["children", "childs", "childes", "childrens"], rule: "children = irregular plural of 'child'. No -s ending!" },
  { prompt: "The past tense of 'write' is ___.", correct: "wrote", options: ["wrote", "written", "write", "rote"], rule: "write → wrote (past). W-r-o-t-e." },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.prompt, options: x.options, answer: x.correct, why: x.rule });

/** English spelling: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function SpellingTrainer() {
  return <ChoicePractice title="English spelling" instruction="Choose the correct spelling" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `spelling-${i}`} error={{ question: x => `Spelling: "${x.text}"`, source: "spelling", sourceId: i => `spelling-${i}` }} />;
}
