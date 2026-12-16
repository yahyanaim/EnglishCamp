"use client";


import { BackButton } from "@/components/ui/BackButton";
import { LearningArt } from "@/components/brand/LearningArt";
import { PracticeShell } from "@/components/learn/PracticeShell";
import { StudyTips } from "@/components/ui/StudyTips";
import { LETTER_PROMPTS } from "@/data/letter-prompts";
import { useEffect, useState } from "react";
import { useWritingDone } from "@/lib/writingProgress";
import { useProgress } from "@/store/useProgress";
import { BRIEFE, ASTUCES_BRIEFE, BRIEF_PHRASES } from "@/data/briefe";
import { ChevronRight, CheckCircle2 } from "lucide-react";

/** `openRequest` lets the page hero open a letter ("Next letter"); `n` changes on every request. */
export function BriefeSchreiben({ openRequest }: { openRequest?: { id: string; n: number } | null }) {
  const { completeExercise } = useProgress();
  const [drafts, setDrafts] = useState<Record<string,string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const { done, mark } = useWritingDone();
  const completed = done.filter(id => id.startsWith("letter-")).map(id => id.slice(7));
  const [expandedAstuce, setExpandedAstuce] = useState<string | null>(null);

  useEffect(() => { if (openRequest) { setSelected(openRequest.id); setShowAnswer(false); window.scrollTo({ top: 0, behavior: "smooth" }); } }, [openRequest]);
  const brief = selected ? BRIEFE.find((b) => b.id === selected) : null;

  function handleComplete() {
    if (!brief || completed.includes(brief.id) || !drafts[brief.id]?.trim()) return;
    completeExercise(`letter-${brief.id}`, 15);
    mark(`letter-${brief.id}`);
    setShowAnswer(true);
  }

  function handleReset() {
    setSelected(null);
    setShowAnswer(false);
  }

  if (brief) {
    const draft = drafts[brief.id] || "", words = draft.trim().split(/\s+/).filter(Boolean).length, isDone = completed.includes(brief.id);
    return (
      <div className="camp-practice-stack camp-letter-workspace">
        <BackButton onClick={handleReset}>Back to topics</BackButton>
        <PracticeShell title="Letter writing" heading={brief.subject} above={<p className="camp-practice-intro">{brief.type === "formal" ? "Formal letter" : "Informal letter"} · 140–190 words</p>}>
          <div className="camp-reading-passage">
            <p>{LETTER_PROMPTS[brief.id]}</p>
            <p className="camp-writing-task-note">This is self-reviewed writing, not an automatically marked examination.</p>
          </div>
          <label htmlFor="practice-letter" className="camp-letter-label">Your letter</label>
          <textarea id="practice-letter" className="camp-letter-text" value={draft} onChange={event => setDrafts(d => ({ ...d, [brief.id]: event.target.value }))}
            placeholder={`Write your ${brief.type === "formal" ? "formal letter" : "informal letter"} here...`} />
          <p className="camp-letter-wordcount">{words} words · draft kept while you browse these topics</p>
          <div className="camp-review-actions" data-grid-free="">
            <button type="button" className="camp-lesson-exercise-next" disabled={isDone || !draft.trim()} onClick={handleComplete}>{isDone ? "Practised" : "Mark as practised (+15 XP)"}</button>
            <button type="button" className="camp-review-skip" disabled={!draft.trim()} title={!draft.trim() ? "Write your response before viewing the model" : undefined} aria-expanded={showAnswer} onClick={() => setShowAnswer(!showAnswer)}>{showAnswer ? "Hide the model answer" : "Show the model answer"}</button>
          </div>
          {showAnswer && <div className="camp-reading-passage camp-letter-model">
            <h3>Model answer</h3>
            <p className="camp-writing-task-note">This model illustrates purpose, organisation and tone. {brief.content.trim().split(/\s+/).length < 140 ? "It is shorter than a complete 140–190-word B2 response; develop your own response to meet the task length." : "Compare its choices with your own response."}</p>
            <pre>{brief.content}</pre>
            {brief.arabicTranslation && <><h3>Translation support</h3><p className="font-arabic" lang="ar" dir="rtl">{brief.arabicTranslation}</p></>}
          </div>}
          {showAnswer && <div className="camp-reading-passage camp-letter-model">
            <h3>Useful phrases for {brief.type === "formal" ? "formal" : "informal"} letters</h3>
            <dl className="camp-letter-phrases">{BRIEF_PHRASES.filter(p => p.art === brief.type || p.art === "both").map((p, i) => <div key={i}><dt>{p.category}</dt><dd><span>{p.de}</span>{p.ar && <span className="font-arabic" lang="ar" dir="rtl">{p.ar}</span>}</dd></div>)}</dl>
          </div>}
        </PracticeShell>
      </div>
    );
  }

  const formal = BRIEFE.filter((b) => b.type === "formal");
  const informal = BRIEFE.filter((b) => b.type === "informal");

  const groups = [
    { id: "formal", title: "Formal letters", art: "document", list: formal },
    { id: "informal", title: "Informal letters", art: "chat", list: informal },
  ];

  return (
    <div className="camp-hub-v2 space-y-6 camp-letter-topics">
      {groups.map(group => {
        const written = group.list.filter(b => completed.includes(b.id)).length;
        return (
          <section key={group.id} className="camp-learning-library-group" aria-labelledby={`letters-${group.id}`}>
            <div className="camp-hub-group-head">
              <h2 id={`letters-${group.id}`}>{group.title} <span className="camp-hub-section-count">{group.list.length}</span></h2>
              <span className="camp-hub-group-progress">{written}/{group.list.length} practised<span className="camp-level-rail-bar" aria-hidden="true"><span style={{ width: `${group.list.length ? written / group.list.length * 100 : 0}%` }} /></span></span>
            </div>
            <div className="camp-trainer-grid">
              {group.list.map(b => {
                const isDone = completed.includes(b.id);
                return (
                  <button key={b.id} type="button" data-done={isDone} className="camp-learning-library-card" onClick={() => { setSelected(b.id); setShowAnswer(false); }}>
                    <span className="camp-library-card-icon"><LearningArt name={group.art} size={23} /></span>
                    <span className="camp-library-card-copy">
                      <strong>{b.subject}</strong>
                      <span>{LETTER_PROMPTS[b.id].length > 110 ? LETTER_PROMPTS[b.id].slice(0, 107).trimEnd() + "…" : LETTER_PROMPTS[b.id]}</span>
                      <span className="camp-hub-meta">
                        <span className="camp-hub-level">{group.id === "formal" ? "Formal" : "Informal"}</span>
                        <span>140–190 words</span>
                        {isDone && <span className="camp-hub-done"><CheckCircle2 size={12} aria-hidden="true" />Practised</span>}
                      </span>
                    </span>
                    <ChevronRight className="camp-library-card-arrow" size={18} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      <StudyTips title="Writing tips" items={ASTUCES_BRIEFE} />
    </div>
  );
}
