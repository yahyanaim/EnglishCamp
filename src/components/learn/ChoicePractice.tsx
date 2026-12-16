"use client";
import { useEffect, useState } from "react";
import { drawQuestions } from "@/lib/choiceOrder";
import { useProgress } from "@/store/useProgress";
import { useErrors } from "@/store/useErrors";
import { playCorrect, playWrong } from "@/lib/audio";
import { SpeakerButton } from "@/components/ui/SpeakerButton";

/** One multiple-choice question. `text` may hold ___ for the gap; `detail` is a second line (a meaning, a clue). */
/** `speak` adds a listen button; `key` carries a trainer's own id part (e.g. the noun in weak-<noun>-<n>). */
export type ChoiceItem = { text: string; options: readonly string[]; answer: string; why?: string; detail?: string; speak?: string; key?: string };

/**
 * The practice look shared with the grammar lessons' Quick practice (liquid glass): the sentence in a glass box with the
 * gap as a pill, large answer buttons, the reason after each answer, a progress bar and a result with a new round.
 * Trainers keep their own questions and progress ids; only the screen is shared.
 */
export function ChoicePractice<T extends { options: readonly string[] }>({ title, heading, instruction, items, toChoice, count, progressId, xp, error }: {
  title: string; heading?: string; instruction?: string;
  /** The trainer's own questions, kept as they are; `toChoice` says which field is the sentence, the answer and the reason. */
  items: readonly T[]; toChoice: (item: T) => ChoiceItem; count?: number;
  /** The progress key for the question at this place in the round (kept from each trainer, so earned XP is not lost). */
  progressId: (index: number, item: ChoiceItem) => string; xp: number;
  error?: { question: (item: ChoiceItem) => string; source: string; sourceId?: (index: number, item: ChoiceItem) => string };
}) {
  const complete = useProgress(s => s.completeExercise), addError = useErrors(s => s.addError);
  const [round, setRound] = useState<T[]>([]);
  const [at, setAt] = useState(0), [picked, setPicked] = useState<string | null>(null), [score, setScore] = useState(0), [earned, setEarned] = useState(0);
  const start = () => { setRound(drawQuestions(items, Math.min(count ?? items.length, items.length))); setAt(0); setPicked(null); setScore(0); setEarned(0); };
  useEffect(start, [items, count]);
  if (!round.length) return null;

  const done = at >= round.length, item = round[at] ? toChoice(round[at]) : undefined, right = picked !== null && picked === item?.answer;
  function choose(option: string) {
    if (picked !== null || !item) return;
    setPicked(option);
    if (option === item.answer) { setScore(s => s + 1); setEarned(e => e + complete(progressId(at, item), xp)); playCorrect(); }
    else {
      playWrong();
      if (error) addError({ question: error.question(item), userAnswer: option, correctAnswer: item.answer, explanation: item.why ?? "", source: error.source, sourceId: error.sourceId?.(at, item) ?? progressId(at, item) });
    }
  }
  const [before, after] = item && item.text.includes("___") ? item.text.split("___") : [item?.text ?? "", undefined];

  return <section className="camp-lesson-exercise camp-choice-practice" data-practice-surface={done ? "result" : "question"} aria-label={title}>
    <header>
      <span className="camp-lesson-exercise-eyebrow">{title}</span>
      {heading && <h2>{heading}</h2>}
      {!done && <div className="camp-lesson-exercise-progress"><span>{at + 1} / {round.length}</span><span className="camp-lesson-exercise-bar" aria-hidden="true"><span style={{ width: `${(at / round.length) * 100}%` }} /></span></div>}
    </header>
    {done || !item ? <div className="camp-lesson-exercise-result" role="status">
      <p className="camp-lesson-exercise-score">{score} / {round.length}</p>
      <p>{score === round.length ? "All correct. Well done!" : score >= round.length * 0.7 ? "Good work. Look at the reasons for the ones you missed." : "Read the reasons again, then try a new round."}{earned ? ` +${earned} XP` : ""}</p>
      <button type="button" className="camp-lesson-exercise-next" onClick={start}>Try a new round</button>
    </div> : <>
      {instruction && <p className="camp-choice-instruction">{instruction}</p>}
      <div className="camp-lesson-exercise-sentence">
        {after === undefined ? <span>{before}</span> : <>{before}{picked !== null ? <span className="camp-lesson-exercise-gap" data-filled="">{item.answer}</span> : <span className="camp-lesson-exercise-gap" role="img" aria-label="blank"><span className="camp-choice-gap-mark" aria-hidden="true">___</span></span>}{after}</>}
        {item.speak && <SpeakerButton text={item.speak} />}
        {item.detail && <small className="camp-choice-detail">{item.detail}</small>}
      </div>
      <div className="camp-lesson-exercise-options" role="group" aria-label="Choose the answer" data-long={item.options.some(o => o.length > 18) ? "" : undefined}>
        {item.options.map(option => <button key={option} type="button" aria-pressed={picked === option} disabled={picked !== null}
          data-state={picked === null ? undefined : option === item.answer ? "right" : option === picked ? "wrong" : "other"} onClick={() => choose(option)}>{option}</button>)}
      </div>
      <div className="camp-lesson-exercise-feedback" role="status">{picked !== null && <>
        <strong>{right ? "Correct." : `Not quite. The answer is “${item.answer}”.`}</strong>{item.why && <> <span>{item.why}</span></>}
      </>}</div>
      {picked !== null && <button type="button" className="camp-lesson-exercise-next" onClick={() => { setAt(n => n + 1); setPicked(null); }}>{at === round.length - 1 ? "See my score" : "Next question"}</button>}
    </>}
  </section>;
}
