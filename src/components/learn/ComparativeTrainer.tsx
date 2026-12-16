"use client";
import { TypingPractice, sameAnswer } from "@/components/learn/TypingPractice";

type CompEntry = { adj: string; comparative: string; superlative: string };

const COMPS: CompEntry[] = [
  { adj: "good", comparative: "better", superlative: "best" },
  { adj: "bad", comparative: "worse", superlative: "worst" },
  { adj: "big", comparative: "bigger", superlative: "biggest" },
  { adj: "small", comparative: "smaller", superlative: "smallest" },
  { adj: "fast", comparative: "faster", superlative: "fastest" },
  { adj: "slow", comparative: "slower", superlative: "slowest" },
  { adj: "young", comparative: "younger", superlative: "youngest" },
  { adj: "old", comparative: "older", superlative: "oldest" },
  { adj: "warm", comparative: "warmer", superlative: "warmest" },
  { adj: "cold", comparative: "colder", superlative: "coldest" },
  { adj: "high", comparative: "higher", superlative: "highest" },
  { adj: "happy", comparative: "happier", superlative: "happiest" },
  { adj: "easy", comparative: "easier", superlative: "easiest" },
  { adj: "hot", comparative: "hotter", superlative: "hottest" },
  { adj: "beautiful", comparative: "more beautiful", superlative: "most beautiful" },
];

function getCompTip(item: CompEntry, mode: Mode): { tip: string; suggest: string } {
  if (mode === "comparative") {
    if (item.comparative === "better" || item.comparative === "worse") {
      return { tip: `"${item.adj}" is an IRREGULAR comparative: it changes completely (${item.adj} → ${item.comparative}). These must be memorized!`, suggest: "Review the list of irregular comparatives in the Comparatives lesson." };
    }
    if (item.comparative.startsWith("more")) {
      return { tip: `Long adjectives use "more" instead of -er: ${item.adj} → ${item.comparative}. This applies to most adjectives with 3+ syllables.`, suggest: "Practice long-form comparatives with the Comparatives trainer." };
    }
    return { tip: `Regular comparative: adjective + "-er". ${item.adj} → ${item.comparative}. Most short adjectives follow this rule!`, suggest: "Check the Comparatives lesson for more examples." };
  }
  if (mode === "superlative") {
    if (item.superlative === "best" || item.superlative === "worst") {
      return { tip: `"${item.adj}" is IRREGULAR in the superlative too: ${item.adj} → ${item.comparative} → ${item.superlative}. Memorize these!`, suggest: "Review irregular forms (good → better → best) in the Comparatives lesson." };
    }
    if (item.superlative.startsWith("most")) {
      return { tip: `Long adjectives use "most" + adjective: ${item.adj} → ${item.superlative}.`, suggest: "Practice the superlative with long adjectives." };
    }
    if (item.superlative.endsWith("iest")) {
      return { tip: `Adjectives ending in -y change to -iest: ${item.adj} → ${item.superlative}.`, suggest: "Review the -y → -iest rule in the Comparatives lesson." };
    }
    return { tip: `Regular superlative: "the" + adjective + "-est". ${item.adj} → ${item.superlative}.`, suggest: "Practice the superlative with the Comparatives trainer." };
  }
  return { tip: `Compare: ${item.adj} → ${item.comparative} → ${item.superlative}. The comparative uses "than" (He is bigger THAN me).`, suggest: "Review the Comparatives lesson in Practice Hub." };
}

type Mode = "comparative" | "superlative";

/** Each adjective is asked twice: once for the comparative, once for the superlative. */
const ITEMS = COMPS.flatMap(c => (["comparative", "superlative"] as Mode[]).map(mode => ({ ...c, mode })));
const toTyping = (x: CompEntry & { mode: Mode }) => ({ text: x.mode === "comparative" ? `${x.adj} → ___ (than)` : `${x.adj} → the ___`, answer: x.mode === "comparative" ? x.comparative : x.superlative,
  why: `${x.adj} → ${x.comparative} → ${x.superlative}`, detail: x.mode === "comparative" ? "Write the comparative" : "Write the superlative (without the)", key: `${x.adj}-${x.mode}` });

/** Comparatives: the shared liquid-glass practice screen (typing); questions, progress keys and the mistake log are unchanged. */
export function ComparativeTrainer() {
  return <TypingPractice title="Comparatives" heading="Write the comparative or the superlative" items={ITEMS} toTyping={toTyping} count={12} xp={5}
    check={(input, x) => sameAnswer(input.replace(/^\s*the\s+/i, ""), x.answer)} progressId={(_, x) => `comp-${x.key}`} error={{ question: x => `${x.key?.endsWith("superlative") ? "Superlative" : "Comparative"} of "${x.key?.replace(/-(comparative|superlative)$/, "")}"`, source: "exercise", sourceId: (_, x) => `comp-${x.key}` }} />;
}
