"use client";

import { useMemo, useState } from "react";
import { Ar, HubEmpty, HubGroup, HubToolbar, LibraryCard, VocabHubPage } from "@/components/learn/VocabHub";
import { IDIOMS } from "@/data/redewendungen";

const CATEGORIES = Array.from(new Set(IDIOMS.map(i => i.category)));
const label = (c: string) => c.charAt(0).toUpperCase() + c.slice(1);

export default function RedewendungenPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return IDIOMS.filter(i => (category === "all" || i.category === category)
      && (!q || i.idiom.toLowerCase().includes(q) || i.meaning.toLowerCase().includes(q) || i.arabic.includes(q)));
  }, [search, category]);
  const clear = () => { setSearch(""); setCategory("all"); };
  const entry = selected ? IDIOMS.find(i => i.idiom === selected) : null;

  if (entry) {
    const index = filtered.indexOf(entry), list = index >= 0 ? filtered : IDIOMS, at = list.indexOf(entry);
    return (
      <VocabHubPage eyebrow={`Idioms · ${label(entry.category)}`} title={entry.idiom} art="chat" description={entry.meaning}
        stats={[{ label: "Category", value: label(entry.category) }, { label: "Idiom", value: `${at + 1} of ${list.length}` }]}
        onBack={() => setSelected(null)} backLabel="Back to all idioms">
        <section className="camp-vocab-panel" aria-labelledby="idiom-example">
          <h2 id="idiom-example">Example</h2>
          <p className="camp-vocab-example">{entry.example}</p>
          <h2>In Arabic</h2>
          <Ar>{entry.arabic}</Ar>
        </section>
        <nav className="camp-vocab-pager" aria-label="Other idioms">
          <button type="button" disabled={at <= 0} onClick={() => setSelected(list[at - 1].idiom)}>← Previous</button>
          <button type="button" disabled={at >= list.length - 1} onClick={() => setSelected(list[at + 1].idiom)}>Next →</button>
        </nav>
      </VocabHubPage>
    );
  }

  return (
    <VocabHubPage title="Idioms" art="chat"
      description="Fixed expressions native speakers use every day, each with its meaning, an example and the Arabic."
      stats={[{ label: "Idioms", value: IDIOMS.length }, { label: "Categories", value: CATEGORIES.length }, { label: "With Arabic", value: IDIOMS.filter(i => i.arabic).length }]}>
      <HubToolbar label="Find an idiom"
        search={{ value: search, onChange: setSearch, placeholder: "Search idioms or meanings…", label: "Search idioms" }}
        chips={{ label: "Category", value: category, onChange: setCategory, options: [{ value: "all", label: "All" }, ...CATEGORIES.map(c => ({ value: c, label: label(c), count: IDIOMS.filter(i => i.category === c).length }))] }}
        count={{ shown: filtered.length, noun: "idiom", active: !!search || category !== "all", onClear: clear }} />
      {filtered.length === 0 ? <HubEmpty onClear={clear}>No idiom matches.</HubEmpty> : (
        <HubGroup id="idioms-list" title={category === "all" ? "All idioms" : label(category)} count={filtered.length}>
          {filtered.map(i => <LibraryCard key={i.idiom} art="chat" title={i.idiom} lines={[i.meaning]} meta={[label(i.category)]} onClick={() => setSelected(i.idiom)} />)}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
