"use client";

import { useMemo, useState } from "react";
import { Ar, EntryCard, HubEmpty, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { COLLOCATIONS } from "@/data/kollokationen";

const ALL_TYPES = COLLOCATIONS.reduce<string[]>((acc, k) => acc.includes(k.type) ? acc : [...acc, k.type], []);

export default function KollokationenPage() {
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COLLOCATIONS.filter(c => (activeType === "all" || c.type === activeType)
      && (!q || c.collocation?.toLowerCase().includes(q) || c.meaning?.toLowerCase().includes(q) || c.example?.toLowerCase().includes(q)));
  }, [search, activeType]);
  const clear = () => { setSearch(""); setActiveType("all"); };

  return (
    <VocabHubPage title="Collocations" art="pattern"
      description="Common word combinations (heavy rain, strongly agree) with a meaning and an example to copy."
      stats={[{ label: "Collocations", value: COLLOCATIONS.length }, { label: "Patterns", value: ALL_TYPES.length }]}>
      <HubToolbar label="Find a collocation"
        search={{ value: search, onChange: setSearch, placeholder: "Search collocations…", label: "Search collocations" }}
        chips={{ label: "Pattern", value: activeType, onChange: setActiveType, options: [{ value: "all", label: "All" }, ...ALL_TYPES.map(t => ({ value: t, label: t, count: COLLOCATIONS.filter(c => c.type === t).length }))] }}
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
