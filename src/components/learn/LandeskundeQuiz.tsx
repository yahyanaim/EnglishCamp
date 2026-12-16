"use client";

import { useMemo, useState } from "react";
import { StudyTips } from "@/components/ui/StudyTips";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { PracticeChips } from "@/components/learn/PracticeChips";
import { CULTURE_QUESTIONS, CULTURE_TIPS } from "@/data/landeskunde";
import type { CultureQuestion } from "@/data/landeskunde";

type LKCategory = CultureQuestion["category"];

const CATEGORIES: { id: LKCategory | "all"; label: string }[] = [
  { id: "all", label: "All" }, { id: "uk", label: "United Kingdom" }, { id: "usa", label: "USA" }, { id: "canada", label: "Canada" },
  { id: "australia", label: "Australia" }, { id: "newzealand", label: "New Zealand" }, { id: "ireland", label: "Ireland" }, { id: "mixed", label: "Mixed" },
];

const toChoice = (q: CultureQuestion) => ({ text: q.question, options: q.options, answer: q.options[q.correctIndex], why: q.explanation, key: q.id });

/** English-speaking countries: the shared liquid-glass practice card, with a country picker. */
export function LandeskundeQuiz() {
  const [category, setCategory] = useState<LKCategory | "all">("all");
  const items = useMemo(() => category === "all" ? CULTURE_QUESTIONS : CULTURE_QUESTIONS.filter(q => q.category === category), [category]);
  return <div className="camp-practice-stack">
    <ChoicePractice key={category} title="Culture quiz" heading="Choose the right answer" items={items} toChoice={toChoice} count={10} xp={5}
      above={<PracticeChips label="Country" value={category} onChange={setCategory} options={CATEGORIES} />}
      progressId={(_, item) => `culture-${item.key}`} />
    <StudyTips title="Explore the countries" items={CULTURE_TIPS} />
  </div>;
}
