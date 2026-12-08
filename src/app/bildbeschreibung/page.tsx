"use client";

import { useState } from "react";
import { Ar, EntryCard, HubGroup, LibraryCard, VocabHubPage } from "@/components/learn/VocabHub";
import { BILD_SECTIONS, BILD_EXAMPLE, BILD_VOCABULARY } from "@/data/bildbeschreibung";

const PHRASES = BILD_SECTIONS.reduce((n, s) => n + s.phrases.length, 0);

export default function PictureDescriptionPage() {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const section = selectedSection ? BILD_SECTIONS.find(s => s.id === selectedSection) : null;

  if (section) {
    const i = BILD_SECTIONS.indexOf(section);
    return (
      <VocabHubPage eyebrow={`Picture description · Step ${i + 1} of ${BILD_SECTIONS.length}`} title={section.title} art={section.icon}
        description={<>{section.explanation}{section.explanationAr && <Ar>{section.explanationAr}</Ar>}</>}
        stats={[{ label: "Phrases", value: section.phrases.length }, { label: "Step", value: `${i + 1} of ${BILD_SECTIONS.length}` }]}
        onBack={() => setSelectedSection(null)} backLabel="Back to overview">
        <HubGroup id="bild-phrases" title="Phrases to use" count={section.phrases.length} layout="wide">
          {section.phrases.map(p => (
            <EntryCard key={p.de}>
              <strong className="camp-vocab-term">{p.de}</strong>
              {p.en && p.en !== p.de && <p>{p.en}</p>}
              {p.ar && <Ar>{p.ar}</Ar>}
            </EntryCard>
          ))}
        </HubGroup>
        <nav className="camp-vocab-pager" aria-label="Other steps">
          <button type="button" disabled={i <= 0} onClick={() => setSelectedSection(BILD_SECTIONS[i - 1].id)}>← {i > 0 ? BILD_SECTIONS[i - 1].title : "Previous"}</button>
          <button type="button" disabled={i >= BILD_SECTIONS.length - 1} onClick={() => setSelectedSection(BILD_SECTIONS[i + 1].id)}>{i < BILD_SECTIONS.length - 1 ? BILD_SECTIONS[i + 1].title : "Next"} →</button>
        </nav>
      </VocabHubPage>
    );
  }

  return (
    <VocabHubPage title="Picture description" art="chat"
      description="Describe a photo step by step: what you see, where things are, what is happening and what you think."
      stats={[{ label: "Steps", value: BILD_SECTIONS.length }, { label: "Phrases", value: PHRASES }, { label: "Key words", value: BILD_VOCABULARY.length }]}>
      <HubGroup id="bild-steps" title="Step by step" count={BILD_SECTIONS.length}>
        {BILD_SECTIONS.map((s, i) => <LibraryCard key={s.id} art={s.icon} title={`${i + 1}. ${s.title}`} lines={[s.explanation]} meta={[`${s.phrases.length} phrases`]} onClick={() => setSelectedSection(s.id)} />)}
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
