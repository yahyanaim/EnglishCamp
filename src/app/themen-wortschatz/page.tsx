"use client";

import { useEffect, useMemo, useState } from "react";
import { Ar, EntryCard, HubEmpty, HubGroup, HubToolbar, LibraryCard, VocabHubPage } from "@/components/learn/VocabHub";
import { nextToStudy, useStudied } from "@/lib/studyVisits";
import { TOPICS as OLDER_TOPICS } from "@/data/themen-wortschatz";
import { topicLevel } from "@/data/topic-levels";
import { SpeakerButton } from "@/components/ui/SpeakerButton";
import { VOCAB_LESSONS, isVocabLesson } from "@/data/vocabulary-lessons";
import { useApproved } from "@/lib/reviewGate";
import { VocabLessonIntro, VocabLessonPractice } from "@/components/learn/VocabLessonSections";

const LEVELS = ["A1", "A2", "B1", "B2"] as const;
type LevelFilter = "all" | (typeof LEVELS)[number];
const matches = (w: (typeof OLDER_TOPICS)[number]["words"][number], q: string) => w.word.toLowerCase().includes(q) || w.definition.toLowerCase().includes(q) || w.arabic.includes(q);

export default function ThemenWortschatzPage() {
  const approved = useApproved();
  // Full lessons (A1–B1) first, in level order; a lesson waiting for review stays hidden until it is approved.
  const TOPICS = useMemo(() => [...VOCAB_LESSONS.filter(approved), ...OLDER_TOPICS].sort((a, b) => LEVELS.indexOf(topicLevel(a.id) as never) - LEVELS.indexOf(topicLevel(b.id) as never)), [approved]);
  const WORDS = TOPICS.reduce((n, t) => n + t.words.length, 0);
  const [level, setLevel] = useState<LevelFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [wordSearch, setWordSearch] = useState("");
  const { studied, mark, has } = useStudied("topic-vocabulary");
  const q = search.trim().toLowerCase();

  const filteredTopics = useMemo(() => TOPICS.filter(t => (level === "all" || topicLevel(t.id) === level) && (!q || t.label.toLowerCase().includes(q) || t.words.some(w => matches(w, q)))), [q, level, TOPICS]);
  const hit = useMemo(() => {
    if (!q) return null;
    for (const t of TOPICS) { const w = t.words.find(x => matches(x, q)); if (w) return { topic: t, word: w }; }
    return null;
  }, [q, TOPICS]);
  const open = (topicId: string) => { mark(topicId); setSelectedTopic(topicId); setWordSearch(""); };
  // Study-plan sessions open a topic directly: /topic-vocabulary?topic=travel
  useEffect(() => { const id = new URLSearchParams(window.location.search).get("topic"); if (id && TOPICS.some(t => t.id === id)) { mark(id); setSelectedTopic(id); } }, [mark, TOPICS]);
  const doneTopics = TOPICS.filter(t => has(t.id));
  const wordsLearned = doneTopics.reduce((n, t) => n + t.words.length, 0);
  const progress = { value: doneTopics.length, total: TOPICS.length, label: "Topics studied" };
  const topic = selectedTopic ? TOPICS.find(t => t.id === selectedTopic) : null;

  if (topic) {
    const wq = wordSearch.trim().toLowerCase(), words = topic.words.filter(w => !wq || matches(w, wq));
    const at = TOPICS.indexOf(topic), after = TOPICS[at + 1];
    return (
      <VocabHubPage eyebrow={`Topic vocabulary · ${topicLevel(topic.id)}`} title={topic.label} art={topic.icon}
        description={isVocabLesson(topic) ? `${topic.words.length} words, ${topic.collocations.length} useful phrases and practice for talking about ${topic.label.toLowerCase()}.` : `${topic.words.length} words for talking about ${topic.label.toLowerCase()}, each with a definition, an example and the Arabic.`}
        stats={[{ label: "Words", value: topic.words.length }, { label: "Word types", value: new Set(topic.words.map(w => w.pos)).size }, { label: "Topic", value: `${at + 1}/${TOPICS.length}` }, { label: "Topics studied", value: doneTopics.length }]}
        progress={progress}
        next={after ? { kicker: "Next topic", title: after.label, meta: `${topicLevel(after.id)} · ${after.words.length} words`, art: after.icon, onClick: () => open(after.id) } : { kicker: "Done", title: "Back to all topics", art: "book", onClick: () => setSelectedTopic(null) }}
        onBack={() => setSelectedTopic(null)} backLabel="Back to all topics">
        {isVocabLesson(topic) && <VocabLessonIntro lesson={topic} />}
        <HubToolbar label="Find a word in this topic"
          search={{ value: wordSearch, onChange: setWordSearch, placeholder: `Search ${topic.label.toLowerCase()} words…`, label: `Search ${topic.label} words` }}
          count={{ shown: words.length, noun: "word", active: !!wordSearch, onClear: () => setWordSearch("") }} />
        {words.length === 0 ? <HubEmpty onClear={() => setWordSearch("")}>No word matches.</HubEmpty> : (
          <HubGroup id="topic-words" title="Words" count={words.length}>
            {words.map(w => (
              <EntryCard key={w.word}>
                <div className="camp-vocab-row"><strong className="camp-vocab-term">{w.word}</strong><span className="camp-vocab-pos">{w.pos}</span>{isVocabLesson(topic) && <SpeakerButton text={w.word} />}</div>
                <p>{w.definition}</p>
                <p className="camp-vocab-example">&ldquo;{w.example}&rdquo;{isVocabLesson(topic) && <> <SpeakerButton text={w.example} /></>}</p>
                <Ar>{w.arabic}</Ar>
              </EntryCard>
            ))}
          </HubGroup>
        )}
        {isVocabLesson(topic) && <VocabLessonPractice lesson={topic} />}
      </VocabHubPage>
    );
  }

  const up = nextToStudy(TOPICS, t => t.id, studied)!;
  return (
    <VocabHubPage title="Topic vocabulary" art="book"
      description="Learn words in groups that belong together, then use them in context."
      stats={[{ label: "Topics", value: TOPICS.length }, { label: "Words", value: WORDS }, { label: "Topics studied", value: doneTopics.length }, { label: "Words seen", value: wordsLearned }]}
      progress={progress}
      next={{ kicker: up.allDone ? "Review" : doneTopics.length ? "Next topic" : "Start here", title: up.item.label, meta: `${up.item.words.length} words`, art: up.item.icon, onClick: () => open(up.item.id) }}>
      <HubToolbar label="Find a topic"
        search={{ value: search, onChange: setSearch, placeholder: "Search topics or any word…", label: "Search topic vocabulary" }}
        chips={{ label: "Level", value: level, onChange: setLevel, options: [{ value: "all", label: "All" }, ...LEVELS.map(l => ({ value: l, label: l, count: TOPICS.filter(t => topicLevel(t.id) === l).length }))] }}
        count={{ shown: filteredTopics.length, noun: "topic", active: !!search || level !== "all", onClear: () => { setSearch(""); setLevel("all"); } }} />
      {hit && (
        <p className="camp-vocab-hit" role="note"><small>Found</small><strong>{hit.word.word}</strong><span>{hit.word.definition}</span>
          <button type="button" onClick={() => open(hit.topic.id)}>Open {hit.topic.label}</button></p>
      )}
      {filteredTopics.length === 0 ? <HubEmpty onClear={() => setSearch("")}>No topic matches.</HubEmpty> : (
        <HubGroup id="topics" title="Topics" count={filteredTopics.length}>
          {filteredTopics.map(t => <LibraryCard key={t.id} art={t.icon} title={t.label} lines={[t.words.slice(0, 4).map(w => w.word).join(" · ")]} meta={[topicLevel(t.id), `${t.words.length} words`]} done={has(t.id)} onClick={() => open(t.id)} />)}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}
