"use client";

import { useMemo, useState } from "react";
import { Ar, EntryCard, HubEmpty, HubGroup, HubToolbar, LibraryCard, VocabHubPage } from "@/components/learn/VocabHub";
import { TOPICS } from "@/data/themen-wortschatz";

const WORDS = TOPICS.reduce((n, t) => n + t.words.length, 0);
const matches = (w: (typeof TOPICS)[number]["words"][number], q: string) => w.word.toLowerCase().includes(q) || w.definition.toLowerCase().includes(q) || w.arabic.includes(q);

export default function ThemenWortschatzPage() {
  const [search, setSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [wordSearch, setWordSearch] = useState("");
  const q = search.trim().toLowerCase();

  const filteredTopics = useMemo(() => !q ? TOPICS : TOPICS.filter(t => t.label.toLowerCase().includes(q) || t.words.some(w => matches(w, q))), [q]);
  const hit = useMemo(() => {
    if (!q) return null;
    for (const t of TOPICS) { const w = t.words.find(x => matches(x, q)); if (w) return { topic: t, word: w }; }
    return null;
  }, [q]);
  const topic = selectedTopic ? TOPICS.find(t => t.id === selectedTopic) : null;

  if (topic) {
    const wq = wordSearch.trim().toLowerCase(), words = topic.words.filter(w => !wq || matches(w, wq));
    return (
      <VocabHubPage eyebrow="Topic vocabulary" title={topic.label} art={topic.icon}
        description={`${topic.words.length} words for talking about ${topic.label.toLowerCase()}, each with a definition, an example and the Arabic.`}
        stats={[{ label: "Words", value: topic.words.length }, { label: "Word types", value: new Set(topic.words.map(w => w.pos)).size }]}
        onBack={() => { setSelectedTopic(null); setWordSearch(""); }} backLabel="Back to all topics">
        <HubToolbar label="Find a word in this topic"
          search={{ value: wordSearch, onChange: setWordSearch, placeholder: `Search ${topic.label.toLowerCase()} words…`, label: `Search ${topic.label} words` }}
          count={{ shown: words.length, noun: "word", active: !!wordSearch, onClear: () => setWordSearch("") }} />
        {words.length === 0 ? <HubEmpty onClear={() => setWordSearch("")}>No word matches.</HubEmpty> : (
          <HubGroup id="topic-words" title="Words" count={words.length} layout="wide">
            {words.map(w => (
              <EntryCard key={w.word}>
                <div className="camp-vocab-row"><strong className="camp-vocab-term">{w.word}</strong><span className="camp-vocab-pos">{w.pos}</span></div>
                <p>{w.definition}</p>
                <p className="camp-vocab-example">&ldquo;{w.example}&rdquo;</p>
                <Ar>{w.arabic}</Ar>
              </EntryCard>
            ))}
          </HubGroup>
        )}
      </VocabHubPage>
    );
  }

  return (
    <VocabHubPage title="Topic vocabulary" art="book"
      description="Learn words in groups that belong together, then use them in context."
      stats={[{ label: "Topics", value: TOPICS.length }, { label: "Words", value: WORDS }, { label: "Per topic", value: `≈ ${Math.round(WORDS / TOPICS.length)}` }]}>
      <HubToolbar label="Find a topic"
        search={{ value: search, onChange: setSearch, placeholder: "Search topics or any word…", label: "Search topic vocabulary" }}
        count={{ shown: filteredTopics.length, noun: "topic", active: !!search, onClear: () => setSearch("") }} />
      {hit && (
        <p className="camp-vocab-hit" role="note"><small>Found</small><strong>{hit.word.word}</strong><span>{hit.word.definition}</span>
          <button type="button" onClick={() => setSelectedTopic(hit.topic.id)}>Open {hit.topic.label}</button></p>
      )}
      {filteredTopics.length === 0 ? <HubEmpty onClear={() => setSearch("")}>No topic matches.</HubEmpty> : (
        <HubGroup id="topics" title="Topics" count={filteredTopics.length}>
          {filteredTopics.map(t => <LibraryCard key={t.id} art={t.icon} title={t.label} lines={[t.words.slice(0, 4).map(w => w.word).join(" · ")]} meta={[`${t.words.length} words`]} onClick={() => setSelectedTopic(t.id)} />)}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
