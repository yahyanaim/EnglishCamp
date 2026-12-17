"use client";
import { useEffect, useMemo, useState } from "react";
import { Ar, EntryCard, HubGroup } from "@/components/learn/VocabHub";
import { SpeakerButton } from "@/components/ui/SpeakerButton";
import { ChoicePractice, type ChoiceItem } from "@/components/learn/ChoicePractice";
import { useCustomFlashcards } from "@/store/useCustomFlashcards";
import { learnerStorage } from "@/lib/learnerStorage";
import { stableOrder } from "@/lib/choiceOrder";
import type { VocabLesson } from "@/data/vocabulary-lessons";

type Question = { kind: "gap" | "odd" | "meaning"; item: ChoiceItem };

/** Practice for one topic: every gap and odd-one-out question, and five meaning questions from the words. */
export function vocabQuestions(lesson: VocabLesson): Question[] {
  const words = lesson.words;
  const meaning = stableOrder(words, lesson.id).slice(0, 5).map(w => {
    const others = stableOrder(words.filter(o => o.word !== w.word && o.definition !== w.definition), w.word).slice(0, 3).map(o => o.definition);
    return { kind: "meaning" as const, item: { text: `What does “${w.word}” mean?`, options: [w.definition, ...others], answer: w.definition, why: `${w.word}: ${w.example}`, key: `meaning-${w.word}` } };
  });
  return [
    ...lesson.gaps.map(g => ({ kind: "gap" as const, item: { text: g.sentence, options: g.options, answer: g.answer, key: `gap-${g.sentence}`, listen: g.sentence.replace("___", g.answer) } })),
    ...lesson.oddOneOut.map(o => ({ kind: "odd" as const, item: { text: "Which word is the odd one out?", options: o.options, answer: o.answer, why: o.why, key: `odd-${o.answer}` } })),
    ...meaning,
  ];
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);

/** Three sentences about your life, kept on this device. */
function UseIt({ lesson }: { lesson: VocabLesson }) {
  const key = `englishcamp-vocab-use-it:${lesson.id}`;
  const [answers, setAnswers] = useState<string[]>(() => lesson.useIt.map(() => ""));
  useEffect(() => { try { const saved = JSON.parse(learnerStorage.getItem(key) || "null"); if (Array.isArray(saved)) setAnswers(lesson.useIt.map((_, i) => String(saved[i] ?? ""))); } catch { /* nothing saved */ } }, [key, lesson.useIt]);
  const update = (i: number, value: string) => setAnswers(a => { const next = a.map((x, j) => j === i ? value : x); try { learnerStorage.setItem(key, JSON.stringify(next)); } catch { /* storage full or blocked */ } return next; });
  const done = answers.filter(a => a.trim().split(/\s+/).filter(Boolean).length >= 3).length;
  return <HubGroup id="vocab-use-it" title="Use it: write about your life" note={`${done} / ${lesson.useIt.length} written · kept on this device`} layout="list">
    {lesson.useIt.map((prompt, i) => <EntryCard key={prompt}>
      <label htmlFor={`use-it-${i}`} className="camp-vocab-use-label">{i + 1}. {prompt}</label>
      <textarea id={`use-it-${i}`} className="camp-vocab-use-text" rows={2} value={answers[i] ?? ""} onChange={e => update(i, e.target.value)} placeholder="Write one sentence with the new words." />
    </EntryCard>)}
  </HubGroup>;
}

/** Saves the topic's words to My flashcards once (word on the front, Arabic on the back). */
function AddToFlashcards({ lesson }: { lesson: VocabLesson }) {
  const { cards, addCard } = useCustomFlashcards();
  const missing = lesson.words.filter(w => !cards.some(c => c.de === w.word && c.category === lesson.label));
  return <div className="camp-vocab-flashcards">
    <button type="button" className="camp-lesson-exercise-next" disabled={!missing.length}
      onClick={() => missing.forEach(w => addCard({ de: w.word, en: w.arabic, category: lesson.label, example: w.example }))}>
      {missing.length ? `Add ${missing.length} words to my flashcards` : "All words are in your flashcards"}
    </button>
    {!missing.length && <a href="/custom-flashcards">Open my flashcards</a>}
  </div>;
}

/** The parts of a full vocabulary lesson around the word list: can-do, scene, chunks, practice, use it, flashcards. */
export function VocabLessonIntro({ lesson }: { lesson: VocabLesson }) {
  const [showArabic, setShowArabic] = useState(false);
  return <>
    <p className="camp-vocab-cando" role="note"><strong>Can-do</strong> {lesson.canDo}</p>
    <HubGroup id="vocab-scene" title={lesson.scene.title} layout="list">
      <EntryCard tone="accent">
        <p className="camp-vocab-scene">{lesson.scene.text}</p>
        <div className="camp-vocab-scene-tools">
          <SpeakerButton text={lesson.scene.text} />
          <button type="button" className="camp-reading-toggle" aria-expanded={showArabic} onClick={() => setShowArabic(v => !v)}>{showArabic ? "Hide Arabic" : "Show Arabic"}</button>
        </div>
        {showArabic && <Ar>{lesson.scene.arabic}</Ar>}
      </EntryCard>
    </HubGroup>
  </>;
}

export function VocabLessonPractice({ lesson }: { lesson: VocabLesson }) {
  const questions = useMemo(() => vocabQuestions(lesson), [lesson]);
  return <>
    <HubGroup id="vocab-chunks" title="Collocations and chunks" count={lesson.collocations.length}>
      {lesson.collocations.map(c => <EntryCard key={c.phrase}>
        <div className="camp-vocab-row"><strong className="camp-vocab-term">{c.phrase}</strong><SpeakerButton text={c.example} /></div>
        <p className="camp-vocab-example">&ldquo;{c.example}&rdquo;</p>
        <Ar>{c.arabic}</Ar>
      </EntryCard>)}
    </HubGroup>
    <section className="camp-vocab-practice" aria-labelledby="vocab-practice-title">
      <h2 id="vocab-practice-title" className="sr-only">Practice</h2>
      <ChoicePractice title={`Practice: ${lesson.label}`} heading="Practise the words" items={questions} count={questions.length} xp={3}
        toChoice={q => q.item} progressId={(_, item) => `vocab-${lesson.id}-${slug(item.key ?? item.text)}`}
        error={{ question: item => item.text, source: "topic-vocabulary", sourceId: (_, item) => `${lesson.id}:${item.key ?? item.answer}` }} />
    </section>
    <UseIt lesson={lesson} />
    <AddToFlashcards lesson={lesson} />
  </>;
}
