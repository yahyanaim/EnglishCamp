"use client";

import { useMemo } from "react";
import { TypingPractice } from "@/components/learn/TypingPractice";
import { FLASHCARDS } from "@/data/flashcards";

type ScrambleItem = {
  id: string;
  original: string;
  scrambled: string;
  meaning: string;
  cat: string;
};

function scrambleWord(word: string): string {
  const letters = word.replace(/[^a-zA-Z']/g, "").split("");
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters.join("");
}

function buildItems(count: number): ScrambleItem[] {
  const pool = FLASHCARDS.filter((c) => {
    const clean = c.de.replace(/[^a-zA-Z']/g, "");
    return clean.length >= 4 && clean.length <= 10;
  });
  const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  return picked.map((c) => {
    const clean = c.de.replace(/[^a-zA-Z']/g, "");
    let scrambled = scrambleWord(clean);
    let attempts = 0;
    while (scrambled === clean && attempts < 50) {
      scrambled = scrambleWord(clean);
      attempts++;
    }
    return { id: c.id, original: clean, scrambled, meaning: c.en, cat: c.cat };
  });
}

/** Word scramble: the shared liquid-glass practice card (typing). Put the letters in order. */
export function WordScramble() {
  const items = useMemo(() => buildItems(Number.MAX_SAFE_INTEGER), []);
  return <TypingPractice title="Word scramble" heading="Put the letters in order to make the word" items={items} count={10} xp={5} label="The word"
    toTyping={x => ({ text: x.scrambled.toUpperCase().split("").join(" "), detail: `Meaning: ${x.meaning}`, hint: `It starts with “${x.original[0]}”.`, answer: x.original, listen: x.original, key: x.id })}
    progressId={(_, item) => `scramble-${item.key}`} />;
}
