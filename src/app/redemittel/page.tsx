"use client";

import { useMemo, useState } from "react";
import { Ar, EntryCard, HubEmpty, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { nextToStudy, useStudied } from "@/lib/studyVisits";
import { REDEMITTEL, REDEMITTEL_CATEGORIES, type RedemittelCategory } from "@/data/redemittel";

const CATEGORY_IDS = Object.keys(REDEMITTEL_CATEGORIES) as RedemittelCategory[];
const size = (id: RedemittelCategory) => REDEMITTEL.filter(r => r.category === id).length;

export default function RedemittelPage() {
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<RedemittelCategory | "all">("all");
  const { studied, mark, has } = useStudied("useful-phrases");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REDEMITTEL.filter(r => (filterCat === "all" || r.category === filterCat)
      && (!q || r.phrase.toLowerCase().includes(q) || r.usage.toLowerCase().includes(q) || r.arabic.includes(q)));
  }, [search, filterCat]);
  const grouped = useMemo(() => CATEGORY_IDS.map(id => ({ id, items: filtered.filter(r => r.category === id) })).filter(g => g.items.length), [filtered]);
  const clear = () => { setSearch(""); setFilterCat("all"); };
  const choose = (id: RedemittelCategory | "all") => { if (id !== "all") mark(id); setFilterCat(id); };
  const done = CATEGORY_IDS.filter(has);
  const up = nextToStudy(CATEGORY_IDS, id => id, studied)!;

  return (
    <VocabHubPage title="Useful phrases" art="chat"
      description="Ready-made language for speaking, writing and discussion: giving opinions, agreeing, linking ideas and more."
      stats={[{ label: "Phrases", value: REDEMITTEL.length }, { label: "Situations", value: CATEGORY_IDS.length }, { label: "Studied", value: done.length }, { label: "Phrases seen", value: done.reduce((n, id) => n + size(id), 0) }]}
      progress={{ value: done.length, total: CATEGORY_IDS.length, label: "Situations studied" }}
      next={{ kicker: up.allDone ? "Review" : done.length ? "Next situation" : "Start here", title: REDEMITTEL_CATEGORIES[up.item].label, meta: `${REDEMITTEL_CATEGORIES[up.item].desc} · ${size(up.item)} phrases`, art: "chat", onClick: () => { setSearch(""); choose(up.item); } }}>
      <HubToolbar label="Find a phrase"
        search={{ value: search, onChange: setSearch, placeholder: "Search phrases or uses…", label: "Search useful phrases" }}
        chips={{ label: "Situation", value: filterCat, onChange: choose, options: [{ value: "all", label: "All" }, ...CATEGORY_IDS.map(id => ({ value: id, label: REDEMITTEL_CATEGORIES[id].label, count: size(id) }))] }}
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
