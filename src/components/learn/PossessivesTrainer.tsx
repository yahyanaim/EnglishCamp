"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type PossEntry = { pronoun: string; poss: string; example: string };

const POSSESSIVES: PossEntry[] = [
  { pronoun: "I", poss: "my", example: "my book" },
  { pronoun: "you", poss: "your", example: "your dog" },
  { pronoun: "he", poss: "his", example: "his house" },
  { pronoun: "she", poss: "her", example: "her cat" },
  { pronoun: "it", poss: "its", example: "its tail" },
  { pronoun: "we", poss: "our", example: "our car" },
  { pronoun: "they", poss: "their", example: "their friend" },
  { pronoun: "you (pl.)", poss: "your", example: "your house" },
];

const PRONOUNS = ["I", "you", "he", "she", "it", "we", "they", "you (pl.)"];

const ALL = POSSESSIVES.map(p => p.poss).filter((p, i, all) => all.indexOf(p) === i);
/** Four answers: the right one and three others from the same set. */
const toChoice = (x: PossEntry) => { const others = ALL.filter(o => o !== x.poss), start = POSSESSIVES.indexOf(x) % others.length;
  return { text: `“${x.pronoun}” → ___`, options: [x.poss, ...[...others.slice(start), ...others.slice(0, start)].slice(0, 3)], answer: x.poss, why: `"${x.pronoun}" → "${x.poss}": ${x.example}`, key: x.pronoun }; };

/** Possessives: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function PossessivesTrainer() {
  return <ChoicePractice title="Possessives" instruction="Choose the possessive word for the pronoun" items={POSSESSIVES} toChoice={toChoice} xp={5}
    progressId={(_, x) => `poss-${x.key}`} error={{ question: x => `Possessive for "${x.key}"`, source: "exercise", sourceId: (_, x) => `poss-${x.key}` }} />;
}
