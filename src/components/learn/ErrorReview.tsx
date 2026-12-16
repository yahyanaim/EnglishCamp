"use client";

import { useState, useMemo } from "react";
import { PracticeShell } from "@/components/learn/PracticeShell";
import { useErrors } from "@/store/useErrors";
import { useProgress } from "@/store/useProgress";
import { useVocabulary, vocabId } from "@/store/useVocabulary";
import { playCorrect, playWrong } from "@/lib/audio";

export function ErrorReview() {
  const { errors, markReviewed } = useErrors();
  const { completeExercise } = useProgress();
  const { addWord } = useVocabulary();

  const unreviewed = useMemo(() => errors.filter((e) => !e.reviewed), [errors]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const item = unreviewed[index];

  function handleGotIt() {
    if (!item) return;
    const realIndex = errors.indexOf(item);
    markReviewed(realIndex);
    completeExercise(`error-review-${realIndex}`, 5);
    playCorrect();
    const words = item.correctAnswer.split(" ");
    for (const w of words) {
      if (w.length > 2) addWord(w, item.question.slice(0, 60), "error-review");
    }
    next();
  }

  function next() {
    if (index + 1 >= unreviewed.length) {
      setIndex(0);
      setRevealed(false);
    } else {
      setIndex((i) => i + 1);
      setRevealed(false);
    }
  }

  function skip() {
    playWrong();
    next();
  }

  if (unreviewed.length === 0) return <PracticeShell title="Mistake review" heading="Review your mistakes" surface="intro">
    <div className="camp-lesson-exercise-result" role="status"><p className="camp-lesson-exercise-score">0 left</p><p>No mistakes to review. Your mistakes from other practice will appear here.</p></div>
  </PracticeShell>;

  return <PracticeShell title="Mistake review" heading="Review your mistakes" progress={{ at: index, total: unreviewed.length }}>
    <div className="camp-lesson-exercise-sentence camp-review-question"><span>{item?.question}</span></div>
    <p className="camp-review-line">Your answer: <span data-state="wrong">{item?.userAnswer}</span></p>
    {revealed ? <>
      <div className="camp-lesson-exercise-feedback" role="status"><strong>The answer is “{item?.correctAnswer}”.</strong>{item?.explanation && <> <span>{item.explanation}</span></>}</div>
      <div className="camp-review-actions" data-grid-free="">
        <button type="button" className="camp-lesson-exercise-next" onClick={handleGotIt}>I understand it (+5 XP)</button>
        <button type="button" className="camp-review-skip" onClick={skip}>Keep it for later</button>
      </div>
    </> : <button type="button" className="camp-lesson-exercise-next" onClick={() => setRevealed(true)}>Show the answer</button>}
  </PracticeShell>;
}
