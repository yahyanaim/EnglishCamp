"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { BackButton } from "@/components/ui/BackButton";
import { HubContinue, HubHero } from "@/components/learn/HubHero";
import { nextToStudy, useStudied } from "@/lib/studyVisits";
import { VERB_TABLES, type VerbTable } from "@/data/verb-tables";
import { MORE_IRREGULAR_VERBS } from "@/data/irregular-verbs-more";

const ALL_VERBS: VerbTable[] = [...VERB_TABLES, ...MORE_IRREGULAR_VERBS].sort((a, b) => a.infinitive.localeCompare(b.infinitive));

/** Groups that make irregular verbs easier to learn: which of the three forms are the same. */
type Pattern = "aaa" | "abb" | "aba" | "abc";
const PATTERNS: { id: Pattern; label: string; example: string }[] = [
  { id: "aaa", label: "All three the same", example: "cut – cut – cut" },
  { id: "abb", label: "Past = participle", example: "buy – bought – bought" },
  { id: "aba", label: "Base = participle", example: "come – came – come" },
  { id: "abc", label: "All different", example: "go – went – gone" },
];
const first = (form: string) => form.split("/")[0].trim();
function pattern(v: VerbTable): Pattern {
  const base = v.infinitive, past = first(v.pastSimple), part = first(v.pastParticiple);
  if (base === past && past === part) return "aaa";
  if (past === part) return "abb";
  if (base === part) return "aba";
  return "abc";
}

export default function VerbTablesPage() {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState<Pattern | "all">("all");
  const [selected, setSelected] = useState<string | null>(null);
  const { studied, mark, has } = useStudied("irregular-verbs");
  const open = (inf: string) => { mark(inf); setSelected(inf); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const learned = ALL_VERBS.filter(v => has(v.infinitive)).length;
  const progress = { value: learned, total: ALL_VERBS.length, label: "Verbs studied" };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_VERBS.filter(v => (group === "all" || pattern(v) === group) &&
      (!q || [v.infinitive, v.pastSimple, v.pastParticiple, v.meaning].some(f => f.toLowerCase().includes(q)) || v.arabic.includes(search.trim())));
  }, [search, group]);
  const counts = useMemo(() => Object.fromEntries(PATTERNS.map(p => [p.id, ALL_VERBS.filter(v => pattern(v) === p.id).length])), []);
  const verb = selected ? ALL_VERBS.find(v => v.infinitive === selected) : null;

  if (verb) {
    const p = PATTERNS.find(x => x.id === pattern(verb))!;
    return (
      <PageWrapper className="camp-grammar-page">
        <div className="camp-hub-v2 space-y-6">
          <BackButton onClick={() => setSelected(null)}>Back to all verbs</BackButton>
          <HubHero eyebrow="Irregular verb" title={verb.infinitive} art="BookOpen"
            description={<>{verb.meaning} · <span lang="ar" dir="rtl">{verb.arabic}</span></>}
            stats={[
              { label: "Past simple", value: verb.pastSimple },
              { label: "Past participle", value: verb.pastParticiple },
              { label: "He / she / it", value: verb.thirdPerson },
              { label: "-ing form", value: verb.presentParticiple },
            ]}
            progress={progress}
            action={(() => { const list = filtered.includes(verb) ? filtered : ALL_VERBS, after = list[list.indexOf(verb) + 1];
              return after ? <HubContinue art="BookOpen" kicker="Next verb" title={`${after.infinitive} – ${first(after.pastSimple)} – ${first(after.pastParticiple)}`} meta={after.meaning} onClick={() => open(after.infinitive)} />
                : <HubContinue art="BookOpen" kicker="Done" title="Back to all verbs" onClick={() => setSelected(null)} />; })()} />
          <p className="camp-hub-empty">Pattern: <strong>{p.label}</strong> — like {p.example}.</p>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper className="camp-grammar-page">
      <div className="camp-hub-v2 space-y-6">
        <HubHero eyebrow="Grammar reference" title="Irregular Verb Tables" art="BookOpen"
          description={`The ${ALL_VERBS.length} most useful English irregular verbs with their past simple, past participle, meaning and Arabic translation. Learn them by pattern.`}
          stats={[
            { label: "Verbs", value: ALL_VERBS.length },
            ...PATTERNS.slice(0, 2).map(p => ({ label: p.label, value: counts[p.id] })),
            { label: "Studied", value: learned },
          ]}
          progress={progress}
          action={(() => { const up = nextToStudy(ALL_VERBS, v => v.infinitive, studied)!;
            return <HubContinue art="BookOpen" kicker={up.allDone ? "Review" : learned ? "Next verb" : "Start here"} title={`${up.item.infinitive} – ${first(up.item.pastSimple)} – ${first(up.item.pastParticiple)}`} meta={up.item.meaning} onClick={() => open(up.item.infinitive)} />; })()} />

        <section className="camp-hub-toolbar" aria-label="Find a verb">
          <div className="camp-hub-toolbar-row">
            <label className="camp-hub-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search verbs in English or Arabic</span>
              <input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search a verb, a form or a meaning…" />
            </label>
          </div>
          <div className="camp-hub-toolbar-row">
            <div className="camp-hub-chips" role="group" aria-label="Pattern">
              <button type="button" aria-pressed={group === "all"} onClick={() => setGroup("all")}>All patterns</button>
              {PATTERNS.map(p => <button key={p.id} type="button" aria-pressed={group === p.id} title={p.example} onClick={() => setGroup(p.id)}>{p.label} <span className="camp-topic-count">{counts[p.id]}</span></button>)}
            </div>
            <p className="camp-hub-count" role="status">{filtered.length} {filtered.length === 1 ? "verb" : "verbs"}{search || group !== "all" ? <> · <button type="button" onClick={() => { setSearch(""); setGroup("all"); }}><X size={13} aria-hidden="true" />Clear filters</button></> : null}</p>
          </div>
        </section>

        {filtered.length === 0 ? <p className="camp-hub-empty">No verb matches. <button type="button" onClick={() => { setSearch(""); setGroup("all"); }}>Clear filters</button></p> : (
          <div className="overflow-x-auto">
            <table className="camp-verb-table">
              <caption className="sr-only">Irregular verbs: base form, past simple, past participle, meaning and Arabic</caption>
              <thead><tr><th scope="col">Base form</th><th scope="col">Past simple</th><th scope="col">Past participle</th><th scope="col">Meaning</th><th scope="col">Arabic</th></tr></thead>
              <tbody>
                {filtered.map(v => (
                  <tr key={v.infinitive}>
                    <td><button type="button" className="camp-verb-link" onClick={() => open(v.infinitive)} aria-label={`${v.infinitive}: all forms`}>{v.infinitive}</button></td>
                    <td>{v.pastSimple}</td>
                    <td>{v.pastParticiple}</td>
                    <td>{v.meaning}</td>
                    <td><span lang="ar" dir="rtl" className="camp-verb-ar">{v.arabic}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
