"use client";
import { TypingPractice } from "@/components/learn/TypingPractice";

const ITEMS = [
  { word: "apple", hint: "a red or green fruit" },
  { word: "book", hint: "something you read" },
  { word: "cat", hint: "a small pet that says meow" },
  { word: "dog", hint: "a pet that barks" },
  { word: "egg", hint: "a food that comes from chickens" },
  { word: "fish", hint: "an animal that swims" },
  { word: "green", hint: "the color of grass" },
  { word: "house", hint: "a building where people live" },
  { word: "ice", hint: "frozen water" },
  { word: "jump", hint: "to move up off the ground" },
  { word: "king", hint: "a male ruler of a country" },
  { word: "lamp", hint: "something that gives light" },
  { word: "milk", hint: "a white drink from cows" },
  { word: "name", hint: "what people call you" },
  { word: "open", hint: "not closed" },
  { word: "pink", hint: "a light red color" },
  { word: "queen", hint: "a female ruler of a country" },
  { word: "rain", hint: "water that falls from the sky" },
  { word: "sun", hint: "the bright star in the day sky" },
  { word: "tree", hint: "a tall plant with leaves" },
];

const toTyping = (x: (typeof ITEMS)[number]) => ({ text: "Press the speaker to hear the word again.", answer: x.word, say: x.word, hint: x.hint, why: `You heard "${x.word}": ${x.hint}` });

/** Dictation: the shared liquid-glass practice screen (typing); the word is read aloud and can be replayed. */
export function Dictation() {
  return <TypingPractice title="Dictation" heading="Listen and write the word" items={ITEMS} toTyping={toTyping} count={8} xp={10} label="The word you heard"
    progressId={i => `dictation-${i}`} error={{ question: x => `Dictation: "${x.hint}"`, source: "dictation", sourceId: i => `dictation-${i}` }} />;
}
