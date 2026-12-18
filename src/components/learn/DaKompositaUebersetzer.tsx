"use client";
import { COMPOUND_GAPS } from "@/data/compound-gaps";
import { ChoicePractice } from "./ChoicePractice";

/** Compound words in context: a sentence with a gap and four words of the same family (spec section 16). */
export function DaKompositaUebersetzer() {
  return <ChoicePractice title="Compound words in context" heading="Choose the word that fits the sentence"
    instruction="All four words are real; only one fits the meaning and the grammar of the sentence."
    items={COMPOUND_GAPS} count={10} xp={5}
    toChoice={g => ({ text: g.sentence, options: g.options, answer: g.answer, why: g.why, listen: g.sentence.replace("___", g.answer), key: g.answer + ":" + g.sentence.slice(0, 24) })}
    progressId={(_, item) => `compound-gap-${(item.key ?? item.answer).toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60)}`} />;
}
