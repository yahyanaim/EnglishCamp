"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { clue: string; correct: string; options: string[]; explanation: string };

// The clue is a meaning, never the two parts: the learner chooses between real compound nouns that share a part,
// so they have to know the word, not just join two words (spec section 16).
const ITEMS: Item[] = [
  { clue: "A small thing with a handle that you use to clean your mouth.", correct: "toothbrush", options: ["toothbrush", "hairbrush", "toothpaste", "paintbrush"], explanation: "tooth + brush → toothbrush." },
  { clue: "The date you celebrate every year with a cake and presents.", correct: "birthday", options: ["birthday", "birthplace", "weekday", "daylight"], explanation: "birth + day → birthday." },
  { clue: "An arc of colours in the sky.", correct: "rainbow", options: ["rainbow", "raincoat", "rainfall", "sunlight"], explanation: "rain + bow → rainbow." },
  { clue: "A tall plant with big yellow petals; people eat its seeds as a snack.", correct: "sunflower", options: ["sunflower", "sunshine", "wildflower", "sunglasses"], explanation: "sun + flower → sunflower." },
  { clue: "The room where you sleep.", correct: "bedroom", options: ["bedroom", "bathroom", "bedtime", "classroom"], explanation: "bed + room → bedroom." },
  { clue: "A board on the wall where you keep your books.", correct: "bookshelf", options: ["bookshelf", "bookshop", "notebook", "bookmark"], explanation: "book + shelf → bookshelf." },
  { clue: "A game where two teams of eleven players try to score goals.", correct: "football", options: ["football", "footprint", "basketball", "footstep"], explanation: "foot + ball → football." },
  { clue: "The open space in a living-room wall where you burn wood to keep warm.", correct: "fireplace", options: ["fireplace", "fireworks", "firefighter", "workplace"], explanation: "fire + place → fireplace." },
  { clue: "The room where pupils have their lessons.", correct: "classroom", options: ["classroom", "bedroom", "classmate", "bathroom"], explanation: "class + room → classroom." },
  { clue: "You press it so the people inside know you are at the door.", correct: "doorbell", options: ["doorbell", "doorway", "doormat", "doorstep"], explanation: "door + bell → doorbell." },
  { clue: "What you get at the barber's when your hair is too long.", correct: "haircut", options: ["haircut", "hairbrush", "hairdresser", "shortcut"], explanation: "hair + cut → haircut." },
  { clue: "Exercises your teacher tells you to finish before the next lesson.", correct: "homework", options: ["homework", "housework", "homesick", "teamwork"], explanation: "home + work → homework. Housework is cleaning and cooking at home." },
  { clue: "The place where planes take off and land.", correct: "airport", options: ["airport", "airline", "aircraft", "seaport"], explanation: "air + port → airport." },
  { clue: "The soft, pale glow that lets you see outside on a clear night.", correct: "moonlight", options: ["moonlight", "sunlight", "honeymoon", "daylight"], explanation: "moon + light → moonlight." },
  { clue: "A small pad of lined paper where you write things down in class.", correct: "notebook", options: ["notebook", "textbook", "bookshelf", "noticeboard"], explanation: "note + book → notebook. A textbook teaches a subject." },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.clue, options: x.options, answer: x.correct, why: x.explanation });

/** Compound nouns: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function CompoundNounTrainer() {
  return <ChoicePractice title="Compound nouns" instruction="Choose the compound noun that matches the meaning" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `compound-${i}`} error={{ question: x => `Compound noun: "${x.text}"`, source: "compound", sourceId: i => `compound-${i}` }} />;
}
