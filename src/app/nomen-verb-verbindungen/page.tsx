"use client";

import { useMemo, useState } from "react";
import { Ar, HubEmpty, HubGroup, HubToolbar, LibraryCard, VocabHubPage } from "@/components/learn/VocabHub";
import { nextToStudy, useStudied } from "@/lib/studyVisits";
import { NOUN_VERB_COLLOCATIONS } from "@/data/nomen-verb-verbindungen";

type Entry = (typeof NOUN_VERB_COLLOCATIONS)[number];
const id = (n: Entry) => `${n.verb} ${n.noun}`;
const VERBS = Array.from(new Set(NOUN_VERB_COLLOCATIONS.map(n => n.verb)));
const TOP_VERBS = VERBS.map(v => ({ v, n: NOUN_VERB_COLLOCATIONS.filter(x => x.verb === v).length })).sort((a, b) => b.n - a.n).slice(0, 8).map(x => x.v);

export default function NomenVerbVerbindungenPage() {
  const [search, setSearch] = useState("");
  const [verb, setVerb] = useState("all");
  const [selected, setSelected] = useState<number | null>(null);
  const { studied, mark, has } = useStudied("verb-noun");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NOUN_VERB_COLLOCATIONS.filter(n => (verb === "all" || n.verb === verb)
      && (!q || id(n).toLowerCase().includes(q) || n.meaning.toLowerCase().includes(q) || n.arabic.includes(q)));
  }, [search, verb]);
  const clear = () => { setSearch(""); setVerb("all"); };
  const open = (e: Entry) => { mark(id(e)); setSelected(NOUN_VERB_COLLOCATIONS.indexOf(e)); };
  const done = NOUN_VERB_COLLOCATIONS.filter(n => has(id(n))).length;
  const progress = { value: done, total: NOUN_VERB_COLLOCATIONS.length, label: "Expressions studied" };
  const entry = selected !== null ? NOUN_VERB_COLLOCATIONS[selected] : null;

  if (entry) {
    const list = filtered.includes(entry) ? filtered : NOUN_VERB_COLLOCATIONS, i = list.indexOf(entry), after = list[i + 1];
    return (
      <VocabHubPage eyebrow="Verb–noun collocations" title={id(entry)} art="pattern" description={entry.meaning}
        stats={[{ label: "Verb", value: entry.verb }, { label: "Expression", value: `${i + 1}/${list.length}` }, { label: "Studied", value: done }, { label: "Left", value: NOUN_VERB_COLLOCATIONS.length - done }]}
        progress={progress}
        next={after ? { kicker: "Next expression", title: id(after), meta: after.meaning, art: "pattern", onClick: () => open(after) } : { kicker: "Done", title: "Back to all expressions", art: "pattern", onClick: () => setSelected(null) }}
        onBack={() => setSelected(null)} backLabel="Back to all expressions">
        <section className="camp-vocab-panel" aria-labelledby="nvv-example">
          <h2 id="nvv-example">Example</h2>
          <p className="camp-vocab-example">{entry.example}{entry.exampleEn && entry.exampleEn !== entry.example && <small>{entry.exampleEn}</small>}</p>
          <h2>In Arabic</h2>
          <Ar>{entry.arabic}</Ar>
        </section>
        <nav className="camp-vocab-pager" aria-label="Other expressions">
          <button type="button" disabled={i <= 0} onClick={() => open(list[i - 1])}>← Previous</button>
          <button type="button" disabled={i >= list.length - 1} onClick={() => open(list[i + 1])}>Next →</button>
        </nav>
      </VocabHubPage>
    );
  }

  const up = nextToStudy(NOUN_VERB_COLLOCATIONS, id, studied)!;
  return (
    <VocabHubPage title="Verb–noun collocations" art="pattern"
      description="Natural verb and noun pairs (make a decision, take a break) with meanings and examples."
      stats={[{ label: "Expressions", value: NOUN_VERB_COLLOCATIONS.length }, { label: "Verbs", value: VERBS.length }, { label: "Studied", value: done }, { label: "Left", value: NOUN_VERB_COLLOCATIONS.length - done }]}
      progress={progress}
      next={{ kicker: up.allDone ? "Review" : done ? "Next expression" : "Start here", title: id(up.item), meta: up.item.meaning, art: "pattern", onClick: () => open(up.item) }}>
      <HubToolbar label="Find an expression"
        search={{ value: search, onChange: setSearch, placeholder: "Search expressions or meanings…", label: "Search verb and noun collocations" }}
        chips={{ label: "Verb", value: verb, onChange: setVerb, options: [{ value: "all", label: "All verbs" }, ...TOP_VERBS.map(v => ({ value: v, label: v, count: NOUN_VERB_COLLOCATIONS.filter(n => n.verb === v).length }))] }}
        count={{ shown: filtered.length, noun: "expression", active: !!search || verb !== "all", onClear: clear }} />
      {filtered.length === 0 ? <HubEmpty onClear={clear}>No expression matches.</HubEmpty> : (
        <HubGroup id="nvv-list" title={verb === "all" ? "All expressions" : `With “${verb}”`} count={filtered.length}>
          {filtered.map(n => <LibraryCard key={id(n)} art="pattern" title={id(n)} lines={[n.meaning, <span key="ar" lang="ar" dir="rtl">{n.arabic}</span>]} done={has(id(n))} onClick={() => open(n)} />)}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
