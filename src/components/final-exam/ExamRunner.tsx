"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Clock, Headphones, Lock, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { ExamRecorder } from "@/components/mock-exam/ExamRecorder";
import { loadTake } from "@/lib/activityState";
import { prepareSpeakingAudio } from "@/lib/speakingAudio";
import { WRITING_CONSENT_VERSION } from "@/lib/cefrPlacement";
import { SPEAKING_CONSENT_VERSION } from "@/lib/speakingAssessment";
import { examApi, minutes, words, type PaperView, type PublicItem, type PublicPart } from "./types";

const store = {
  get<T>(key: string, fallback: T): T { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; } },
  set(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: timers still run in memory */ } },
};

/** Plays a recording at most `max` times, like the real exam. The count is kept for this attempt on this device. */
function ExamAudio({ id, attemptId, max }: { id: string; attemptId: string; max: number }) {
  const key = `final-${attemptId}-plays-${id}`, ref = useRef<HTMLAudioElement>(null);
  const [plays, setPlays] = useState(() => store.get(key, 0)), [playing, setPlaying] = useState(false), [missing, setMissing] = useState(false);
  const left = Math.max(0, max - plays);
  function play() {
    const audio = ref.current; if (!audio || playing || !left) return;
    setMissing(false); audio.currentTime = 0; audio.play().then(() => { setPlaying(true); setPlays(p => { store.set(key, p + 1); return p + 1; }); }).catch(() => setMissing(true));
  }
  return <div className="camp-fx-audio" data-playing={playing}>
    <audio ref={ref} src={`/api/exam/audio?attempt=${attemptId}&rec=${id}`} preload="none" onEnded={() => setPlaying(false)} onError={() => setMissing(true)} />
    <Button type="button" variant="outline" disabled={!left || playing} onClick={play}><Volume2 size={15} aria-hidden="true" />{playing ? "Playing…" : left === max ? "Play recording" : left ? "Play again" : "No plays left"}</Button>
    <span className="camp-fx-muted">{missing ? "The recording could not be loaded. Check your connection and try again." : `${left} of ${max} plays left · computer-generated voice`}</span>
  </div>;
}

/** Gap numbers in a text are the question numbers, as on a printed paper. */
function gapNumber(part: PublicPart, local: number, numbers: Record<string, number>) {
  const item = part.items[local - 1];
  return item ? numbers[item.id] || local : local;
}

/** Renders one line of a text: gaps (1) become numbered boxes, examiner notes become handwritten notes. */
function Inline({ text, part, numbers }: { text: string; part: PublicPart; numbers: Record<string, number> }) {
  const pieces = text.split(/(\(\d+\)|\[note: [^\]]+\])/g);
  return <>{pieces.map((piece, i) => {
    const gap = /^\((\d+)\)$/.exec(piece);
    if (gap) return <span key={i} className="camp-fx-gapmark" aria-label={`gap ${gapNumber(part, Number(gap[1]), numbers)}`}>{gapNumber(part, Number(gap[1]), numbers)}</span>;
    const note = /^\[note: ([^\]]+)\]$/.exec(piece);
    if (note) return <span key={i} className="camp-fx-handnote"><span className="sr-only">Note: </span>{note[1]}</span>;
    return piece;
  })}</>;
}

function PaperText({ text, part, numbers }: { text: NonNullable<PublicPart["texts"]>[number]; part: PublicPart; numbers: Record<string, number> }) {
  const lines = text.body.split("\n");
  // Picture stories: one framed panel per picture, like the printed strip.
  if (lines.every(l => /^Picture \d+:/.test(l))) return <figure className="camp-fx-pictures" aria-label={text.label || "Pictures"}>
    {lines.map(l => { const [, n, cue] = /^Picture (\d+):\s*(.*)$/.exec(l)!; return <div key={n} className="camp-fx-picture"><b>{n}</b><p>{cue.split(" · ").map(c => <span key={c}>{c}</span>)}</p></div>; })}
  </figure>;
  // A short notice or sign in capitals.
  const notice = text.body.length < 80 && text.body === text.body.toUpperCase();
  return <article className="camp-fx-text" data-kind={notice ? "notice" : /\[note:/.test(text.body) ? "email" : "text"}>
    {text.label && <h4>{text.label}</h4>}
    {text.body.split(/\n{2,}/).map((para, i) => <p key={i}><Inline text={para} part={part} numbers={numbers} /></p>)}
  </article>;
}

function Bubbles({ name, options, value, onChange, number }: { name: string; options: { id: string; text: string }[]; value: string; onChange: (v: string) => void; number: number }) {
  return <div className="camp-fx-bubbles" role="radiogroup" aria-label={`Answer ${number}`}>
    {options.map(o => <label key={o.id} data-checked={value === o.id} title={o.text !== o.id ? o.text : undefined}>
      <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} />
      <span aria-hidden="true">{o.id}</span><span className="sr-only">{o.text !== o.id ? `${o.id}: ${o.text}` : o.id}</span>
    </label>)}
  </div>;
}

function ItemInput({ item, part, value, onChange, number }: { item: PublicItem; part: PublicPart; value: string; onChange: (v: string) => void; number: number }) {
  const gapOnly = /^Gap \(\d+\)$/.test(item.prompt);
  if (item.kind === "gap") {
    const input = <input className="camp-fx-gap" value={value} maxLength={60} autoComplete="off" spellCheck={false} onChange={e => onChange(e.target.value)} aria-label={`Answer ${number}`} />;
    const [before, after] = item.prompt.includes("______") ? item.prompt.split("______") : [gapOnly ? "" : item.prompt, ""];
    return <div className="camp-fx-q" data-kind="gap"><span className="camp-fx-qnum">{number}</span><span className="camp-fx-qtext">{before}{input}{after}</span></div>;
  }
  if (item.kind !== "choice") return null;
  if (!item.choices && part.options) return <div className="camp-fx-q" data-kind="match"><span className="camp-fx-qnum">{number}</span>{gapOnly ? <span className="camp-fx-qtext camp-fx-qgap">Gap {number}</span> : <span className="camp-fx-qtext">{item.prompt}</span>}
    <Bubbles name={item.id} options={part.options} value={value} onChange={onChange} number={number} /></div>;
  const choices = item.choices || [], short = choices.every(c => c.text.length <= 22);
  return <fieldset className="camp-fx-q camp-fx-choice"><legend><span className="camp-fx-qnum">{number}</span>{gapOnly ? <span className="camp-fx-qtext sr-only">{`Gap ${number}`}</span> : <span className="camp-fx-qtext" data-stimulus={item.prompt.length > 70 || item.prompt.includes("\n") || undefined}>{item.prompt}</span>}</legend>
    <div className="camp-fx-options" data-layout={short ? "row" : "list"}>{choices.map(c => <label key={c.id} data-checked={value === c.id}><input type="radio" name={item.id} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} /><b>{c.id}</b><span>{c.text}</span></label>)}</div>
  </fieldset>;
}

export function ExamRunner({ view, consent, onSubmitted }: { view: PaperView; consent: boolean; onSubmitted: () => void }) {
  const { paper, attemptId } = view, sections = paper.sections;
  const offset = useRef(view.now * 1000 - Date.now());
  const sectionKey = `final-${attemptId}-sections`;
  const [progress, setProgress] = useState<{ index: number; startedAt: number }>(() => store.get(sectionKey, { index: 0, startedAt: Date.now() + offset.current }));
  const [answers, setAnswers] = useState<Record<string, string>>(() => ({ ...view.answers, ...Object.fromEntries(Object.entries(view.writing).map(([k, v]) => [k, v.text])) }));
  const [assessed, setAssessed] = useState<Record<string, boolean>>(() => ({ ...Object.fromEntries(Object.entries(view.writing).map(([k, v]) => [k, v.assessed])), ...Object.fromEntries(Object.entries(view.speaking).map(([k, v]) => [k, v.assessed])) }));
  const [left, setLeft] = useState(view.assessmentsLeft), [busy, setBusy] = useState<Record<string, boolean>>({}), [errors, setErrors] = useState<Record<string, string>>({});
  const [clock, setClock] = useState(Date.now() + offset.current), [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved"), [submitting, setSubmitting] = useState(false), [problem, setProblem] = useState("");
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const pending = useRef<Record<string, string>>({}), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const section = sections[Math.min(progress.index, sections.length - 1)];
  const sectionLeft = Math.floor((progress.startedAt + section.minutes * 60000 - clock) / 1000), totalLeft = Math.floor((view.deadline * 1000 - clock) / 1000);

  useEffect(() => { store.set(sectionKey, progress); }, [sectionKey, progress]);
  useEffect(() => { const t = setInterval(() => setClock(Date.now() + offset.current), 1000); return () => clearInterval(t); }, []);

  const flush = useCallback(async () => {
    const batch = pending.current; if (!Object.keys(batch).length) return true;
    pending.current = {}; setSaveState("saving");
    try { await examApi("save", { attemptId, answers: batch }); setSaveState("saved"); return true; }
    catch { pending.current = { ...batch, ...pending.current }; setSaveState("error"); return false; }
  }, [attemptId]);
  const change = (id: string, value: string, writing = false) => {
    setAnswers(a => ({ ...a, [id]: value })); pending.current[id] = value;
    if (writing) setAssessed(a => ({ ...a, [id]: false }));
    if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => { void flush(); }, 1200);
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function assessWriting(id: string) {
    if (!consent || busy[id] || !(left[id] > 0) || words(answers[id] || "") < 3) return;
    setBusy(b => ({ ...b, [id]: true })); setErrors(e => ({ ...e, [id]: "" }));
    try { await flush(); await examApi("assess-writing", { attemptId, taskId: id, text: answers[id] || "", consent: WRITING_CONSENT_VERSION }); setAssessed(a => ({ ...a, [id]: true })); setLeft(l => ({ ...l, [id]: l[id] - 1 })); }
    catch (e) { setErrors(x => ({ ...x, [id]: e instanceof Error ? e.message : "Assessment failed." })); }
    finally { setBusy(b => ({ ...b, [id]: false })); }
  }
  async function assessSpeaking(id: string) {
    if (!consent || busy[id] || !(left[id] > 0)) return;
    setBusy(b => ({ ...b, [id]: true })); setErrors(e => ({ ...e, [id]: "" }));
    try {
      const take = await loadTake(`final-${attemptId}-${id}`); if (!take) throw new Error("Record your answer first.");
      const { bytes } = await prepareSpeakingAudio(take), form = new FormData();
      form.set("attemptId", attemptId); form.set("taskId", id); form.set("consent", SPEAKING_CONSENT_VERSION);
      form.set("audio", new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "audio/wav" }), "answer.wav");
      await examApi("assess-speaking", form); setAssessed(a => ({ ...a, [id]: true })); setLeft(l => ({ ...l, [id]: l[id] - 1 }));
    } catch (e) { setErrors(x => ({ ...x, [id]: e instanceof Error ? e.message : "Assessment failed." })); }
    finally { setBusy(b => ({ ...b, [id]: false })); }
  }

  const submit = useCallback(async () => {
    if (submitting) return; setSubmitting(true); setProblem("");
    try { await flush(); await examApi("submit", { attemptId }); onSubmitted(); }
    catch (e) { setProblem(e instanceof Error ? e.message : "The exam could not be submitted. Try again."); setSubmitting(false); }
  }, [attemptId, flush, onSubmitted, submitting]);

  const finishSection = useCallback(async () => {
    await flush();
    // Writing typed but not yet assessed is assessed when the section ends, so it counts.
    if (section.id === "writing" && consent) for (const part of section.parts) for (const item of part.items) if (item.kind === "writing" && !assessed[item.id] && words(answers[item.id] || "") >= 3 && (!part.chooseOne || (chosen[part.id] || part.items[0].id) === item.id)) await assessWriting(item.id);
    if (progress.index >= sections.length - 1) return submit();
    setProgress({ index: progress.index + 1, startedAt: Date.now() + offset.current }); window.scrollTo({ top: 0, behavior: "smooth" });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flush, section, progress.index, sections.length, submit, assessed, answers, consent, chosen]);

  const ended = useRef(-1);
  useEffect(() => { if ((sectionLeft <= 0 || totalLeft <= 0) && ended.current !== progress.index) { ended.current = progress.index; if (totalLeft <= 0) void submit(); else void finishSection(); } }, [sectionLeft, totalLeft, progress.index, finishSection, submit]);

  // Questions are numbered from 1 in each section, like separate papers in the real exam.
  const numbers = useMemo(() => { const map: Record<string, number> = {}; for (const s of sections) { let n = 0; for (const p of s.parts) for (const i of p.items) if (i.kind === "choice" || i.kind === "gap") map[i.id] = ++n; } return map; }, [sections]);
  const answeredHere = section.parts.flatMap(p => p.items).filter(i => (i.kind === "choice" || i.kind === "gap") ? !!answers[i.id] : i.kind === "writing" ? words(answers[i.id] || "") > 0 : !!assessed[i.id]).length;
  const totalHere = section.parts.flatMap(p => p.chooseOne ? [p.items[0]] : p.items).length;

  const range = (part: PublicPart) => { const ns = part.items.map(i => numbers[i.id]).filter(Boolean); return ns.length ? (ns.length > 1 ? `Questions ${ns[0]}–${ns[ns.length - 1]}` : `Question ${ns[0]}`) : ""; };
  const sectionQuestions = Object.entries(numbers).filter(([id]) => section.parts.some(p => p.items.some(i => i.id === id))).length;
  // Writing and speaking tasks are numbered through the paper: B1 Part 2 offers Questions 2 and 3.
  const tasks: Record<string, number> = {}; { let t = 0; for (const p of section.parts) for (const i of p.items) if (i.kind === "writing" || i.kind === "speaking") tasks[i.id] = ++t; }

  return <div className="camp-fx-runner">
    <div className="camp-fx-bar" role="region" aria-label="Exam progress">
      <ol className="camp-fx-steps">{sections.map((s, i) => <li key={s.id} data-state={i < progress.index ? "done" : i === progress.index ? "current" : "next"}>{i < progress.index ? <Lock size={11} aria-hidden="true" /> : <span aria-hidden="true">{i + 1}</span>}{s.title}</li>)}</ol>
      <span className="camp-fx-muted camp-fx-save" aria-live="polite">{saveState === "saving" ? "Saving…" : saveState === "error" ? "Not saved — check your connection" : "Answers saved"}</span>
      <span className="camp-fx-timer" data-low={sectionLeft < 120} role="timer" aria-label={`${minutes(sectionLeft)} left in ${section.title}`}><Clock size={14} aria-hidden="true" />{minutes(sectionLeft)}</span>
    </div>

    <div className="camp-fx-sheet">
      <header className="camp-fx-cover">
        <div className="camp-fx-cover-top"><span>EnglishCamp · End-of-programme examination</span><b>Level {paper.level}</b></div>
        <h2><small>Paper {progress.index + 1} of {sections.length}</small>{section.title}</h2>
        <dl className="camp-fx-facts">
          <div><dt>Time allowed</dt><dd>{section.minutes} minutes</dd></div>
          <div><dt>{section.id === "writing" || section.id === "speaking" ? "Tasks" : "Questions"}</dt><dd>{section.id === "writing" || section.id === "speaking" ? totalHere : sectionQuestions}</dd></div>
          <div><dt>Answered</dt><dd>{answeredHere} of {totalHere}</dd></div>
          <div><dt>Reference</dt><dd>{attemptId.slice(0, 8).toUpperCase()}</dd></div>
        </dl>
        <div className="camp-fx-progress" role="progressbar" aria-label={`${section.title}: answered`} aria-valuemin={0} aria-valuemax={totalHere} aria-valuenow={answeredHere}><span style={{ width: `${totalHere ? Math.round(answeredHere / totalHere * 100) : 0}%` }} /></div>
        <div className="camp-fx-rules"><b>Instructions to candidates</b><ul>
          <li>Answer {section.id === "writing" && section.parts.some(p => p.chooseOne) ? "Part 1 and ONE question from Part 2" : "all the questions"}.</li>
          {section.id === "listening" && <li>You will hear each recording twice. Press play when you are ready.</li>}
          {(section.id === "listening" || section.id === "reading") && <li>Choose a letter, or write your answer in the box.</li>}
          {section.id === "writing" && <li>Write your answers in the boxes. Keep to the number of words in each task.</li>}
          {section.id === "speaking" && <li>Read each task, prepare, then record your answer.</li>}
          <li>Your answers are saved as you work. When you finish this paper, you cannot go back to it.</li>
        </ul></div>
      </header>

      {section.parts.map(part => <section key={part.id} className="camp-fx-part" aria-labelledby={part.id + "-title"}>
        <header className="camp-fx-parthead"><h3 id={part.id + "-title"}>{part.title}</h3>{range(part) && <span>{range(part)}</span>}</header>
        <p className="camp-fx-instr">{part.instructions}</p>
        {part.recordings && part.recordings.length === 1 && <ExamAudio id={part.recordings[0].id} attemptId={attemptId} max={part.plays || 2} />}
        {part.texts && <div className="camp-fx-texts" data-count={part.texts.length} data-notices={part.texts.every(t => t.body.length < 80 && t.body === t.body.toUpperCase())}>{part.texts.map(t => <PaperText key={t.id} text={t} part={part} numbers={numbers} />)}</div>}
        {part.options && part.items.some(i => i.kind === "choice" && !i.choices) && part.options.some(o => o.text !== o.id) && !part.texts?.some(t => part.options!.some(o => o.id === t.id)) && <ul className="camp-fx-optlist">{part.options.map(o => <li key={o.id}><b>{o.id}</b><span>{o.text}</span></li>)}</ul>}
        {part.chooseOne && <div className="camp-fx-tabs" role="tablist" aria-label="Choose one question">{part.items.map((i, n) => <button key={i.id} type="button" role="tab" aria-selected={(chosen[part.id] || part.items[0].id) === i.id} onClick={() => setChosen(c => ({ ...c, [part.id]: i.id }))}>Question {tasks[i.id]}{i.kind === "writing" && /article/i.test(i.prompt) ? " · Article" : i.kind === "writing" && /story/i.test(i.prompt) ? " · Story" : ""}</button>)}</div>}
        <div className="camp-fx-items" data-kind={part.items[0]?.kind}>
          {part.items.filter(i => !part.chooseOne || (chosen[part.id] || part.items[0].id) === i.id).map((item, n) => {
            const rec = part.recordings && part.recordings.length > 1 ? part.recordings[part.items.indexOf(item)] : null;
            if (item.kind === "writing") {
              const text = answers[item.id] || "", count = words(text), number = tasks[item.id];
              const range = item.maxWords ? `${item.minWords}–${item.maxWords} words` : `${item.minWords} words or more`;
              const over = !!item.maxWords && count > item.maxWords + 10;
              return <div key={item.id} className="camp-fx-task">
                <div className="camp-fx-taskbox">
                  <span className="camp-fx-tasknum">Question {number}</span>
                  <p className="camp-fx-prompt">{item.prompt}</p>
                  {item.points.length > 0 && <>{!item.prompt.trim().endsWith(":") && <p className="camp-fx-inyour">{item.points.every(p => p.endsWith("?")) ? "Answer these questions:" : /email|message/i.test(item.prompt) ? "In your message:" : "Remember to:"}</p>}<ul className="camp-fx-points">{item.points.map(p => <li key={p}>{p}</li>)}</ul></>}
                  <p className="camp-fx-length">Write {range}.</p>
                </div>
                <label className="camp-fx-answer"><span className="camp-fx-answer-label">Your answer</span>
                  <textarea value={text} maxLength={3000} rows={item.minWords >= 80 ? 14 : 8} spellCheck={false} onChange={e => change(item.id, e.target.value, true)} aria-describedby={item.id + "-count"} /></label>
                <div className="camp-fx-taskfoot"><span id={item.id + "-count"} data-short={count < item.minWords} data-over={over}>Words: <b>{count}</b> · {range}{over ? " — too long" : ""}</span>
                  {consent ? <Button type="button" variant="outline" disabled={busy[item.id] || assessed[item.id] || !(left[item.id] > 0) || count < 3} onClick={() => assessWriting(item.id)}>{busy[item.id] ? "Assessing…" : assessed[item.id] ? "Assessed" : "Assess my writing"}</Button> : <span className="camp-fx-muted">Not assessed: you did not agree to automatic assessment.</span>}</div>
                {errors[item.id] && <p className="camp-fx-error" role="alert">{errors[item.id]}</p>}
                <p className="camp-fx-muted">{assessed[item.id] ? "Assessed. If you change the text, assess it again." : "Your text is assessed when you finish this paper, if you have not done it before."} {left[item.id] ?? 0} assessment{left[item.id] === 1 ? "" : "s"} left.</p>
              </div>;
            }
            if (item.kind === "speaking") return <div key={item.id} className="camp-fx-task">
              <div className="camp-fx-taskbox" data-kind="speaking">
                <span className="camp-fx-tasknum">Task {tasks[item.id]} · Prepare {item.prepSeconds} s · Speak up to {Math.round(item.speakSeconds / 60 * 10) / 10} min</span>
                <p className="camp-fx-prompt">{item.prompt}</p>
                <ul className="camp-fx-points">{item.questions.map(q => <li key={q}>{q}</li>)}</ul>
              </div>
              <ExamRecorder task={{ id: item.id, title: part.title, instructions: part.instructions, prompts: [item.prompt, ...item.questions], preparationSeconds: item.prepSeconds, responseSeconds: item.speakSeconds, kind: "long-turn", model: "", analysis: "", rubric: item.questions }}
                storageKey={`final-${attemptId}-${item.id}`} allowRetake={(left[item.id] ?? 0) > 1 || !assessed[item.id]}
                privacyNotice="Your recording is sent for assessment when you save it, then kept only on this device."
                onSaved={() => { setAssessed(a => ({ ...a, [item.id]: false })); void assessSpeaking(item.id); }} onBusy={() => undefined} />
              {errors[item.id] && <p className="camp-fx-error" role="alert">{errors[item.id]} {consent && (left[item.id] ?? 0) > 0 && <button type="button" className="camp-fx-link" onClick={() => assessSpeaking(item.id)}>Try again</button>}</p>}
              <p className="camp-fx-muted">{!consent ? "Not assessed: you did not agree to automatic assessment." : busy[item.id] ? "Assessing your recording…" : assessed[item.id] ? `Assessed. ${left[item.id] ?? 0} more assessment${left[item.id] === 1 ? "" : "s"} allowed.` : "Record your answer. It is assessed when you save it."}</p>
            </div>;
            return <div key={item.id} className="camp-fx-qwrap">{rec && <ExamAudio id={rec.id} attemptId={attemptId} max={part.plays || 2} />}<ItemInput item={item} part={part} number={numbers[item.id] || n + 1} value={answers[item.id] || ""} onChange={v => change(item.id, v)} /></div>;
          })}
        </div>
      </section>)}

      <footer className="camp-fx-foot">
        <p className="camp-fx-end">{progress.index < sections.length - 1 ? `End of the ${section.title} paper` : "End of the examination"}</p>
        {problem && <p className="camp-fx-error" role="alert">{problem}</p>}
        <p className="camp-fx-muted"><Headphones size={14} aria-hidden="true" /> {progress.index < sections.length - 1 ? `When you finish ${section.title}, you cannot come back to it. Next: ${sections[progress.index + 1].title}.` : "This is the last paper. Submitting ends the exam."}</p>
        <Button type="button" disabled={submitting} onClick={() => { if (window.confirm(progress.index < sections.length - 1 ? `Finish ${section.title}? You cannot come back to it.` : "Submit the exam now?")) void finishSection(); }}>
          {submitting ? "Submitting…" : progress.index < sections.length - 1 ? `Finish ${section.title}` : "Submit the exam"}
        </Button>
      </footer>
    </div>
  </div>;
}
