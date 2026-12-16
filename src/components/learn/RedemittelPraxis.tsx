"use client";

import { useMemo } from "react";
import { shuffled } from "@/lib/choiceOrder";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { REDEMITTEL, REDEMITTEL_CATEGORIES } from "@/data/redemittel";
import type { RedemittelCategory, RedemittelEntry } from "@/data/redemittel";

const SITUATIONS: Record<RedemittelCategory, string> = {
  opinion: "You use it to give your personal view.",
  agreeing: "You use it when you agree with someone.",
  disagreeing: "You use it to disagree politely.",
  adding: "You use it to add another point.",
  clarifying: "You use it to explain an idea again or to ask for clarification.",
  interrupting: "You use it to join a conversation politely while someone is speaking.",
  comparing: "You use it to show how two things are similar.",
  examples: "You use it to give a specific example.",
  contrasting: "You use it to show a difference or an opposing idea.",
  sequencing: "You use it to put points or events in order.",
  summarizing: "You use it to bring the main points together.",
};

type Item = RedemittelEntry & { choices: string[] };
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Useful phrases: the shared liquid-glass practice card. What is each phrase for? */
export function RedemittelPraxis() {
  // Three other purposes per phrase, picked once when the page opens.
  const items = useMemo<Item[]>(() => {
    const cats = Object.keys(REDEMITTEL_CATEGORIES) as RedemittelCategory[];
    return REDEMITTEL.map(entry => ({ ...entry, choices: [entry.category, ...shuffled(cats.filter(c => c !== entry.category)).slice(0, 3)].map(c => REDEMITTEL_CATEGORIES[c].label) }));
  }, []);
  return <ChoicePractice title="Useful phrases" heading="What is this phrase for?" items={items} count={10} xp={5}
    toChoice={x => ({ text: `“${x.phrase}”`, options: x.choices, answer: REDEMITTEL_CATEGORIES[x.category].label, why: `${SITUATIONS[x.category]} ${x.usage}`, detail: x.example ? `e.g. ${x.example}` : undefined, key: x.phrase })}
    progressId={(_, item) => `phrase-${slug(item.key ?? item.text)}`} />;
}
