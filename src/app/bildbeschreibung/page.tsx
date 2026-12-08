"use client";

import { useState } from "react";
import { Ar, EntryCard, HubGroup, LibraryCard, VocabHubPage } from "@/components/learn/VocabHub";
import { BILD_SECTIONS, BILD_EXAMPLE, BILD_VOCABULARY } from "@/data/bildbeschreibung";
import { nextToStudy, useStudied } from "@/lib/studyVisits";

const PHRASES = BILD_SECTIONS.reduce((n, s) => n + s.phrases.length, 0);

export default function PictureDescriptionPage() {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const { studied, mark, has } = useStudied("picture-description");
  const open = (id: string) => { mark(id); setSelectedSection(id); };
  const done = BILD_SECTIONS.filter(s => has(s.id)).length;
  const progress = { value: done, total: BILD_SECTIONS.length, label: "Steps studied" };
  const section = selectedSection ? BILD_SECTIONS.find(s => s.id === selectedSection) : null;

  if (section) {
    const i = BILD_SECTIONS.indexOf(section);
    return (
      <VocabHubPage eyebrow={`Picture description · Step ${i + 1} of ${BILD_SECTIONS.length}`} title={section.title} art={section.icon}
        description={<>{section.explanation}{section.explanationAr && <Ar>{section.explanationAr}</Ar>}</>}
        stats={[{ label: "Step", value: `${i + 1}/${BILD_SECTIONS.length}` }, { label: "Phrases", value: section.phrases.length }, { label: "Studied", value: done }, { label: "Left", value: BILD_SECTIONS.length - done }]}
        progress={progress}
        next={BILD_SECTIONS[i + 1] ? { kicker: "Next step", title: BILD_SECTIONS[i + 1].title, meta: `${BILD_SECTIONS[i + 1].phrases.length} phrases`, art: BILD_SECTIONS[i + 1].icon, onClick: () => open(BILD_SECTIONS[i + 1].id) } : { kicker: "Done", title: "Read the complete example", art: "chat", onClick: () => setSelectedSection(null) }}
        onBack={() => setSelectedSection(null)} backLabel="Back to overview">
        <HubGroup id="bild-phrases" title="Phrases to use" count={section.phrases.length}>
          {section.phrases.map(p => (
            <EntryCard key={p.de}>
              <strong className="camp-vocab-term">{p.de}</strong>
              {p.en && p.en !== p.de && <p>{p.en}</p>}
              {p.ar && <Ar>{p.ar}</Ar>}
            </EntryCard>
          ))}
        </HubGroup>
        <nav className="camp-vocab-pager" aria-label="Other steps">
          <button type="button" disabled={i <= 0} onClick={() => open(BILD_SECTIONS[i - 1].id)}>← {i > 0 ? BILD_SECTIONS[i - 1].title : "Previous"}</button>
          <button type="button" disabled={i >= BILD_SECTIONS.length - 1} onClick={() => open(BILD_SECTIONS[i + 1].id)}>{i < BILD_SECTIONS.length - 1 ? BILD_SECTIONS[i + 1].title : "Next"} →</button>
        </nav>
      </VocabHubPage>
    );
  }

  return (
    <VocabHubPage title="Picture description" art="chat"
      description="Describe a photo step by step: what you see, where things are, what is happening and what you think."
      stats={[{ label: "Steps", value: BILD_SECTIONS.length }, { label: "Phrases", value: PHRASES }, { label: "Key words", value: BILD_VOCABULARY.length }, { label: "Studied", value: `${done}/${BILD_SECTIONS.length}` }]}
      progress={progress}
      next={(() => { const up = nextToStudy(BILD_SECTIONS, s => s.id, studied)!; return { kicker: up.allDone ? "Review" : done ? "Next step" : "Start here", title: `${BILD_SECTIONS.indexOf(up.item) + 1}. ${up.item.title}`, meta: `${up.item.phrases.length} phrases`, art: up.item.icon, onClick: () => open(up.item.id) }; })()}>
      <HubGroup id="bild-steps" title="Step by step" count={BILD_SECTIONS.length}>
        {BILD_SECTIONS.map((s, i) => <LibraryCard key={s.id} art={s.icon} title={`${i + 1}. ${s.title}`} lines={[s.explanation]} meta={[`${s.phrases.length} phrases`]} done={has(s.id)} onClick={() => open(s.id)} />)}
      </HubGroup>
      <section className="camp-vocab-panel" aria-labelledby="bild-example">
        <h2 id="bild-example">Complete example · {BILD_EXAMPLE.title}</h2>
        <p style={{ whiteSpace: "pre-line" }}>{BILD_EXAMPLE.description}</p>
        {BILD_EXAMPLE.descriptionAr && <Ar>{BILD_EXAMPLE.descriptionAr}</Ar>}
      </section>
      <HubGroup id="bild-vocab" title="Useful vocabulary" count={BILD_VOCABULARY.length}>
        {BILD_VOCABULARY.map(v => (
          <EntryCard key={v.de} tone="accent">
            <div className="camp-vocab-row"><strong className="camp-vocab-term">{v.de}</strong>{v.en && v.en !== v.de && <span>{v.en}</span>}</div>
            {v.ar && <Ar>{v.ar}</Ar>}
          </EntryCard>
        ))}
      </HubGroup>
    </VocabHubPage>
  );
}
