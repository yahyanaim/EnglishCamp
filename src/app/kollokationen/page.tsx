"use client";

import { useMemo, useState } from "react";
import { Ar, EntryCard, HubEmpty, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { nextToStudy, useStudied } from "@/lib/studyVisits";
import { COLLOCATIONS } from "@/data/kollokationen";

const ALL_TYPES = COLLOCATIONS.reduce<string[]>((acc, k) => acc.includes(k.type) ? acc : [...acc, k.type], []);
const size = (t: string) => COLLOCATIONS.filter(c => c.type === t).length;

export default function KollokationenPage() {
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState("all");
  const { studied, mark, has } = useStudied("collocations");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COLLOCATIONS.filter(c => (activeType === "all" || c.type === activeType)
      && (!q || c.collocation?.toLowerCase().includes(q) || c.meaning?.toLowerCase().includes(q) || c.example?.toLowerCase().includes(q)));
  }, [search, activeType]);
  const clear = () => { setSearch(""); setActiveType("all"); };
  const choose = (t: string) => { if (t !== "all") mark(t); setActiveType(t); };
  const done = ALL_TYPES.filter(has);
  const up = nextToStudy(ALL_TYPES, t => t, studied)!;

  return (
    <VocabHubPage title="Collocations" art="pattern"
      description="Common word combinations (heavy rain, strongly agree) with a meaning and an example to copy."
      stats={[{ label: "Collocations", value: COLLOCATIONS.length }, { label: "Patterns", value: ALL_TYPES.length }, { label: "Studied", value: done.length }, { label: "Collocations seen", value: done.reduce((n, t) => n + size(t), 0) }]}
      progress={{ value: done.length, total: ALL_TYPES.length, label: "Patterns studied" }}
      next={{ kicker: up.allDone ? "Review" : done.length ? "Next pattern" : "Start here", title: up.item, meta: `${size(up.item)} collocations`, art: "pattern", onClick: () => { setSearch(""); choose(up.item); } }}>
      <HubToolbar label="Find a collocation"
        search={{ value: search, onChange: setSearch, placeholder: "Search collocations…", label: "Search collocations" }}
        chips={{ label: "Pattern", value: activeType, onChange: choose, options: [{ value: "all", label: "All" }, ...ALL_TYPES.map(t => ({ value: t, label: t, count: size(t) }))] }}
        count={{ shown: filtered.length, noun: "collocation", active: !!search || activeType !== "all", onClear: clear }} />
      {filtered.length === 0 ? <HubEmpty onClear={clear}>No collocation matches.</HubEmpty> : (
        <HubGroup id="coll-list" title={activeType === "all" ? "All collocations" : activeType} count={filtered.length}>
          {filtered.map((c, i) => (
            <EntryCard key={`${c.collocation}-${i}`}>
              <span className="camp-vocab-tag">{c.type}</span>
              <strong className="camp-vocab-term">{c.collocation}</strong>
              <p>{c.meaning}</p>
              <p className="camp-vocab-example">{c.example}</p>
              {c.arabic && <Ar>{c.arabic}</Ar>}
            </EntryCard>
          ))}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
