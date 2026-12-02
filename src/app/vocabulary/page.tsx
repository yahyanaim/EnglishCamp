"use client";

import { PageWrapper } from "@/components/layout/PageWrapper";
import { HubContinue, HubHero } from "@/components/learn/HubHero";
import "./vocabulary-hub.css";
import { useRouter } from "next/navigation";
import { LearningArt } from "@/components/brand/LearningArt";
import { PracticeFrame } from "@/components/ui/PracticeFrame";
import { SelectField } from "@/components/ui/shadcn/select-field";
import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { useVocabulary, vocabId } from "@/store/useVocabulary";
import { VocabularyPractice } from "@/components/learn/VocabularyPractice";
import { SpeakerButton } from "@/components/ui/SpeakerButton";
import { Search, Trash2, BookOpenCheck, ArrowUpDown, Download, Upload, Brain, PenLine, Eye, Library, Plus } from "lucide-react";
import { VOCABULARY_BANK, VocabBankEntry } from "@/data/vocabulary-5000";

/** Vocabulary is word learning only. Reading and listening have their own sections. */
type VocabView = "browse" | "quiz" | "write" | "bank";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const itemAnim = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0, 0, 0.2, 1] } },
};

/** Splits an A–Z list into letter sections, like a dictionary. Without A–Z order it returns one unlabeled section. */
function byLetter<T>(items: T[], word: (item: T) => string, alphabetical: boolean) {
  if (!alphabetical) return [{ letter: "", items }];
  const groups: { letter: string; items: T[] }[] = [];
  for (const item of items) {
    const first = word(item).trim().charAt(0).toUpperCase();
    const letter = /[A-Z]/.test(first) ? first : "#";
    if (groups.at(-1)?.letter !== letter) groups.push({ letter, items: [] });
    groups.at(-1)!.items.push(item);
  }
  return groups;
}

export default function VocabularyPage() {
  const { words, addWord, removeWord, updateMastery, getAll, search, importWords, exportWords } = useVocabulary();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "alpha" | "mastery">("date");
  const router = useRouter();
  const [view, setView] = useState<VocabView>("browse");
  const [bankQuery, setBankQuery] = useState("");
  const [bankFilter, setBankFilter] = useState<string>("all");
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Old bookmarks to the former reading and listening tabs open their new sections.
    const requested = new URLSearchParams(window.location.search).get("view");
    if (requested === "read") router.replace("/reading");
    else if (requested === "listening") router.replace("/listening");
    else if (requested === "bank" || requested === "quiz" || requested === "write") setView(requested);
  }, [router]);
  const wordList = useMemo(() => {
    let items = query ? search(query) : getAll();
    if (filter !== "all") items = items.filter(([, v]) => v.category === filter);
    items.sort((a, b) => {
      if (sortBy === "alpha") return a[1].de.localeCompare(b[1].de);
      if (sortBy === "mastery") return a[1].mastery - b[1].mastery;
      return new Date(b[1].addedAt).getTime() - new Date(a[1].addedAt).getTime();
    });
    return items;
  }, [words, query, filter, sortBy]);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    getAll().forEach(([, v]) => cats.add(v.category));
    return ["all", ...Array.from(cats).sort()];
  }, [words]);

  const counts = useMemo(() => {
    const all = getAll();
    return {
      total: all.length,
      mastered: all.filter(([, v]) => v.mastery === 3).length,
      learning: all.filter(([, v]) => v.mastery > 0 && v.mastery < 3).length,
      new: all.filter(([, v]) => v.mastery === 0).length,
    };
  }, [words]);

  const bankCategories = useMemo(() => {
    const cats = new Set<string>();
    VOCABULARY_BANK.forEach((v) => cats.add(v.c));
    return ["all", ...Array.from(cats).sort()];
  }, []);

  const bankWordList = useMemo(() => {
    let items = VOCABULARY_BANK;
    if (bankQuery) {
      const q = bankQuery.toLowerCase();
      items = items.filter((v) => v.w.toLowerCase().includes(q) || v.a.toLowerCase().includes(q) || v.d.toLowerCase().includes(q));
    }
    if (bankFilter !== "all") items = items.filter((v) => v.c === bankFilter);
    // Dictionary order: A to Z across categories.
    items = [...items].sort((x, y) => x.w.localeCompare(y.w, "en", { sensitivity: "base" })).slice(0, 200);
    return items;
  }, [bankQuery, bankFilter]);

  function handleAddFromBank(entry: VocabBankEntry) {
    const id = vocabId(entry.w);
    if (words[id]) return;
    addWord(entry.w, entry.a, entry.c, {definition:entry.d,translationKind:"word"});
    setAddedIds((prev) => new Set(prev).add(entry.w.toLowerCase()));
  }

  function handleExport() {
    const data = exportWords();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "englishcamp-vocabulary.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          importWords(Object.entries(data) as any);
        } catch {}
      };
      reader.readAsText(file);
    };
    input.click();
  }

  const views = [
    { id: "browse" as const, label: "My Bank", icon: Eye, hint: "Your saved words" },
    { id: "bank" as const, label: "Word library", icon: Library, hint: `${VOCABULARY_BANK.length.toLocaleString()} useful words` },
    { id: "quiz" as const, label: "Quiz", icon: Brain, hint: "Pick the meaning" },
    { id: "write" as const, label: "Write", icon: PenLine, hint: "Spell from memory" },
  ];
  const toLearn = counts.learning + counts.new;
  const sortLabel = sortBy === "date" ? "Date" : sortBy === "alpha" ? "A-Z" : "Mastery";

  return (<PageWrapper><motion.div variants={container} initial="hidden" animate="show" className="camp-vocabulary-page camp-hub-v2 camp-vocab-hub space-y-6">
      <motion.div variants={itemAnim}>
        <HubHero eyebrow="Word bank" title="Vocabulary" art="Library"
          description="Learn, save and practise useful English words."
          stats={[
            { label: "Saved words", value: counts.total },
            { label: "Mastered", value: counts.mastered },
            { label: "Learning", value: counts.learning },
            { label: "New", value: counts.new },
          ]}
          progress={counts.total ? { value: counts.mastered, total: counts.total, label: "Words mastered" } : undefined}
          action={counts.total
            ? <HubContinue art="Brain" kicker="Practise your words" title={toLearn ? "Quiz the words you are learning" : "Review your mastered words"} meta={`${counts.total} saved ${counts.total === 1 ? "word" : "words"}`} onClick={() => setView("quiz")} />
            : <HubContinue art="Library" kicker="Get started" title="Add words from the word library" meta={`${VOCABULARY_BANK.length.toLocaleString()} words to choose from`} onClick={() => setView("bank")} />} />
      </motion.div>

      {/* One switch for the four ways to work with words. */}
      <motion.div variants={itemAnim} className="camp-vocab-modes" role="group" aria-label="Vocabulary views">
        {views.map((v) => {
          const Icon = v.icon;
          return (
            <button key={v.id} type="button" onClick={() => setView(v.id)} aria-pressed={view === v.id} className="camp-vocab-mode">
              <span className="camp-vocab-mode-icon" aria-hidden="true"><LearningArt name={Icon.displayName || "book"} size={22} /></span>
              <span className="camp-vocab-mode-copy"><strong>{v.label}</strong><small>{v.hint}</small></span>
            </button>
          );
        })}
      </motion.div>

      {view === "browse" ? (
        <>
          <motion.section variants={itemAnim} className="camp-hub-toolbar" aria-label="Find a saved word">
            <div className="camp-hub-toolbar-row">
              <label className="camp-hub-search">
                <Search size={16} aria-hidden="true" />
                <span className="sr-only">Search your words</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your words..." />
              </label>
            <SelectField
              value={filter}
              onValueChange={value => setFilter(value)}
              aria-label="Word category"
              className="camp-vocab-select"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === "all" ? "All Categories" : c}</option>
              ))}
            </SelectField>
            </div>
            <div className="camp-hub-toolbar-row">
              <div className="camp-vocab-tools">
                <button type="button" onClick={() => setSortBy(sortBy === "date" ? "alpha" : sortBy === "alpha" ? "mastery" : "date")} className="camp-vocab-tool" aria-label={`Sort by ${sortLabel}. Change sort order`}>
                  <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" /> {sortLabel}
                </button>
                <button type="button" onClick={handleExport} className="camp-vocab-tool"><Download className="w-3.5 h-3.5" aria-hidden="true" /> Export</button>
                <button type="button" onClick={handleImport} className="camp-vocab-tool"><Upload className="w-3.5 h-3.5" aria-hidden="true" /> Import</button>
              </div>
              <p className="camp-hub-count" role="status">{wordList.length} {wordList.length === 1 ? "word" : "words"}</p>
            </div>
          </motion.section>

          {wordList.length === 0 ? (
            <motion.div variants={itemAnim} className="camp-hub-empty camp-vocab-empty">
              <BookOpenCheck className="w-12 h-12 mx-auto mb-3" aria-hidden="true" />
              <p className="font-display font-bold text-sm text-[var(--color-text-secondary)]">No vocabulary words yet</p>
              <p className="font-body text-xs mt-1 text-[var(--color-text-secondary)]">Click &ldquo;Save&rdquo; on any English word during lessons to add it here</p>
              <button type="button" className="camp-vocab-tool camp-vocab-tool-primary" onClick={() => setView("bank")}><Library className="w-3.5 h-3.5" aria-hidden="true" /> Open the word library</button>
            </motion.div>
          ) : (
            <motion.div variants={itemAnim} className="camp-dict" aria-label="Your saved words" role="region">
              {byLetter(wordList, ([, word]) => word.de, sortBy === "alpha").map((group) => (
                <section key={group.letter || "all"} className="camp-dict-group" aria-label={group.letter ? `Words starting with ${group.letter}` : undefined}>
                  {group.letter && <h2 className="camp-dict-letter">{group.letter}</h2>}
                  <ul className="camp-dict-list">
                    {group.items.map(([id, word]) => (
                      <li key={id} className="camp-dict-entry" data-mastery={word.mastery}>
                        <div className="camp-dict-head">
                          <span className="camp-dict-word">{word.de}</span>
                          <SpeakerButton text={word.de} />
                          <span className="camp-dict-pos">{word.category}</span>
                          {word.mastery === 3 && <span className="camp-vocab-mastered">Mastered</span>}
                        </div>
                        <p className="camp-dict-meaning" lang="ar" dir="rtl">{word.en}</p>
                        <div className="camp-dict-actions">
                          <div className="camp-vocab-mastery" role="group" aria-label={`Mastery of ${word.de}`}>
                            {[0, 1, 2, 3].map((level) => (
                              <button
                                key={level}
                                type="button"
                                onClick={() => updateMastery(id, level as 0 | 1 | 2 | 3)}
                                aria-label={`Mastery level ${level}`} aria-pressed={word.mastery === level}
                                className="camp-mastery-control"
                                title={`Mastery level ${level}`}
                              ><span aria-hidden="true" className="camp-mastery-dot" data-on={word.mastery >= level} data-level={level} /></button>
                            ))}
                          </div>
                          <button type="button" onClick={() => removeWord(id)} className="camp-vocab-delete" aria-label={`Remove ${word.de}`}>
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="camp-dict-def">
                          {word.example && <span className="camp-dict-example">{word.example}</span>}
                          <span className="camp-vocab-dates">
                            <span>Added: {new Date(word.addedAt).toLocaleDateString()}</span>
                            {word.timesReviewed > 0 && <span>Reviewed: {word.timesReviewed}x</span>}
                            {word.lastReview && <span>Last: {new Date(word.lastReview).toLocaleDateString()}</span>}
                          </span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </motion.div>
          )}
        </>
      ) : view === "bank" ? (
        <>
          <motion.section variants={itemAnim} className="camp-hub-toolbar" aria-label="Find a word in the library">
            <div className="camp-hub-toolbar-row">
              <label className="camp-hub-search">
                <Search size={16} aria-hidden="true" />
                <span className="sr-only">Search the word library</span>
                <input type="search" value={bankQuery} onChange={(e) => setBankQuery(e.target.value)} placeholder="Search 5000 words..." />
              </label>
            <SelectField
              value={bankFilter}
              onValueChange={value => setBankFilter(value)}
              aria-label="Word category"
              className="camp-vocab-select"
            >
              {bankCategories.map((c) => (
                <option key={c} value={c}>{c === "all" ? "All Categories" : c}</option>
              ))}
            </SelectField>
            </div>
            <div className="camp-hub-toolbar-row">
              <p className="camp-hub-count" role="status">Showing {bankWordList.length} of {VOCABULARY_BANK.length} words</p>
            </div>
          </motion.section>

          {bankWordList.length === 0 ? (
            <motion.div variants={itemAnim} className="camp-hub-empty camp-vocab-empty">
              <LearningArt name="Library" size={36} className="w-12 h-12 mx-auto mb-3" />
              <p className="font-display font-bold text-sm text-[var(--color-text-secondary)]">No words found</p>
              <p className="font-body text-xs mt-1 text-[var(--color-text-secondary)]">Try a different search term or category</p>
            </motion.div>
          ) : (
            <motion.div variants={itemAnim} className="camp-dict" aria-label="Word library" role="region">
              {byLetter(bankWordList, (entry) => entry.w, true).map((group) => (
                <section key={group.letter} className="camp-dict-group" aria-label={`Words starting with ${group.letter}`}>
                  <h2 className="camp-dict-letter">{group.letter}</h2>
                  <ul className="camp-dict-list">
                    {group.items.map((entry) => {
                      const isAdded = addedIds.has(entry.w.toLowerCase()) || !!words[vocabId(entry.w)];
                      return (
                        <li key={entry.w + entry.c} className="camp-dict-entry" data-saved={isAdded}>
                          <div className="camp-dict-head">
                            <span className="camp-dict-word">{entry.w}</span>
                            <SpeakerButton text={entry.w} />
                            <span className="camp-dict-pos">{entry.c}</span>
                          </div>
                          <p className="camp-dict-meaning" lang="ar" dir="rtl">{entry.a}</p>
                          <div className="camp-dict-actions">
                            {isAdded ? (
                              <span className="camp-vocab-saved">Saved</span>
                            ) : (
                              <button type="button" onClick={() => handleAddFromBank(entry)} className="camp-vocab-add" aria-label={`Add ${entry.w} to My Bank`}>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add
                              </button>
                            )}
                          </div>
                          <p className="camp-dict-def">{entry.d}</p>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </motion.div>
          )}
        </>
      ) : (
        <PracticeFrame layout="quiz"><VocabularyPractice key={view} mode={view === "write" ? "write" : "quiz"} showModeSwitch={false} /></PracticeFrame>
      )}
    </motion.div></PageWrapper>);
}
