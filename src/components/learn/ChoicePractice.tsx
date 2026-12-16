"use client";
import { useEffect, useState, type ReactNode } from "react";
import { shuffled, stableOrder } from "@/lib/choiceOrder";
import { useProgress } from "@/store/useProgress";
import { useErrors } from "@/store/useErrors";
import { playCorrect, playWrong } from "@/lib/audio";
import { SpeakerButton } from "@/components/ui/SpeakerButton";

/** One multiple-choice question. `text` may hold ___ for the gap; `detail` is a second line (a meaning, a clue). */
/** `speak` adds a listen button; `key` carries a trainer's own id part (e.g. the noun in weak-<noun>-<n>). */
export type ChoiceItem = { text: string; options: readonly string[]; answer: string; why?: string; detail?: string; speak?: string; key?: string;
  /** Every answer that is right (e.g. which or that); default: just `answer`. */
  accept?: readonly string[];
  /** Read aloud after the answer (e.g. the completed sentence). */
  listen?: string;
  /** A short dialogue: the line at `blank` is the gap (null lines are hidden turns). */
  lines?: readonly (string | null)[]; blank?: number;
  /** Language of the sentence and of the answers when not English (Arabic is shown right to left). */
  textLang?: "ar" | "en"; optionsLang?: "ar" | "en" };

const langProps = (lang?: "ar" | "en") => lang === "ar" ? { lang: "ar", dir: "rtl" as const, className: "font-arabic" } : lang ? { lang, dir: "ltr" as const } : {};

/**
 * The practice look shared with the grammar lessons' Quick practice (liquid glass): the sentence in a glass box with the
 * gap as a pill, large answer buttons, the reason after each answer, a progress bar and a result with a new round.
 * Trainers keep their own questions and progress ids; only the screen is shared.
 */
export function ChoicePractice<T>({ title, heading, instruction, items, toChoice, count, progressId, xp, error, above, timeLimit }: {
  title: string; heading?: string; instruction?: string;
  /** Seconds for the whole round (speed games): the clock shows in the progress row; the next question follows by itself. */
  timeLimit?: number;
  /** Choices shown above the question (a topic or a direction); changing them starts a new round through `items`. */
  above?: ReactNode;
  /** The trainer's own questions, kept as they are; `toChoice` says which field is the sentence, the answer and the reason. */
  items: readonly T[]; toChoice: (item: T) => ChoiceItem; count?: number;
  /** The progress key for the question at this place in the round (kept from each trainer, so earned XP is not lost). */
  progressId: (index: number, item: ChoiceItem) => string; xp: number;
  error?: { question: (item: ChoiceItem) => string; source: string; sourceId?: (index: number, item: ChoiceItem) => string };
}) {
  const complete = useProgress(s => s.completeExercise), addError = useErrors(s => s.addError);
  const [round, setRound] = useState<T[]>([]);
  const [at, setAt] = useState(0), [picked, setPicked] = useState<string | null>(null), [score, setScore] = useState(0), [earned, setEarned] = useState(0), [seed, setSeed] = useState("");
  // A new order of questions every round; each question's answers are mixed with the round's seed (stable while it is on screen).
  const [left, setLeft] = useState(timeLimit ?? 0), [clock, setClock] = useState<"running" | "up">("running"), timeUp = clock === "up";
  const start = () => { setRound(shuffled(items).slice(0, Math.min(count ?? items.length, items.length))); setAt(0); setPicked(null); setScore(0); setEarned(0); setSeed(String(Math.random())); setLeft(timeLimit ?? 0); setClock("running"); };
  useEffect(start, [items, count]); // eslint-disable-line react-hooks/exhaustive-deps
  const finished = timeUp || (round.length > 0 && at >= round.length);
  // The clock runs while the round is on; at zero the round ends with the score so far.
  useEffect(() => {
    if (!timeLimit || finished || !round.length) return;
    const t = setInterval(() => setLeft(s => { if (s <= 1) { setClock("up"); return 0; } return s - 1; }), 1000);
    return () => clearInterval(t);
  }, [timeLimit, finished, round.length]);
  // Speed games: move on by themselves after a short look at the answer.
  useEffect(() => {
    if (!timeLimit || picked === null || finished) return;
    const t = setTimeout(() => { setAt(n => n + 1); setPicked(null); }, 900);
    return () => clearTimeout(t);
  }, [timeLimit, picked, finished]);
  if (!round.length) return null;

  const base = round[at] ? toChoice(round[at]) : undefined, item = base && { ...base, options: stableOrder(base.options, `${seed}:${base.text}`) };
  const ok = item ? (item.accept?.length ? item.accept : [item.answer]) : [];
  const done = at >= round.length || timeUp, right = picked !== null && ok.includes(picked);
  function choose(option: string) {
    if (picked !== null || !item) return;
    setPicked(option);
    if (ok.includes(option)) { setScore(s => s + 1); setEarned(e => e + complete(progressId(at, item), xp)); playCorrect(); }
    else {
      playWrong();
      if (error) addError({ question: error.question(item), userAnswer: option, correctAnswer: item.answer, explanation: item.why ?? "", source: error.source, sourceId: error.sourceId?.(at, item) ?? progressId(at, item) });
    }
  }
  const gap = /_{3,}/, [before, after] = item && !item.lines && gap.test(item.text) ? item.text.split(gap) : [item?.text ?? "", undefined];

  return <section className="camp-lesson-exercise camp-choice-practice" data-practice-surface={done ? "result" : "question"} aria-label={title}>
    <header>
      <span className="camp-lesson-exercise-eyebrow">Practice</span>
      <h2>{heading ?? instruction ?? title}</h2>
      {above}
      {!done && <div className="camp-lesson-exercise-progress">{timeLimit ? <span className="camp-choice-clock" role="timer" aria-label={`${left} seconds left`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} · {score} correct</span> : <span>{at + 1} / {round.length}</span>}<span className="camp-lesson-exercise-bar" aria-hidden="true"><span style={{ width: `${(timeLimit ? left / timeLimit : at / round.length) * 100}%` }} /></span></div>}
    </header>
    {done || !item ? <div className="camp-lesson-exercise-result" role="status">
      <p className="camp-lesson-exercise-score">{timeLimit ? `${score} correct` : `${score} / ${round.length}`}</p>
      <p>{timeLimit ? `${timeUp ? "Time is up." : "You answered every question."} You answered ${Math.min(at + (picked !== null ? 1 : 0), round.length)} questions.` : score === round.length ? "All correct. Well done!" : score >= round.length * 0.7 ? "Good work. Look at the reasons for the ones you missed." : "Read the reasons again, then try a new round."}{earned ? ` +${earned} XP` : ""}</p>
      <button type="button" className="camp-lesson-exercise-next" onClick={start}>Try a new round</button>
    </div> : <>
            <div className="camp-lesson-exercise-sentence">
        {after === undefined ? <span {...langProps(item.textLang)}>{before}</span> : <>{before}{picked !== null ? <span className="camp-lesson-exercise-gap" data-filled="">{right ? picked : item.answer}</span> : <span className="camp-lesson-exercise-gap" role="img" aria-label="blank"><span className="camp-choice-gap-mark" aria-hidden="true">___</span></span>}{after}</>}
        {item.lines && <ol className="camp-choice-dialogue">{item.lines.map((line, i) => i === item.blank
          ? <li key={i} data-gap="">{picked !== null ? <span className="camp-lesson-exercise-gap" data-filled="">{right ? picked : item.answer}</span> : <span className="camp-lesson-exercise-gap" role="img" aria-label="blank"><span className="camp-choice-gap-mark" aria-hidden="true">___</span></span>}</li>
          : line === null ? null : <li key={i}>{line}</li>)}</ol>}
        {item.speak && <SpeakerButton text={item.speak} />}
        {item.detail && <small className="camp-choice-detail">{item.detail}</small>}
      </div>
      <div className="camp-lesson-exercise-options" role="group" aria-label="Choose the answer" data-long={item.options.some(o => o.length > 18) ? "" : undefined}>
        {item.options.map(option => <button key={option} type="button" aria-pressed={picked === option} disabled={picked !== null}
          data-state={picked === null ? undefined : ok.includes(option) ? "right" : option === picked ? "wrong" : "other"} onClick={() => choose(option)}><span {...langProps(item.optionsLang)}>{option}</span></button>)}
      </div>
      <div className="camp-lesson-exercise-feedback" role="status">{picked !== null && <>
        <strong>{right ? "Correct." : <>Not quite. The answer is {ok.map((a, i) => <span key={a}>{i ? " or " : ""}“<span {...langProps(item.optionsLang)}>{a}</span>”</span>)}{/[.!?؟]$/.test(ok[ok.length - 1] ?? "") ? "" : "."}</>}</strong>{item.why && <> <span>{item.why}</span></>}{item.listen && <> <SpeakerButton text={item.listen} /></>}
      </>}</div>
      {picked !== null && !timeLimit && <button type="button" className="camp-lesson-exercise-next" onClick={() => { setAt(n => n + 1); setPicked(null); }}>{at === round.length - 1 ? "See my score" : "Next question"}</button>}
    </>}
  </section>;
}
