"use client";
import { TypingPractice } from "@/components/learn/TypingPractice";

type PluralEntry = { singular: string; plural: string; pattern: string };

const PLURALS: PluralEntry[] = [
  { singular: "man", plural: "men", pattern: "irregular: vowel change" },
  { singular: "woman", plural: "women", pattern: "irregular: vowel change" },
  { singular: "child", plural: "children", pattern: "irregular: -ren" },
  { singular: "book", plural: "books", pattern: "regular: +s" },
  { singular: "house", plural: "houses", pattern: "regular: +s" },
  { singular: "table", plural: "tables", pattern: "regular: +s" },
  { singular: "school", plural: "schools", pattern: "regular: +s" },
  { singular: "car", plural: "cars", pattern: "regular: +s" },
  { singular: "dog", plural: "dogs", pattern: "regular: +s" },
  { singular: "cat", plural: "cats", pattern: "regular: +s" },
  { singular: "flower", plural: "flowers", pattern: "regular: +s" },
  { singular: "city", plural: "cities", pattern: "y → ies" },
  { singular: "country", plural: "countries", pattern: "y → ies" },
  { singular: "baby", plural: "babies", pattern: "y → ies" },
  { singular: "apple", plural: "apples", pattern: "regular: +s" },
  { singular: "father", plural: "fathers", pattern: "regular: +s" },
  { singular: "mother", plural: "mothers", pattern: "regular: +s" },
  { singular: "window", plural: "windows", pattern: "regular: +s" },
  { singular: "plate", plural: "plates", pattern: "regular: +s" },
  { singular: "student", plural: "students", pattern: "regular: +s" },
  { singular: "box", plural: "boxes", pattern: "add +es (after s, x, sh, ch)" },
  { singular: "leaf", plural: "leaves", pattern: "f/fe → ves" },
  { singular: "knife", plural: "knives", pattern: "f/fe → ves" },
  { singular: "mouse", plural: "mice", pattern: "irregular: vowel change" },
  { singular: "tooth", plural: "teeth", pattern: "irregular: vowel change" },
  { singular: "foot", plural: "feet", pattern: "irregular: vowel change" },
  { singular: "sheep", plural: "sheep", pattern: "no change (same form)" },
  { singular: "fish", plural: "fish", pattern: "no change (same form)" },
  { singular: "potato", plural: "potatoes", pattern: "add +es (after o)" },
  { singular: "photo", plural: "photos", pattern: "add +s (after o, short form)" },
];

function getPluralTip(item: PluralEntry): { tip: string; suggest: string } {
  const p = item.pattern;
  if (p === "regular: +s") return { tip: `Most English nouns add -s to form the plural: "${item.singular}" → "${item.plural}".`, suggest: "Practice regular plurals with the Plural trainer." };
  if (p === "y → ies") return { tip: `Nouns ending in consonant + y change y to i and add -es: "${item.singular}" → "${item.plural}".`, suggest: "Review the y → ies rule in the Plural lesson." };
  if (p === "add +es (after s, x, sh, ch)") return { tip: `Nouns ending in s, x, sh, or ch add -es: "${item.singular}" → "${item.plural}".`, suggest: "Practice -es endings with the Plural trainer." };
  if (p === "f/fe → ves") return { tip: `Nouns ending in f or fe change to -ves: "${item.singular}" → "${item.plural}".`, suggest: "Memorize common f/fe → ves words with flashcards." };
  if (p === "irregular: vowel change") return { tip: `Some nouns change the vowel in the plural: "${item.singular}" → "${item.plural}". These must be memorized.`, suggest: "Practice irregular plurals with the Plural trainer and flashcards." };
  if (p === "irregular: -ren") return { tip: `A few nouns add -ren: "${item.singular}" → "${item.plural}". 'Child → children' is the most common example.`, suggest: "Memorize this special irregular plural form." };
  if (p === "no change (same form)") return { tip: `Some nouns have the same form for singular and plural: "${item.singular}" → "${item.plural}".`, suggest: "Practice unchanged plurals in the Plural trainer." };
  if (p === "add +es (after o)") return { tip: `Some nouns ending in o add -es: "${item.singular}" → "${item.plural}". But others just add -s.`, suggest: "Memorize common -o words with their plurals." };
  if (p === "add +s (after o, short form)") return { tip: `Shortened words ending in o usually add just -s: "${item.singular}" → "${item.plural}".`, suggest: "Practice with the Plural trainer." };
  return { tip: `The plural of "${item.singular}" is "${item.plural}" (${item.pattern}).`, suggest: "Review plural patterns in the Plural trainer." };
}

const toTyping = (x: PluralEntry) => ({ text: `one ${x.singular} → two ___`, answer: x.plural, why: getPluralTip(x).tip, detail: "Write the plural", key: x.singular });

/** Plural forms: the shared liquid-glass practice screen (typing); questions, progress keys and the mistake log are unchanged. */
export function PluralTrainer() {
  return <TypingPractice title="Plural forms" heading="Write the plural" items={PLURALS} toTyping={toTyping} count={12} xp={5}
    progressId={(_, x) => `plural-${x.key}`} error={{ question: x => `Plural of "${x.key}"`, source: "exercise", sourceId: (_, x) => `plural-${x.key}` }} />;
}
