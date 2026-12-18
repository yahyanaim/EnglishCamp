"use client";

import { useMemo, useState } from "react";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { PracticeChips } from "@/components/learn/PracticeChips";
import { wordPairQuestions } from "@/data/word-pair-questions";
import { CONFUSED_PAIRS } from "@/data/wortpaare";

type Item = { example: string; wordA: string; wordB: string; correct: "A" | "B"; pairKey: string; focus?: string };
const pairKey = (p: { word1: string; word2: string }) => `${p.word1}/${p.word2}`;
const meanings = (key: string) => { const p = CONFUSED_PAIRS.find(x => pairKey(x) === key); return p ? `${p.word1}: ${p.meaning1}. ${p.word2}: ${p.meaning2}.` : undefined; };

/** Word pairs: the shared liquid-glass practice card. Choose the word that fits the gap. */
export function WordPairQuiz() {
  const [pair, setPair] = useState("all");
  const items = useMemo<Item[]>(() => (pair === "all" ? CONFUSED_PAIRS : CONFUSED_PAIRS.filter(p => pairKey(p) === pair)).flatMap(p => wordPairQuestions(p)), [pair]);
  return <ChoicePractice key={pair} title="Word pairs" heading="Choose the word that fits the gap" items={items} count={10} xp={5}
    above={<PracticeChips label="Word pair" value={pair} onChange={setPair} options={[{ id: "all", label: "All pairs" }, ...CONFUSED_PAIRS.map(p => ({ id: pairKey(p), label: pairKey(p) }))]} />}
    toChoice={x => ({ text: x.example, options: [x.wordA, x.wordB], answer: x.correct === "A" ? x.wordA : x.wordB, why: [x.focus, meanings(x.pairKey)].filter(Boolean).join(' '), key: x.pairKey })}
    progressId={(_, item) => `word-pair-${(item.key ?? "").replace(/[^a-z']+/gi, "-")}-${item.text.toLowerCase().replace(/[^a-z]+/g, "-").slice(0, 40)}`}
    error={{ question: item => item.text, source: "word-pairs", sourceId: (_, item) => item.key ?? item.answer }} />;
}
