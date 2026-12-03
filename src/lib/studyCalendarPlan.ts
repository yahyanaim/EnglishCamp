import type { CalendarPlan, CalendarSession } from '@/components/placement/RouteCalendar';
import type { RouteComponent } from '@/lib/sixMonthRouteData';
import type { StudyPriority, StudySchedule } from '@/lib/placement';
import type { StudySession } from '@/lib/studyPlanner';

/** Grammar and vocabulary share the "language" colour, like the 6-month route. */
export const DOMAIN_COMPONENT: Record<StudyPriority, RouteComponent> = { grammar: 'language', vocabulary: 'language', reading: 'reading', listening: 'listening', speaking: 'speaking', writing: 'writing' };

/**
 * The 4-, 8- and 12-week timetables in the calendar's shape: each 4-week cycle is a block and its
 * readiness review is the checkpoint on the cycle's last day. Session ids are kept, so "done" marks
 * stay the same ones the week list uses.
 */
export function shortPlanCalendar(schedule: StudySchedule, sessions: StudySession[], plan: { title: string; aim: string; weeks: { title: string }[] }, subtitle: string): CalendarPlan {
  const weeks = schedule.weeks || 4, cycles = Math.max(1, Math.ceil(weeks / 4));
  const lastDay = (cycle: number) => { const d = new Date(`${schedule.startDate}T12:00:00`); d.setDate(d.getDate() + cycle * 28 - 1); return d; };
  const calendarSessions: CalendarSession[] = sessions.map(s => ({
    id: s.id, week: s.week, phase: Math.ceil(s.week / 4), start: s.start, end: s.end, minutes: s.minutes,
    component: DOMAIN_COMPONENT[s.resource.domain], level: s.level, kind: 'study', title: s.resource.title,
    task: s.practice, href: s.resource.href, check: s.success, output: s.task, parts: s.parts,
  }));
  return {
    sessions: calendarSessions,
    phases: Array.from({ length: cycles }, (_, i) => ({ index: i + 1, from: i * 4 + 1, to: Math.min(weeks, i * 4 + 4), title: i === 0 ? plan.title : 'New topics, same level', aim: plan.aim })),
    checkpoints: Array.from({ length: cycles }, (_, i) => ({ date: lastDay(i + 1), week: Math.min(weeks, i * 4 + 4), kind: 'checkpoint' })),
    weeks, subtitle, phaseShort: 'C', phaseNoun: 'Cycle',
  };
}
