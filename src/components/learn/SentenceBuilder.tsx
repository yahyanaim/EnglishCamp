"use client";
import { logMistake } from "@/lib/mistakes";
import { PracticeShell } from "@/components/learn/PracticeShell";
import { useState, useEffect } from "react";
import { useProgress } from "@/store/useProgress";
import { playCorrect, playWrong } from "@/lib/audio";
import { SpeakerButton } from "@/components/ui/SpeakerButton";

type SentenceEntry = {
  sentence: string;
  hint: string;
};

const SENTENCES: SentenceEntry[] = [
  { sentence: "My name is Max.", hint: "Introduce yourself" },
  { sentence: "Where do you come from?", hint: "Asking about origin" },
  { sentence: "How are you today?", hint: "Greeting someone" },
  { sentence: "I come from London.", hint: "Talking about where you are from" },
  { sentence: "This is a book.", hint: "Pointing to an object" },
  { sentence: "The dog is big.", hint: "Describing an animal" },
  { sentence: "She has a cat.", hint: "Talking about pets" },
  { sentence: "We are going home.", hint: "Talking about movement" },
  { sentence: "Can you help me?", hint: "Asking for assistance" },
  { sentence: "I have no time.", hint: "Saying you are busy" },
  { sentence: "The weather is nice today.", hint: "Talking about the weather" },
  { sentence: "He lives in London.", hint: "Talking about where someone lives" },
  { sentence: "We eat dinner together.", hint: "Talking about meals" },
  { sentence: "She speaks English very well.", hint: "Describing language ability" },
  { sentence: "I must go now.", hint: "Saying you need to leave" },
  { sentence: "Can I have a glass of water?", hint: "Making a polite request" },
  { sentence: "The food tastes excellent.", hint: "Complimenting food" },
  { sentence: "He gave me a present.", hint: "Talking about gifts" },
  { sentence: "We are going on vacation tomorrow.", hint: "Talking about plans" },
  { sentence: "I have been learning English for a year.", hint: "Talking about learning" },
];

function getSentenceTip(sentence: string): { tip: string; suggest: string } {
  const s = sentence.toLowerCase();
  if (s.startsWith("i ") || s.startsWith("you ") || s.startsWith("he ") || s.startsWith("she ") || s.startsWith("it ") || s.startsWith("we ") || s.startsWith("they ")) {
    if (s.includes("?")) return { tip: "Questions in English: for to be, put the verb first: 'Are you...?' For other verbs, use do/does: 'Do you like...?'", suggest: "Practice question formation in the Questions lesson." };
    if (s.includes("must") || s.includes("can") || s.includes("may") || s.includes("should") || s.includes("will")) return { tip: "Modal verbs: the modal comes before the main verb. Example: 'I can speak English.' No to after modals.", suggest: "Practice modal verbs with the Modal Verbs trainer." };
    return { tip: "In English sentences, the subject comes first, then the verb, then the object. Example: 'She eats an apple.'", suggest: "Review basic sentence structure in the Sentence Structure lesson." };
  }
  if (s.includes("?")) return { tip: "Yes/no questions start with the verb (to be) or do/does. Wh-questions start with the question word: 'Where do you live?'", suggest: "Practice question formation in the Questions lesson." };
  if (s.includes("have") || s.includes("has")) return { tip: "Present perfect tense: have/has + past participle. 'He has given me a present.'", suggest: "Review present perfect tense in the Tenses lesson." };
  if (s.split(" ").length >= 5) return { tip: "Longer English sentences follow this order: subject + verb + indirect object + direct object + place + time. 'I gave my friend a book yesterday.'", suggest: "Practice advanced word order with the Word Order trainer." };
  return { tip: "English word order: subject + verb + object. Adjectives come before nouns: 'a big house.' Adverbs can go after the verb.", suggest: "Review the Sentence Structure lesson for more practice." };
}


export function SentenceBuilder() {
  const { completeExercise } = useProgress();

  const [shuffled, setShuffled] = useState<string[][]>([]);
  const [pool, setPool] = useState<SentenceEntry[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [tiles, setTiles] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const shuffledPool = [...SENTENCES].sort(() => Math.random() - 0.5).slice(0, 8);
    setPool(shuffledPool);
    initRound(shuffledPool[0]);
  }, []);

  function initRound(entry: SentenceEntry) {
    const words = entry.sentence.split(" ");
    const shuffledWords = [...words].sort(() => Math.random() - 0.5);
    setTiles(shuffledWords);
    setSelected([]);
    setAnswered(false);
    setCorrect(false);
  }

  function selectTile(word: string, index: number) {
    if (answered) return;
    setSelected((prev) => [...prev, word]);
    setTiles((prev) => prev.filter((_, i) => i !== index));
  }

  function undoLast() {
    if (answered || selected.length === 0) return;
    const last = selected[selected.length - 1];
    setSelected((prev) => prev.slice(0, -1));
    setTiles((prev) => [...prev, last]);
  }

  function handleSubmit() {
    if (answered || !pool[current]) return;
    const answer = selected.join(" ");
    const isCorrect = answer === pool[current].sentence;
    setCorrect(isCorrect);
    setAnswered(true);
    if (isCorrect) {
      setScore((s) => s + 1);
      playCorrect();
    } else {
      playWrong();
      logMistake("sentence-builder", `sentence-${current}`, pool[current].hint || "Build the sentence", answer, pool[current].sentence);
    }
  }

  function next() {
    if (correct) completeExercise(`sentence-${current}`, 10);
    if (current + 1 >= pool.length) {
      setDone(true);
    } else {
      const nextIdx = current + 1;
      setCurrent(nextIdx);
      initRound(pool[nextIdx]);
    }
  }

  function restart() {
    const shuffledPool = [...SENTENCES].sort(() => Math.random() - 0.5).slice(0, 8);
    setPool(shuffledPool);
    setCurrent(0);
    setScore(0);
    setAnswered(false);
    setCorrect(false);
    setDone(false);
    initRound(shuffledPool[0]);
  }

  if (done) return <PracticeShell title="Sentence builder" heading="Put the words in order" result={{ score: `${score} / ${pool.length}`, message: score === pool.length ? "All correct. Well done!" : "Read the tips again, then try new sentences.", again: restart, againLabel: "Try new sentences" }} />;
  const entry = pool[current];
  if (!entry) return null;
  return <PracticeShell title="Sentence builder" heading="Put the words in order" progress={{ at: current, total: pool.length }}>
    <div className="camp-lesson-exercise-sentence camp-builder-answer" aria-live="polite">
      <small className="camp-choice-detail">{entry.hint}</small>
      <div className="camp-builder-line" aria-label="Your sentence">{selected.length ? selected.map((w, i) => <span key={i} className="camp-builder-word">{w}</span>) : <span className="camp-builder-empty">Tap the words below in the right order.</span>}</div>
    </div>
    <div className="camp-lesson-exercise-options camp-builder-tiles" role="group" aria-label="Words" data-grid-free="">
      {tiles.map((w, i) => <button key={`${w}-${i}`} type="button" disabled={answered} onClick={() => selectTile(w, i)}>{w}</button>)}
    </div>
    <div className="camp-lesson-exercise-feedback" role="status">{answered && <>
      <strong>{correct ? "Correct." : <>Not quite. The sentence is “{entry.sentence}”.</>}</strong>{!correct && <> <span>{getSentenceTip(entry.sentence).tip}</span></>} <SpeakerButton text={entry.sentence} />
    </>}</div>
    {answered
      ? <button type="button" className="camp-lesson-exercise-next" onClick={next}>{current + 1 >= pool.length ? "See my score" : "Next sentence"}</button>
      : <div className="camp-review-actions" data-grid-free="">
          <button type="button" className="camp-lesson-exercise-next" disabled={tiles.length > 0} onClick={handleSubmit}>Check</button>
          <button type="button" className="camp-review-skip" disabled={!selected.length} onClick={undoLast}>Undo last word</button>
        </div>}
  </PracticeShell>;
}
