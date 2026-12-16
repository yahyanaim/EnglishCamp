"use client";


import "@/components/learn/task-feedback.css";
import { HubContinue, HubHero } from "@/components/learn/HubHero";
import { useWritingDone } from "@/lib/writingProgress";
import { ArabicText } from "@/components/ui/ArabicText";
import { BackButton } from "@/components/ui/BackButton";
import { LearningArt } from "@/components/brand/LearningArt";
import { Button } from "@/components/ui/shadcn/button";
import { Textarea } from "@/components/ui/shadcn/textarea";
import { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { WRITING_PROMPTS, type WritingPrompt } from "@/data/writing";
import { useApproved } from "@/lib/reviewGate";
import { useRouter } from "next/navigation";
import { WRITING_TASK_CHECKS } from "@/data/writing-task-checks";
import { readTaskDrafts, saveCurrentText } from "@/lib/writingDrafts";
import { useProgress } from "@/store/useProgress";
import { playCorrect, playXP } from "@/lib/audio";
import { RotateCcw, Send, ChevronDown, ChevronUp, CheckCircle2, ChevronRight, Search, X } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  essay: "Essays", email: "Emails", letter: "Letters", description: "Descriptions",
  argumentation: "Arguments", summary: "Summaries", report: "Reports", dialogue: "Dialogues",
};

const TYPE_ICONS: Record<string, string> = {
  essay: "note", email: "chat", letter: "document", description: "book",
  argumentation: "compare", summary: "plan", report: "table", dialogue: "chat",
};

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03 } },
};

const itemAnim = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0, 0, 0.2, 1] } },
};

export default function WritingPage() {
  const { addXP } = useProgress();
  // New tasks marked `review: true` appear once the owner approves them in Admin › Content.
  const approved = useApproved();
  const PROMPTS = useMemo(() => WRITING_PROMPTS.filter(approved), [approved]);
  const [text, setText] = useState("");
  const [selectedPrompt, setSelectedPrompt] = useState<WritingPrompt | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const { done, mark } = useWritingDone();
  const [showHints, setShowHints] = useState(true);
  const router = useRouter();
  const checks = selectedPrompt ? WRITING_TASK_CHECKS[selectedPrompt.id] : undefined;
  /** Phase 2: the draft stays on this device and the Text Analyzer opens with the task (the text is never in the address). */
  function analyse() {
    if (!selectedPrompt || !text.trim()) return;
    saveCurrentText(selectedPrompt.id, text);
    router.push(`/text-analyzer?task=${selectedPrompt.id}`);
  }

  const types = Array.from(new Set(PROMPTS.map((p) => p.type)));

  const filtered = useMemo(() => {
    return PROMPTS.filter((p) => {
      if (typeFilter !== "all" && p.type !== typeFilter) return false;
      const q = query.trim().toLowerCase();
      return !q || [p.titleEn, p.instructions, ...p.tags].some(t => t.toLowerCase().includes(q));
    });
  }, [query, typeFilter, PROMPTS]);
  const groups = types.map(t => ({ type: t, prompts: filtered.filter(p => p.type === t) })).filter(g => g.prompts.length);
  const next = PROMPTS.find(p => !done.includes(p.id)) ?? PROMPTS[0];
  const band = (id: string) => id.replace("band", "Band ").replace("-", "–");

  const wordCount = countWords(text);
  const wordStatus = selectedPrompt
    ? wordCount < selectedPrompt.wordCount.min
      ? "too-short"
      : wordCount > selectedPrompt.wordCount.max
      ? "extended"
      : "good"
    : "none";
  const canSubmit = Boolean(selectedPrompt && wordCount >= selectedPrompt.wordCount.min && text.trim().length > 0);

  // Study-plan sessions open one task directly: /writing?task=<id>.
  const opened = useRef(false);
  useEffect(() => { if (opened.current) return; const id = new URLSearchParams(window.location.search).get("task"); const p = id ? PROMPTS.find(w => w.id === id) : null; if (p) { opened.current = true; handleSelect(p); } }, [PROMPTS]);

  function handleSelect(prompt: WritingPrompt) {
    setSelectedPrompt(prompt);
    setText(readTaskDrafts(prompt.id).current);
    setSubmitted(false);
    setShowCorrection(false);
    setShowHints(true);
  }

  function handleSubmit() {
    if (!selectedPrompt) return;
    if (wordCount < selectedPrompt.wordCount.min || !text.trim()) return;
    setSubmitted(true);
    playCorrect();
    playXP();
    const baseXP = selectedPrompt.levelId === "band4-5" ? 20 : selectedPrompt.levelId === "band5-6" ? 30 : selectedPrompt.levelId === "band6-7" ? 40 : 50;
    addXP(baseXP);
    mark(selectedPrompt.id);
  }

  function handleReset() {
    setSelectedPrompt(null);
    setText("");
    setSubmitted(false);
  }

  return (
    <PageWrapper>
      <motion.div variants={container} initial="hidden" animate="show" className="camp-hub-v2 camp-writing space-y-6">
        {!selectedPrompt ? (
          <>
            <HubHero eyebrow="Writing" title="Writing Practice" art="FileText"
              description={`${PROMPTS.length} guided tasks — essays, reports, letters, emails and stories. Each has hints and a model answer to compare with.`}
              stats={[
                { label: "Tasks", value: PROMPTS.length },
                { label: "Written", value: done.filter(id => PROMPTS.some(p => p.id === id)).length },
                { label: "Task types", value: types.length },
                { label: "Length", value: `${Math.min(...PROMPTS.map(p => p.wordCount.min))}+ words` },
              ]}
              progress={{ value: done.filter(id => PROMPTS.some(p => p.id === id)).length, total: PROMPTS.length, label: "Tasks written" }}
              action={<HubContinue art={TYPE_ICONS[next.type] || "document"} kicker={done.length ? "Next task" : "Start here"} title={next.titleEn} meta={`${TYPE_LABELS[next.type] || next.type} · ${next.wordCount.min}–${next.wordCount.max} words`} onClick={() => handleSelect(next)} />} />

            <section className="camp-hub-toolbar" aria-label="Find a writing task">
              <div className="camp-hub-toolbar-row">
                <label className="camp-hub-search">
                  <Search size={16} aria-hidden="true" />
                  <span className="sr-only">Search writing tasks</span>
                  <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search writing tasks…" />
                </label>
              </div>
              <div className="camp-hub-toolbar-row">
                <div className="camp-hub-chips" role="group" aria-label="Task type">
                  <button type="button" aria-pressed={typeFilter === "all"} onClick={() => setTypeFilter("all")}>All types</button>
                  {types.map(t => <button key={t} type="button" aria-pressed={typeFilter === t} onClick={() => setTypeFilter(t)}>{TYPE_LABELS[t] || t}</button>)}
                </div>
                <p className="camp-hub-count" role="status">{filtered.length} {filtered.length === 1 ? "task" : "tasks"}{query || typeFilter !== "all" ? <> · <button type="button" onClick={() => { setQuery(""); setTypeFilter("all"); }}><X size={13} aria-hidden="true" />Clear filters</button></> : null}</p>
              </div>
            </section>

            {groups.length === 0 && <p className="camp-hub-empty">No writing task matches. <button type="button" onClick={() => { setQuery(""); setTypeFilter("all"); }}>Clear filters</button></p>}
            {groups.map(group => {
              const written = group.prompts.filter(p => done.includes(p.id)).length;
              return (
                <section key={group.type} className="camp-learning-library-group" aria-labelledby={`writing-${group.type}`}>
                  <div className="camp-hub-group-head">
                    <h2 id={`writing-${group.type}`}>{TYPE_LABELS[group.type] || group.type} <span className="camp-hub-section-count">{group.prompts.length}</span></h2>
                    <span className="camp-hub-group-progress">{written}/{group.prompts.length} written<span className="camp-level-rail-bar" aria-hidden="true"><span style={{ width: `${written / group.prompts.length * 100}%` }} /></span></span>
                  </div>
                  <div className="camp-trainer-grid">
                    {group.prompts.map(prompt => {
                      const isDone = done.includes(prompt.id);
                      return (
                        <button key={prompt.id} type="button" data-done={isDone} className="camp-learning-library-card" onClick={() => handleSelect(prompt)}>
                          <span className="camp-library-card-icon"><LearningArt name={TYPE_ICONS[prompt.type] || "document"} size={23} /></span>
                          <span className="camp-library-card-copy">
                            <strong>{prompt.titleEn}</strong>
                            {prompt.titleAr && <span className="camp-writing-card-ar" lang="ar" dir="rtl">{prompt.titleAr}</span>}
                            <span className="camp-hub-meta">
                              <span className="camp-hub-level">{prompt.cefr ?? band(prompt.levelId)}</span>
                              <span>{prompt.wordCount.min}–{prompt.wordCount.max} words</span>
                              {prompt.tags.slice(0, 2).map(t => <span key={t}>{t}</span>)}
                              {isDone && <span className="camp-hub-done"><CheckCircle2 size={12} aria-hidden="true" />Written</span>}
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
          </>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={selectedPrompt.id} variants={itemAnim} className="camp-writing-detail space-y-5">
              <BackButton onClick={handleReset}>Back to writing tasks</BackButton>
              <HubHero eyebrow={`Writing · ${TYPE_LABELS[selectedPrompt.type] || selectedPrompt.type}`} title={selectedPrompt.titleEn} art={TYPE_ICONS[selectedPrompt.type] || "document"}
                description={selectedPrompt.titleAr ? <span lang="ar" dir="rtl">{selectedPrompt.titleAr}</span> : "Read the task, plan with the hints, then write."}
                stats={[
                  { label: "Level", value: selectedPrompt.cefr ?? band(selectedPrompt.levelId) },
                  { label: "Length", value: `${selectedPrompt.wordCount.min}–${selectedPrompt.wordCount.max} words` },
                  { label: "Hints", value: selectedPrompt.hints.length },
                  { label: "Status", value: done.includes(selectedPrompt.id) ? "Written" : "To write" },
                ]} />

              {/* Instructions */}
              {selectedPrompt.pictures && (
                <ol className="camp-writing-pictures" aria-label="The three pictures of the story">
                  {selectedPrompt.pictures.map((pic, i) => <li key={pic.src}><img src={pic.src} alt={pic.alt} width={320} height={220} loading="lazy" /><span>{i + 1}</span></li>)}
                </ol>
              )}
              <div className="camp-writing-panel camp-writing-instructions">
                <div className="flex items-start gap-3">
                  <LearningArt name="FileText" size={20} className="w-5 h-5 text-[var(--color-text-info)] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-display font-extrabold text-sm text-[var(--color-info-dark)]">Instructions</p>
                    <p className="font-body text-sm text-[var(--color-text-primary)] mt-1">{selectedPrompt.instructions}</p>
                    {selectedPrompt.instructionsAr && <ArabicText text={selectedPrompt.instructionsAr} className="text-sm text-[var(--color-text-primary)] mt-1" />}
                  </div>
                </div>
              </div>

              {/* Plan: the points the task asks for, in order */}
              {checks && (
                <div className="camp-writing-panel camp-writing-plan">
                  <p className="font-display font-extrabold text-sm text-[var(--color-text-primary)]">Your plan</p>
                  <p className="font-body text-xs text-[var(--color-text-secondary)] mt-0.5">Write one or two sentences for each point, in this order. The Text Analyzer checks them for you.</p>
                  <ol>{checks.points.map(p => <li key={p.label}>{p.label}</li>)}</ol>
                </div>
              )}

              {/* Hints */}
              <div>
                <Button variant="ghost" onClick={() => setShowHints(!showHints)} aria-expanded={showHints}
                  className="camp-writing-hint-toggle">
                  <LearningArt name="Lightbulb" size={16} className="w-4 h-4" />
                  {showHints ? "Hide" : "Show"} hints ({selectedPrompt.hints.length})
                  {showHints ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </Button>
                <AnimatePresence>
                  {showHints && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="mt-2 space-y-1.5">
                        {selectedPrompt.hints.map((hint, i) => (
                          <div key={i} className="camp-writing-hint">
                            <span className="camp-writing-hint-number">{i + 1}.</span>
                            <div>
                              <span>{hint}</span>
                              {selectedPrompt.hintsAr?.[i] && <ArabicText text={selectedPrompt.hintsAr[i]} className="text-sm text-[var(--color-text-secondary)] mt-1" />}
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Textarea */}
              <div className="relative">
                <label htmlFor="writing-response" className="sr-only">Your response</label>
                <Textarea
                  id="writing-response"
                  value={text}
                  onChange={(e) => { if (!submitted) { setText(e.target.value); saveCurrentText(selectedPrompt.id, e.target.value); } }}
                  placeholder="Write your text here..."
                  disabled={submitted}
                  rows={10}
                  className="camp-writing-response p-4 font-body resize-y disabled:bg-[var(--color-surface-alt)]"
                />
                <div className="camp-writing-editor-footer">
                  <div className="camp-writing-word-count font-body text-xs" aria-live="polite">
                    {selectedPrompt && (
                      <>
                        <span className="text-[var(--color-text-secondary)]">Min requirement: {selectedPrompt.wordCount.min} words (Target: {selectedPrompt.wordCount.min}–{selectedPrompt.wordCount.max})</span>
                        <span className={`font-bold ${
                          wordStatus === "good" ? "text-[var(--color-success-dark)]" : wordStatus === "extended" ? "text-[var(--color-primary)]" : "text-[var(--color-warning-dark)]"
                        }`}>
                          <LearningArt name="Clock" size={14} className="w-3.5 h-3.5 inline mr-1" />
                          {wordCount} words
                        </span>
                        {wordStatus === "too-short" && <span className="text-[var(--color-warning-dark)] font-medium">({selectedPrompt.wordCount.min - wordCount} more words needed to submit)</span>}
                        {wordStatus === "extended" && <span className="text-[var(--color-primary)] flex items-center gap-1 font-medium"><CheckCircle2 className="w-3.5 h-3.5" /> Well developed response (exceeds {selectedPrompt.wordCount.min} min)</span>}
                        {wordStatus === "good" && <span className="text-[var(--color-success-dark)] flex items-center gap-1 font-medium"><CheckCircle2 className="w-3.5 h-3.5" /> Target length met</span>}
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {text && !submitted && (
                      <Button variant="ghost" onClick={() => setText("")}>
                        <RotateCcw className="w-3 h-3" /> Clear
                      </Button>
                    )}
                    {!submitted && (
                      <Button variant="outline" onClick={analyse} disabled={!text.trim()}>
                        <LearningArt name="FileText" size={14} className="w-3.5 h-3.5" /> Analyse my text
                      </Button>
                    )}
                    {!submitted && (
                      <Button
                        onClick={handleSubmit}
                        disabled={!canSubmit}
                      >
                        <Send className="w-3.5 h-3.5" /> Submit Response
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Correction */}
              <div>
                <div className="flex gap-2">
                  {!showCorrection ? (
                    <Button variant="outline" onClick={() => setShowCorrection(true)} aria-expanded={false}>
                      <LearningArt name="Sparkles" size={16} className="w-4 h-4" /> Show correction
                    </Button>
                  ) : (
                    <Button variant="outline" onClick={() => setShowCorrection(false)} aria-expanded={true}>
                      Hide correction
                    </Button>
                  )}
                </div>
                <AnimatePresence>
                  {showCorrection && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mt-4">
                      <div className="camp-writing-panel camp-writing-model">
                        <div className="flex items-center gap-2 mb-3">
                          <LearningArt name="Sparkles" className="w-4 h-4 text-[var(--color-text-success)]" />
                          <h2 className="font-display font-extrabold text-xs text-[var(--color-success-dark)] uppercase tracking-wider">Model Answer</h2>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <p className="font-display font-bold text-xs text-[var(--color-success-dark)] mb-1">English</p>
                            <p className="font-body text-sm text-[var(--color-text-primary)] whitespace-pre-wrap leading-relaxed">{selectedPrompt.correction.en}</p>
                            {selectedPrompt.modelWhy && <div className="camp-writing-why"><p className="font-display font-bold text-xs text-[var(--color-success-dark)] mt-3 mb-1">Why this model works</p><ul>{selectedPrompt.modelWhy.map(w => <li key={w}>{w}</li>)}</ul></div>}
                            </div>
                          {selectedPrompt.correction.ar && <div className="camp-writing-model-arabic"><p className="camp-writing-language-label">العربية</p><ArabicText text={selectedPrompt.correction.ar} className="text-sm text-[var(--color-text-primary)] whitespace-pre-wrap mt-1" /></div>}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Submitted state */}
              <AnimatePresence>
                {submitted && (
                  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-[var(--color-success-bg)] rounded-[var(--radius-lg)] border border-[var(--color-success)] p-5" style={{ boxShadow: "0 3px 0 var(--color-success)" }}>
                    <div className="flex items-start gap-3">
                      <LearningArt name="Sparkles" size={24} className="w-6 h-6 text-[var(--color-text-success)] shrink-0" />
                      <div>
                        <h3 className="font-display font-extrabold text-sm text-[var(--color-success-dark)]">Submission received!</h3>
                        <p className="font-body text-sm text-[var(--color-text-primary)] mt-1">
                          Great work! You wrote <strong>{wordCount} words</strong> on &ldquo;{selectedPrompt.titleEn}&rdquo;.
                        </p>
                        <div className="flex flex-wrap gap-4 mt-3 font-body text-xs">
                          <div className="flex items-center gap-1.5 text-[var(--color-success-dark)]">
                            <CheckCircle2 className="w-4 h-4" /> Word count target met
                          </div>
                          <div className="flex items-center gap-1.5 text-[var(--color-success-dark)]">
                            <LearningArt name="Sparkles" size={16} className="w-4 h-4" /> XP awarded
                          </div>
                          <span className="font-display font-extrabold text-[var(--color-success-dark)]">+{
                            selectedPrompt.levelId === "band4-5" ? 20 : selectedPrompt.levelId === "band5-6" ? 30 : selectedPrompt.levelId === "band6-7" ? 40 : 50
                          } XP</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 bg-[var(--color-surface)] rounded-[var(--radius-lg)] p-4 border border-[var(--color-border-default)]" style={{ boxShadow: "0 2px 0 var(--color-border-default)" }}>
                      <p className="font-display font-bold text-xs text-[var(--color-text-secondary)] mb-2">Your text:</p>
                      <p className="font-body text-sm text-[var(--color-text-primary)] whitespace-pre-wrap leading-relaxed">{text}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Button variant="outline" onClick={handleReset}>
                        Try another prompt
                      </Button>
                      <Button onClick={() => { setSubmitted(false); }}>
                        Revise this text
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        )}
      </motion.div>
    </PageWrapper>
  );
}
