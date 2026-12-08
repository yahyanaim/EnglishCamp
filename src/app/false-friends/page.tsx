"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { LearningArt } from "@/components/brand/LearningArt";
import { HubEmpty, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { FALSE_FRIENDS } from "@/data/false-friends";
import { nextToStudy, useStudied } from "@/lib/studyVisits";

export default function FalseFriendsPage() {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const needle = search.trim().toLowerCase();

  const filtered = FALSE_FRIENDS.filter(f => !needle || f.word1.toLowerCase().includes(needle) || f.word2.toLowerCase().includes(needle) || f.meaning1.toLowerCase().includes(needle) || f.meaning2.toLowerCase().includes(needle));
  const { studied, mark, has } = useStudied("confusing-words");
  const toggle = (id: string) => { mark(id); setExpanded(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; }); };
  const done = FALSE_FRIENDS.filter(f => has(f.id)).length;
  const up = nextToStudy(FALSE_FRIENDS, f => f.id, studied)!;
  const openNext = () => {
    setSearch(""); mark(up.item.id); setExpanded(prev => new Set(prev).add(up.item.id));
    requestAnimationFrame(() => document.getElementById(`ff-${up.item.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  return (
    <VocabHubPage title="Confusing English words" art="compare"
      description="Pairs that look or sound alike (affect / effect, borrow / lend). Compare the meanings, then open a pair for examples and a tip."
      stats={[{ label: "Word pairs", value: FALSE_FRIENDS.length }, { label: "With tips", value: FALSE_FRIENDS.filter(f => f.tip).length }, { label: "Studied", value: done }, { label: "Left", value: FALSE_FRIENDS.length - done }]}
      progress={{ value: done, total: FALSE_FRIENDS.length, label: "Word pairs studied" }}
      next={{ kicker: up.allDone ? "Review" : done ? "Next pair" : "Start here", title: `${up.item.word1} vs ${up.item.word2}`, meta: "Meanings, examples and a tip", art: "compare", onClick: openNext }}>
      <HubToolbar label="Find a word pair"
        search={{ value: search, onChange: setSearch, placeholder: "Search word pairs…", label: "Search confusing words" }}
        count={{ shown: filtered.length, noun: "word pair", active: !!needle, onClear: () => setSearch("") }} />
      {filtered.length === 0 ? <HubEmpty onClear={() => setSearch("")}>No word pair matches “{search}”.</HubEmpty> : (
        <HubGroup id="ff-heading" title="Word pairs" count={filtered.length} >
          {filtered.map(entry => {
            const open = expanded.has(entry.id);
            return (
              <article key={entry.id} id={`ff-${entry.id}`} className="camp-ff-card" data-open={open} data-studied={has(entry.id) || undefined}>
                <button type="button" className="camp-ff-head" aria-expanded={open} onClick={() => toggle(entry.id)}>
                  <span className="camp-ff-pair"><strong>{entry.word1}</strong><span className="camp-ff-vs" aria-label="versus">vs</span><strong>{entry.word2}</strong></span>
                  <ChevronDown className="camp-ff-chevron" size={18} aria-hidden="true" />
                </button>
                <dl className="camp-ff-meanings">
                  <div><dt>{entry.word1}</dt><dd>{entry.meaning1}</dd></div>
                  <div><dt>{entry.word2}</dt><dd>{entry.meaning2}</dd></div>
                </dl>
                {open && (
                  <div className="camp-ff-detail">
                    <div className="camp-ff-examples">
                      <blockquote><small>{entry.word1}</small>&ldquo;{entry.example1}&rdquo;</blockquote>
                      <blockquote><small>{entry.word2}</small>&ldquo;{entry.example2}&rdquo;</blockquote>
                    </div>
                    <p className="camp-ff-tip"><LearningArt name="Lightbulb" size={16} />{entry.tip}</p>
                  </div>
                )}
              </article>
            );
          })}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
