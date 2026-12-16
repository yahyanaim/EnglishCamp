"use client";
import type { ReactNode } from "react";

/**
 * The liquid-glass practice card for screens with their own way of answering (a passage with several gaps, a text to
 * correct, a letter to write): the same eyebrow, heading, progress bar and result as ChoicePractice and TypingPractice.
 */
export function PracticeShell({ title, heading, progress, above, result, children, surface }: {
  title: string; heading: string; progress?: { at: number; total: number }; above?: ReactNode;
  /** When set, the round is over: the score and a new round. */
  result?: { score: string; message: string; again: () => void; againLabel?: string };
  surface?: "question" | "intro" | "result"; children?: ReactNode;
}) {
  return <section className="camp-lesson-exercise camp-choice-practice" data-practice-surface={result ? "result" : surface ?? "question"} aria-label={title}>
    <header>
      <span className="camp-lesson-exercise-eyebrow">Practice</span>
      <h2>{heading}</h2>
      {above}
      {!result && progress && <div className="camp-lesson-exercise-progress"><span>{progress.at + 1} / {progress.total}</span><span className="camp-lesson-exercise-bar" aria-hidden="true"><span style={{ width: `${(progress.at / progress.total) * 100}%` }} /></span></div>}
    </header>
    {result ? <div className="camp-lesson-exercise-result" role="status">
      <p className="camp-lesson-exercise-score">{result.score}</p>
      <p>{result.message}</p>
      <button type="button" className="camp-lesson-exercise-next" onClick={result.again}>{result.againLabel ?? "Try a new round"}</button>
    </div> : children}
  </section>;
}
