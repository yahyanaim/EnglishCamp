"use client";

import { useMemo, useState } from "react";
import { Ar, HubEmpty, HubGroup, HubToolbar, LibraryCard, VocabHubPage } from "@/components/learn/VocabHub";
import { nextToStudy, useStudied } from "@/lib/studyVisits";
import { IDIOMS } from "@/data/redewendungen";

const CATEGORIES = Array.from(new Set(IDIOMS.map(i => i.category)));
const label = (c: string) => c.charAt(0).toUpperCase() + c.slice(1);

export default function RedewendungenPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);
  const { studied, mark, has } = useStudied("idioms");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return IDIOMS.filter(i => (category === "all" || i.category === category)
      && (!q || i.idiom.toLowerCase().includes(q) || i.meaning.toLowerCase().includes(q) || i.arabic.includes(q)));
  }, [search, category]);
  const clear = () => { setSearch(""); setCategory("all"); };
  const open = (idiom: string) => { mark(idiom); setSelected(idiom); };
  const done = IDIOMS.filter(i => has(i.idiom)).length;
  const progress = { value: done, total: IDIOMS.length, label: "Idioms studied" };
  const entry = selected ? IDIOMS.find(i => i.idiom === selected) : null;

  if (entry) {
    const list = filtered.includes(entry) ? filtered : IDIOMS, at = list.indexOf(entry), after = list[at + 1];
    const upNext = nextToStudy(list.slice(at + 1).concat(list.slice(0, at)), i => i.idiom, studied);
    const nextItem = after ?? upNext?.item ?? null;
    return (
      <VocabHubPage eyebrow={`Idioms · ${label(entry.category)}`} title={entry.idiom} art="chat" description={entry.meaning}
        stats={[{ label: "Category", value: label(entry.category) }, { label: "Idiom", value: `${at + 1}/${list.length}` }, { label: "Studied", value: done }, { label: "Left", value: IDIOMS.length - done }]}
        progress={progress}
        next={nextItem ? { kicker: "Next idiom", title: nextItem.idiom, meta: label(nextItem.category), art: "chat", onClick: () => open(nextItem.idiom) } : { kicker: "Done", title: "Back to all idioms", art: "chat", onClick: () => setSelected(null) }}
        onBack={() => setSelected(null)} backLabel="Back to all idioms">
        <section className="camp-vocab-panel" aria-labelledby="idiom-example">
          <h2 id="idiom-example">Example</h2>
          <p className="camp-vocab-example">{entry.example}</p>
          <h2>In Arabic</h2>
          <Ar>{entry.arabic}</Ar>
        </section>
        <nav className="camp-vocab-pager" aria-label="Other idioms">
          <button type="button" disabled={at <= 0} onClick={() => open(list[at - 1].idiom)}>← Previous</button>
          <button type="button" disabled={at >= list.length - 1} onClick={() => open(list[at + 1].idiom)}>Next →</button>
        </nav>
      </VocabHubPage>
    );
  }

  const up = nextToStudy(IDIOMS, i => i.idiom, studied)!;
  return (
    <VocabHubPage title="Idioms" art="chat"
      description="Fixed expressions native speakers use every day, each with its meaning, an example and the Arabic."
      stats={[{ label: "Idioms", value: IDIOMS.length }, { label: "Categories", value: CATEGORIES.length }, { label: "Studied", value: done }, { label: "Left", value: IDIOMS.length - done }]}
      progress={progress}
      next={{ kicker: up.allDone ? "Review" : done ? "Next idiom" : "Start here", title: up.item.idiom, meta: `${label(up.item.category)} · ${up.item.meaning}`, art: "chat", onClick: () => open(up.item.idiom) }}>
      <HubToolbar label="Find an idiom"
        search={{ value: search, onChange: setSearch, placeholder: "Search idioms or meanings…", label: "Search idioms" }}
        chips={{ label: "Category", value: category, onChange: setCategory, options: [{ value: "all", label: "All" }, ...CATEGORIES.map(c => ({ value: c, label: label(c), count: IDIOMS.filter(i => i.category === c).length }))] }}
        count={{ shown: filtered.length, noun: "idiom", active: !!search || category !== "all", onClear: clear }} />
      {filtered.length === 0 ? <HubEmpty onClear={clear}>No idiom matches.</HubEmpty> : (
        <HubGroup id="idioms-list" title={category === "all" ? "All idioms" : label(category)} count={filtered.length}>
          {filtered.map(i => <LibraryCard key={i.idiom} art="chat" title={i.idiom} lines={[i.meaning]} meta={[label(i.category)]} done={has(i.idiom)} onClick={() => open(i.idiom)} />)}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
