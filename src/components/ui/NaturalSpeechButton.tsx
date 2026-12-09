"use client";
import { useEffect, useState } from "react";
import { Volume2, Square, Loader2 } from "lucide-react";
import { Button } from "./shadcn/button";
import { playNaturalClip, playNaturalText, speechKey, stopNaturalSpeech, type SpeechState } from "@/lib/naturalSpeech";

/** Plays a recorded clip; when a line has no recording yet (newer lessons), `text` is spoken by the same Microsoft voice. */
export function NaturalSpeechButton({ src, text, label = "Listen", onBeforePlay }: { src?: string; text?: string; label?: string; onBeforePlay?: () => void }) {
  const [state, setState] = useState<SpeechState>("stopped");
  const owner = src ?? (text ? "speech:" + speechKey(text) : "");
  useEffect(() => () => { if (owner) stopNaturalSpeech(owner); }, [owner]);
  if (!src && !text) return null;
  return <span className="camp-speech-control"><Button variant="ghost" size="sm" aria-label={state === "playing" ? "Stop audio" : label} onClick={() => {
    if (state === "playing" || state === "loading") { stopNaturalSpeech(); return; }
    onBeforePlay?.(); void (src ? playNaturalClip(src, { onState: setState }) : playNaturalText(text!, { onState: setState })).catch(() => {});
  }}>{state === "loading" ? <Loader2 size={15} className="animate-spin" /> : state === "playing" ? <Square size={14} /> : <Volume2 size={15} />}{state === "playing" ? "Stop" : label}</Button>{state === "error" && <small role="alert">Audio could not load. Try again.</small>}</span>;
}
