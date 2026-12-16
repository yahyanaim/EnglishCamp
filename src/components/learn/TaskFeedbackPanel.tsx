"use client";
import "./task-feedback.css";
import { LearningArt } from "@/components/brand/LearningArt";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, CircleAlert, Lightbulb, Save } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { Textarea } from "@/components/ui/shadcn/textarea";
import { ArabicText } from "@/components/ui/ArabicText";
import type { WritingPrompt } from "@/data/writing";
import { WRITING_TASK_CHECKS } from "@/data/writing-task-checks";
import { analyseTask, countWords, type CefrLevel, type TaskFeedback } from "@/lib/taskFeedback";
import { addDraft, readTaskDrafts, saveCurrentText, saveTicks } from "@/lib/writingDrafts";
import { useWritingDone } from "@/lib/writingProgress";
import { useProgress } from "@/store/useProgress";

/** The same XP as submitting the task on the writing page. */
const xpFor = (p: WritingPrompt) => (p.levelId === "band4-5" ? 20 : p.levelId === "band5-6" ? 30 : p.levelId === "band6-7" ? 40 : 50);
const levelOf = (p: WritingPrompt): CefrLevel => p.cefr ?? (p.wordCount.min >= 140 ? "B2" : "B1");

/** Phase 2: Text Analyzer in task mode. Feedback for one writing task, drafts kept on this device. */
export function TaskFeedbackPanel({ prompt }: { prompt: WritingPrompt }) {
  const checks = WRITING_TASK_CHECKS[prompt.id], level = levelOf(prompt);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<TaskFeedback | null>(null);
  const [drafts, setDrafts] = useState(() => [] as ReturnType<typeof readTaskDrafts>["drafts"]);
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);
  const { done, mark } = useWritingDone();
  const addXP = useProgress(s => s.addXP);

  useEffect(() => { const d = readTaskDrafts(prompt.id); setText(d.current); setDrafts(d.drafts); setTicks(d.ticks ?? {}); }, [prompt.id]);
  const words = countWords(text);
  const enough = words >= prompt.wordCount.min;

  function analyse() {
    if (!text.trim()) return;
    const f = analyseTask(text, { level, wordCount: prompt.wordCount, checks });
    setFeedback(f); setSaved(false);
    setDrafts(addDraft(prompt.id, { at: new Date().toISOString(), text, words: f.words.count, mistakes: f.mistakes.length, linking: f.linking.found.length }));
    requestAnimationFrame(() => document.getElementById("task-feedback")?.focus());
  }
  function tick(label: string, value: boolean) { const next = { ...ticks, [label]: value }; setTicks(next); saveTicks(prompt.id, next); }
  function save() {
    if (!enough) return;
    saveCurrentText(prompt.id, text);
    if (!done.includes(prompt.id)) { mark(prompt.id); addXP(xpFor(prompt)); }
    setSaved(true);
  }

  const first = drafts[0], latest = drafts[drafts.length - 1], previous = drafts[drafts.length - 2];
  const compare = useMemo(() => {
    if (!feedback || !previous || !latest) return null;
    const d = (a: number, b: number, unit: string) => (a === b ? null : `${a > b ? "+" : "−"}${Math.abs(a - b)} ${unit}`);
    return [d(latest.words, previous.words, "words"), d(latest.linking, previous.linking, "linking words"), latest.mistakes !== previous.mistakes ? `${latest.mistakes < previous.mistakes ? `${previous.mistakes - latest.mistakes} fewer` : `${latest.mistakes - previous.mistakes} more`} possible mistakes` : null].filter(Boolean).join(" · ");
  }, [feedback, previous, latest]);

  return (
    <div className="camp-task-analyzer space-y-5">
      {prompt.pictures && (
        <ol className="camp-writing-pictures" aria-label="The three pictures of the story">
          {prompt.pictures.map((pic, i) => <li key={pic.src}><img src={pic.src} alt={pic.alt} width={320} height={220} loading="lazy" /><span>{i + 1}</span></li>)}
        </ol>
      )}
      <div className="camp-writing-panel camp-writing-instructions">
        <div className="flex items-start gap-3">
          <LearningArt name="FileText" size={20} className="w-5 h-5 text-[var(--color-text-info)] mt-0.5 shrink-0" />
          <div>
            <p className="font-display font-extrabold text-sm text-[var(--color-info-dark)]">Instructions</p>
            <p className="font-body text-sm text-[var(--color-text-primary)] mt-1">{prompt.instructions}</p>
            {prompt.instructionsAr && <ArabicText text={prompt.instructionsAr} className="text-sm text-[var(--color-text-primary)] mt-1" />}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="task-text" className="camp-task-label">Your text{drafts.length ? ` · draft ${drafts.length + (latest && latest.text !== text ? 1 : 0)}` : ""}</label>
        <Textarea id="task-text" value={text} rows={9} onChange={e => { setText(e.target.value); setSaved(false); saveCurrentText(prompt.id, e.target.value); }}
          placeholder="Write or paste your text for this task…" className="camp-writing-response p-4 font-body resize-y" />
        <div className="camp-task-actions">
          <span className="text-xs text-[var(--color-text-secondary)]" aria-live="polite">{words} words · target {prompt.wordCount.min}–{prompt.wordCount.max}</span>
          <div className="flex flex-wrap gap-2">
            <Button onClick={analyse} disabled={!text.trim()}>{feedback ? "Analyse again" : "Analyse my text"}</Button>
            <Button variant="outline" onClick={save} disabled={!enough} title={enough ? undefined : `Write at least ${prompt.wordCount.min} words to save`}><Save size={14} aria-hidden="true" />Save my text</Button>
          </div>
        </div>
        {saved && <p className="camp-task-saved" role="status"><CheckCircle2 size={15} aria-hidden="true" />Saved on this device. This writing task counts as written.</p>}
      </div>

      {feedback && (
        <section id="task-feedback" tabIndex={-1} className="camp-task-feedback" aria-labelledby="task-feedback-title">
          <header>
            <h2 id="task-feedback-title">Feedback on draft {drafts.length}</h2>
            {compare && <p>Since draft {drafts.length - 1}: {compare}</p>}
            {first && latest && drafts.length > 2 && <p>Since your first draft: {latest.words - first.words >= 0 ? "+" : "−"}{Math.abs(latest.words - first.words)} words, {first.mistakes} → {latest.mistakes} possible mistakes.</p>}
          </header>

          <div className="camp-task-check" data-ok={feedback.words.status === "good" || undefined}>
            <h3>Length</h3>
            <p>{feedback.words.count} words {feedback.words.status === "good" ? "✓ within the task" : feedback.words.status === "short" ? `· ${feedback.words.min - feedback.words.count} more needed` : `· ${feedback.words.count - feedback.words.max} over the task; cut what repeats`}</p>
          </div>

          {feedback.points.length > 0 && (
            <div className="camp-task-check" data-ok={feedback.points.every(p => ticks[p.label] ?? p.found) || undefined}>
              <h3>The points the task asks for</h3>
              <ul className="camp-task-points">
                {feedback.points.map(p => {
                  const on = ticks[p.label] ?? p.found;
                  return <li key={p.label} data-found={p.found || undefined}>
                    <label><input type="checkbox" checked={on} onChange={e => tick(p.label, e.target.checked)} /><span>{p.label}</span></label>
                    {!p.found && <small><Lightbulb size={13} aria-hidden="true" />We could not find words for this point. Did you include it?</small>}
                  </li>;
                })}
              </ul>
            </div>
          )}

          <div className="camp-task-check" data-ok={feedback.linking.found.length >= 2 || undefined}>
            <h3>Linking words</h3>
            <p>{feedback.linking.found.length ? <>You used: {feedback.linking.found.map(w => <span key={w} className="camp-task-chip">{w}</span>)}</> : "No linking words yet."}</p>
            {feedback.linking.tryNext.length > 0 && <p className="camp-task-try">Try: {feedback.linking.tryNext.join(", ")}</p>}
          </div>

          {feedback.focus.length > 0 && (
            <div className="camp-task-check" data-ok={feedback.focus.every(f => f.found.length) || undefined}>
              <h3>The language this task practises</h3>
              <ul className="camp-task-focus">
                {feedback.focus.map(f => <li key={f.key} data-found={f.found.length > 0 || undefined}>
                  {f.found.length ? <CheckCircle2 size={15} aria-hidden="true" /> : <CircleAlert size={15} aria-hidden="true" />}
                  <span><strong>{f.label}</strong>{f.found.length ? <>: {f.found.join(", ")}</> : <> not found yet. {f.tip}</>}</span>
                </li>)}
              </ul>
            </div>
          )}

          <div className="camp-task-check" data-ok={!feedback.mistakes.length || undefined}>
            <h3>Check these words</h3>
            {feedback.mistakes.length ? <ul className="camp-task-mistakes">
              {feedback.mistakes.map((m, i) => <li key={m.id + i}><span><s>{m.found}</s> → <strong>{m.fix}</strong></span><small>{m.note}</small></li>)}
            </ul> : <p>No frequent mistakes found. Read your text aloud once more to check it.</p>}
          </div>

          <div className="camp-task-check" data-ok={feedback.level.fits || undefined}>
            <h3>Sentences and level</h3>
            <p>{feedback.level.note}</p>
          </div>
          <p className="camp-task-note">These notes come from fixed rules and are not a mark. Correct what you agree with, then analyse again.</p>
        </section>
      )}
    </div>
  );
}
