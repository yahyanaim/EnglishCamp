"use client";
import Link from "next/link";
import { Award, Check, Clock, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/shadcn/button";
import type { ExamReview, ReviewItem, SectionId } from "./types";

const LABEL: Record<SectionId, string> = { reading: "Reading", listening: "Listening", writing: "Writing", speaking: "Speaking" };
const DIM: Record<string, string> = { grammar: "Grammar", vocabulary: "Vocabulary", coherence: "Organisation", register: "Register", intelligibility: "Clarity", fluency: "Fluency" };

function keyText(item: ReviewItem, options?: { id: string; text: string }[]) {
  if (item.kind === "gap") return item.answers[0];
  if (item.kind !== "choice") return "";
  const o = (item.choices || options || []).find(c => c.id === item.answer);
  return o ? (o.text === o.id ? o.id : `${o.id} — ${o.text}`) : item.answer;
}

export function ExamResult({ review, pass }: { review: ExamReview; pass?: { overall: number; section: number } }) {
  const score = review.score, correct = new Map(score?.objective.items.map(i => [i.id, i.correct]) || []);
  let n = 0;
  return <div className="camp-fx-result">
    <section className="camp-fx-summary" data-passed={review.passed}>
      <div className="camp-fx-overall"><span>{score?.overall ?? 0}%</span><small>overall</small></div>
      <div>
        <h2>{review.provisional ? (review.passed ? "Provisional result: pass" : "Provisional result: not yet a pass") : review.passed ? `You passed the ${review.level} exam` : `Not passed this time`}</h2>
        <p>{review.provisional
          ? <><Clock size={14} aria-hidden="true" /> Your writing and speaking scores are automatic. The EnglishCamp team checks them before the result is final. If you pass, your certificate appears here.</>
          : review.passed ? "Your result is confirmed." : "Your result is confirmed. Look at the skills below to see what to work on before you try again."}</p>
        {pass && <p className="camp-fx-muted">To pass: {pass.overall}% overall and at least {pass.section}% in every skill.</p>}
        {review.certificateId && <Link className={buttonVariants()} href={"/certificate/" + review.certificateId}><Award size={15} aria-hidden="true" />See my certificate</Link>}
        {review.note && <p className="camp-fx-note">Note from the reviewer: {review.note}</p>}
      </div>
    </section>

    {score && <section className="camp-fx-skills" aria-label="Scores by skill">
      {(Object.keys(LABEL) as SectionId[]).map(k => <div key={k} className="camp-fx-skill"><span>{LABEL[k]}</span><b>{score.sections[k]}%</b><i style={{ width: score.sections[k] + "%" }} aria-hidden="true" /></div>)}
      {score.skills.grammar !== null && <div className="camp-fx-skill" data-minor><span>Grammar</span><b>{score.skills.grammar}%</b><i style={{ width: score.skills.grammar + "%" }} aria-hidden="true" /></div>}
      {score.skills.vocabulary !== null && <div className="camp-fx-skill" data-minor><span>Vocabulary</span><b>{score.skills.vocabulary}%</b><i style={{ width: score.skills.vocabulary + "%" }} aria-hidden="true" /></div>}
    </section>}

    <section className="camp-fx-review" aria-label="Your answers">
      <h2>Your answers</h2>
      <p className="camp-fx-muted">The paper follows the format of {review.modelledOn.exam}. All questions are written by EnglishCamp.</p>
      {review.paper.sections.map(section => <details key={section.id} className="camp-fx-review-section">
        <summary>{LABEL[section.id]}{score ? ` · ${score.sections[section.id]}%` : ""}</summary>
        {section.parts.map(part => <div key={part.id} className="camp-fx-review-part">
          <h3>{part.title}</h3>
          {part.recordings && <details className="camp-fx-script"><summary>Recording script</summary>{part.recordings.map(r => <div key={r.id}>{r.turns.map((t, i) => <p key={i}><b>{t.speaker}:</b> {t.text}</p>)}</div>)}</details>}
          {part.items.map(item => {
            if (item.kind === "writing" || item.kind === "speaking") {
              const w = item.kind === "writing" ? review.writing[item.id] : null, a = item.kind === "writing" ? w?.assessment : review.speaking[item.id]?.assessment;
              if (item.kind === "writing" && part.chooseOne && !w?.text) return null;
              return <div key={item.id} className="camp-fx-review-task"><p className="camp-fx-prompt">{item.prompt}</p>
                {w?.text && <blockquote>{w.text}</blockquote>}
                {item.kind === "speaking" && a?.transcript && <blockquote>{a.transcript}</blockquote>}
                {a ? <dl className="camp-fx-dims"><div><dt>Task</dt><dd>{a.taskAchievement}/4</dd></div>{Object.entries(a.dimensions).map(([k, d]) => <div key={k}><dt>{DIM[k] || k}</dt><dd>{d.score}/6</dd></div>)}</dl> : <p className="camp-fx-muted">Not assessed.</p>}
                {a?.nextSteps?.length ? <ul className="camp-fx-points">{a.nextSteps.map(s => <li key={s}>{s}</li>)}</ul> : null}
              </div>;
            }
            n++;
            const mine = review.answers[item.id] || "", ok = correct.get(item.id);
            return <div key={item.id} className="camp-fx-review-item" data-correct={ok}>
              <span className="camp-fx-mark" aria-label={ok ? "Correct" : "Wrong"}>{ok ? <Check size={14} /> : <X size={14} />}</span>
              <div><p><b>{n}.</b> {item.prompt}</p><p className="camp-fx-muted">Your answer: {mine || "—"} · Correct: {keyText(item, part.options)}</p><p>{item.kind === "choice" || item.kind === "gap" ? item.explanation : ""}</p></div>
            </div>;
          })}
        </div>)}
      </details>)}
    </section>
  </div>;
}
