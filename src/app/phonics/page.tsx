"use client";

import { useState } from "react";
import Link from "next/link";
import { Volume2 } from "lucide-react";
import { EntryCard, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { speak } from "@/lib/audio";
import { nextToStudy, useStudied } from "@/lib/studyVisits";

type Phoneme = { ipa: string; name: string; example: string; desc: string; type: "vowel" | "consonant" };
type MinimalPair = { a: string; b: string; ipaA: string; ipaB: string };

const PHONEMES: Phoneme[] = [
  { ipa: "iː", name: "Long E", example: "see", desc: "Tense high front vowel", type: "vowel" },
  { ipa: "ɪ", name: "Short I", example: "sit", desc: "Lax high front vowel", type: "vowel" },
  { ipa: "eɪ", name: "Long A", example: "day", desc: "Diphthong: e → ɪ glide", type: "vowel" },
  { ipa: "ɛ", name: "Short E", example: "bed", desc: "Lax mid front vowel", type: "vowel" },
  { ipa: "æ", name: "Short A", example: "cat", desc: "Lax low front vowel", type: "vowel" },
  { ipa: "ɑː", name: "Long A (broad)", example: "father", desc: "Tense low back vowel", type: "vowel" },
  { ipa: "ɒ", name: "Short O", example: "hot", desc: "Lax low back vowel (BrE)", type: "vowel" },
  { ipa: "ɔː", name: "Aw sound", example: "saw", desc: "Tense mid back vowel", type: "vowel" },
  { ipa: "oʊ", name: "Long O", example: "go", desc: "Diphthong: o → ʊ glide", type: "vowel" },
  { ipa: "ʊ", name: "Short OO", example: "put", desc: "Lax high back vowel", type: "vowel" },
  { ipa: "uː", name: "Long OO", example: "food", desc: "Tense high back vowel", type: "vowel" },
  { ipa: "ʌ", name: "Upside-down V", example: "cup", desc: "Lax mid central vowel", type: "vowel" },
  { ipa: "ɝː", name: "R-colored ER", example: "bird", desc: "Rhotic mid central vowel", type: "vowel" },
  { ipa: "ə", name: "Schwa", example: "about", desc: "Mid central reduced vowel", type: "vowel" },
  { ipa: "aɪ", name: "Long I", example: "fly", desc: "Diphthong: a → ɪ glide", type: "vowel" },
  { ipa: "aʊ", name: "Ow sound", example: "now", desc: "Diphthong: a → ʊ glide", type: "vowel" },
  { ipa: "ɔɪ", name: "Oy sound", example: "boy", desc: "Diphthong: ɔ → ɪ glide", type: "vowel" },
  { ipa: "ɪər", name: "Ear sound", example: "near", desc: "R-colored iə diphthong", type: "vowel" },
  { ipa: "eər", name: "Air sound", example: "hair", desc: "R-colored eə diphthong", type: "vowel" },
  { ipa: "ʊər", name: "Oor sound", example: "sure", desc: "R-colored ʊə diphthong", type: "vowel" },
  { ipa: "p", name: "Voiceless P", example: "pat", desc: "Bilabial plosive", type: "consonant" },
  { ipa: "b", name: "Voiced B", example: "bat", desc: "Bilabial plosive", type: "consonant" },
  { ipa: "t", name: "Voiceless T", example: "top", desc: "Alveolar plosive", type: "consonant" },
  { ipa: "d", name: "Voiced D", example: "dog", desc: "Alveolar plosive", type: "consonant" },
  { ipa: "k", name: "Voiceless K", example: "cat", desc: "Velar plosive", type: "consonant" },
  { ipa: "ɡ", name: "Voiced G", example: "go", desc: "Velar plosive", type: "consonant" },
  { ipa: "tʃ", name: "Voiceless CH", example: "church", desc: "Palato-alveolar affricate", type: "consonant" },
  { ipa: "dʒ", name: "Voiced J", example: "judge", desc: "Palato-alveolar affricate", type: "consonant" },
  { ipa: "f", name: "Voiceless F", example: "fun", desc: "Labiodental fricative", type: "consonant" },
  { ipa: "v", name: "Voiced V", example: "van", desc: "Labiodental fricative", type: "consonant" },
  { ipa: "θ", name: "Voiceless TH", example: "thin", desc: "Dental fricative", type: "consonant" },
  { ipa: "ð", name: "Voiced TH", example: "then", desc: "Dental fricative", type: "consonant" },
  { ipa: "s", name: "Voiceless S", example: "sun", desc: "Alveolar fricative", type: "consonant" },
  { ipa: "z", name: "Voiced Z", example: "zoo", desc: "Alveolar fricative", type: "consonant" },
  { ipa: "ʃ", name: "Voiceless SH", example: "ship", desc: "Palato-alveolar fricative", type: "consonant" },
  { ipa: "ʒ", name: "Voiced ZH", example: "vision", desc: "Palato-alveolar fricative", type: "consonant" },
  { ipa: "h", name: "Voiceless H", example: "hat", desc: "Glottal fricative", type: "consonant" },
  { ipa: "m", name: "M sound", example: "man", desc: "Bilabial nasal", type: "consonant" },
  { ipa: "n", name: "N sound", example: "no", desc: "Alveolar nasal", type: "consonant" },
  { ipa: "ŋ", name: "NG sound", example: "sing", desc: "Velar nasal", type: "consonant" },
  { ipa: "l", name: "L sound", example: "light", desc: "Alveolar lateral approximant", type: "consonant" },
  { ipa: "r", name: "R sound", example: "red", desc: "Post-alveolar approximant", type: "consonant" },
  { ipa: "w", name: "W sound", example: "we", desc: "Labio-velar approximant", type: "consonant" },
  { ipa: "j", name: "Y sound", example: "yes", desc: "Palatal approximant", type: "consonant" },
];

const MINIMAL_PAIRS: MinimalPair[] = [
  { a: "ship", b: "sheep", ipaA: "ʃɪp", ipaB: "ʃiːp" },
  { a: "bit", b: "beat", ipaA: "bɪt", ipaB: "biːt" },
  { a: "live", b: "leave", ipaA: "lɪv", ipaB: "liːv" },
  { a: "can", b: "can't", ipaA: "kæn", ipaB: "kɑːnt" },
  { a: "think", b: "sink", ipaA: "θɪŋk", ipaB: "sɪŋk" },
  { a: "full", b: "fool", ipaA: "fʊl", ipaB: "fuːl" },
  { a: "bed", b: "bad", ipaA: "bɛd", ipaB: "bæd" },
  { a: "cat", b: "cut", ipaA: "kæt", ipaB: "kʌt" },
];

const VOICED_PAIRS: { vless: string; vlessIpa: string; voiced: string; voicedIpa: string; vlessEx: string; voicedEx: string }[] = [
  { vless: "p", vlessIpa: "p", voiced: "b", voicedIpa: "b", vlessEx: "pat → /pæt/", voicedEx: "bat → /bæt/" },
  { vless: "t", vlessIpa: "t", voiced: "d", voicedIpa: "d", vlessEx: "top → /tɒp/", voicedEx: "dog → /dɒɡ/" },
  { vless: "k", vlessIpa: "k", voiced: "g", voicedIpa: "ɡ", vlessEx: "cat → /kæt/", voicedEx: "go → /ɡoʊ/" },
  { vless: "f", vlessIpa: "f", voiced: "v", voicedIpa: "v", vlessEx: "fan → /fæn/", voicedEx: "van → /væn/" },
  { vless: "s", vlessIpa: "s", voiced: "z", voicedIpa: "z", vlessEx: "sip → /sɪp/", voicedEx: "zip → /zɪp/" },
  { vless: "ʃ", vlessIpa: "ʃ", voiced: "ʒ", voicedIpa: "ʒ", vlessEx: "ship → /ʃɪp/", voicedEx: "measure → /ˈmɛʒər/" },
  { vless: "tʃ", vlessIpa: "tʃ", voiced: "dʒ", voicedIpa: "dʒ", vlessEx: "choke → /tʃoʊk/", voicedEx: "joke → /dʒoʊk/" },
  { vless: "θ", vlessIpa: "θ", voiced: "ð", voicedIpa: "ð", vlessEx: "thin → /θɪn/", voicedEx: "then → /ðɛn/" },
];

const VOWEL_GROUPS = {
  short: [
    { ipa: "ɪ", example: "sit", asIn: "i in sit" },
    { ipa: "ɛ", example: "bed", asIn: "e in bed" },
    { ipa: "æ", example: "cat", asIn: "a in cat" },
    { ipa: "ɒ", example: "hot", asIn: "o in hot (BrE)" },
    { ipa: "ʊ", example: "put", asIn: "oo in put" },
    { ipa: "ʌ", example: "cup", asIn: "u in cup" },
  ],
  long: [
    { ipa: "iː", example: "see", asIn: "ee in see" },
    { ipa: "uː", example: "food", asIn: "oo in food" },
    { ipa: "ɑː", example: "father", asIn: "a in father" },
    { ipa: "ɔː", example: "saw", asIn: "aw in saw" },
    { ipa: "ɝː", example: "bird", asIn: "ir in bird" },
  ],
  diphthongs: [
    { ipa: "eɪ", example: "day", asIn: "ay in day" },
    { ipa: "aɪ", example: "fly", asIn: "y in fly" },
    { ipa: "aʊ", example: "now", asIn: "ow in now" },
    { ipa: "ɔɪ", example: "boy", asIn: "oy in boy" },
    { ipa: "oʊ", example: "go", asIn: "o in go" },
    { ipa: "ɪər", example: "near", asIn: "ear in near" },
    { ipa: "eər", example: "hair", asIn: "air in hair" },
    { ipa: "ʊər", example: "sure", asIn: "oor in sure" },
  ],
};

const STRESS_RULES: { noun: string; verb: string }[] = [
  { noun: "REcord /ˈrekɔːd/", verb: "reCORD /rɪˈkɔːd/" },
  { noun: "PREsent /ˈprɛzənt/", verb: "preSENT /prɪˈzɛnt/" },
  { noun: "CONduct /ˈkɒndʌkt/", verb: "conDUCT /kənˈdʌkt/" },
  { noun: "PERmit /ˈpɜːmɪt/", verb: "perMIT /pəˈmɪt/" },
  { noun: "PROduce /ˈprɒdjuːs/", verb: "proDUCE /prəˈdjuːs/" },
  { noun: "CONtest /ˈkɒntɛst/", verb: "conTEST /kənˈtɛst/" },
  { noun: "IMport /ˈɪmpɔːt/", verb: "imPORT /ɪmˈpɔːt/" },
  { noun: "OBject /ˈɒbdʒɛkt/", verb: "obJECT /əbˈdʒɛkt/" },
];

const INTONATION: { type: string; example: string; pattern: string; meaning: string }[] = [
  { type: "Rising ↗", example: "Are you coming?", pattern: "↗ at the end", meaning: "Yes/no questions, uncertainty" },
  { type: "Falling ↘", example: "Where is it?", pattern: "↘ at the end", meaning: "Wh- questions, statements" },
  { type: "Rising ↗", example: "Really?", pattern: "↗ ↗", meaning: "Surprise, disbelief, echo question" },
  { type: "Falling ↘", example: "I don't think so.", pattern: "↘ slowly", meaning: "Certainty, finality" },
  { type: "Rise-fall ↗↘", example: "Oh, I see.", pattern: "↗ then ↘", meaning: "Surprise then realisation" },
  { type: "Fall-rise ↘↗", example: "Maybe...", pattern: "↘ then ↗", meaning: "Hesitation, politeness" },
];

const BRITISH_VS_AMERICAN: { word: string; british: string; american: string }[] = [
  { word: "dance", british: "/dɑːns/", american: "/dæns/" },
  { word: "bath", british: "/bɑːθ/", american: "/bæθ/" },
  { word: "hot", british: "/hɒt/", american: "/hɑːt/" },
  { word: "car", british: "/kɑː/", american: "/kɑːr/" },
  { word: "better", british: "/ˈbɛtə/", american: "/ˈbɛtər/" },
  { word: "schedule", british: "/ˈʃɛdjuːl/", american: "/ˈskɛdʒuːl/" },
  { word: "tomato", british: "/təˈmɑːtoʊ/", american: "/təˈmeɪtoʊ/" },
  { word: "water", british: "/ˈwɔːtə/", american: "/ˈwɔːtər/" },
  { word: "news", british: "/njuːz/", american: "/nuːz/" },
  { word: "either", british: "/ˈaɪðə/", american: "/ˈiːðər/" },
  { word: "herb", british: "/hɜːb/", american: "/ɜːrb/" },
  { word: "leisure", british: "/ˈlɛʒə/", american: "/ˈliːʒər/" },
];

const SECTIONS = [
  { id: "phonemes", label: "44 phonemes", count: PHONEMES.length },
  { id: "vowels", label: "Vowels", count: VOWEL_GROUPS.short.length + VOWEL_GROUPS.long.length + VOWEL_GROUPS.diphthongs.length },
  { id: "voicing", label: "Voiced & unvoiced", count: VOICED_PAIRS.length },
  { id: "pairs", label: "Minimal pairs", count: MINIMAL_PAIRS.length },
  { id: "stress", label: "Word stress", count: STRESS_RULES.length },
  { id: "intonation", label: "Intonation", count: INTONATION.length },
  { id: "uk-us", label: "UK vs US", count: BRITISH_VS_AMERICAN.length },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];
const say = (text: string) => speak(text, "en-US");
const Listen = ({ word }: { word: string }) => <button type="button" className="camp-vocab-listen" aria-label={`Listen to ${word}`} onClick={() => say(word)}><Volume2 size={15} aria-hidden="true" />{word}</button>;

export default function PhonicsPage() {
  const [section, setSection] = useState<SectionId>("phonemes");
  const { studied, mark, has } = useStudied("phonics");
  const choose = (id: SectionId) => { mark(id); setSection(id); };
  const done = SECTIONS.filter(s => has(s.id)).length;
  const up = nextToStudy([...SECTIONS], s => s.id, studied)!;
  const [kind, setKind] = useState<"all" | "vowel" | "consonant">("all");
  const phonemes = PHONEMES.filter(p => kind === "all" || p.type === kind);
  const current = SECTIONS.find(s => s.id === section)!;
  return (
    <VocabHubPage title="English phonics" art="mic"
      description="The sounds of English with their IPA symbols, minimal pairs to train your ear, word stress and intonation. Tap a word to hear it."
      stats={[{ label: "Phonemes", value: PHONEMES.length }, { label: "Vowels", value: PHONEMES.filter(p => p.type === "vowel").length }, { label: "Consonants", value: PHONEMES.filter(p => p.type === "consonant").length }, { label: "Topics studied", value: `${done}/${SECTIONS.length}` }]}
      progress={{ value: done, total: SECTIONS.length, label: "Phonics topics studied" }}
      next={{ kicker: up.allDone ? "Review" : done ? "Next topic" : "Start here", title: up.item.label, meta: `${up.item.count} items · tap a word to hear it`, art: "mic", onClick: () => choose(up.item.id) }}>
      <HubToolbar label="Choose a phonics topic"
        chips={{ label: "Phonics topics", value: section, onChange: choose, options: SECTIONS.map(s => ({ value: s.id, label: s.label, count: s.count })) }}
        count={{ shown: section === "phonemes" ? phonemes.length : current.count, noun: "item", active: false, onClear: () => undefined }} />

      {section === "phonemes" && <>
        <div className="camp-hub-chips" role="group" aria-label="Sound type">
          {(["all", "vowel", "consonant"] as const).map(k => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{k === "all" ? "All sounds" : k === "vowel" ? "Vowels (20)" : "Consonants (24)"}</button>)}
        </div>
        <HubGroup id="ph-phonemes" title="The 44 English phonemes" count={phonemes.length} note="24 consonants and 20 vowels">
          {phonemes.map(p => <EntryCard key={p.ipa} className="camp-vocab-sound"><b>{p.ipa}</b><span>{p.name}</span><Listen word={p.example} /><small>{p.desc}</small></EntryCard>)}
        </HubGroup>
      </>}

      {section === "vowels" && (
        <HubGroup id="ph-vowels" title="Vowels" count={current.count} note="Short, long and gliding vowels">
          {([["Short vowels", VOWEL_GROUPS.short], ["Long vowels", VOWEL_GROUPS.long], ["Diphthongs", VOWEL_GROUPS.diphthongs]] as const).map(([title, list]) => (
            <EntryCard key={title}>
              <h3>{title}</h3>
              <ul className="camp-vocab-list">{list.map(v => <li key={v.ipa}><b>{v.ipa}</b><span><Listen word={v.example} /> <small>{v.asIn}</small></span></li>)}</ul>
            </EntryCard>
          ))}
        </HubGroup>
      )}

      {section === "voicing" && (
        <HubGroup id="ph-voicing" title="Voiced and unvoiced pairs" count={VOICED_PAIRS.length} note="Touch your throat: voiced sounds vibrate.">
          {VOICED_PAIRS.map(pair => (
            <EntryCard key={pair.vless}>
              <div className="camp-vocab-pair" data-kind="voice"><span><b>{pair.vless}</b><small>unvoiced</small></span><i aria-hidden="true">⇄</i><span><b>{pair.voiced}</b><small>voiced</small></span></div>
              <p>{pair.vlessEx}</p><p>{pair.voicedEx}</p>
            </EntryCard>
          ))}
        </HubGroup>
      )}

      {section === "pairs" && (
        <HubGroup id="ph-pairs" title="Minimal pairs" count={MINIMAL_PAIRS.length} note="Words that differ by one sound. Listen to both.">
          {MINIMAL_PAIRS.map(mp => (
            <EntryCard key={mp.a}>
              <div className="camp-vocab-pair"><span><b>{mp.a}</b><small>/{mp.ipaA}/</small></span><i aria-hidden="true">vs</i><span><b>{mp.b}</b><small>/{mp.ipaB}/</small></span></div>
              <div className="camp-vocab-row"><Listen word={mp.a} /><Listen word={mp.b} /></div>
            </EntryCard>
          ))}
        </HubGroup>
      )}

      {section === "stress" && (
        <HubGroup id="ph-stress" title="Word stress" count={STRESS_RULES.length} note="Two-syllable words: nouns stress the first syllable, verbs the second.">
          {STRESS_RULES.map(s => (
            <EntryCard key={s.noun}>
              <div className="camp-vocab-uk-us"><div><small>Noun</small><b>{s.noun}</b></div><div><small>Verb</small><b>{s.verb}</b></div></div>
            </EntryCard>
          ))}
        </HubGroup>
      )}

      {section === "intonation" && (
        <HubGroup id="ph-intonation" title="Sentence rhythm and intonation" count={INTONATION.length} note="Rising and falling pitch changes the meaning.">
          {INTONATION.map((item, i) => (
            <EntryCard key={i}>
              <span className="camp-vocab-tag">{item.type}</span>
              <strong className="camp-vocab-term">{item.example}</strong>
              <p>{item.pattern} · {item.meaning}</p>
              <div><Listen word={item.example} /></div>
            </EntryCard>
          ))}
        </HubGroup>
      )}

      {section === "uk-us" && (
        <HubGroup id="ph-uk-us" title="British vs American pronunciation" count={BRITISH_VS_AMERICAN.length} note={<>Vowels, the R sound and a few consonants. More in <Link href="/british-vs-american">British vs American</Link>.</>}>
          {BRITISH_VS_AMERICAN.map(item => (
            <EntryCard key={item.word}>
              <strong className="camp-vocab-term">{item.word}</strong>
              <div className="camp-vocab-uk-us"><div><small>British</small><b className="camp-vocab-ipa">{item.british}</b></div><div><small>American</small><b className="camp-vocab-ipa">{item.american}</b></div></div>
            </EntryCard>
          ))}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
