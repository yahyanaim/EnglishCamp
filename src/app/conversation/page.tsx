"use client";
import { stableOrder } from "@/lib/choiceOrder";
import { LEVEL_TITLE } from "@/data/levelTitles";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/shadcn/button";
import { BackButton } from "@/components/ui/BackButton";
import { LearningArt } from "@/components/brand/LearningArt";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { HubContinue, HubHero, LevelRail } from "@/components/learn/HubHero";
import { useProgress } from "@/store/useProgress";
import { CONVERSATIONS, type ConversationScenario } from "@/data/conversations";
import { useApproved } from "@/lib/reviewGate";
import { conversationRecording, stopNaturalSpeech } from "@/lib/naturalSpeech";
import { NaturalSpeechButton } from "@/components/ui/NaturalSpeechButton";
import { ShadowRecorder } from "@/components/shadowing/ShadowRecorder";
import { learnerStorage } from "@/lib/learnerStorage";
import { Check, CheckCircle2, ChevronRight, MessageSquare, RotateCcw, X } from "lucide-react";
import "./conversation.css";

type Level = ConversationScenario["level"];
const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const LEVEL_NAME: Record<Level, string> = LEVEL_TITLE;
/** Best result per conversation, kept with the learner's other records on this profile. */
type Results = Record<string, { best: number; total: number; at: string }>;
const RESULTS_KEY = "englishcamp-conversations";
function readResults(): Results {
  try { const v = JSON.parse(learnerStorage.getItem(RESULTS_KEY) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
}


export default function ConversationPage() {
  const { addXP } = useProgress();
  // New scenarios marked `review: true` appear once the owner approves them in Admin › Content.
  const approved = useApproved();
  const SCENARIOS = useMemo(() => CONVERSATIONS.filter(approved), [approved]);
  const [selectedScenario, setSelectedScenario] = useState<ConversationScenario | null>(null);
  const [currentLine, setCurrentLine] = useState(0);
  const [showTranslation, setShowTranslation] = useState<number | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [earnedXP, setEarnedXP] = useState(0);
  const [xpAwarded, setXpAwarded] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<Results>({});
  const [level, setLevel] = useState<Level | "all">("all");
  useEffect(() => () => stopNaturalSpeech(), []);
  useEffect(() => { setResults(readResults()); }, []);
  // Study-plan sessions open one scenario directly: /conversation?scenario=<id>.
  const opened = useRef(false);
  useEffect(() => { if (opened.current) return; const id = new URLSearchParams(window.location.search).get("scenario"); const s = id ? SCENARIOS.find(c => c.id === id) : null; if (s) { opened.current = true; startScenario(s); } }, [SCENARIOS]);

  const scenario = selectedScenario;
  const nextAfter = scenario ? SCENARIOS.slice(SCENARIOS.indexOf(scenario) + 1).find(s => !results[s.id]) ?? null : null;

  useEffect(() => {
    if (currentLine > 0) chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [currentLine]);

  const reset = useCallback(() => {
    setSelectedScenario(null);
    setCurrentLine(0);
    setShowTranslation(null);
    setSelectedAnswer(null);
    setCompleted(false);
    setScore(0);
    setEarnedXP(0);
    setXpAwarded(false);
  }, []);

  const startScenario = (s: ConversationScenario) => {
    window.scrollTo({ top: 0 });
    setSelectedScenario(s);
    setCurrentLine(0);
    setShowTranslation(null);
    setSelectedAnswer(null);
    setCompleted(false);
    setScore(0);
    setEarnedXP(0);
    setXpAwarded(false);
  };

  const currentBlank = scenario
    ? scenario.blanks.find((b) => b.lineIndex === currentLine)
    : null;

  const handleSelectAnswer = (ans: string) => {
    if (!scenario || selectedAnswer) return;
    setSelectedAnswer(ans);
    const isCorrect = ans === currentBlank?.correctAnswer;
    if (isCorrect) {
      setScore((s) => s + 1);
      setEarnedXP((x) => x + 5);
    }
    // Pass the updated score on: the state update is not visible inside this timeout yet.
    const nextScore = score + (isCorrect ? 1 : 0);
    setTimeout(() => {
      advanceLine(nextScore);
    }, 1000);
  };

  function advanceLine(finalScore = score) {
    if (!scenario) return;
    if (currentLine < scenario.lines.length - 1) {
      setCurrentLine((i) => i + 1);
      setShowTranslation(null);
      setSelectedAnswer(null);
    } else {
      setCompleted(true);
      const total = scenario.blanks.length, previous = readResults(), best = Math.max(finalScore, previous[scenario.id]?.best ?? 0);
      const saved = { ...previous, [scenario.id]: { best, total, at: new Date().toISOString() } };
      try { learnerStorage.setItem(RESULTS_KEY, JSON.stringify(saved)); } catch { /* storage full or blocked: the result still shows */ }
      setResults(saved);
      if (!xpAwarded) {
        const totalXP = finalScore * 5 + 10;
        addXP(totalXP);
        setEarnedXP(totalXP);
        setXpAwarded(true);
      }
    }
  }

  if (!scenario) {
    const levelItems = LEVELS.map(level => {
      const list = SCENARIOS.filter(s => s.level === level);
      return { value: level, name: LEVEL_NAME[level], total: list.length, done: list.filter(s => results[s.id]).length };
    }).filter(item => item.total > 0);
    const doneCount = SCENARIOS.filter(s => results[s.id]).length;
    // Easiest unfinished conversation first.
    const byLevel = [...SCENARIOS].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
    const next = byLevel.find(s => !results[s.id]) ?? byLevel[0];
    const correct = Object.values(results).reduce((n, r) => n + r.best, 0);
    return (
      <PageWrapper>
        <div className="camp-hub-v2 camp-conversation-hub space-y-6">
          <HubHero eyebrow="Vocab & Speaking" title="Conversation practice" art="chat"
            description="Listen to both speakers and respond in context."
            stats={[{ label: "Conversations", value: SCENARIOS.length }, { label: "Completed", value: doneCount }, { label: "Right answers", value: correct }, { label: "Levels", value: `A1–${[...LEVELS].reverse().find(l => SCENARIOS.some(s => s.level === l)) ?? "B2"}` }]}
            progress={{ value: doneCount, total: SCENARIOS.length, label: "Conversations completed" }}
            action={<HubContinue art="chat" kicker={doneCount ? "Next conversation" : "Start here"} title={next.title} meta={`${next.level} · ${next.subtitle}`} onClick={() => startScenario(next)} />} />
          <LevelRail label="Conversations by level" value={level} onChange={value => setLevel(value)} items={levelItems} />
          {LEVELS.filter(l => level === "all" || l === level).map(l => {
            const list = SCENARIOS.filter(s => s.level === l);
            if (!list.length) return null;
            const done = list.filter(s => results[s.id]).length;
            return (
              <section key={l} className="camp-learning-library-group" aria-labelledby={`conv-${l}`}>
                <div className="camp-hub-group-head">
                  <h2 id={`conv-${l}`}>{l} · {LEVEL_NAME[l]} <span className="camp-hub-section-count">{list.length}</span></h2>
                  <span className="camp-hub-group-progress">{done}/{list.length} completed<span className="camp-level-rail-bar" aria-hidden="true"><span style={{ width: `${list.length ? done / list.length * 100 : 0}%` }} /></span></span>
                </div>
                <div className="camp-trainer-grid">
                  {list.map(s => {
                    const r = results[s.id];
                    return (
                      <button key={s.id} type="button" data-done={!!r} className="camp-learning-library-card" onClick={() => startScenario(s)}>
                        <span className="camp-library-card-icon"><LearningArt name="chat" size={23} /></span>
                        <span className="camp-library-card-copy">
                          <strong>{s.title}</strong>
                          <span>{s.subtitle}</span>
                          <span className="camp-hub-meta">
                            <span className="camp-hub-level">{s.level}</span>
                            <span><MessageSquare size={12} aria-hidden="true" />{s.lines.length} lines · {s.blanks.length} answers</span>
                            {r && <span className="camp-hub-done"><CheckCircle2 size={12} aria-hidden="true" />Best {r.best}/{r.total}</span>}
                          </span>
                        </span>
                        <ChevronRight className="camp-library-card-arrow" size={18} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </PageWrapper>
    );
  }

  const back = <nav className="camp-page-back" aria-label="Return navigation"><BackButton onClick={reset}>Back to conversations</BackButton></nav>;
  const header = (
    <HubHero eyebrow={`${scenario.level} · Conversation`} title={scenario.title} art="chat"
      description={<>{scenario.subtitle}. <span className="camp-conv-context">{scenario.context}</span></>}
      stats={[{ label: "Line", value: `${Math.min(currentLine + 1, scenario.lines.length)}/${scenario.lines.length}` }, { label: "Correct", value: `${score}/${scenario.blanks.length}` }, { label: "XP", value: `+${completed ? earnedXP : score * 5}` }]}
      progress={{ value: completed ? scenario.lines.length : currentLine + 1, total: scenario.lines.length, label: "Conversation progress" }} />
  );

  if (completed) {
    return (
      <PageWrapper back={back}>
        <div className="camp-hub-v2 camp-conversation-hub space-y-6">
          {header}
          <section className="camp-conv-result" aria-labelledby="conv-done">
            <span className="camp-conv-result-icon" aria-hidden="true"><Check size={28} /></span>
            <h2 id="conv-done">Conversation complete</h2>
            <p>{score === scenario.blanks.length ? "Every answer was right. Try a harder level next." : "Read the conversation again aloud, then try once more for every answer."}</p>
            <dl className="camp-conv-result-stats">
              <div><dt>Correct</dt><dd>{score}/{scenario.blanks.length}</dd></div>
              <div><dt>XP earned</dt><dd>+{earnedXP}</dd></div>
            </dl>
            <div className="camp-conv-result-actions">
              <Button onClick={() => startScenario(scenario)}><RotateCcw className="w-4 h-4" aria-hidden="true" />Practise again</Button>
              {nextAfter && <Button variant="outline" onClick={() => startScenario(nextAfter)}>Next: {nextAfter.title}</Button>}
              <Button variant="ghost" onClick={reset}>All conversations</Button>
            </div>
          </section>
          {scenario.phrases && (
            <section className="camp-conv-tips camp-conv-roleplay" aria-labelledby="conv-roleplay">
              <h2 id="conv-roleplay"><LearningArt name="chat" size={18} />Role-play: say your part</h2>
              <p>Listen to each of your lines, record yourself saying it, then play your voice and compare it with the model.{scenario.canDo ? ` ${scenario.canDo.replace(/^You can/, "Now you can")}` : ""}</p>
              <ol>{scenario.lines.map((l, i) => l.speaker !== "user" ? null : (
                <li key={i}>
                  <p className="camp-conv-roleplay-partner">{scenario.lines[i - 1] ? <>Partner: {scenario.lines[i - 1].text}</> : null}</p>
                  <div className="camp-conv-roleplay-line"><NaturalSpeechButton src={conversationRecording(scenario.id, i)} text={l.text} label="Model" /><strong>{l.text}</strong></div>
                  <ShadowRecorder key={`roleplay:${scenario.id}:${i}`} lineId={`conversation:${scenario.id}:${i}`} maxSeconds={20} instruction="Say your line, then listen to your voice" label={`Record your line: ${l.text}`} />
                </li>
              ))}</ol>
            </section>
          )}
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper back={back}>
      <div className="camp-hub-v2 camp-conversation-hub space-y-6">
        {header}
        {scenario.canDo && currentLine === 0 && (
          <section className="camp-conv-tips camp-conv-goal" aria-labelledby="conv-goal">
            <h2 id="conv-goal"><LearningArt name="flag" size={18} />Your goal</h2>
            <p>{scenario.canDo}</p>
            {scenario.func && <p className="camp-conv-func">Language function: {scenario.func}</p>}
          </section>
        )}
        {scenario.tips.length > 0 && currentLine === 0 && (
          <section className="camp-conv-tips" aria-labelledby="conv-tips">
            <h2 id="conv-tips"><LearningArt name="Lightbulb" size={18} />Tips before you start</h2>
            <ul>{scenario.tips.map((tip, i) => <li key={i}>{tip}</li>)}</ul>
          </section>
        )}
        {scenario.phrases && currentLine === 0 && (
          <section className="camp-conv-tips" aria-labelledby="conv-phrases">
            <h2 id="conv-phrases"><LearningArt name="chat" size={18} />Useful phrases</h2>
            <ul className="camp-conv-phrases">{scenario.phrases.map(p => <li key={p.en}><NaturalSpeechButton text={p.en} /><span>{p.en}</span>{p.ar && scenario.level === "A1" && <span lang="ar" dir="rtl">{p.ar}</span>}</li>)}</ul>
          </section>
        )}
        <section className="camp-conv-chat" aria-label="Conversation">
          <ol className="camp-conv-lines">
            {scenario.lines.slice(0, currentLine + 1).map((l, i) => {
              const isCurrent = i === currentLine;
              const blank = scenario.blanks.find((b) => b.lineIndex === i);
              const isUserLine = l.speaker === "user";
              return (
                <motion.li key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="camp-conv-line" data-speaker={isUserLine ? "you" : "partner"}>
                  <div className="camp-conv-bubble">
                    <small>{isUserLine ? "You" : "Partner"}</small>
                    <p>{isCurrent && blank && !selectedAnswer ? l.text.replace(blank.correctAnswer, "_____") : l.text}</p>
                  </div>
                  <div className="camp-conv-tools">
                    <NaturalSpeechButton src={conversationRecording(scenario.id, i)} text={l.text} />
                    <button type="button" className="camp-conv-link" aria-expanded={showTranslation === i} onClick={() => setShowTranslation(showTranslation === i ? null : i)}>
                      {showTranslation === i ? "Hide" : "Show"} translation
                    </button>
                  </div>
                  {showTranslation === i && (
                    <div className="camp-conv-translation">
                      <p>{l.translation}</p>
                      {l.ar && <p lang="ar" dir="rtl" className="font-arabic">{l.ar}</p>}
                    </div>
                  )}
                  {isCurrent && blank && !selectedAnswer && (
                    <div className="camp-conv-answer">
                      <p>What did you say?</p>
                      <div className="camp-hub-chips" role="group" aria-label="Choose your answer">
                        {stableOrder(blank.options, `${scenario.id}:${blank.lineIndex}`).map((opt) => <button key={opt} type="button" onClick={() => handleSelectAnswer(opt)}>{opt}</button>)}
                      </div>
                    </div>
                  )}
                  {isCurrent && !blank && (
                    <div className="camp-conv-next"><Button onClick={() => advanceLine()}>Continue<ChevronRight className="w-4 h-4" aria-hidden="true" /></Button></div>
                  )}
                  {isCurrent && blank && selectedAnswer && (
                    <p className="camp-conv-feedback" role="status" data-correct={selectedAnswer === blank.correctAnswer}>
                      {selectedAnswer === blank.correctAnswer ? <><Check className="w-4 h-4" aria-hidden="true" /> Correct!</> : <><X className="w-4 h-4" aria-hidden="true" /> Correct answer: {blank.correctAnswer}</>}
                    </p>
                  )}
                </motion.li>
              );
            })}
          </ol>
          <div ref={chatEndRef} />
        </section>
      </div>
    </PageWrapper>
  );
}
