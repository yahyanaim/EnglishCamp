"use client";

import { useMemo, useState } from "react";
import { shuffled } from "@/lib/choiceOrder";
import { ChoicePractice, type ChoiceItem } from "@/components/learn/ChoicePractice";
import { PracticeChips } from "@/components/learn/PracticeChips";
import { FALSE_FRIENDS } from "@/data/false-friends";

type Direction = "a" | "b";
type FF = (typeof FALSE_FRIENDS)[number];
type Item = FF & { others: FF[] };

/** Confusing word pairs: the shared liquid-glass practice card. Word → meaning or meaning → word. */
export function FalseFriendsUebersetzer() {
  const [direction, setDirection] = useState<Direction>("a");
  const items = useMemo<Item[]>(() => FALSE_FRIENDS.map(f => ({ ...f, others: shuffled(FALSE_FRIENDS.filter(o => o.word1 !== f.word1 && o.meaning1 !== f.meaning1)).slice(0, 3) })), []);
  const toChoice = (x: Item): ChoiceItem => direction === "a"
    ? { text: x.word1, options: [x.meaning1, x.meaning2, ...x.others.map(o => o.meaning1).filter(m => m !== x.meaning2)].slice(0, 4), answer: x.meaning1, why: x.tip, speak: x.word1, key: x.word1 }
    : { text: x.meaning1, options: [x.word1, x.word2, ...x.others.map(o => o.word1).filter(w => w !== x.word2)].slice(0, 4), answer: x.word1, why: x.tip, listen: x.word1, key: x.word1 };
  return <ChoicePractice key={direction} title="Confusing words" heading={direction === "a" ? "What does this word mean?" : "Which word matches this meaning?"} items={items} toChoice={toChoice} count={10} xp={5}
    above={<PracticeChips label="Question" value={direction} onChange={setDirection} options={[{ id: "a", label: "Word → meaning" }, { id: "b", label: "Meaning → word" }]} />}
    progressId={(_, item) => `false-friend-${direction}-${(item.key ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
    error={{ question: item => item.text, source: "falsefriend", sourceId: (_, item) => item.key ?? item.answer }} />;
}
