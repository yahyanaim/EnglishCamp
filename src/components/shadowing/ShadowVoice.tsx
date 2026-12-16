"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Square, SkipBack, SkipForward, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { SelectField } from "@/components/ui/shadcn/select-field";
import { LearningArt } from "@/components/brand/LearningArt";
import { playNaturalText, stopNaturalSpeech, type SpeechState } from "@/lib/naturalSpeech";
import type { ShadowLesson } from "@/data/shadowing";

/**
 * The player for `kind: "voice"` shadowing lessons: an original EnglishCamp text read line by line by the Microsoft
 * voice. It follows the spec's five steps: listen once, read with the voice, shadow line by line, shadow the whole text,
 * then record and compare (the recorder sits under the practice panel).
 */
export function ShadowVoice({ lesson, active, onLine }: { lesson: ShadowLesson; active: number; onLine: (index: number) => void }) {
  const [state, setState] = useState<SpeechState>("stopped");
  const [whole, setWhole] = useState(false);
  const [rate, setRate] = useState(0.9);
  const run = useRef(0);
  const busy = state === "playing" || state === "loading";
  useEffect(() => () => { run.current++; stopNaturalSpeech(); }, [lesson.id]);

  function stop() { run.current++; setWhole(false); stopNaturalSpeech(); setState("stopped"); }
  function playOne(index: number) { stop(); onLine(index); void playNaturalText(lesson.lines[index].text, { rate, onState: setState }).catch(() => setState("error")); }
  /** Plays every line from the current one, with a short pause between lines so the learner can shadow. */
  async function playAll() {
    if (whole) return stop();
    const id = ++run.current; setWhole(true);
    for (let i = active; i < lesson.lines.length; i++) {
      if (run.current !== id) return;
      onLine(i);
      try { await new Promise<void>((resolve, reject) => { void playNaturalText(lesson.lines[i].text, { rate, onState: s => { setState(s); if (s === "stopped") resolve(); if (s === "error") reject(new Error("audio")); } }).catch(reject); }); }
      catch { if (run.current === id) { setWhole(false); setState("error"); } return; }
      if (run.current !== id) return;
      await new Promise(r => setTimeout(r, 900));
    }
    if (run.current === id) setWhole(false);
  }

  return (
    <section className="camp-shadow-voice" aria-label="Listen to the text">
      <div className="camp-shadow-voice-head">
        <LearningArt name="mic" size={28} />
        <div><strong>Original text · Microsoft voice</strong><small>Listen once, read along, then shadow each line and the whole text.</small></div>
      </div>
      <ol className="camp-shadow-voice-lines">
        {lesson.lines.map((l, i) => (
          <li key={i} data-active={i === active || undefined}>
            <button type="button" onClick={() => playOne(i)} aria-current={i === active ? "true" : undefined}>
              {l.speaker && <b>{l.speaker}: </b>}{l.text}
            </button>
          </li>
        ))}
      </ol>
      <div className="camp-shadow-playbar" role="group" aria-label="Playback controls">
        <Button className="camp-shadow-transport" variant="outline" aria-label="Previous line" disabled={active === 0} onClick={() => playOne(active - 1)}><SkipBack size={20} /><small>←</small></Button>
        <Button className="camp-shadow-transport" variant="outline" aria-label="Replay line" onClick={() => playOne(active)}><RotateCcw size={20} /><small>R</small></Button>
        <Button className="camp-shadow-transport camp-shadow-transport-primary" onClick={() => void playAll()} aria-label={whole ? "Stop the text" : "Play all lines from this one"}>{whole ? <Square size={20} /> : state === "loading" ? <Loader2 size={20} className="animate-spin" /> : <Play size={23} />}<small>{whole ? "Stop" : "All"}</small></Button>
        <Button className="camp-shadow-transport camp-shadow-transport-next" variant="outline" aria-label="Next line" disabled={active >= lesson.lines.length - 1} onClick={() => playOne(active + 1)}><SkipForward size={20} /><small>→</small></Button>
        <span className="shadow-control-divider" />
        <SelectField aria-label="Voice speed" value={rate} onValueChange={value => { stop(); setRate(Number(value)); }}><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1">1×</option></SelectField>
        {busy && !whole && <span className="camp-shadow-time" aria-live="polite">Playing line {active + 1}</span>}
      </div>
      {state === "error" && <p role="alert" className="camp-shadow-error">The Microsoft audio could not load. Please try again.</p>}
    </section>
  );
}
