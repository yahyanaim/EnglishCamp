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

function ItemInput({ item, part, value, onChange, number }: { item: PublicItem; part: PublicPart; value: string; onChange: (v: string) => void; number: number }) {
  if (item.kind === "gap") return <label className="camp-fx-q"><span className="camp-fx-qnum">{number}</span><span className="camp-fx-qtext">{item.prompt}</span>
    <input className="camp-fx-gap" value={value} maxLength={60} autoComplete="off" spellCheck={false} onChange={e => onChange(e.target.value)} aria-label={`Answer ${number}`} /></label>;
  if (item.kind !== "choice") return null;
  if (!item.choices && part.options) return <label className="camp-fx-q"><span className="camp-fx-qnum">{number}</span><span className="camp-fx-qtext">{item.prompt}</span>
    <select className="camp-fx-select" value={value} onChange={e => onChange(e.target.value)} aria-label={`Answer ${number}`}>
      <option value="">Choose…</option>{part.options.map(o => <option key={o.id} value={o.id}>{o.id}{o.text !== o.id ? ` — ${o.text.length > 60 ? o.text.slice(0, 57) + "…" : o.text}` : ""}</option>)}
    </select></label>;
  return <fieldset className="camp-fx-q camp-fx-choice"><legend><span className="camp-fx-qnum">{number}</span><span className="camp-fx-qtext">{item.prompt}</span></legend>
    <div className="camp-fx-options">{(item.choices || []).map(c => <label key={c.id} data-checked={value === c.id}><input type="radio" name={item.id} value={c.id} checked={value === c.id} onChange={() => onChange(c.id)} /><b>{c.id}</b><span>{c.text}</span></label>)}</div>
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

  return <div className="camp-fx-runner">
    <div className="camp-fx-bar" role="region" aria-label="Exam progress">
      <ol className="camp-fx-steps">{sections.map((s, i) => <li key={s.id} data-state={i < progress.index ? "done" : i === progress.index ? "current" : "next"}>{i < progress.index && <Lock size={11} aria-hidden="true" />}{s.title}</li>)}</ol>
      <span className="camp-fx-timer" data-low={sectionLeft < 120}><Clock size={14} aria-hidden="true" />{minutes(sectionLeft)}<small>left in {section.title}</small></span>
      <span className="camp-fx-muted" aria-live="polite">{saveState === "saving" ? "Saving…" : saveState === "error" ? "Not saved — check your connection" : "Saved"}</span>
    </div>

    <header className="camp-fx-section-head"><h2>{section.title}</h2><p>{section.minutes} minutes · {answeredHere} of {totalHere} answered{section.id === "listening" ? " · You hear each recording twice." : ""}</p></header>

    {section.parts.map(part => <section key={part.id} className="camp-fx-part" aria-labelledby={part.id + "-title"}>
      <header><h3 id={part.id + "-title"}>{part.title}</h3><p>{part.instructions}</p></header>
      {part.recordings && part.recordings.length === 1 && <ExamAudio id={part.recordings[0].id} attemptId={attemptId} max={part.plays || 2} />}
      {part.texts?.map(t => <article key={t.id} className="camp-fx-text">{t.label && <h4>{t.label}</h4>}<p>{t.body}</p></article>)}
      {part.options && part.items.some(i => i.kind === "choice" && !i.choices) && part.options.some(o => o.text !== o.id) && !part.texts?.some(t => part.options!.some(o => o.id === t.id)) && <ul className="camp-fx-optlist">{part.options.map(o => <li key={o.id}><b>{o.id}</b>{o.text}</li>)}</ul>}
      {part.chooseOne && <div className="camp-fx-tabs" role="tablist" aria-label="Choose one task">{part.items.map((i, n) => <button key={i.id} type="button" role="tab" aria-selected={(chosen[part.id] || part.items[0].id) === i.id} onClick={() => setChosen(c => ({ ...c, [part.id]: i.id }))}>Question {n + 2}{i.kind === "writing" && /article/i.test(i.prompt) ? " · Article" : i.kind === "writing" && /story/i.test(i.prompt) ? " · Story" : ""}</button>)}</div>}
      <div className="camp-fx-items">
        {part.items.filter(i => !part.chooseOne || (chosen[part.id] || part.items[0].id) === i.id).map((item, n) => {
          const rec = part.recordings && part.recordings.length > 1 ? part.recordings[part.items.indexOf(item)] : null;
          if (item.kind === "writing") {
            const text = answers[item.id] || "", count = words(text);
            return <div key={item.id} className="camp-fx-task">
              <p className="camp-fx-prompt">{item.prompt}</p>
              <ul className="camp-fx-points">{item.points.map(p => <li key={p}>{p}</li>)}</ul>
              <textarea value={text} maxLength={3000} rows={9} onChange={e => change(item.id, e.target.value, true)} aria-label={`Your answer to ${part.title}`} />
              <div className="camp-fx-taskfoot"><span data-short={count < item.minWords}>{count} words · {item.maxWords ? `${item.minWords}–${item.maxWords}` : `${item.minWords} or more`}</span>
                {consent ? <Button type="button" variant="outline" disabled={busy[item.id] || assessed[item.id] || !(left[item.id] > 0) || count < 3} onClick={() => assessWriting(item.id)}>{busy[item.id] ? "Assessing…" : assessed[item.id] ? "Assessed" : "Assess my writing"}</Button> : <span className="camp-fx-muted">Not assessed: you did not agree to automatic assessment.</span>}</div>
              {errors[item.id] && <p className="camp-fx-error" role="alert">{errors[item.id]}</p>}
              <p className="camp-fx-muted">{assessed[item.id] ? "Assessed. If you change the text, assess it again." : "Your text is assessed when you finish this section, if you have not done it before."} {left[item.id] ?? 0} assessment{left[item.id] === 1 ? "" : "s"} left.</p>
            </div>;
          }
          if (item.kind === "speaking") return <div key={item.id} className="camp-fx-task">
            <p className="camp-fx-prompt">{item.prompt}</p>
            <ul className="camp-fx-points">{item.questions.map(q => <li key={q}>{q}</li>)}</ul>
            <ExamRecorder task={{ id: item.id, title: part.title, instructions: part.instructions, prompts: [item.prompt, ...item.questions], preparationSeconds: item.prepSeconds, responseSeconds: item.speakSeconds, kind: "long-turn", model: "", analysis: "", rubric: item.questions }}
              storageKey={`final-${attemptId}-${item.id}`} allowRetake={(left[item.id] ?? 0) > 1 || !assessed[item.id]}
              privacyNotice="Your recording is sent for assessment when you save it, then kept only on this device."
              onSaved={() => { setAssessed(a => ({ ...a, [item.id]: false })); void assessSpeaking(item.id); }} onBusy={() => undefined} />
            {errors[item.id] && <p className="camp-fx-error" role="alert">{errors[item.id]} {consent && (left[item.id] ?? 0) > 0 && <button type="button" className="camp-fx-link" onClick={() => assessSpeaking(item.id)}>Try again</button>}</p>}
            <p className="camp-fx-muted">{!consent ? "Not assessed: you did not agree to automatic assessment." : busy[item.id] ? "Assessing your recording…" : assessed[item.id] ? `Assessed. ${left[item.id] ?? 0} more assessment${left[item.id] === 1 ? "" : "s"} allowed.` : "Record your answer. It is assessed when you save it."}</p>
          </div>;
          return <div key={item.id}>{rec && <ExamAudio id={rec.id} attemptId={attemptId} max={part.plays || 2} />}<ItemInput item={item} part={part} number={numbers[item.id] || n + 1} value={answers[item.id] || ""} onChange={v => change(item.id, v)} /></div>;
        })}
      </div>
    </section>)}

    <footer className="camp-fx-foot">
      {problem && <p className="camp-fx-error" role="alert">{problem}</p>}
      <p className="camp-fx-muted"><Headphones size={14} aria-hidden="true" /> {progress.index < sections.length - 1 ? `When you finish ${section.title}, you cannot come back to it.` : "This is the last section. Submitting ends the exam."}</p>
      <Button type="button" disabled={submitting} onClick={() => { if (window.confirm(progress.index < sections.length - 1 ? `Finish ${section.title}? You cannot come back to it.` : "Submit the exam now?")) void finishSection(); }}>
        {submitting ? "Submitting…" : progress.index < sections.length - 1 ? `Finish ${section.title}` : "Submit the exam"}
      </Button>
    </footer>
  </div>;
}
