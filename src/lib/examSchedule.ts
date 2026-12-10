import { CEFR_LEVELS } from '@/data/placement/cefr';
import type { PlacementLevel } from '@/data/placement/questions';

/**
 * M6: an exam preparation calendar. It sits next to the CEFR plan (PlacementRecord.examSchedule)
 * and uses the same 6 × 90-minute week: six study days, one rest day.
 * Kept free of heavy imports so placement.ts can validate it without loading the route builder.
 */
export const EXAM_IDS = ['ielts-academic', 'ielts-general', 'toefl-ibt', 'b2-first'] as const;
export type ExamId = typeof EXAM_IDS[number];

/** A date move: the calendar in force before `on` (exam date and rest day). Done sessions before it never change. */
export type ExamMove = { on: string; examDate: string; restDay: number };
export type ExamSchedule = {
  id: string; updatedAt: string; kind: 'exam'; exam: ExamId;
  examDate: string; startDate: string; time: string; restDay: number;
  startingLevel: PlacementLevel; levelSource: 'cefr' | 'chosen';
  moves?: ExamMove[];
};

export const EXAM_MIN_DAYS = 28;   // 4 weeks, exam day included
export const EXAM_MAX_DAYS = 366;  // 12 months, exam day included
export const EXAM_MAX_MOVES = 12;
export const EXAM_SESSION_MINUTES = 90;

const DAY = 86400000;
const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const utcDay = (iso: string) => Date.parse(iso + 'T00:00:00Z');
const validDate = (s: unknown): s is string => typeof s === 'string' && dateRe.test(s) && Number.isFinite(utcDay(s)) && new Date(utcDay(s)).toISOString().slice(0, 10) === s;
const restOk = (n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 6;

/** Days from start to exam day, both included. */
export const examWindowDays = (startDate: string, examDate: string) => Math.round((utcDay(examDate) - utcDay(startDate)) / DAY) + 1;
export const examWeeks = (startDate: string, examDate: string) => Math.ceil(examWindowDays(startDate, examDate) / 7);
export const addDaysIso = (iso: string, n: number) => new Date(utcDay(iso) + n * DAY).toISOString().slice(0, 10);
/** Default exam date: the last day of week 26, so the default calendar is exactly 26 weeks and ends on the exam day. */
export const defaultExamDate = (startDate: string) => addDaysIso(startDate, 26 * 7 - 1);

/** Why a start and exam date cannot make a calendar, or '' when they can. */
export function examWindowProblem(startDate: string, examDate: string) {
  if (!validDate(startDate) || !validDate(examDate)) return 'Choose a valid start date and exam date.';
  const days = examWindowDays(startDate, examDate);
  if (days < EXAM_MIN_DAYS) return 'Leave at least 4 weeks between the start date and the exam.';
  if (days > EXAM_MAX_DAYS) return 'Choose an exam date within 12 months of the start date.';
  return '';
}

export function validExamSchedule(value: unknown): value is ExamSchedule {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const s = value as ExamSchedule;
  if (s.kind !== 'exam' || !EXAM_IDS.includes(s.exam)) return false;
  if (typeof s.id !== 'string' || !/^[\w-]{6,80}$/.test(s.id) || typeof s.updatedAt !== 'string' || !Number.isFinite(Date.parse(s.updatedAt))) return false;
  if (!validDate(s.startDate) || !validDate(s.examDate) || examWindowProblem(s.startDate, s.examDate)) return false;
  if (typeof s.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) || !restOk(s.restDay)) return false;
  if (!CEFR_LEVELS.includes(s.startingLevel) || !['cefr', 'chosen'].includes(s.levelSource)) return false;
  if (s.moves !== undefined) {
    if (!Array.isArray(s.moves) || s.moves.length > EXAM_MAX_MOVES) return false;
    let last = s.startDate;
    for (const m of s.moves) {
      // Each move starts after the previous one and inside the calendar it replaced.
      if (!m || !validDate(m.on) || !validDate(m.examDate) || !restOk(m.restDay) || m.on <= last || examWindowProblem(s.startDate, m.examDate) || m.on > m.examDate) return false;
      last = m.on;
    }
    if (s.examDate < last) return false;
  }
  return true;
}
