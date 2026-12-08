"use client";


import { BackButton } from "@/components/ui/BackButton";
import { LearningArt } from "@/components/brand/LearningArt";
import { PracticeCard, PracticeButton } from "@/components/ui/PracticeSurface";
import { StudyTips } from "@/components/ui/StudyTips";
import { LETTER_PROMPTS } from "@/data/letter-prompts";
import { useEffect, useState } from "react";
import { useWritingDone } from "@/lib/writingProgress";
import { motion, AnimatePresence } from "framer-motion";
import { useProgress } from "@/store/useProgress";
import { BRIEFE, ASTUCES_BRIEFE, BRIEF_PHRASES } from "@/data/briefe";
import { FileText, RefreshCw, Sparkles, Eye, EyeOff, ChevronRight, CheckCircle2, Lightbulb, BookOpen, Languages } from "lucide-react";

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
    return (
      <div className="space-y-4 camp-letter-workspace">
        <BackButton onClick={handleReset}>Back to topics</BackButton>

        <div className="camp-letter-writing-grid"><div className={`rounded-[16px] p-4 ring-1 shadow-[0_2px_8px_rgba(0,0,0,0.06)] ${
          brief.type === "formal" ? "bg-[var(--color-info-bg)] text-[var(--color-text-info)] ring-[var(--color-primary-light)]" : "bg-[var(--color-warning-bg)] text-[var(--color-text-warning)] ring-amber-200"
        }`}>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-[var(--radius-pill)] ${
              brief.type === "formal" ? "bg-[var(--camp-purple-soft)] text-[var(--color-text-info)]" : "bg-amber-200 text-[var(--color-text-warning)]"
            }`}>{brief.type === "formal" ? "Formal" : "Informal"}</span>
            <span className="text-xs text-[var(--color-text-secondary)] font-medium">{brief.subject}</span>
          </div>
          <h3 className="text-base font-bold text-[var(--color-text-primary)] mt-2">Task</h3>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">{LETTER_PROMPTS[brief.id]}</p>
          <p className="camp-writing-task-note">Aim for 140–190 words for this B2-style practice. This is self-reviewed writing, not an automatically marked examination.</p>
        </div>

        <PracticeCard data-practice-surface="question" className="bg-[var(--color-surface)] rounded-[16px] border border-[var(--color-border-default)] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)]">
          <label htmlFor="practice-letter" className="text-sm font-bold text-[var(--color-text-primary)] mb-2">Your letter</label>
          <textarea id="practice-letter" value={drafts[brief.id] || ""} onChange={event => setDrafts(d => ({...d,[brief.id]:event.target.value}))}
            placeholder={`Write your ${brief.type === "formal" ? "formal letter" : "informal letter"} here...`}
            className="w-full h-48 p-3 rounded-[12px] border border-[var(--color-border-default)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-brand-400 resize-y"
          />
          <p className="camp-letter-wordcount">{(drafts[brief.id] || "").trim().split(/\s+/).filter(Boolean).length} words · draft kept while you browse these topics</p>
        </PracticeCard></div>

        <div className="flex flex-wrap items-center gap-2">
          <PracticeButton disabled={completed.includes(brief.id) || !drafts[brief.id]?.trim()} onClick={handleComplete}
            className="px-5 py-2.5 rounded-[12px] bg-[var(--color-primary)] text-[var(--color-on-brand)] font-bold text-sm hover:bg-[var(--color-primary-hover)] transition-all inline-flex items-center gap-1.5 shadow-[0_3px_0_rgba(126,34,206,0.3)]"
          >
            <CheckCircle2 className="w-4 h-4" /> {completed.includes(brief.id) ? "Practised" : "Mark as Practised"}
          </PracticeButton>
          <PracticeButton disabled={!drafts[brief.id]?.trim()} title={!drafts[brief.id]?.trim()?"Write your response before viewing the model":undefined} onClick={() => setShowAnswer(!showAnswer)}
            className="px-4 py-2.5 rounded-[12px] bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)] font-semibold text-sm hover:bg-[var(--color-border-default)] transition-all inline-flex items-center gap-1.5"
          >
            {showAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showAnswer ? "Hide" : "Show"} Model Answer
          </PracticeButton>
        </div>

        <AnimatePresence>
          {showAnswer && (
            <motion.div key="model-answer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="bg-[var(--color-surface)] rounded-[16px] ring-1 ring-[var(--color-success)] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
            >
              <div className="flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--color-text-success)]" />
                <span className="text-xs font-bold text-[var(--color-text-success)] uppercase">Model Answer</span>
              </div>
              <p className="camp-writing-task-note">This model illustrates purpose, organisation and tone. {brief.content.trim().split(/\s+/).length < 140 ? "It is shorter than a complete 140–190-word B2 response; develop your own response to meet the task length." : "Compare its choices with your own response."}</p>
              <pre className="text-sm text-[var(--color-text-primary)] leading-relaxed whitespace-pre-wrap font-sans">{brief.content}</pre>
              <div className="mt-3 pt-3 border-t border-emerald-100">
                <div className="flex items-center gap-1.5 mb-2">
                  <LearningArt name="Languages" size={14} className="w-3.5 h-3.5 text-[var(--color-text-success)]" />
                  <span className="text-[10px] font-bold text-[var(--color-text-success)] uppercase tracking-wider">Translation support</span>
                </div>

                {brief.arabicTranslation && <p className="font-arabic text-xs text-[var(--color-text-secondary)] leading-relaxed mt-1" lang="ar" dir="rtl">{brief.arabicTranslation}</p>}
              </div>
            </motion.div>
          )}
          {showAnswer && (
            <motion.div key="useful-phrases" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="bg-[var(--color-surface)] rounded-[16px] ring-1 ring-[var(--color-primary-light)] p-4 shadow-[0_2px_8px_rgba(0,0,0,0.06)]"
            >
              <div className="flex items-center gap-1.5 mb-3">
                <LearningArt name="BookOpen" size={14} className="w-3.5 h-3.5 text-[var(--color-text-info)]" />
                <span className="text-[10px] font-bold text-[var(--color-text-info)] uppercase tracking-wider">Useful Phrases for {brief.type === "formal" ? "Formal" : "Informal"} Letters</span>
              </div>
              <div className="space-y-2">
                {BRIEF_PHRASES.filter((p) => p.art === brief.type || p.art === "both").map((p, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <span className="text-[9px] font-bold text-[var(--color-text-info)] uppercase shrink-0 w-16 pt-0.5">{p.category}</span>
                    <div className="flex-1">
                      <p className="text-[var(--color-text-primary)] font-medium">{p.de}</p>
                      {p.ar && <p className="font-arabic text-xs text-[var(--color-text-secondary)] mt-0.5" lang="ar" dir="rtl">{p.ar}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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
