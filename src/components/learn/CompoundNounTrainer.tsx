"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { clue: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { clue: "tooth + brush = ?", correct: "toothbrush", options: ["toothbrush", "brushtooth", "teethbrush", "toothbrushy"], explanation: "tooth + brush → toothbrush (object for cleaning teeth)" },
  { clue: "birth + day = ?", correct: "birthday", options: ["birthday", "daybirth", "birthsday", "birthdate"], explanation: "birth + day → birthday (anniversary of birth)" },
  { clue: "rain + bow = ?", correct: "rainbow", options: ["rainbow", "bowrain", "rainbows", "rainybow"], explanation: "rain + bow → rainbow (weather phenomenon)" },
  { clue: "sun + flower = ?", correct: "sunflower", options: ["sunflower", "flowersun", "sunflowery", "sunflour"], explanation: "sun + flower → sunflower (tall yellow flower)" },
  { clue: "bed + room = ?", correct: "bedroom", options: ["bedroom", "roombed", "bedrooms", "bedchamber"], explanation: "bed + room → bedroom (room for sleeping)" },
  { clue: "book + shelf = ?", correct: "bookshelf", options: ["bookshelf", "shelfbook", "bookshelves", "bookself"], explanation: "book + shelf → bookshelf (furniture for books)" },
  { clue: "foot + ball = ?", correct: "football", options: ["football", "ballfoot", "footballer", "footedball"], explanation: "foot + ball → football (sport/game)" },
  { clue: "fire + place = ?", correct: "fireplace", options: ["fireplace", "placefire", "firepit", "firering"], explanation: "fire + place → fireplace (structure for fire)" },
  { clue: "class + room = ?", correct: "classroom", options: ["classroom", "roomclass", "classrooms", "classyroom"], explanation: "class + room → classroom (room for lessons)" },
  { clue: "door + bell = ?", correct: "doorbell", options: ["doorbell", "belldoor", "doorbells", "doorbel"], explanation: "door + bell → doorbell (signals visitors)" },
  { clue: "hair + cut = ?", correct: "haircut", options: ["haircut", "cuthair", "haircuts", "haircutter"], explanation: "hair + cut → haircut (styling hair)" },
  { clue: "home + work = ?", correct: "homework", options: ["homework", "workhome", "schoolwork", "homeworks"], explanation: "home + work → homework (school assignments)" },
  { clue: "air + port = ?", correct: "airport", options: ["airport", "portair", "airplane", "airfield"], explanation: "air + port → airport (place for planes)" },
  { clue: "moon + light = ?", correct: "moonlight", options: ["moonlight", "lightmoon", "moonlite", "moonbeam"], explanation: "moon + light → moonlight (light from the moon)" },
  { clue: "note + book = ?", correct: "notebook", options: ["notebook", "booknote", "notepaper", "notebooks"], explanation: "note + book → notebook (paper for writing)" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.clue, options: x.options, answer: x.correct, why: x.explanation });

/** Compound nouns: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function CompoundNounTrainer() {
  return <ChoicePractice title="Compound nouns" instruction="Choose the compound noun that matches the clue" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `compound-${i}`} error={{ question: x => `Compound noun: "${x.text}"`, source: "compound", sourceId: i => `compound-${i}` }} />;
}
