"use client";

import { useMemo, useState } from "react";
import { shuffled } from "@/lib/choiceOrder";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { PracticeChips } from "@/components/learn/PracticeChips";
import { TOPICS } from "@/data/themen-wortschatz";

type Mode = "word-to-def" | "def-to-word";
type VocabItem = { word: string; definition: string; topicLabel: string; words: string[]; definitions: string[] };

/** Topic vocabulary: the shared liquid-glass practice card, with a topic and a direction. */
export function TopicVocabulary() {
  const [mode, setMode] = useState<Mode>("word-to-def");
  const [topic, setTopic] = useState("all");
  const items = useMemo<VocabItem[]>(() => (topic === "all" ? TOPICS : TOPICS.filter(t => t.id === topic)).flatMap(t => {
    // Wrong answers come from the same topic, picked once per word.
    const others = (w: { word: string }) => shuffled(t.words.filter(o => o.word !== w.word)).slice(0, 3);
    return t.words.map(w => { const o = others(w); return { word: w.word, definition: w.definition, topicLabel: t.label, words: [w.word, ...o.map(x => x.word)], definitions: [w.definition, ...o.map(x => x.definition)] }; });
  }), [topic]);
  const above = <>
    <PracticeChips label="Topic" value={topic} onChange={setTopic} options={[{ id: "all", label: "All topics" }, ...TOPICS.map(t => ({ id: t.id, label: t.label }))]} />
    <PracticeChips label="Question" value={mode} onChange={setMode} options={[{ id: "word-to-def", label: "Word → meaning" }, { id: "def-to-word", label: "Meaning → word" }]} />
  </>;
  return <ChoicePractice key={`${topic}-${mode}`} title="Topic vocabulary" heading={mode === "word-to-def" ? "What does this word mean?" : "Which word has this meaning?"} above={above}
    items={items} count={10} xp={5}
    toChoice={x => mode === "word-to-def"
      ? { text: x.word, options: x.definitions, answer: x.definition, detail: x.topicLabel, speak: x.word, key: x.word }
      : { text: x.definition, options: x.words, answer: x.word, detail: x.topicLabel, listen: x.word, key: x.word }}
    progressId={(_, item) => `topic-vocab-${mode}-${item.key}`}
    error={{ question: item => item.text, source: "topic-vocabulary", sourceId: (_, item) => item.key ?? item.answer }} />;
}
