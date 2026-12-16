"use client";
import { PracticeShell } from "@/components/learn/PracticeShell";
import { useState, useMemo } from "react";
import { SpeakerButton } from "@/components/ui/SpeakerButton";
import { VERBS, type VerbConjugation } from "@/data/conjugaise";
import { Search } from "lucide-react";

const PRONOUNS = ["I", "you", "he / she / it", "we", "they"] as const;

type TenseKey = "present" | "past" | "presentContinuous" | "presentPerfect" | "future" | "conditional";

const TENSES: { key: TenseKey; label: string; desc: string }[] = [
  { key: "present", label: "Present Simple", desc: "Habits, facts, and general truths" },
  { key: "past", label: "Past Simple", desc: "Completed actions in the past" },
  { key: "presentContinuous", label: "Present Continuous", desc: "Actions happening now or temporary situations" },
  { key: "presentPerfect", label: "Present Perfect", desc: "Past actions with relevance to the present" },
  { key: "future", label: "Future Simple", desc: "Future predictions and spontaneous decisions" },
  { key: "conditional", label: "Conditional (would)", desc: "Hypothetical situations and polite requests" },
];

function getTenseForms(verb: VerbConjugation, tenseKey: TenseKey): Record<string, string> {
  const inf = verb.infinitive;
  const pp = verb.pastParticiple || `${inf}ed`;
  const ing = verb.presentParticiple || `${inf}ing`;

  switch (tenseKey) {
    case "present":
      if (Array.isArray(verb.present)) {
        return {
          "I": verb.present[0] || inf,
          "you": verb.present[1] || inf,
          "he / she / it": verb.present[2] || verb.thirdPerson || `${inf}s`,
          "we": verb.present[3] || inf,
          "they": verb.present[4] || inf,
        };
      }
      return {
        "I": inf,
        "you": inf,
        "he / she / it": verb.thirdPerson || `${inf}s`,
        "we": inf,
        "they": inf,
      };

    case "past":
      if (inf === "be") {
        return { "I": "was", "you": "were", "he / she / it": "was", "we": "were", "they": "were" };
      }
      const pastForm = verb.past || `${inf}ed`;
      return {
        "I": pastForm,
        "you": pastForm,
        "he / she / it": pastForm,
        "we": pastForm,
        "they": pastForm,
      };

    case "presentContinuous":
      if (inf === "be") {
        return { "I": "am being", "you": "are being", "he / she / it": "is being", "we": "are being", "they": "are being" };
      }
      return {
        "I": `am ${ing}`,
        "you": `are ${ing}`,
        "he / she / it": `is ${ing}`,
        "we": `are ${ing}`,
        "they": `are ${ing}`,
      };

    case "presentPerfect":
      return {
        "I": `have ${pp}`,
        "you": `have ${pp}`,
        "he / she / it": `has ${pp}`,
        "we": `have ${pp}`,
        "they": `have ${pp}`,
      };

    case "future":
      return {
        "I": `will ${inf}`,
        "you": `will ${inf}`,
        "he / she / it": `will ${inf}`,
        "we": `will ${inf}`,
        "they": `will ${inf}`,
      };

    case "conditional":
      return {
        "I": `would ${inf}`,
        "you": `would ${inf}`,
        "he / she / it": `would ${inf}`,
        "we": `would ${inf}`,
        "they": `would ${inf}`,
      };
  }
}

export function VerbExplorer() {
  const [selectedVerb, setSelectedVerb] = useState<VerbConjugation>(VERBS[0]);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return VERBS;
    return VERBS.filter(
      (v) =>
        v.infinitive.toLowerCase().includes(q) ||
        v.english.toLowerCase().includes(q) ||
        (v.arabic && v.arabic.includes(q))
    );
  }, [search]);

  const activeVerb = filtered.find((v) => v.infinitive === selectedVerb.infinitive) || filtered[0] || VERBS[0];

  const parts = [["Past simple", activeVerb.past], ["Past participle", activeVerb.pastParticiple], ["He / she / it", activeVerb.thirdPerson], ["-ing form", activeVerb.presentParticiple]];
  return <PracticeShell title="Verb explorer" heading="Look up any verb in every tense" surface="intro"
    above={<p className="camp-practice-intro">{VERBS.length} verbs · choose one to see all its forms.</p>}>
    <div className="camp-verbx">
      <div className="camp-verbx-list">
        <label className="camp-verbx-search"><Search size={15} aria-hidden="true" /><span className="sr-only">Search verbs</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search verbs" /></label>
        <p className="camp-verbx-count">{filtered.length === VERBS.length ? "Scroll the list for all verbs" : filtered.length ? `${filtered.length} found` : "No verb found. Try another word."}</p>
        <ul aria-label="Verbs">{filtered.map(v => <li key={v.infinitive}>
          <button type="button" aria-pressed={activeVerb.infinitive === v.infinitive} onClick={() => setSelectedVerb(v)}>
            <strong>{v.infinitive}</strong><span lang={v.arabic ? "ar" : "en"} dir={v.arabic ? "rtl" : "ltr"} className={v.arabic ? "font-arabic" : undefined}>{v.arabic || v.english}</span>
          </button></li>)}</ul>
      </div>
      <div className="camp-verbx-main">
        <div className="camp-reading-passage">
          <div className="camp-verbx-title"><h3>{activeVerb.infinitive}</h3><SpeakerButton text={activeVerb.infinitive} />
            <span className="camp-verbx-tag">{["be", "have", "do"].includes(activeVerb.infinitive) ? "Auxiliary" : "Verb"}</span></div>
          <p className="camp-verbx-meaning">Meaning: <strong>{activeVerb.english}</strong>{activeVerb.arabic && <> · <span className="font-arabic" lang="ar" dir="rtl">{activeVerb.arabic}</span></>}</p>
          <dl className="camp-verbx-parts">{parts.map(([label, form]) => <div key={label}><dt>{label}</dt><dd>{form}</dd></div>)}</dl>
        </div>
        {TENSES.map(tense => {
          const forms = getTenseForms(activeVerb, tense.key);
          return <section key={tense.key} className="camp-verbx-tense" aria-labelledby={`tense-${tense.key}`}>
            <div className="camp-verbx-tense-head"><h3 id={`tense-${tense.key}`}>{tense.label}</h3><span>{tense.desc}</span></div>
            <dl>{PRONOUNS.map(p => <div key={p}><dt>{p}</dt><dd>{forms[p]}</dd></div>)}</dl>
          </section>;
        })}
        {activeVerb.examples && activeVerb.examples.length > 0 && <div className="camp-reading-passage">
          <h3 className="camp-verbx-examples-title">Example sentences</h3>
          <ul className="camp-verbx-examples">{activeVerb.examples.map((ex, i) => <li key={i}><span>{ex.en}</span>{ex.ar && <span className="font-arabic" lang="ar" dir="rtl">{ex.ar}</span>}</li>)}</ul>
        </div>}
      </div>
    </div>
  </PracticeShell>;
}
