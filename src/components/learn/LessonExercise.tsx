"use client";
import { useEffect, useState } from "react";
import { EXERCISE_ROUND, drawRound, type GrammarExercise, type GrammarExerciseItem } from "@/data/grammar-exercises";
import { useApproved } from "@/lib/reviewGate";
import { useProgress } from "@/store/useProgress";
import { useErrors } from "@/store/useErrors";
import { playCorrect, playWrong } from "@/lib/audio";

/** The sentence with the gap shown as a pill: empty before the answer, the right form after it. */
function Sentence({ text, filled }: { text: string; filled?: string }) {
  const [before, after] = text.split("___");
  return <p className="camp-lesson-exercise-sentence">{before}<span className="camp-lesson-exercise-gap" data-filled={filled ? "" : undefined}>{filled ?? <span className="sr-only">blank</span>}</span>{after}</p>;
}

/** Six questions on the lesson's own rule, inside the lesson. Hidden until the owner approves the set. */
export function LessonExercise({ exercise, count = EXERCISE_ROUND, eyebrow = "Quick practice" }: { exercise: GrammarExercise; count?: number; eyebrow?: string }) {
  const approved = useApproved();
  const complete = useProgress(s => s.completeExercise), addError = useErrors(s => s.addError);
  const [round, setRound] = useState<(GrammarExerciseItem & { key: number })[]>([]);
  const [at, setAt] = useState(0), [picked, setPicked] = useState<string | null>(null), [score, setScore] = useState(0), [earned, setEarned] = useState(0);
  const start = () => { setRound(drawRound(exercise.items.map((item, key) => ({ ...item, key })), count)); setAt(0); setPicked(null); setScore(0); setEarned(0); };
  useEffect(start, [exercise, count]);
  if (!approved(exercise) || !round.length) return null;

  const done = at >= round.length, item = round[at], right = picked !== null && picked === item?.answer;
  function choose(option: string) {
    if (picked !== null || !item) return;
    setPicked(option);
    if (option === item.answer) { setScore(s => s + 1); setEarned(e => e + complete(`${exercise.id}-${item.key}`, 3)); playCorrect(); }
    else { playWrong(); addError({ question: item.text, userAnswer: option, correctAnswer: item.answer, explanation: item.why, source: "grammar", sourceId: `${exercise.id}-${item.key}` }); }
  }
  const next = () => { setAt(n => n + 1); setPicked(null); };

  return <section className="camp-lesson-exercise" aria-labelledby={`${exercise.id}-title`}>
    <header>
      <span className="camp-lesson-exercise-eyebrow">{eyebrow}</span>
      <h2 id={`${exercise.id}-title`}>{exercise.title}</h2>
      {!done && <div className="camp-lesson-exercise-progress"><span>{at + 1} / {round.length}</span><span className="camp-lesson-exercise-bar" aria-hidden="true"><span style={{ width: `${(at / round.length) * 100}%` }} /></span></div>}
    </header>
    {done ? <div className="camp-lesson-exercise-result" role="status">
      <p className="camp-lesson-exercise-score">{score} / {round.length}</p>
      <p>{score === round.length ? "All correct. You know this rule." : score >= round.length - 2 ? "Good work. Read the lesson again for the ones you missed." : "Read the rule in the lesson again, then try a new round."}{earned ? ` +${earned} XP` : ""}</p>
      <button type="button" className="camp-lesson-exercise-next" onClick={start}>Try a new round</button>
    </div> : <>
      <Sentence text={item.text} filled={picked !== null ? item.answer : undefined} />
      <div className="camp-lesson-exercise-options" role="group" aria-label="Choose the answer">
        {item.options.map(option => <button key={option} type="button" aria-pressed={picked === option} disabled={picked !== null}
          data-state={picked === null ? undefined : option === item.answer ? "right" : option === picked ? "wrong" : "other"} onClick={() => choose(option)}>{option}</button>)}
      </div>
      <div className="camp-lesson-exercise-feedback" role="status">{picked !== null && <>
        <strong>{right ? "Correct." : `Not quite. The answer is ${item.answer}.`}</strong> <span>{item.why}</span>
      </>}</div>
      {picked !== null && <button type="button" className="camp-lesson-exercise-next" onClick={next}>{at === round.length - 1 ? "See my score" : "Next question"}</button>}
    </>}
  </section>;
}
