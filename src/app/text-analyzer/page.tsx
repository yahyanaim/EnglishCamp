"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { HubContinue, HubHero } from "@/components/learn/HubHero";
import { BackButton } from "@/components/ui/BackButton";
import { Button } from "@/components/ui/shadcn/button";
import { Textarea } from "@/components/ui/shadcn/textarea";
import { TaskFeedbackPanel } from "@/components/learn/TaskFeedbackPanel";
import { WRITING_PROMPTS, type WritingPrompt } from "@/data/writing";
import { useApproved } from "@/lib/reviewGate";
import { useWritingDone } from "@/lib/writingProgress";
import "@/components/learn/task-feedback.css";

const ARTICLES = ["a", "an", "the"];
const PREPOSITIONS = ["about", "above", "across", "after", "against", "along", "among", "around", "at", "before", "behind", "below", "beneath", "beside", "between", "beyond", "by", "down", "during", "except", "for", "from", "in", "inside", "into", "like", "near", "of", "off", "on", "onto", "out", "outside", "over", "past", "through", "throughout", "to", "toward", "under", "underneath", "until", "up", "upon", "with", "within", "without"];
const CONJUNCTIONS = ["and", "or", "but", "because", "so", "if", "when", "while", "although", "though", "unless", "since", "after", "before", "until", "as", "than", "whether", "yet", "nor", "once", "whereas", "wherever", "whenever"];
const MODALS = ["can", "could", "may", "might", "must", "shall", "should", "will", "would"];
const TYPE_LABELS: Record<string, string> = { essay: "Essay", email: "Email", letter: "Letter", description: "Description", argumentation: "Argument", summary: "Summary", report: "Report", dialogue: "Dialogue" };

/** Length, sentence level and grammar words of any English text (free mode). */
function analyse(text: string) {
  const clean = text.trim();
  if (!clean) return null;
  const words = clean.split(/\s+/).filter(Boolean), wordCount = words.length;
  const sentenceCount = clean.split(/[.!?]+/).filter(s => s.trim()).length || 1;
  const syllables = words.reduce((n, w) => n + ((w.match(/[aeiouAEIOU]/g) ?? []).length || 1), 0);
  const avgWordsPerSentence = Math.round((wordCount / sentenceCount) * 10) / 10, avgSyllablesPerWord = Math.round((syllables / wordCount) * 10) / 10;
  const avgWordLength = Math.round((clean.length / wordCount) * 10) / 10;
  const uniqueWords = new Set(words.map(w => w.toLowerCase().replace(/[^a-z]/g, ""))).size;
  const count = (list: string[]) => words.filter(w => list.includes(w.toLowerCase().replace(/[^a-z]/g, ""))).length;
  const level = avgWordsPerSentence < 10 && avgSyllablesPerWord < 1.5 ? "A1 — Beginner" : avgWordsPerSentence < 15 && avgSyllablesPerWord < 1.8 ? "A2 — Elementary"
    : avgWordsPerSentence < 20 && avgSyllablesPerWord < 2.1 ? "B1 — Intermediate" : avgWordsPerSentence < 25 ? "B2 — Upper intermediate" : "C1+ — Advanced";
  return { wordCount, chars: clean.length, sentenceCount, avgWordsPerSentence, avgSyllablesPerWord, avgWordLength, uniqueWords, level,
    groups: [["Articles", count(ARTICLES)], ["Prepositions", count(PREPOSITIONS)], ["Linking words", count(CONJUNCTIONS)], ["Modal verbs", count(MODALS)]] as [string, number][] };
}

export default function TextAnalyzerPage() {
  const router = useRouter();
  const [text, setText] = useState("");
  // Task mode: /text-analyzer?task=<id> gives feedback on one writing task; the text itself never goes in the address.
  const approved = useApproved();
  const { done } = useWritingDone();
  const [taskId, setTaskId] = useState<string | null>(null);
  useEffect(() => { setTaskId(new URLSearchParams(window.location.search).get("task")); }, []);
  const task: WritingPrompt | null = useMemo(() => (taskId ? WRITING_PROMPTS.filter(approved).find(p => p.id === taskId) ?? null : null), [taskId, approved]);
  const result = useMemo(() => analyse(text), [text]);

  if (task) {
    const level = task.cefr ?? task.levelId.replace("band", "Band ").replace("-", "–");
    return (
      <PageWrapper>
        <div className="camp-hub-v2 camp-writing camp-writing-detail space-y-5">
          <BackButton onClick={() => router.push(`/writing?task=${task.id}`)}>Back to the task</BackButton>
          <HubHero eyebrow={`Text Analyzer · ${TYPE_LABELS[task.type] ?? task.type}`} title={task.titleEn} art="FileText"
            description={task.titleAr ? <span lang="ar" dir="rtl">{task.titleAr}</span> : "Check your text against the task, correct it, then analyse again."}
            stats={[
              { label: "Level", value: level },
              { label: "Length", value: `${task.wordCount.min}–${task.wordCount.max} words` },
              { label: "Feedback", value: "Fixed rules" },
              { label: "Status", value: done.includes(task.id) ? "Written" : "To write" },
            ]} />
          <TaskFeedbackPanel prompt={task} />
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="camp-hub-v2 camp-writing space-y-6">
        <HubHero eyebrow="Writing" title="Text Analyzer" art="FileText"
          description="Paste any English text to see its length, how long its sentences are and which grammar words it uses. For feedback on a writing task, open the task and press Analyse my text."
          stats={[
            { label: "Words", value: result?.wordCount ?? 0 },
            { label: "Sentences", value: result?.sentenceCount ?? 0 },
            { label: "Different words", value: result?.uniqueWords ?? 0 },
            { label: "Sentence level", value: result ? result.level.split(" — ")[0] : "—" },
          ]}
          action={<HubContinue art="document" kicker="Writing tasks" title="Write for a task and get feedback" meta="A plan, a model answer and feedback on each draft" onClick={() => router.push("/writing")} />} />

        <div>
          <label htmlFor="analyzer-text" className="camp-task-label">Your text</label>
          <Textarea id="analyzer-text" value={text} onChange={e => setText(e.target.value)} placeholder="Paste or write an English text here…" rows={8}
            className="camp-writing-response p-4 font-body resize-y" />
          <div className="camp-task-actions">
            <span className="text-xs text-[var(--color-text-secondary)]" aria-live="polite">{result?.wordCount ?? 0} words · {result?.chars ?? 0} characters</span>
            {text && <Button variant="ghost" onClick={() => setText("")}><RotateCcw className="w-3 h-3" aria-hidden="true" />Clear</Button>}
          </div>
        </div>

        {result && (
          <section className="camp-task-feedback" aria-labelledby="analyzer-results">
            <header>
              <h2 id="analyzer-results">What your text shows</h2>
              <p>These figures describe the text. They are not a mark.</p>
            </header>
            <div className="camp-task-check" data-ok>
              <h3>Sentence level: {result.level}</h3>
              <p>Worked out from the sentence length ({result.avgWordsPerSentence} words on average) and the word length ({result.avgSyllablesPerWord} vowel groups per word).</p>
            </div>
            <div className="camp-task-check" data-ok>
              <h3>Grammar words</h3>
              <ul className="camp-analyzer-bars">
                {result.groups.map(([label, value]) => {
                  const pct = Math.round((value / result.wordCount) * 100);
                  return <li key={label}><span>{label}</span><span className="camp-analyzer-bar" aria-hidden="true"><span style={{ width: `${Math.min(pct * 3, 100)}%` }} /></span><b>{value} ({pct}%)</b></li>;
                })}
              </ul>
            </div>
            <div className="camp-task-check" data-ok>
              <h3>Words and variety</h3>
              <p>Average word length {result.avgWordLength} letters · {Math.round((result.uniqueWords / result.wordCount) * 100)}% different words ({result.uniqueWords} of {result.wordCount}).</p>
            </div>
          </section>
        )}
      </div>
    </PageWrapper>
  );
}
