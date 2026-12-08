"use client";
import { useState } from "react";
import Link from "next/link";
import { Volume2 } from "lucide-react";
import { Ar, EntryCard, HubGroup, HubToolbar, VocabHubPage } from "@/components/learn/VocabHub";
import { speak } from "@/lib/audio";
import { PRONUNCIATION_GUIDE, type PronunciationSound } from "@/data/pronunciation";
import { PronunciationLab } from "@/components/speaking/PronunciationLab";

const SOUNDS = PRONUNCIATION_GUIDE.reduce((n, s) => n + s.sounds.length, 0);

export default function PronunciationPage() {
  const [activeSection, setActiveSection] = useState<string>(PRONUNCIATION_GUIDE[0]?.id ?? "");
  const section = PRONUNCIATION_GUIDE.find(s => s.id === activeSection);
  const handleSpeak = (text: string) => speak(text, "en-US");

  return (
    <VocabHubPage title="Pronunciation guide" art="mic"
      description={<>Record yourself, compare sounds and practise clear speech. For British and American differences, see <Link href="/british-vs-american">British vs American</Link>.</>}
      stats={[{ label: "Topics", value: PRONUNCIATION_GUIDE.length }, { label: "Sounds and patterns", value: SOUNDS }]}>
      <PronunciationLab />
      <HubToolbar label="Choose a pronunciation topic"
        chips={{ label: "Pronunciation topics", value: activeSection, onChange: setActiveSection, options: PRONUNCIATION_GUIDE.map(s => ({ value: s.id, label: s.title, count: s.sounds.length })) }}
        count={{ shown: section?.sounds.length ?? 0, noun: "item", active: false, onClear: () => undefined }} />
      {section && (
        <HubGroup id={`pron-${section.id}`} title={section.title} count={section.sounds.length} note={section.description} layout="wide">
          {section.sounds.map(sound => <SoundCard key={sound.symbol} sound={sound} onSpeak={handleSpeak} />)}
        </HubGroup>
      )}
    </VocabHubPage>
  );
}

function SoundCard({ sound, onSpeak }: { sound: PronunciationSound; onSpeak: (text: string) => void }) {
  const word = sound.example.split(",")[0].trim();
  return (
    <EntryCard>
      <div className="camp-vocab-row"><strong className="camp-vocab-term camp-vocab-ipa">/{sound.symbol}/</strong>
        <button type="button" className="camp-vocab-listen" aria-label={`Listen to ${word}`} onClick={() => onSpeak(word)}><Volume2 size={15} aria-hidden="true" />{word}</button></div>
      <p>{sound.audioDescription}</p>
      <p className="camp-vocab-example">{sound.example}</p>
      {sound.arabic && <Ar>{sound.arabic}</Ar>}
    </EntryCard>
  );
}
