"use client";
import { LearningArt } from "@/components/brand/LearningArt";
import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import type { levels as Levels } from "@/data/content";
import type { GRAMMAR_SEARCH_INDEX as GrammarIndex } from "@/data/searchIndex";
import { Search, BookOpen, ChevronRight, FileText, BookMarked } from "lucide-react";
import Link from "next/link";

type LessonResult = {
  type: "lesson";
  lessonId: string;
  levelId: string;
  lessonTitle: string;
  text: string;
  blockIndex: number;
};

type GrammarResult = {
  type: "grammar";
  sourceId: string;
  sourceLabel: string;
  sourceHref: string;
  title: string;
  text: string;
};

type Result = LessonResult | GrammarResult;

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "lessons" | "grammar">("all");
  // Course text and the grammar index (~300 KB) load after the page appears, not inside its first bundle.
  const [index, setIndex] = useState<{ levels: typeof Levels; grammar: typeof GrammarIndex } | null>(null);
  useEffect(() => {
    let live = true;
    void Promise.all([import("@/data/content"), import("@/data/searchIndex")]).then(([content, search]) => { if (live) setIndex({ levels: content.levels, grammar: search.GRAMMAR_SEARCH_INDEX }); }, () => {});
    return () => { live = false; };
  }, []);

  const results = useMemo(() => {
    if (!query.trim() || !index) return [];
    const { levels, grammar } = index;
    const lower = query.toLowerCase();
    const hits: Result[] = [];

    for (const level of levels) {
      for (const lesson of level.lessons) {
        for (let bi = 0; bi < lesson.blocks.length; bi++) {
          const block = lesson.blocks[bi];
          let text = "";
          if (block.kind === "p") text = block.text;
          else if (block.kind === "callout") text = block.text;
          else if (block.kind === "list") text = block.items.join(" ");
          else if (block.kind === "examples") text = block.items.map((i: any) => `${i.de} ${i.tr}`).join(" ");
          else if (block.kind === "table") text = block.rows.flat().join(" ");
          else if (block.kind === "conjugation") text = block.rows.map((r: any) => `${r.pronoun} ${r.form} ${r.meaning}`).join(" ");
          else if (block.kind === "dialogue") text = block.lines.map((l: any) => `${l.de} ${l.tr}`).join(" ");

          if (text.toLowerCase().includes(lower)) {
            const snippet = extractSnippet(text, lower);
            hits.push({ type: "lesson", lessonId: lesson.id, levelId: level.id, lessonTitle: lesson.title, text: snippet, blockIndex: bi });
          }
        }
      }
    }

    for (const entry of grammar) {
      if (entry.text.toLowerCase().includes(lower) || entry.title.toLowerCase().includes(lower)) {
        const snippet = extractSnippet(entry.text, lower);
        hits.push({ type: "grammar", sourceId: entry.sourceId, sourceLabel: entry.sourceLabel, sourceHref: entry.sourceHref, title: entry.title, text: snippet });
      }
    }

    return hits.slice(0, 60);
  }, [query, index]);

  const filtered = useMemo(() => {
    if (tab === "all") return results;
    return results.filter((r) => r.type === tab);
  }, [results, tab]);

  const lessonCount = results.filter((r) => r.type === "lesson").length;
  const grammarCount = results.filter((r) => r.type === "grammar").length;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-extrabold text-[var(--color-text-primary)]">Search</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">Search lessons, grammar topics, and reference content</p>
      </motion.div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-secondary)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Search for English words, grammar topics...'
          autoFocus
          className="w-full h-[52px] pl-11 pr-10 bg-[var(--color-surface)] rounded-[var(--radius-md)] border border-[var(--color-border-default)] text-[16px] font-body font-medium text-[var(--color-text-secondary)] placeholder:text-[var(--color-text-secondary)] placeholder:italic outline-none transition-all duration-150 focus:border-[#7E22CE] focus:shadow-[0_0_0_3px_rgba(126,34,206,0.15)]"
        />
      </div>

      {query && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-[var(--color-text-secondary)]">
            {index ? <>Found {filtered.length} match{filtered.length !== 1 ? "es" : ""}</> : <span role="status">Loading search…</span>}
            {index && tab === "all" && <span className="text-[var(--color-text-secondary)]"> ({lessonCount} in lessons, {grammarCount} in grammar)</span>}
          </p>
          <div className="flex gap-1 bg-[var(--color-surface-alt)] rounded-[var(--radius-pill)] p-0.5">
            {(["all", "lessons", "grammar"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
className={`text-xs font-semibold px-4 py-1.5 rounded-[var(--radius-pill)] transition-all ${
                   tab === t ? "bg-[var(--color-primary)] text-[var(--color-on-brand)] shadow-sm" : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                }`}>
                {t === "all" ? "All" : t === "lessons" ? "Lessons" : "Grammar"}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        {query && index && filtered.length === 0 && (
          <div className="text-center py-12 text-[var(--color-text-secondary)]">
            <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No results for &ldquo;{query}&rdquo;</p>
            <p className="text-xs mt-1">Try a different search term</p>
          </div>
        )}

        {filtered.map((result, i) => {
          if (result.type === "lesson") {
            const key = `${result.levelId}-${result.lessonId}-${result.blockIndex}`;
            return (
              <Link key={key} href={`/levels/${result.levelId}/lessons/${result.lessonId}`}>
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[var(--color-surface)] rounded-[var(--radius-lg)] border border-[var(--color-border-default)] p-4 shadow-sm hover:ring-brand-200 hover:shadow-md transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <LearningArt name="BookOpen" size={16} className="w-4 h-4 text-[var(--color-primary)]" />
                      <span className="text-sm font-semibold text-[var(--color-text-primary)]">{result.lessonTitle}</span>
                      <span className="text-[10px] font-medium uppercase text-[var(--color-text-secondary)] bg-[var(--color-surface-alt)] px-2 py-0.5 rounded-full">
                        {result.levelId.toUpperCase()}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--color-text-secondary)]" />
                  </div>
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed" dangerouslySetInnerHTML={{
                    __html: highlightMatch(result.text, query)
                  }} />
                </motion.div>
              </Link>
            );
          }

          return (
            <Link key={`grammar-${result.sourceId}-${result.title}-${i}`} href={result.sourceHref}>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[var(--color-surface)] rounded-[var(--radius-lg)] border border-[var(--color-border-default)] p-4 shadow-sm hover:ring-violet-200 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <LearningArt name="BookMarked" size={16} className="w-4 h-4 text-[#9B59B6]" />
                    <span className="text-sm font-semibold text-[var(--color-text-primary)]">{result.title}</span>
                    <span className="text-[10px] font-semibold bg-[#F3E8FF] text-[#6B21A8] dark:bg-[#3b2452] dark:text-[#e9d5ff] px-2 py-0.5 rounded-full">
                      {result.sourceLabel}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--color-text-secondary)]" />
                </div>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed" dangerouslySetInnerHTML={{
                  __html: highlightMatch(result.text, query)
                }} />
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function extractSnippet(text: string, query: string): string {
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text.slice(0, 200);
  const start = Math.max(0, idx - 60);
  const end = Math.min(text.length, idx + query.length + 80);
  let snippet = text.slice(start, end);
  if (start > 0) snippet = "..." + snippet;
  if (end < text.length) snippet = snippet + "...";
  return snippet;
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Escapes the content first, so only the <mark> wrapper is ever interpreted as HTML. */
function highlightMatch(text: string, query: string): string {
  const safeText = escapeHtml(text), safeQuery = escapeHtml(query);
  if (!safeQuery) return safeText;
  const regex = new RegExp(`(${safeQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  return safeText.replace(regex, "<mark class='bg-[var(--color-warning-bg)] text-[var(--color-text-warning)] px-0.5 rounded'>$1</mark>");
}
