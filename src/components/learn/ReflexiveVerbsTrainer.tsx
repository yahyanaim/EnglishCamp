"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Pronoun = "I" | "you" | "he/she/it" | "we" | "you (pl)" | "they";
type Reflexive = "myself" | "yourself" | "himself/herself/itself" | "ourselves" | "yourselves" | "themselves";

const VERBS: { verb: string; en: string; pronoun: Pronoun; correct: Reflexive }[] = [
  { verb: "enjoy oneself", en: "to have fun", pronoun: "I", correct: "myself" },
  { verb: "enjoy oneself", en: "to have fun", pronoun: "you", correct: "yourself" },
  { verb: "enjoy oneself", en: "to have fun", pronoun: "he/she/it", correct: "himself/herself/itself" },
  { verb: "enjoy oneself", en: "to have fun", pronoun: "we", correct: "ourselves" },
  { verb: "enjoy oneself", en: "to have fun", pronoun: "you (pl)", correct: "yourselves" },
  { verb: "enjoy oneself", en: "to have fun", pronoun: "they", correct: "themselves" },
  { verb: "teach oneself", en: "to learn without help", pronoun: "I", correct: "myself" },
  { verb: "teach oneself", en: "to learn without help", pronoun: "you", correct: "yourself" },
  { verb: "teach oneself", en: "to learn without help", pronoun: "we", correct: "ourselves" },
  { verb: "hurt oneself", en: "to cause pain to oneself", pronoun: "he/she/it", correct: "himself/herself/itself" },
  { verb: "hurt oneself", en: "to cause pain to oneself", pronoun: "they", correct: "themselves" },
  { verb: "introduce oneself", en: "to say who you are", pronoun: "I", correct: "myself" },
  { verb: "introduce oneself", en: "to say who you are", pronoun: "you (pl)", correct: "yourselves" },
  { verb: "remind oneself", en: "to not forget", pronoun: "you", correct: "yourself" },
  { verb: "remind oneself", en: "to not forget", pronoun: "we", correct: "ourselves" },
  { verb: "behave oneself", en: "to act properly", pronoun: "they", correct: "themselves" },
  { verb: "behave oneself", en: "to act properly", pronoun: "you (pl)", correct: "yourselves" },
  { verb: "express oneself", en: "to say one's thoughts", pronoun: "I", correct: "myself" },
  { verb: "express oneself", en: "to say one's thoughts", pronoun: "you", correct: "yourself" },
  { verb: "express oneself", en: "to say one's thoughts", pronoun: "he/she/it", correct: "himself/herself/itself" },
];

const ALL_REFLEXIVE: Reflexive[] = ["myself", "yourself", "himself/herself/itself", "ourselves", "yourselves", "themselves"];

const toChoice = (x: (typeof VERBS)[number]) => ({ text: `${x.pronoun} · ${x.verb.replace("oneself", "___")}`, detail: `(${x.en})`, options: ALL_REFLEXIVE, answer: x.correct,
  why: `"${x.verb}" with ${x.pronoun} takes "${x.correct}".`, key: `${x.verb}-${x.pronoun}` });

/** Reflexive verbs: the shared liquid-glass practice screen; questions, progress keys and the mistake log are unchanged. */
export function ReflexiveVerbsTrainer() {
  return <ChoicePractice title="Reflexive verbs" instruction="Choose the reflexive pronoun for this subject" items={VERBS} toChoice={toChoice} count={15} xp={5}
    progressId={(_, x) => `reflexive-${x.key}`} error={{ question: x => `Reflexive pronoun for "${x.text}"`, source: "reflexive", sourceId: (_, x) => `reflexive-${x.key}` }} />;
}
