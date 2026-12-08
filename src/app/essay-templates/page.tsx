"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { LearningArt } from "@/components/brand/LearningArt";
import { HubContinue, HubHero } from "@/components/learn/HubHero";
import { nextToStudy, useStudied } from "@/lib/studyVisits";
import { ESSAY_TEMPLATES } from "@/data/essay-templates";

const ART: Record<string, string> = { "opinion-essay": "chat", "for-and-against": "compare", "problem-solution": "Lightbulb", "cause-effect": "plan" };
const phraseCount = ESSAY_TEMPLATES.reduce((n, t) => n + t.sections.reduce((m, s) => m + s.phrases.length, 0), 0);

export default function EssayTemplatesPage() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const { studied, mark, has } = useStudied("essay-templates");
  const toggle = (id: string) => { mark(id); setExpanded(e => e === id ? null : id); };
  const opened = ESSAY_TEMPLATES.filter(t => has(t.id)).length;
  const up = nextToStudy(ESSAY_TEMPLATES, t => t.id, studied)!;
  const openNext = () => { setSearch(""); mark(up.item.id); setExpanded(up.item.id); requestAnimationFrame(() => document.getElementById(`essay-card-${up.item.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const q = search.trim().toLowerCase();
  const filtered = ESSAY_TEMPLATES.filter(t => !q || t.title.toLowerCase().includes(q) || t.task.toLowerCase().includes(q) ||
    t.sections.some(s => s.name.toLowerCase().includes(q) || s.phrases.some(p => p.de.toLowerCase().includes(q) || p.en.toLowerCase().includes(q))));

  return (
    <PageWrapper className="camp-essay-library">
      <div className="camp-hub-v2 space-y-6">
        <HubHero eyebrow="Writing" title="Essay Templates" art="FileText"
          description="Ready-made structures for the four common essay types, each with a phrase bank for every paragraph and tips for the exam."
          stats={[
            { label: "Templates", value: ESSAY_TEMPLATES.length },
            { label: "Phrases", value: phraseCount },
            { label: "Paragraph plans", value: ESSAY_TEMPLATES.reduce((n, t) => n + t.sections.length, 0) },
            { label: "Studied", value: `${opened}/${ESSAY_TEMPLATES.length}` },
          ]}
          progress={{ value: opened, total: ESSAY_TEMPLATES.length, label: "Templates studied" }}
          action={<HubContinue art={ART[up.item.id] ?? "document"} kicker={up.allDone ? "Review" : opened ? "Next template" : "Start here"} title={up.item.title} meta={`${up.item.sections.length} paragraphs · ${up.item.level}`} onClick={openNext} />} />

        <section className="camp-hub-toolbar" aria-label="Find a template">
          <div className="camp-hub-toolbar-row">
            <label className="camp-hub-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search essay templates and phrases</span>
              <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search templates or phrases…" />
            </label>
          </div>
          <div className="camp-hub-toolbar-row">
            <p className="camp-hub-count" role="status">{filtered.length} {filtered.length === 1 ? "template" : "templates"}{search ? <> · <button type="button" onClick={() => setSearch("")}><X size={13} aria-hidden="true" />Clear search</button></> : null}</p>
          </div>
        </section>

        {filtered.length === 0 && <p className="camp-hub-empty">No template or phrase matches. <button type="button" onClick={() => setSearch("")}>Clear search</button></p>}

        {filtered.length > 0 && (
          <section className="camp-learning-library-group" aria-labelledby="essay-templates-title">
            <div className="camp-hub-group-head">
              <h2 id="essay-templates-title">Essay types <span className="camp-hub-section-count">{filtered.length}</span></h2>
              <span className="camp-hub-group-progress">Open a template to see its plan and phrases</span>
            </div>
            <div className="camp-essay-grid">
              {filtered.map(template => {
                const open = expanded === template.id;
                return (
                  <article key={template.id} id={`essay-card-${template.id}`} className="camp-essay-card" data-open={open}>
                    <button type="button" className="camp-learning-library-card" aria-expanded={open} aria-controls={`essay-${template.id}`} onClick={() => toggle(template.id)}>
                      <span className="camp-library-card-icon"><LearningArt name={ART[template.id] ?? "document"} size={23} /></span>
                      <span className="camp-library-card-copy">
                        <strong>{template.title}</strong>
                        <span>{template.task}</span>
                        {template.titleAr && <span className="camp-writing-card-ar" lang="ar" dir="rtl">{template.titleAr}</span>}
                        <span className="camp-hub-meta">
                          <span className="camp-hub-level">{template.level}</span>
                          <span>{template.sections.length} paragraphs</span>
                          <span>{template.sections.reduce((n, s) => n + s.phrases.length, 0)} phrases</span>
                        </span>
                      </span>
                      <ChevronDown className="camp-library-card-arrow camp-essay-chevron" size={18} aria-hidden="true" />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div id={`essay-${template.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="camp-essay-body">
                          <ol className="camp-essay-plan" aria-label="Paragraph plan">
                            {template.sections.map((section, i) => (
                              <li key={section.name}>
                                <span className="camp-essay-step">{i + 1}</span>
                                <div className="min-w-0">
                                  <h3>{section.name}</h3>
                                  <p>{section.description}</p>
                                  {section.descriptionAr && <p className="camp-writing-card-ar" lang="ar" dir="rtl">{section.descriptionAr}</p>}
                                  <ul className="camp-essay-phrases">
                                    {section.phrases.map(phrase => (
                                      <li key={phrase.de}>
                                        <strong>{phrase.de}</strong>
                                        {phrase.en && phrase.en !== phrase.de && <span>{phrase.en}</span>}
                                        {phrase.ar && <span lang="ar" dir="rtl" className="camp-writing-card-ar">{phrase.ar}</span>}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </li>
                            ))}
                          </ol>
                          <div className="camp-essay-tips">
                            <p><LearningArt name="Lightbulb" size={16} aria-hidden="true" /> Tips</p>
                            <ul>
                              {template.tips.map((tip, i) => (
                                <li key={tip}><ArrowRight size={13} aria-hidden="true" /><span>{tip}{template.tipsAr?.[i] && <span className="camp-writing-card-ar" lang="ar" dir="rtl">{template.tipsAr[i]}</span>}</span></li>
                              ))}
                            </ul>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </PageWrapper>
  );
}
