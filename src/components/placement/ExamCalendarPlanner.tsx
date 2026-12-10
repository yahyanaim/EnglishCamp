"use client";
import { levelLabel } from "@/data/levelTitles";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { SelectField } from "@/components/ui/shadcn/select-field";
import { CEFR_LEVELS } from "@/data/placement/cefr";
import type { PlacementLevel } from "@/data/placement/questions";
import { cefrProfile } from "@/lib/cefrPlacement";
import { localDateKey } from "@/lib/studyPlanner";
import { addDaysIso, defaultExamDate, examWindowProblem, type ExamId, type ExamSchedule } from "@/lib/examSchedule";
import { buildExamRoute, examGap, moveExamDate, studyHours, EXAM_INFO } from "@/lib/examRoute";
import { usePlacementRecord } from "./usePlacementRecord";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const longDate = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" });

/** The level gap note shared by the form and the calendar. */
export function ExamGapNote({ level, exam, sessions }: { level: PlacementLevel; exam: ExamId; sessions: number }) {
  const gap = examGap(level, exam, sessions), info = EXAM_INFO[exam];
  if (!gap.large) return null;
  return (
    <div className="camp-route-verdict camp-exam-gap" data-verdict={gap.planned < gap.needed * 0.6 ? "foundation" : "stretch"} role="note">
      <p><AlertTriangle size={16} aria-hidden="true" /><strong>Big gap for the time left.</strong> Your level is {level}; {info.name} usually needs {info.targetLabel}. Moving up {gap.short} {gap.short === 1 ? "level" : "levels"} takes about {gap.needed} guided hours, and this calendar has about {gap.planned} hours of study before the exam.</p>
      <p><Link href="/study-plan">Start with the CEFR plan instead</Link> or choose a later exam date.</p>
    </div>
  );
}

/**
 * M6 "Plan my calendar": the form on each exam's course page. It builds an exam calendar next to the CEFR plan,
 * or moves the date of the one already saved (done sessions stay done).
 */
export function ExamCalendarPlanner({ exam }: { exam: ExamId }) {
  const { profile, record, ready, update, error } = usePlacementRecord();
  const info = EXAM_INFO[exam], saved = record.examSchedule, same = saved?.exam === exam;
  const cefrLatest = record.cefr?.results.at(-1);
  const measured = useMemo<PlacementLevel | null>(() => { try { return cefrLatest ? cefrProfile(cefrLatest).studyLevel : null; } catch { return null; } }, [cefrLatest]);
  const [open, setOpen] = useState(false), [notice, setNotice] = useState(""), [formError, setFormError] = useState("");
  const tomorrow = addDaysIso(localDateKey(new Date()), 1);
  const [start, setStart] = useState(tomorrow), [examDate, setExamDate] = useState(defaultExamDate(tomorrow)), [touched, setTouched] = useState(false);
  const [time, setTime] = useState("18:00"), [rest, setRest] = useState(0), [level, setLevel] = useState<PlacementLevel>("B1");
  // "Plan my calendar" links (#plan-calendar) open the form, on load or from the same page.
  const [asked, setAsked] = useState(0);
  useEffect(() => { const check = () => { if (window.location.hash === "#plan-calendar") setAsked(n => n + 1); }; check(); window.addEventListener("hashchange", check); return () => window.removeEventListener("hashchange", check); }, []);
  useEffect(() => { if (measured) setLevel(measured); }, [measured]);
  const moving = open && same && !!saved;
  const startOpen = () => {
    setNotice(""); setFormError("");
    if (same && saved) { setStart(saved.startDate); setExamDate(saved.examDate); setTime(saved.time); setRest(saved.restDay); setTouched(true); }
    else { setStart(tomorrow); setExamDate(defaultExamDate(tomorrow)); setTouched(false); }
    setOpen(true);
  };
  // The section renders after the record loads, so the browser cannot scroll to the hash by itself.
  useEffect(() => { if (!asked || !ready) return; if (profile) startOpen(); requestAnimationFrame(() => document.getElementById("plan-calendar")?.scrollIntoView({ block: "start" })); }, [asked, ready, !!profile]); // eslint-disable-line react-hooks/exhaustive-deps
  const problem = examWindowProblem(start, examDate) || (moving && examDate <= localDateKey(new Date()) ? "Choose an exam date after today." : "");
  const draft: ExamSchedule | null = useMemo(() => {
    if (problem) return null;
    const base: ExamSchedule = { id: "exam-preview-0001", updatedAt: new Date().toISOString(), kind: "exam", exam, examDate, startDate: start, time, restDay: rest, startingLevel: measured ?? level, levelSource: measured ? "cefr" : "chosen" };
    try { return moving && saved ? moveExamDate(saved, examDate, rest) : base; } catch { return null; }
  }, [problem, exam, examDate, start, time, rest, level, measured, moving, saved]);
  const preview = useMemo(() => { try { return draft ? buildExamRoute(draft) : null; } catch { return null; } }, [draft]);

  if (!ready) return <p role="status">Loading your plans…</p>;
  if (!profile) return <section className="camp-placement-card camp-exam-planner" id="plan-calendar"><h2><CalendarDays size={20} aria-hidden="true" />Plan my {info.name} calendar</h2><p>Use Sign in at the top to keep an exam calendar with your name.</p></section>;

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setFormError("");
    if (problem || !draft) { setFormError(problem || "Check the dates."); return; }
    try {
      const next: ExamSchedule = moving && saved
        ? { ...moveExamDate(saved, examDate, rest), time }
        : { ...draft, id: crypto.randomUUID(), updatedAt: new Date().toISOString() };
      buildExamRoute(next);
      if (update(r => ({ ...r, examSchedule: next }))) { setOpen(false); setNotice(moving ? "Exam date moved. Your done sessions are kept." : `Your ${info.name} calendar is saved.`); }
    } catch (problem) { setFormError(problem instanceof Error ? problem.message : "Could not save the calendar."); }
  }

  return (
    <section className="camp-placement-card camp-exam-planner" id="plan-calendar" aria-labelledby="plan-calendar-title">
      <div className="camp-exam-planner-head">
        <div>
          <h2 id="plan-calendar-title"><CalendarDays size={20} aria-hidden="true" />{same && saved ? `Your ${info.name} calendar` : `Plan my ${info.name} calendar`}</h2>
          <p>{same && saved
            ? `Exam on ${longDate(saved.examDate)} · 6 sessions a week · 90 minutes.`
            : "Six 90-minute sessions a week from your start date to the exam: the course modules first, then two weeks of timed mocks."}</p>
        </div>
        {!open && <div className="camp-placement-actions">
          {same && saved && <Button asChild><Link href="/study-plan#exam-calendar">Open my calendar</Link></Button>}
          <Button variant={same && saved ? "outline" : "default"} type="button" onClick={startOpen}>{same && saved ? "Change the exam date" : "Plan my calendar"}</Button>
        </div>}
      </div>
      {open && (
        <form onSubmit={save} className="camp-schedule-form" noValidate>
          {saved && !same && <p className="camp-exam-replace" role="note">Saving replaces your {EXAM_INFO[saved.exam].name} calendar. Your CEFR plan stays as it is.</p>}
          <label>Exam date<input type="date" name="examDate" value={examDate} min={moving ? addDaysIso(localDateKey(new Date()), 1) : addDaysIso(start, 27)} max={addDaysIso(start, 365)} onChange={e => { setExamDate(e.target.value); setTouched(true); }} required /><small>{moving ? "Sessions before tomorrow stay as they are; the weeks after are rebuilt." : "Default: about 6 months after the start date. 4 weeks to 12 months."}</small></label>
          <label>Start date<input type="date" name="startDate" value={start} disabled={moving} min="2000-01-01" max="2100-11-30" onChange={e => { const v = e.target.value; setStart(v); if (!touched && /^\d{4}-\d{2}-\d{2}$/.test(v)) setExamDate(defaultExamDate(v)); }} required /></label>
          <label>Study time<input type="time" name="studyTime" value={time} onChange={e => setTime(e.target.value)} required /><small>{Intl.DateTimeFormat().resolvedOptions().timeZone} · Device local time</small></label>
          <label>Rest and catch-up day<SelectField value={String(rest)} onValueChange={v => setRest(Number(v))} aria-label="Rest and catch-up day">{WEEKDAYS.map((name, i) => <option key={name} value={i}>{name}</option>)}</SelectField><small>No new session that day.</small></label>
          {measured
            ? <p className="camp-exam-level" role="note"><strong>Your level: {levelLabel(measured)}</strong> · from your latest CEFR check.</p>
            : <label>Your current level<SelectField value={level} onValueChange={v => setLevel(v as PlacementLevel)} aria-label="Your current level">{CEFR_LEVELS.map(v => <option key={v} value={v}>{levelLabel(v)}</option>)}</SelectField><small>No CEFR result yet. <Link href="/placement-test">Take the level test</Link> for a measured level.</small></label>}
          <div className="camp-plan-format" role="status" aria-live="polite">
            {preview
              ? <p><strong>{preview.weeks} weeks · {preview.sessions.length} sessions</strong> · ends on the exam day, {longDate(examDate)}. {preview.modules.scheduled} of {preview.modules.total} course modules{preview.reviewWeeks.length ? ` · ${preview.reviewWeeks.length} review weeks` : ""} · last two weeks: timed {info.name} mocks and review.</p>
              : <p>{problem || "Check the dates."}</p>}
            {preview && preview.modules.scheduled < preview.modules.total && <p>{preview.modules.total - preview.modules.scheduled} modules do not fit before the exam. Choose a later date to cover the whole course.</p>}
          </div>
          {preview && <ExamGapNote level={measured ?? level} exam={exam} sessions={studyHours(preview)} />}
          <div className="camp-placement-actions"><Button type="submit" disabled={!!problem}>{moving ? "Move the exam date" : "Save my exam calendar"}</Button><Button variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</Button></div>
        </form>
      )}
      {(error || formError) && <p role="alert" className="camp-placement-error">{error || formError}</p>}
      {notice && <p role="status">{notice} <Link href="/study-plan#exam-calendar">Open my calendar</Link></p>}
    </section>
  );
}
