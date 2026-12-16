"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { shuffled } from "@/lib/choiceOrder";
import { useProgress } from "@/store/useProgress";
import { useErrors } from "@/store/useErrors";
import { playCorrect, playWrong, speak } from "@/lib/audio";
import { SpeakerButton } from "@/components/ui/SpeakerButton";

/** One typed question. `text` may hold ___ for the gap; `say` is read aloud (dictation); `hint` shows on request. */
export type TypingItem = { text: string; answer: string; why?: string; detail?: string; hint?: string; say?: string; key?: string;
  /** A listen button without autoplay (e.g. the verb's base form). */
  listen?: string };

/** The same answer, written a little differently: case, spaces and curly or straight apostrophes do not count. */
export const sameAnswer = (input: string, answer: string) => {
  const clean = (s: string) => s.normalize("NFKC").replace(/[’‘]/g, "'").trim().replace(/\s+/g, " ").toLowerCase();
  return clean(input) === clean(answer);
};

/**
 * The typing twin of ChoicePractice: the same liquid-glass card as the grammar lessons' practice, with an answer box
 * and a Check button in place of the answer buttons. Trainers keep their own questions, progress keys and mistake log.
 */
export function TypingPractice<T>({ title, heading, items, toTyping, count, progressId, xp, error, check, above, label = "Your answer" }: {
  title: string; heading: string; items: readonly T[]; toTyping: (item: T) => TypingItem; count?: number;
  progressId: (index: number, item: TypingItem) => string; xp: number;
  error?: { question: (item: TypingItem) => string; source: string; sourceId?: (index: number, item: TypingItem) => string };
  /** A trainer's own answer check (e.g. accepted contractions); default: sameAnswer. */
  check?: (input: string, item: TypingItem) => boolean;
  /** Controls above the question (e.g. a tense picker). */
  above?: ReactNode; label?: string;
}) {
  const complete = useProgress(s => s.completeExercise), addError = useErrors(s => s.addError);
  const [round, setRound] = useState<T[]>([]);
  const [at, setAt] = useState(0), [input, setInput] = useState(""), [result, setResult] = useState<"right" | "wrong" | null>(null), [score, setScore] = useState(0), [earned, setEarned] = useState(0), [hint, setHint] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const start = () => { setRound(shuffled(items).slice(0, Math.min(count ?? items.length, items.length))); setAt(0); setInput(""); setResult(null); setScore(0); setEarned(0); setHint(false); };
  useEffect(start, [items, count]);
  const item = round[at] ? toTyping(round[at]) : undefined, done = at >= round.length;
  // Dictation: read the word when the question appears.
  useEffect(() => { if (item?.say && !done) { const t = setTimeout(() => speak(item.say!, "en-US"), 400); return () => clearTimeout(t); } }, [at, round, done]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!round.length) return null;

  function submit() {
    if (result || !item || !input.trim()) return;
    const right = (check ?? ((i: string, x: TypingItem) => sameAnswer(i, x.answer)))(input, item);
    setResult(right ? "right" : "wrong");
    if (right) { setScore(s => s + 1); setEarned(e => e + complete(progressId(at, item), xp)); playCorrect(); }
    else {
      playWrong();
      if (error) addError({ question: error.question(item), userAnswer: input.trim(), correctAnswer: item.answer, explanation: item.why ?? "", source: error.source, sourceId: error.sourceId?.(at, item) ?? progressId(at, item) });
    }
  }
  const next = () => { setAt(n => n + 1); setInput(""); setResult(null); setHint(false); setTimeout(() => field.current?.focus(), 0); };
  const gap = /_{3,}/, parts = item && gap.test(item.text) ? item.text.split(gap) : null;

  return <section className="camp-lesson-exercise camp-choice-practice camp-typing-practice" data-practice-surface={done ? "result" : "question"} aria-label={title}>
    <header>
      <span className="camp-lesson-exercise-eyebrow">Practice</span>
      <h2>{heading}</h2>
      {!done && <div className="camp-lesson-exercise-progress"><span>{at + 1} / {round.length}</span><span className="camp-lesson-exercise-bar" aria-hidden="true"><span style={{ width: `${(at / round.length) * 100}%` }} /></span></div>}
    </header>
    {above}
    {done || !item ? <div className="camp-lesson-exercise-result" role="status">
      <p className="camp-lesson-exercise-score">{score} / {round.length}</p>
      <p>{score === round.length ? "All correct. Well done!" : score >= round.length * 0.7 ? "Good work. Look at the reasons for the ones you missed." : "Read the reasons again, then try a new round."}{earned ? ` +${earned} XP` : ""}</p>
      <button type="button" className="camp-lesson-exercise-next" onClick={start}>Try a new round</button>
    </div> : <>
      <div className="camp-lesson-exercise-sentence">
        {parts ? <>{parts[0]}{result ? <span className="camp-lesson-exercise-gap" data-filled="">{item.answer}</span> : <span className="camp-lesson-exercise-gap" role="img" aria-label="blank"><span className="camp-choice-gap-mark" aria-hidden="true">___</span></span>}{parts[1]}</> : <span>{item.text}</span>}
        {(item.say || item.listen) && <SpeakerButton text={(item.say || item.listen)!} />}
        {item.detail && <small className="camp-choice-detail">{item.detail}</small>}
        {item.hint && (hint ? <small className="camp-choice-detail">Hint: {item.hint}</small> : <button type="button" className="camp-typing-hint" onClick={() => setHint(true)}>Show a hint</button>)}
      </div>
      <form className="camp-typing-answer" onSubmit={e => { e.preventDefault(); submit(); }}>
        <label className="sr-only" htmlFor="typing-answer">{label}</label>
        <input id="typing-answer" ref={field} value={input} onChange={e => setInput(e.target.value)} disabled={!!result} autoComplete="off" autoCapitalize="off" spellCheck={false}
          placeholder="Type your answer" data-state={result ?? undefined} />
        {!result && <button type="submit" className="camp-lesson-exercise-next" disabled={!input.trim()}>Check</button>}
      </form>
      <div className="camp-lesson-exercise-feedback" role="status">{result && <>
        <strong>{result === "right" ? "Correct." : `Not quite. The answer is “${item.answer}”.`}</strong>{item.why && <> <span>{item.why}</span></>}
      </>}</div>
      {result && <button type="button" className="camp-lesson-exercise-next" onClick={next}>{at === round.length - 1 ? "See my score" : "Next question"}</button>}
    </>}
  </section>;
}
