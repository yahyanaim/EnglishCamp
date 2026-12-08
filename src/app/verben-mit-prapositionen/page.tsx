"use client";

import { useMemo, useState } from "react";
import { Ar, HubEmpty, HubGroup, HubToolbar, LibraryCard, VocabHubPage } from "@/components/learn/VocabHub";
import { VERB_PREPOSITIONS } from "@/data/verben-mit-prapositionen";

const PREPS = Array.from(new Set(VERB_PREPOSITIONS.flatMap(v => v.preposition.split("/")))).sort();
const count = (p: string) => VERB_PREPOSITIONS.filter(v => v.preposition.split("/").includes(p)).length;

export default function VerbenMitPrapositionenPage() {
  const [search, setSearch] = useState("");
  const [caseFilter, setCaseFilter] = useState("all");
  const [selected, setSelected] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VERB_PREPOSITIONS.filter(v => (caseFilter === "all" || v.preposition.split("/").includes(caseFilter))
      && (!q || v.verb.toLowerCase().includes(q) || v.meaning.toLowerCase().includes(q) || v.preposition.toLowerCase().includes(q)));
  }, [search, caseFilter]);
  const clear = () => { setSearch(""); setCaseFilter("all"); };
  const entry = selected !== null ? VERB_PREPOSITIONS[selected] : null;

  if (entry) {
    const at = filtered.indexOf(entry), list = at >= 0 ? filtered : VERB_PREPOSITIONS, i = list.indexOf(entry);
    const open = (e: (typeof list)[number]) => setSelected(VERB_PREPOSITIONS.indexOf(e));
    return (
      <VocabHubPage eyebrow="Verbs and prepositions" title={`${entry.verb} ${entry.preposition}`} art="location" description={entry.meaning}
        stats={[{ label: "Preposition", value: entry.preposition }, { label: "Verb", value: `${i + 1} of ${list.length}` }]}
        onBack={() => setSelected(null)} backLabel="Back to all verbs">
        <section className="camp-vocab-panel" aria-labelledby="vp-example">
          <h2 id="vp-example">Example</h2>
          <p className="camp-vocab-example">{entry.example}{entry.exampleEn && entry.exampleEn !== entry.example && <small>{entry.exampleEn}</small>}</p>
          {entry.arabic && <><h2>In Arabic</h2><Ar>{entry.arabic}</Ar></>}
        </section>
        <nav className="camp-vocab-pager" aria-label="Other verbs">
          <button type="button" disabled={i <= 0} onClick={() => open(list[i - 1])}>← Previous</button>
          <button type="button" disabled={i >= list.length - 1} onClick={() => open(list[i + 1])}>Next →</button>
        </nav>
      </VocabHubPage>
    );
  }

  return (
    <VocabHubPage title="Verbs and prepositions" art="location"
      description="Learn which preposition goes with each verb: depend on, apologise for, look forward to."
      stats={[{ label: "Verbs", value: VERB_PREPOSITIONS.length }, { label: "Prepositions", value: PREPS.length }]}>
      <HubToolbar label="Find a verb"
        search={{ value: search, onChange: setSearch, placeholder: "Search a verb, preposition or meaning…", label: "Search verbs and prepositions" }}
        chips={{ label: "Preposition", value: caseFilter, onChange: setCaseFilter, options: [{ value: "all", label: "All" }, ...PREPS.map(p => ({ value: p, label: p, count: count(p) }))] }}
        count={{ shown: filtered.length, noun: "verb", active: !!search || caseFilter !== "all", onClear: clear }} />
      {filtered.length === 0 ? <HubEmpty onClear={clear}>No verb matches.</HubEmpty> : (
        <HubGroup id="vp-list" title={caseFilter === "all" ? "All verbs" : `Verbs + ${caseFilter}`} count={filtered.length}>
          {filtered.map(v => <LibraryCard key={`${v.verb}-${v.preposition}`} art="location" title={<>{v.verb} <span className="camp-vocab-prep">{v.preposition}</span></>} lines={[v.meaning, v.arabic && <span key="ar" lang="ar" dir="rtl">{v.arabic}</span>]} onClick={() => setSelected(VERB_PREPOSITIONS.indexOf(v))} />)}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
