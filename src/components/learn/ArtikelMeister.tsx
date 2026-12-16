"use client";

import { ChoicePractice } from "@/components/learn/ChoicePractice";

type ArticleNoun = {
  en: string;
  article: string;
};

const ITEMS: ArticleNoun[] = [
  { en: "apple", article: "an" },
  { en: "banana", article: "a" },
  { en: "hour", article: "an" },
  { en: "university", article: "a" },
  { en: "umbrella", article: "an" },
  { en: "dog", article: "a" },
  { en: "honest person", article: "an" },
  { en: "European country", article: "a" },
  { en: "orange", article: "an" },
  { en: "cat", article: "a" },
  { en: "elephant", article: "an" },
  { en: "house", article: "a" },
  { en: "ice cream", article: "an" },
  { en: "book", article: "a" },
  { en: "animal", article: "an" },
  { en: "car", article: "a" },
  { en: "airport", article: "an" },
  { en: "table", article: "a" },
  { en: "egg", article: "an" },
  { en: "chair", article: "a" },
  { en: "island", article: "an" },
  { en: "school", article: "a" },
  { en: "honor", article: "an" },
  { en: "one-way street", article: "a" },
  { en: "office", article: "an" },
  { en: "garden", article: "a" },
  { en: "answer", article: "an" },
  { en: "tree", article: "a" },
  { en: "interesting story", article: "an" },
  { en: "friend", article: "a" },
];

/** Words whose first letter does not give the sound. */
const SOUND_NOTES: Record<string, string> = {
  hour: "The h is silent, so hour starts with a vowel sound.",
  "honest person": "The h in honest is silent, so it starts with a vowel sound.",
  honor: "The h is silent, so honor starts with a vowel sound.",
  university: "University starts with a “you” sound, a consonant sound.",
  "European country": "European starts with a “you” sound, a consonant sound.",
  "one-way street": "One starts with a “w” sound, a consonant sound.",
};
const why = (x: ArticleNoun) => SOUND_NOTES[x.en] ?? (x.article === "an" ? `${x.en} starts with a vowel sound, so we use an.` : `${x.en} starts with a consonant sound, so we use a.`);

/** a or an: the shared liquid-glass practice card. The sound, not the letter, decides. */
export function ArtikelMeister() {
  return <ChoicePractice title="a or an" heading="Choose a or an" items={ITEMS} count={12} xp={3}
    toChoice={x => ({ text: `___ ${x.en}`, options: ["a", "an"], answer: x.article, why: why(x), speak: x.en, key: x.en })}
    progressId={(_, item) => `article-${(item.key ?? "").replace(/[^a-z]+/gi, "-").toLowerCase()}`} />;
}
