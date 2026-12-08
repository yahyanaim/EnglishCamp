"use client";
import { useState } from "react";
import { Ar, EntryCard, HubEmpty, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { COMPARATIVE_CATEGORIES } from "@/data/british-vs-american";

const TOTAL = COMPARATIVE_CATEGORIES.reduce((n, c) => n + c.entries.length, 0);

export default function BritishVsAmericanPage() {
  const [activeCategory, setActiveCategory] = useState(COMPARATIVE_CATEGORIES[0].id);
  const [search, setSearch] = useState("");
  const current = COMPARATIVE_CATEGORIES.find(c => c.id === activeCategory)!;
  const query = search.trim().toLowerCase();
  const filtered = current.entries.filter(e => !query || [e.british, e.american, e.meaning, e.meaningAr || ""].some(value => value.toLowerCase().includes(query)));
  return (
    <VocabHubPage title="British vs American English" art="globe"
      description="Compare vocabulary, spelling, grammar, pronunciation and dates, side by side."
      stats={[{ label: "Comparisons", value: TOTAL }, { label: "Categories", value: COMPARATIVE_CATEGORIES.length }]}>
      <HubToolbar label="Find a comparison"
        search={{ value: search, onChange: setSearch, placeholder: `Search in ${current.label}…`, label: `Search in ${current.label}` }}
        chips={{ label: "Comparison categories", value: activeCategory, onChange: id => { setActiveCategory(id); setSearch(""); }, options: COMPARATIVE_CATEGORIES.map(c => ({ value: c.id, label: c.label, count: c.entries.length })) }}
        count={{ shown: filtered.length, noun: "comparison", active: !!query, onClear: () => setSearch("") }} />
      {filtered.length === 0 ? <HubEmpty onClear={() => setSearch("")}>No comparisons found. Try another search.</HubEmpty> : (
        <HubGroup id="bva-list" title={current.label} count={filtered.length} note={current.labelAr && <span lang="ar" dir="rtl">{current.labelAr}</span>} layout="wide">
          {filtered.map((entry, i) => (
            <EntryCard key={`${activeCategory}-${i}`}>
              <div className="camp-vocab-uk-us">
                <div><small>British English</small><b>{entry.british}</b></div>
                <div><small>American English</small><b>{entry.american}</b></div>
              </div>
              <p>{entry.meaning}</p>
              {entry.meaningAr && <Ar>{entry.meaningAr}</Ar>}
              {entry.notes && <p className="camp-vocab-example"><strong>In context: </strong>{entry.notes}</p>}
            </EntryCard>
          ))}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
