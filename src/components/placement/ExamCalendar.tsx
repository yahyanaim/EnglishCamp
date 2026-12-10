"use client";
import { levelLabel } from "@/data/levelTitles";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { RouteCalendar } from "@/components/placement/RouteCalendar";
import { usePlanAccess } from "@/components/placement/usePlanAccess";
import { useSessionProfile } from "@/components/session/SessionProvider";
import { toggleStudySession } from "@/lib/studyProgress";
import { buildExamRoute, examCurrentWeek, studyHours, EXAM_INFO } from "@/lib/examRoute";
import { useProgress } from "@/store/useProgress";
import type { PlacementRecord } from "@/lib/placement";
import { ExamGapNote } from "./ExamCalendarPlanner";

const longDate = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" });

/** M6: the saved exam calendar on My Study Plan, next to the CEFR plan, with its own progress. */
export function ExamCalendar({ record, update }: { record: PlacementRecord; update: (change: (r: PlacementRecord) => PlacementRecord) => boolean }) {
  const schedule = record.examSchedule!;
  const route = useMemo(() => buildExamRoute(schedule), [schedule]);
  const info = EXAM_INFO[schedule.exam], done = new Set(record.studyDone ?? []);
  const completed = route.sessions.filter(s => done.has(s.id)).length, currentWeek = examCurrentWeek(schedule, route.weeks);
  const { profile } = useSessionProfile();
  const { examLocked } = usePlanAccess(record, !!profile?.cloudId);
  const [confirm, setConfirm] = useState(false);
  // Links to #exam-calendar arrive before the calendar renders; scroll once it is on the page.
  useEffect(() => { if (window.location.hash === "#exam-calendar") requestAnimationFrame(() => document.getElementById("exam-calendar")?.scrollIntoView({ block: "start" })); }, []);
  const daysLeft = Math.round((Date.parse(schedule.examDate + "T12:00:00") - Date.now()) / 86400000);
  const lock = examLocked ? { afterWeek: 1, href: "/membership?from=plan", title: "Part of the full plan", detail: "Week 1 is open. Subscribe to open this session and every week after it.", action: "Unlock the full plan" } : null;
  const calendarPlan = useMemo(() => ({ ...route, subtitle: `${info.name} · exam ${longDate(schedule.examDate)}`, phaseShort: "S", phaseNoun: "Stage" }), [route, info.name, schedule.examDate]);
  const toggle = (id: string) => { let xp = 0; if (update(r => { const next = toggleStudySession(r, id); xp = next.xp; return next.record; }) && xp) useProgress.getState().addXP(xp); };
  const remove = () => update(r => { const { examSchedule: _gone, ...rest } = r; return rest; });

  return (
    <section className="camp-route camp-exam-route" id="exam-calendar" aria-labelledby="exam-calendar-heading">
      <header className="camp-route-hero">
        <div className="camp-route-hero-main">
          <p className="camp-route-eyebrow">Exam calendar</p>
          <h2 id="exam-calendar-heading">{info.name}</h2>
          <p>{route.weeks} weeks · 6 sessions a week · 90 minutes · exam on {longDate(schedule.examDate)}{daysLeft >= 0 ? ` · ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left` : ""}</p>
          <div className="camp-route-progress" role="progressbar" aria-label="Exam calendar sessions completed" aria-valuemin={0} aria-valuemax={route.sessions.length} aria-valuenow={completed}><span style={{ width: `${(completed / Math.max(1, route.sessions.length)) * 100}%` }} /></div>
          <p className="camp-route-progress-label">{completed} of {route.sessions.length} sessions done · week {currentWeek} of {route.weeks}</p>
        </div>
        <aside className="camp-route-exam">
          <GraduationCap size={22} aria-hidden="true" />
          <p className="camp-route-eyebrow">Usual target</p>
          <strong>{info.targetLabel}</strong>
          <span>Your level: {levelLabel(schedule.startingLevel)}{schedule.levelSource === "cefr" ? " (CEFR check)" : " (your choice)"}</span>
          <small>{route.modules.scheduled} of {route.modules.total} course modules{route.reviewWeeks.length ? ` · ${route.reviewWeeks.length} review weeks` : ""} · timed mocks from week {route.mockFrom}</small>
          <Link href={`/levels/${info.course}`}>Open the course</Link>
        </aside>
      </header>
      <ExamGapNote level={schedule.startingLevel} exam={schedule.exam} sessions={studyHours(route)} />
      <RouteCalendar route={calendarPlan} startDate={schedule.startDate} currentWeek={currentWeek} done={done} onToggle={toggle} lock={lock} />
      <div className="camp-placement-actions">
        <Button asChild variant="outline"><Link href={`/levels/${info.course}#plan-calendar`}><CalendarDays size={16} aria-hidden="true" />Change the exam date</Link></Button>
        {confirm
          ? <><span role="status">Remove this exam calendar? Your CEFR plan stays.</span><Button variant="destructive" type="button" onClick={() => { remove(); setConfirm(false); }}>Remove</Button><Button variant="ghost" type="button" onClick={() => setConfirm(false)}>Keep it</Button></>
          : <Button variant="ghost" type="button" onClick={() => setConfirm(true)}>Remove exam calendar</Button>}
      </div>
    </section>
  );
}
