"use client";

import { useMemo, useState } from "react";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { PracticeChips } from "@/components/learn/PracticeChips";
import { CONJUNCTION_QUESTIONS } from "@/data/conjunction-questions";
import { CATEGORY_META } from "@/data/konnektoren";
import type { KonnektorCategory } from "@/data/konnektoren";

type ChallengeItem = (typeof CONJUNCTION_QUESTIONS)[number];
const CATEGORIES = Array.from(new Set(CONJUNCTION_QUESTIONS.map(q => q.category)));
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Linking words: the shared liquid-glass practice card, with a type of link to choose. */
export function ConnectorsChallenge() {
  const [category, setCategory] = useState<KonnektorCategory | "all">("all");
  const items = useMemo<ChallengeItem[]>(() => category === "all" ? CONJUNCTION_QUESTIONS : CONJUNCTION_QUESTIONS.filter(q => q.category === category), [category]);
  return <ChoicePractice key={category} title="Linking words" heading="Choose the linking word that fits" items={items} count={10} xp={5}
    above={<PracticeChips label="Type of link" value={category} onChange={setCategory} options={[{ id: "all", label: "All types" }, ...CATEGORIES.map(c => ({ id: c, label: CATEGORY_META[c]?.label ?? c }))]} />}
    toChoice={x => ({ text: x.sentence, options: x.options, answer: x.answer, detail: x.focus, why: `${x.answer}: ${x.english}`, key: x.sentence })}
    progressId={(_, item) => `connector-${slug(item.key ?? item.text)}`} />;
}
