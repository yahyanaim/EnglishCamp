"use client";
import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { ChoicePractice, type ChoiceItem } from "./ChoicePractice";
import { PracticeChips } from "./PracticeChips";
import { translationQuestion, validTranslation, type TranslationDirection, type TranslationEntry } from "@/lib/translationPractice";

type Props = { entries: readonly TranslationEntry[]; title: string; description: string; icon?: LucideIcon; groups?: { id: string; label: string; art?: string }[]; startLabel?: string };

/** A small seeded random so a question keeps the same wrong answers while it is on screen. */
function seeded(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Translators: the shared liquid-glass practice card. Arabic → English or English → Arabic, and an optional topic. */
export function TranslationPractice({ entries, title, description, groups }: Props) {
  const [direction, setDirection] = useState<TranslationDirection>("ar");
  const [group, setGroup] = useState("all");
  const pool = useMemo(() => entries.filter(item => validTranslation(item) && (group === "all" || item.groupId === group)), [entries, group]);
  // One question per prompt (equal prompts would repeat); the card takes 10 a round.
  const items = useMemo(() => { const key = direction === "ar" ? "arabic" : "english", seen = new Set<string>(); return pool.filter(item => !seen.has(item[key]) && !!seen.add(item[key])); }, [pool, direction]);
  const toChoice = (entry: TranslationEntry): ChoiceItem => {
    const q = translationQuestion(entry, pool, direction, seeded(`${direction}:${entry.english}:${entry.arabic}`));
    return { text: q.prompt, options: q.options, answer: q.answer, accept: q.accepted, why: entry.topic ? `Topic: ${entry.topic}` : undefined, textLang: direction, optionsLang: direction === "ar" ? "en" : "ar", key: entry.english };
  };
  const above = <>
    <p className="camp-practice-intro">{description}</p>
    <PracticeChips label="Direction" value={direction} onChange={setDirection} options={[{ id: "ar", label: "Arabic → English" }, { id: "en", label: "English → Arabic" }]} />
    {groups && <PracticeChips label="Dialogue" value={group} onChange={setGroup} options={[{ id: "all", label: "All" }, ...groups.map(g => ({ id: g.id, label: g.label }))]} />}
  </>;
  if (pool.length < 4) return null;
  return <ChoicePractice key={`${direction}-${group}`} title={title} heading={direction === "ar" ? "Translate this Arabic text into English" : "Translate this English text into Arabic"} above={above}
    items={items} toChoice={toChoice} count={10} xp={5}
    progressId={(_, item) => `translate-${slug(title)}-${direction}-${slug(item.key ?? item.answer).slice(0, 60)}`} />;
}
