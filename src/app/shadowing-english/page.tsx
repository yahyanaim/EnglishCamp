"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { Button } from "@/components/ui/shadcn/button";
import { SelectField } from "@/components/ui/shadcn/select-field";
import { SpeakerButton } from "@/components/ui/SpeakerButton";
import { LearningArt } from "@/components/brand/LearningArt";
import { ShadowLessonCard } from "@/components/shadowing/ShadowLessonCard";
import { shadowClipBounds } from "@/lib/shadowTimeline";
import type { ShadowVideoHandle } from "@/components/shadowing/ShadowVideo";
import { ShadowVideo } from "@/components/shadowing/ShadowVideo";
import { ShadowVoice } from "@/components/shadowing/ShadowVoice";
import { ShadowRecorder } from "@/components/shadowing/ShadowRecorder";
import { ShadowPracticeProgress } from '@/components/shadowing/ShadowPracticeProgress';
import { SessionEntry } from "@/components/session/SessionEntry";
import { useSessionProfile } from "@/components/session/SessionProvider";
import { playNaturalText, stopNaturalSpeech, type SpeechState } from "@/lib/naturalSpeech";
import { useApproved } from "@/lib/reviewGate";
import { SHADOW_LESSONS, SHADOW_LEVELS, normalizeDictation, shadowTimedCues, shadowChannel, type ShadowLevel } from "@/data/shadowing";
import { useProgress } from "@/store/useProgress";
import { NumberSeal } from "@/components/ui/NumberSeal";
import { shadowPracticeProgress } from "@/lib/shadowProgress";
import { logMistake } from "@/lib/mistakes";
import { SkipBack, SkipForward, RotateCcw, Play, Square, Loader2, Eye, Languages, Pencil, Video, ShieldCheck } from "lucide-react";

export default function ShadowingPage() {
  // New lessons marked `review: true` appear once the owner approves them in Admin › Content.
  const approved = useApproved();
  const LESSONS = useMemo(() => SHADOW_LESSONS.filter(approved), [approved]);
  const [lessonId,setLessonId] = useState(SHADOW_LESSONS[0].id);
  const [mode, setMode] = useState<"read" | "spell">("read");
  const [levelFilter, setLevelFilter] = useState<ShadowLevel | "all">("all");
  const doneMap = useProgress(s => s.exercisesDone);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Study-plan sessions open one lesson directly: /shadowing-english?lesson=<id>.
  useEffect(() => { const id = new URLSearchParams(window.location.search).get("lesson"); if (id && LESSONS.some(l => l.id === id)) setLessonId(id); }, [LESSONS]);
  const libraryLessons = LESSONS.filter(item => levelFilter === "all" || item.level === levelFilter);
  const [spelling, setSpelling] = useState(false);
  const videoRef=useRef<ShadowVideoHandle>(null);
  const [videoGap,setVideoGap]=useState(false);
  const { profile } = useSessionProfile();
  const [active, setActive] = useState(0), [arabic, setArabic] = useState(false);
  const [answer, setAnswer] = useState(""), [checked, setChecked] = useState(false), [word, setWord] = useState("");
  const [speech, setSpeech] = useState<SpeechState>("stopped"), [rate, setRate] = useState(1);
  const lesson = LESSONS.find(item => item.id === lessonId) ?? LESSONS[0];
  const lessonProgress = shadowPracticeProgress(lesson, mounted ? doneMap : {});
  const line = lesson.lines[active] || lesson.lines[0];
  const cues=shadowTimedCues(lesson),bounds={start:lesson.clipStart??shadowClipBounds(cues,lesson.duration).start,end:lesson.clipEnd??shadowClipBounds(cues,lesson.duration).end};
  const busy = speech === "playing" || speech === "loading";
  const correct = normalizeDictation(answer) === normalizeDictation(line.text);
  // A line change stops the model voice, except in a voice lesson: there the voice player moves the line itself
  // while it reads (Play all), and stopping here would cancel each line as it starts.
  const voiceLesson = lesson.kind === "voice";
  useEffect(() => () => { if (!voiceLesson) stopNaturalSpeech(); }, [lessonId, active, voiceLesson]);
  useEffect(() => () => stopNaturalSpeech(), [lessonId]);
  function chooseLine(index: number) { stopNaturalSpeech(); setActive(index); setAnswer(""); setChecked(false); setWord(""); setVideoGap(false); videoRef.current?.selectLine(index); }
  function syncLine(index:number,playing:boolean){setVideoGap(playing&&index<0);if(index>=0&&index!==active&&(playing||cues.some(cue=>cue.line===active))){setActive(index);setAnswer("");setChecked(false);setWord("");}}
  function chooseLesson(id: string) { stopNaturalSpeech(); setLessonId(id); setActive(0); setAnswer(""); setChecked(false); setWord(""); setVideoGap(false); }
  function playLine(replay = false) {
    if (busy && !replay) { stopNaturalSpeech(); return; }
    if (replay) stopNaturalSpeech();
    void playNaturalText(line.text, { rate, onState: setSpeech }).catch(() => {});
  }
  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('[role="dialog"]')) return;
      const target = event.target as HTMLElement;
      if (target.closest?.('input,textarea,select,button,a,[role="combobox"],[contenteditable="true"]')) return;
      if (event.code === 'Space') { event.preventDefault(); videoRef.current?.toggle(); }
      else if (event.key.toLowerCase() === 'r') { event.preventDefault(); if(cues.some(cue=>cue.line===active))videoRef.current?.replay();else playLine(true); }
      else if (event.key === 'ArrowLeft' && active > 0) { event.preventDefault(); chooseLine(active - 1); }
      else if (event.key === 'ArrowRight' && active < lesson.lines.length - 1) { event.preventDefault(); chooseLine(active + 1); }
    };
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
    // The shortcuts always use the current line, playback state and speed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, lessonId, busy, rate]);

  return <PageWrapper><div className="camp-shadow-page">
    <header className="camp-shadow-library-bar"><div><h1>Shadowing English</h1><p>Listen to a short conversation, then practise each speaker’s lines.</p></div></header>
    <section className="camp-shadow-now" aria-label="Current conversation">
      {lesson.level ? <span className="camp-shadow-seal camp-shadow-now-seal" data-level={lesson.level}><NumberSeal value={lesson.level} label={`Level ${lesson.level}`} /></span> : null}
      <div className="camp-shadow-now-copy"><strong>{lesson.title}</strong><small>{lesson.track ? `${lesson.track} · ${lesson.skill}` : shadowChannel(lesson)} · {lesson.lines.length} lines</small></div>
      <div className="camp-shadow-now-progress" aria-label={`${lessonProgress.lines} of ${lessonProgress.total} lines practised`}><span><i style={{ width: `${(lessonProgress.lines / Math.max(1, lessonProgress.total)) * 100}%` }} /></span><small>{lessonProgress.complete ? "Conversation complete ✓" : `${lessonProgress.lines}/${lessonProgress.total} lines practised`}</small></div>
    </section>
    <div className="camp-shadow-workspace">
      <div className="camp-shadow-main">
        {lesson.kind === "voice" ? <ShadowVoice key={lesson.id} lesson={lesson} active={active} onLine={index => { if (index !== active) { setActive(index); setAnswer(""); setChecked(false); setWord(""); } }} /> : <ShadowVideo ref={videoRef} key={lesson.id} videoId={lesson.videoId} title={lesson.title} channel={shadowChannel(lesson)} cues={cues} start={bounds.start} end={bounds.end} active={active} onCueChange={syncLine}>{video => <div className="camp-shadow-playbar" role="group" aria-label="Playback controls">
          <Button className="camp-shadow-transport" variant="outline" aria-label="Previous line" title="Previous line (left arrow)" disabled={active === 0} onClick={() => chooseLine(active - 1)}><SkipBack size={20}/><small>←</small></Button>
          <Button className="camp-shadow-transport" variant="outline" aria-label="Replay line" title="Replay this video line (R)" disabled={cues.some(cue=>cue.line===active)&&!video.ready} onClick={()=>cues.some(cue=>cue.line===active)?video.replay():playLine(true)}><RotateCcw size={20}/><small>R</small></Button>
          <Button className="camp-shadow-transport camp-shadow-transport-primary" disabled={!video.ready} onClick={video.toggle} aria-label={video.playing ? "Pause video, Space" : "Play video, Space"} aria-keyshortcuts="Space" title="Play video (Space)">{video.playing ? <Square size={20}/> : <Play size={23}/>}<small>Space</small></Button>
          <Button className="camp-shadow-transport camp-shadow-transport-next" variant="outline" aria-label="Next line" title="Next line (right arrow)" disabled={active >= lesson.lines.length - 1} onClick={() => chooseLine(active + 1)}><SkipForward size={20}/><small>→</small></Button>
          <span className="shadow-control-divider"/>
          <span className="camp-shadow-time" aria-label="Video time">{Math.floor(video.currentTime/60)}:{String(Math.floor(video.currentTime%60)).padStart(2,"0")}</span>

          <SelectField aria-label="Video speed" title="Original video speed" disabled={!video.ready} value={video.speed} onValueChange={value => video.setSpeed(Number(value))}><option value="0.75">0.75× video</option><option value="1">1× video</option><option value="1.25">1.25× video</option></SelectField>
        </div>}</ShadowVideo>}
        <section className="camp-shadow-practice" aria-label="Practice the selected lines">
          <div className="camp-shadow-sentence-meta"><span>{line.speaker?`${line.speaker} · `:""}Line {active + 1} / {lesson.lines.length}</span><span>{lesson.id==="say-thank-you"&&active===1?"Phrase focus":cues.some(cue=>cue.line===active)?"Follows the video":"Microsoft model practice"}</span></div>
          <div className="camp-shadow-current">{videoGap ? <p className="camp-shadow-caption-gap">Listen to the video. The next selected practice line will appear here.</p> : mode === "read" ? <div className="camp-shadow-line-text">{line.text.split(/\s+/).map((token, i) => <button key={i} type="button" aria-label={`Explore ${token}`} onClick={() => { const selected = token.replace(/^[^a-z]+|[^a-z']+$/gi, ""); setWord(selected); void playNaturalText(selected, { rate }).catch(() => {}); }}><span>{token}</span>{spelling && <small aria-hidden="true">{token.replace(/[^a-z']/gi, "").toLowerCase()}</small>}</button>)}</div> : <form onSubmit={event => { event.preventDefault(); if (!answer.trim()) return; setChecked(true); if (normalizeDictation(answer) !== normalizeDictation(line.text)) logMistake("shadowing", lesson.id, `Type the line you heard (${lesson.title})`, answer.trim(), line.text, "Listen again to the video line and compare each word."); }}><label htmlFor="shadow-answer">Listen, then type the line</label><input id="shadow-answer" autoComplete="off" spellCheck={false} value={answer} onChange={event => { setAnswer(event.target.value); setChecked(false); }}/><Button disabled={!answer.trim()}>Check spelling</Button>{checked && <p role="status">{correct ? "The words match. Now say the line aloud." : `Compare your words with: ${line.text}`}</p>}</form>}
            {word && !videoGap && mode === "read" && <div className="camp-shadow-word" aria-live="polite"><strong>{word}</strong><span aria-label={`Spelled ${word}`}>{word.toUpperCase().split("").join(" ")}</span><SpeakerButton text={word}/></div>}
            {arabic && !videoGap && <p className="camp-shadow-arabic" lang="ar" dir="rtl">{line.ar}</p>}
          </div>
          <div className="camp-shadow-sentence-tools"><Button variant="outline" size="sm" onClick={()=>playLine()} aria-label={busy?"Stop model voice":"Play Microsoft model voice"}>{speech==="loading"?<Loader2 size={15} className="animate-spin"/>:busy?<Square size={15}/>:<Play size={15}/>}Model voice</Button><SelectField aria-label="Microsoft voice speed" value={rate} onValueChange={value=>{stopNaturalSpeech();setRate(Number(value));}}><option value="0.75">0.75× voice</option><option value="1">1× voice</option><option value="1.25">1.25× voice</option></SelectField><Button variant="outline" size="sm" aria-pressed={spelling} onClick={() => setSpelling(!spelling)}><Eye size={15}/>Spelling</Button><Button variant="outline" size="sm" aria-pressed={arabic} onClick={() => setArabic(!arabic)}><Languages size={15}/>Translate</Button><Button variant="outline" size="sm" aria-pressed={mode === "spell"} onClick={() => { setMode(mode === "read" ? "spell" : "read"); setAnswer(""); setChecked(false); }}><Pencil size={15}/>{mode === "spell" ? "Read & repeat" : "Listen & spell"}</Button></div>
          {speech === "error" && <p role="alert" className="camp-shadow-error">The Microsoft audio could not load. Please try again.</p>}
        </section>
        <ShadowRecorder key={`recorder:${lesson.id}:${active}`} lineId={`${lesson.id}:${active}`} maxSeconds={30} reference={{kind:'shadow',lessonId:lesson.id,line:active}} />
        <ShadowPracticeProgress key={`progress:${lesson.id}:${active}`} lesson={lesson} index={active}/>
        <div className="camp-shadow-session-save"><ShieldCheck size={20}/><div><strong>{profile ? `Practising as ${profile.name}` : "Keep your learning under your name"}</strong><p>{profile?.cloudId ? "Your progress and badges sync across your devices." : profile ? "This device-only session keeps your level and badges in this tab." : "Create a profile to keep progress and badges across devices."}</p></div><SessionEntry/></div>
        <details className="camp-shadow-task"><summary>Try it yourself</summary><p>{lesson.task}</p></details>
      </div>
      <aside className="camp-shadow-side" aria-labelledby="shadow-videos-heading">
        <div className="camp-shadow-side-head"><h2 id="shadow-videos-heading">More videos to practice</h2><p className="camp-shadow-library-heading">{libraryLessons.length} short conversations</p></div>
        <div id="shadow-resource-panel" className="camp-shadow-resource-content">
          <div className="camp-shadow-level-filter" role="group" aria-label="Filter conversations by level">{(["all", ...SHADOW_LEVELS] as const).map(level => { const count = level === "all" ? LESSONS.length : LESSONS.filter(item => item.level === level).length; return count ? <button key={level} type="button" aria-pressed={levelFilter === level} data-level={level} onClick={() => setLevelFilter(level)}>{level === "all" ? "All" : level}<span>{count}</span></button> : null; })}</div><div className="camp-shadow-video-list">{libraryLessons.map(item => <ShadowLessonCard key={item.id} lesson={item} selected={item.id === lesson.id} onSelect={chooseLesson}/>)}</div>
        </div>
        <p className="camp-shadow-focus"><LearningArt name="idea" size={20}/>{lesson.focus}</p>
      </aside>
    </div>
    <footer className="camp-shadow-credit">{lesson.kind === "voice" ? <p>Original EnglishCamp text, read by the Microsoft voice you chose in Settings. Listen once, read along, shadow each line, shadow the whole text, then record and compare.</p> : <><a href={`https://www.youtube.com/watch?v=${lesson.videoId}`} target="_blank" rel="noreferrer">Original video: {shadowChannel(lesson)} ↗</a>{lesson.sourceUrl&&<a href={lesson.sourceUrl} target="_blank" rel="noreferrer">Publisher source ↗</a>}{!lesson.track&&<a href="https://learningenglish.voanews.com/p/6021.html" target="_blank" rel="noreferrer">Source terms ↗</a>}<p>Everyday conversations from VOA Learning English. Each original video is under two minutes; the player opens on its dialogue. Optional OpenPronounce feedback is available when the pronunciation server is connected.</p></>}</footer>
  </div></PageWrapper>;
}
