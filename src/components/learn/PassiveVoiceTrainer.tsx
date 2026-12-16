"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type PassiveItem = { active: string; passive: string; tense: string };

const ITEMS: PassiveItem[] = [
  { active: "The cook cooks the food.", passive: "The food is cooked.", tense: "Present" },
  { active: "The teacher explains the grammar.", passive: "The grammar is explained.", tense: "Present" },
  { active: "The company builds a house.", passive: "A house is built.", tense: "Present" },
  { active: "The mechanic repairs the car.", passive: "The car is repaired.", tense: "Present" },
  { active: "The students read the book.", passive: "The book is read.", tense: "Present" },
  { active: "The doctor examined the patient.", passive: "The patient was examined.", tense: "Past" },
  { active: "The mother baked the cake.", passive: "The cake was baked.", tense: "Past" },
  { active: "The artist painted the picture.", passive: "The picture was painted.", tense: "Past" },
  { active: "The children played the game.", passive: "The game was played.", tense: "Past" },
  { active: "The police officer stopped the car.", passive: "The car was stopped.", tense: "Past" },
  { active: "Someone has opened the window.", passive: "The window has been opened.", tense: "Present Perfect" },
  { active: "Someone has closed the door.", passive: "The door has been closed.", tense: "Present Perfect" },
  { active: "Someone has written the letter.", passive: "The letter has been written.", tense: "Present Perfect" },
  { active: "Someone has sung the song.", passive: "The song has been sung.", tense: "Present Perfect" },
  { active: "Someone has set the table.", passive: "The table has been set.", tense: "Present Perfect" },
];

/** Three wrong answers: the passive forms of nearby sentences, so every answer is a real passive sentence. */
const toChoice = (x: PassiveItem) => { const at = ITEMS.indexOf(x), others = ITEMS.filter(i => i.passive !== x.passive);
  return { text: x.active, options: [x.passive, ...[0, 1, 2].map(k => others[(Math.max(at, 0) + k * 5) % others.length].passive)], answer: x.passive, why: `The passive (${x.tense}) is: "${x.passive}"`, detail: `Tense: ${x.tense}` }; };

/** Passive voice: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function PassiveVoiceTrainer() {
  return <ChoicePractice title="Passive voice" instruction="Choose the passive form of this sentence" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `passive-${i}`} error={{ question: x => `Passive of: "${x.text}"`, source: "passive", sourceId: i => `passive-${i}` }} />;
}
