"use client";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import { Check, Clock, Lock, Target } from "lucide-react";
import { LearningArt } from "@/components/brand/LearningArt";
import { levelTitle } from "@/data/levelTitles";
import type { ExamStatus, SectionId } from "./types";

type Level = ExamStatus["levels"][number];
type OpenLevel = Extract<Level, { upcoming?: false }>;

const SKILL: Record<SectionId, { art: string; tone: string }> = {
  reading: { art: "reading", tone: "reading" },
  writing: { art: "writing", tone: "writing" },
  listening: { art: "listening", tone: "listening" },
  speaking: { art: "speaking", tone: "speaking" },
};

/**
 * Exam levels as a CEFR ladder (tabs) and one detail panel: the parts of the exam drawn to scale on a timeline,
 * and the price and actions beside it. The learner's target level opens first.
 */
export function ExamLevels({ levels, target, selected, onSelect, price, actions }: {
  levels: Level[]; target?: string; selected: string; onSelect: (level: string) => void; price: string;
  /** The status line and buttons for one level (pay, bank transfer, start, waiting). */
  actions: (level: OpenLevel) => ReactNode;
}) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(0, levels.findIndex(l => l.level === selected));
  const current = levels[index];
  const move = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const to = e.key === "Home" ? 0 : e.key === "End" ? levels.length - 1 : step ? (index + step + levels.length) % levels.length : -1;
    if (to < 0) return;
    e.preventDefault(); onSelect(levels[to].level); tabs.current[to]?.focus();
  };

  return (
    <section className="camp-fx-levels" aria-labelledby="fx-levels-title">
      <header className="camp-fx-levels-head">
        <div>
          <span className="camp-lesson-eyebrow"><LearningArt name="Trophy" size={18} />Exam levels</span>
          <h2 id="fx-levels-title">Choose the exam you want to take</h2>
          <p className="camp-fx-muted">Each exam follows the official format: the same parts, question types and timing.</p>
        </div>
        <ul className="camp-fx-offer" aria-label="What every exam includes">
          <li><LearningArt name="spark" size={26} /><span><b>{price}</b>per exam</span></li>
          <li><LearningArt name="flag" size={26} /><span><b>2 attempts</b>if you need a retake</span></li>
          <li><LearningArt name="trophy" size={26} /><span><b>Certificate</b>included</span></li>
        </ul>
      </header>

      <div className="camp-fx-ladder" role="tablist" aria-label="CEFR level">
        {levels.map((l, i) => {
          const on = i === index, open = !l.upcoming ? l : null;
          const state = !open ? "Coming soon" : open.paid ? "Unlocked" : open.retake ? "Second attempt ready" : !open.available ? "Being prepared" : l.level === target ? "Your target" : "";
          return (
            <button key={l.level} ref={el => { tabs.current[i] = el; }} type="button" role="tab" id={`fx-tab-${l.level}`}
              aria-selected={on} aria-controls="fx-level-panel" tabIndex={on ? 0 : -1}
              className="camp-fx-step" data-target={l.level === target} data-paid={!!(open?.paid || open?.retake)} data-soon={!open || !open.available}
              onClick={() => onSelect(l.level)} onKeyDown={move}>
              <span className="camp-fx-step-dot" aria-hidden="true">{open?.paid || open?.retake ? <Check size={14} /> : !open || !open.available ? <Lock size={12} /> : l.level === target ? <Target size={14} /> : null}</span>
              <span className="camp-fx-step-code">{l.level}</span>
              {l.level === target ? <span className="camp-fx-step-flag">Your target</span> : <span className="camp-fx-step-name">{levelTitle(l.level)}</span>}
              {state && state !== "Your target" && <span className="sr-only">, {state}</span>}
            </button>
          );
        })}
      </div>

      {current && (
        <div role="tabpanel" id="fx-level-panel" aria-labelledby={`fx-tab-${current.level}`} className="camp-fx-panel">
          <span id={`fx-level-${current.level}`} className="camp-fx-anchor" aria-hidden="true" />
          {current.upcoming ? (
            <div className="camp-fx-panel-main">
              <div className="camp-fx-panel-title"><span className="camp-fx-hero-art"><LearningArt name="cap" size={36} /><span className="camp-fx-badge">{current.level}</span></span><div><h3>{current.level} exam</h3><p className="camp-fx-muted">{levelTitle(current.level)}</p></div></div>
              <p className="camp-fx-muted"><Lock size={14} aria-hidden="true" /> This exam is coming soon.</p>
            </div>
          ) : <LevelDetail level={current} isTarget={current.level === target} price={price} actions={actions(current)} />}
        </div>
      )}
    </section>
  );
}

function LevelDetail({ level, isTarget, price, actions }: { level: OpenLevel; isTarget: boolean; price: string; actions: ReactNode }) {
  const total = level.sections.reduce((n, s) => n + s.minutes, 0) || level.minutes;
  return (
    <>
      <div className="camp-fx-panel-main">
        <div className="camp-fx-panel-title">
          <span className="camp-fx-hero-art"><LearningArt name="cap" size={36} /><span className="camp-fx-badge">{level.level}</span></span>
          <div>
            <h3>{level.title}{isTarget && <span className="camp-fx-tag"><Target size={12} aria-hidden="true" />Your target</span>}</h3>
            <p className="camp-fx-muted">Modelled on {level.modelledOn} · <Clock size={13} aria-hidden="true" /> about {level.minutes} minutes</p>
          </div>
        </div>

        <figure className="camp-fx-timeline">
          <figcaption>The exam, part by part</figcaption>
          <span className="camp-fx-scale" aria-hidden="true">
            {level.sections.map(s => <span key={s.id} data-tone={SKILL[s.id]?.tone} style={{ flexGrow: s.minutes }} />)}
          </span>
          <ol className="camp-fx-parts">
            {level.sections.map((s, i) => {
              return (
                <li key={s.id} data-tone={SKILL[s.id]?.tone}>
                  <span className="camp-fx-part-icon"><LearningArt name={SKILL[s.id]?.art ?? "book"} size={22} /></span>
                  <span className="camp-fx-part-text">
                    <span className="camp-fx-part-name">{s.title}</span>
                    <span className="camp-fx-part-time"><i aria-hidden="true" /><span className="sr-only">Part {i + 1}: </span><b>{s.minutes} min</b> · {Math.round((s.minutes / total) * 100)}%</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </figure>
      </div>

      <aside className="camp-fx-buy" aria-label={`${level.level} exam: price and access`}>
        <p className="camp-fx-price"><b>{price}</b><span>one payment, two attempts</span></p>
        <ul className="camp-fx-includes">
          <li><LearningArt name="flag" size={28} />A free second attempt, with a different paper, if you do not pass</li>
          <li><LearningArt name="review" size={28} />Every part scored, with a result for each section</li>
          <li><LearningArt name="mic" size={28} />Writing and speaking assessed automatically</li>
          <li><LearningArt name="trophy" size={28} />A certificate with an ID and a QR code when you pass</li>
        </ul>
        <div className="camp-fx-buy-actions">{actions}</div>
      </aside>
    </>
  );
}
