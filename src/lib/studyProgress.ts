import { cefrProfile, type CefrResult } from './cefrPlacement';
import type { ArchivedStudyPlan, PlacementRecord, StudySchedule } from './placement';
import { buildSixMonthRoute } from './sixMonthRoute';

/** XP for a study session the first time it is marked done, capped per local day. */
export const STUDY_SESSION_XP = 5;
export const STUDY_SESSION_XP_DAILY_CAP = 6;

export function localDayKey(date = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Toggle one study session. Marking a session done for the first time earns XP,
 * at most STUDY_SESSION_XP_DAILY_CAP sessions a day; un-ticking never removes XP
 * and ticking the same session again never pays twice.
 */
export function toggleStudySession(record: PlacementRecord, id: string, today = localDayKey()): { record: PlacementRecord; xp: number } {
  const done = record.studyDone ?? [];
  if (done.includes(id)) return { record: { ...record, studyDone: done.filter(x => x !== id) }, xp: 0 };
  const awarded = record.studyXp ?? {};
  const paidToday = Object.values(awarded).filter(day => day === today).length;
  const pays = !awarded[id] && paidToday < STUDY_SESSION_XP_DAILY_CAP;
  return {
    record: { ...record, studyDone: [...done, id], ...(pays ? { studyXp: { ...awarded, [id]: today } } : {}) },
    xp: pays ? STUDY_SESSION_XP : 0,
  };
}

/** Sessions of the active plan, counted the same way the timetable and the route count them. */
export function planSessionCount(schedule: StudySchedule) {
  if (schedule.weeks === 26) return buildSixMonthRoute(schedule).sessions.length;
  return (schedule.weeks || 4) * schedule.days.length;
}

export function planDoneCount(record: PlacementRecord, schedule = record.schedule) {
  if (!schedule) return 0;
  const prefix = `${schedule.id}-`;
  return new Set((record.studyDone ?? []).filter(id => id.startsWith(prefix))).size;
}

export function planEndDate(schedule: StudySchedule) {
  const start = Date.parse(`${schedule.startDate}T00:00:00`);
  return new Date(start + (schedule.weeks || 4) * 7 * 86400000);
}

export type PlanCheckpoint = {
  stage: 'mid-point' | 'final';
  start: CefrResult;
  now: CefrResult;
  done: number;
  total: number;
  week: number;
};

/**
 * A re-test taken after the plan was saved. The plan keeps its level and its
 * done sessions; this compares the result the plan was built on with the new one.
 */
export function planCheckpoint(record: PlacementRecord, now = new Date()): PlanCheckpoint | null {
  const schedule = record.schedule, results = record.cefr?.results ?? [];
  if (!schedule || results.length < 2) return null;
  const latest = results.at(-1)!;
  const saved = Date.parse(schedule.updatedAt);
  if (!(Date.parse(latest.completedAt) > saved)) return null;
  const start = [...results].reverse().find(r => Date.parse(r.completedAt) <= saved) ?? results[0];
  if (start.id === latest.id) return null;
  const total = planSessionCount(schedule), done = planDoneCount(record, schedule);
  const elapsed = Math.floor((now.getTime() - Date.parse(`${schedule.startDate}T00:00:00`)) / (7 * 86400000)) + 1;
  const weeks = schedule.weeks || 4, week = Math.min(weeks, Math.max(1, elapsed));
  const finished = done >= total || now.getTime() >= planEndDate(schedule).getTime();
  return { stage: finished ? 'final' : 'mid-point', start, now: latest, done, total, week };
}

export type SkillChange = { skill: 'reading' | 'listening' | 'writing' | 'speaking'; start: string | null; now: string | null };

export function skillChanges(start: CefrResult, now: CefrResult): SkillChange[] {
  const a = cefrProfile(start).skills, b = cefrProfile(now).skills;
  return (['reading', 'listening', 'writing', 'speaking'] as const).map(skill => ({ skill, start: a[skill].level ?? null, now: b[skill].level ?? null }));
}

/** Keep a short history entry, then clear the plan so a new one can be built from the latest result. */
export function archiveActivePlan(record: PlacementRecord, at = new Date()): PlacementRecord {
  const schedule = record.schedule;
  if (!schedule) return record;
  const entry: ArchivedStudyPlan = {
    id: schedule.id,
    startDate: schedule.startDate,
    startingLevel: schedule.startingLevel,
    weeks: schedule.weeks || 4,
    done: planDoneCount(record, schedule),
    total: planSessionCount(schedule),
    archivedAt: at.toISOString(),
  };
  return { ...record, schedule: null, archivedPlans: [...(record.archivedPlans ?? []), entry].slice(-20) };
}
