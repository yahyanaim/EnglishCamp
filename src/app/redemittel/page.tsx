"use client";

import { useMemo, useState } from "react";
import { Ar, EntryCard, HubEmpty, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { REDEMITTEL, REDEMITTEL_CATEGORIES, type RedemittelCategory } from "@/data/redemittel";

const CATEGORY_IDS = Object.keys(REDEMITTEL_CATEGORIES) as RedemittelCategory[];

export default function RedemittelPage() {
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<RedemittelCategory | "all">("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REDEMITTEL.filter(r => (filterCat === "all" || r.category === filterCat)
      && (!q || r.phrase.toLowerCase().includes(q) || r.usage.toLowerCase().includes(q) || r.arabic.includes(q)));
  }, [search, filterCat]);
  const grouped = useMemo(() => CATEGORY_IDS.map(id => ({ id, items: filtered.filter(r => r.category === id) })).filter(g => g.items.length), [filtered]);
  const clear = () => { setSearch(""); setFilterCat("all"); };

  return (
    <VocabHubPage title="Useful phrases" art="chat"
      description="Ready-made language for speaking, writing and discussion: giving opinions, agreeing, linking ideas and more."
      stats={[{ label: "Phrases", value: REDEMITTEL.length }, { label: "Situations", value: CATEGORY_IDS.length }, { label: "With Arabic", value: REDEMITTEL.filter(r => r.arabic).length }]}>
      <HubToolbar label="Find a phrase"
        search={{ value: search, onChange: setSearch, placeholder: "Search phrases or uses…", label: "Search useful phrases" }}
        chips={{ label: "Situation", value: filterCat, onChange: setFilterCat, options: [{ value: "all", label: "All" }, ...CATEGORY_IDS.map(id => ({ value: id, label: REDEMITTEL_CATEGORIES[id].label, count: REDEMITTEL.filter(r => r.category === id).length }))] }}
        count={{ shown: filtered.length, noun: "phrase", active: !!search || filterCat !== "all", onClear: clear }} />
      {grouped.length === 0 && <HubEmpty onClear={clear}>No phrase matches.</HubEmpty>}
      {grouped.map(({ id, items }) => {
        const meta = REDEMITTEL_CATEGORIES[id];
        return (
          <HubGroup key={id} id={`phrases-${id}`} title={meta.label} count={items.length}
            note={<>{meta.desc}{meta.labelAr && <> · <span lang="ar" dir="rtl">{meta.labelAr}</span></>}</>}>
            {items.map(r => (
              <EntryCard key={r.phrase}>
                <strong className="camp-vocab-term">{r.phrase}</strong>
                <p>{r.usage}</p>
                {r.arabic && <Ar>{r.arabic}</Ar>}
              </EntryCard>
            ))}
          </HubGroup>
        );
      })}
    </VocabHubPage>
  );
}
