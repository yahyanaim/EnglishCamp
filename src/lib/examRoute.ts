import { CEFR_LEVELS } from '@/data/placement/cefr';
import type { PlacementLevel } from '@/data/placement/questions';
import { courseCatalogue } from '@/data/course-catalogue';
import { HOURS_PER_LEVEL, ROUTE_COMPONENT_LABEL, type RouteComponent } from './sixMonthRouteData';
import { allocateSlots } from './sixMonthRoute';
import { localDateKey, parseStudyDate } from './studyPlanner';
import { createPlanLinker, planModule, type PlanBlock } from './planLinks';
import type { RouteCourseLesson } from './routeCourses';
import { addDaysIso, examWindowDays, EXAM_MAX_MOVES, EXAM_SESSION_MINUTES, type ExamId, type ExamSchedule } from './examSchedule';

/**
 * M6 exam calendar. Original EnglishCamp sequence: the exam's course modules spread over the weeks before the exam,
 * skill practice in between, review weeks when the window is longer than six months, and the last two weeks
 * for timed mock papers and review. A study plan, not an official syllabus or a guarantee of a score.
 */
export type ExamInfo = {
  name: string; short: string; course: string; target: PlacementLevel; targetLabel: string;
  weights: Record<RouteComponent, number>; guide: string;
};
const fourSkills = { language: 10, reading: 22.5, listening: 22.5, speaking: 22.5, writing: 22.5 };
export const EXAM_INFO: Record<ExamId, ExamInfo> = {
  'ielts-academic': { name: 'IELTS Academic', short: 'IELTS', course: 'band5-6', target: 'B2', targetLabel: 'B2 · IELTS 5.5–6.5', weights: fourSkills, guide: '/ielts' },
  'ielts-general': { name: 'IELTS General Training', short: 'IELTS', course: 'band7-8', target: 'C1', targetLabel: 'C1 · IELTS 7.0–8.0', weights: fourSkills, guide: '/levels/band7-8' },
  'toefl-ibt': { name: 'TOEFL iBT', short: 'TOEFL', course: 'band6-7', target: 'B2', targetLabel: 'B2 · TOEFL band 4', weights: fourSkills, guide: '/toefl' },
  'b2-first': { name: 'Cambridge B2 First', short: 'B2 First', course: 'band4-5', target: 'B2', targetLabel: 'B2 · B2 First', weights: { language: 20, reading: 20, listening: 20, speaking: 20, writing: 20 }, guide: '/levels/band4-5' },
};
export const EXAM_OF_COURSE: Record<string, ExamId> = Object.fromEntries(Object.entries(EXAM_INFO).map(([id, e]) => [e.course, id as ExamId]));
export const mockHref = (exam: ExamId) => `/mock-exam?exam=${exam}`;

/** The last two calendar weeks are for timed mocks and review. */
export const MOCK_WEEKS = 2;
/** Content weeks a six-month calendar has; longer windows turn the extra weeks into review weeks. */
export const BASE_CONTENT_WEEKS = 24;

export type ExamSession = {
  id: string; week: number; phase: number; start: Date; end: Date; minutes: number; component: RouteComponent; level: string;
  kind: 'study' | 'mock' | 'exam'; title: string; task: string; href: string; lesson?: RouteCourseLesson; parts?: PlanBlock[]; review?: boolean;
};
export type ExamRoute = {
  exam: ExamInfo & { id: ExamId }; weeks: number; days: number;
  sessions: ExamSession[];
  phases: { index: number; from: number; to: number; title: string; aim: string }[];
  checkpoints: { date: Date; week: number; kind: 'review' | 'mocks' | 'exam' }[];
  modules: { total: number; scheduled: number };
  reviewWeeks: number[]; mockFrom: number;
};

const SKILL_ORDER = ['writing', 'speaking', 'listening', 'reading'] as const;
const componentOf = (skills: string[]): RouteComponent => SKILL_ORDER.find(s => skills.includes(s)) ?? 'language';
export function examModules(exam: ExamId): RouteCourseLesson[] {
  const course = courseCatalogue.find(c => c.id === EXAM_INFO[exam].course);
  if (!course) throw new Error(`Unknown course for ${exam}`);
  return course.lessons.map(l => ({ key: `course:${l.id}`, kind: 'course', title: l.title, href: `/levels/${course.id}/lessons/${l.id}`, component: componentOf(l.skills), course: { id: course.id, title: course.title }, progressKey: l.id }));
}

const PRACTICE_HREF: Record<RouteComponent, string> = { language: '/grammar', reading: '/reading', listening: '/listening', speaking: '/english-coach', writing: '/writing' };
const jsDay = (iso: string) => new Date(iso + 'T12:00:00Z').getUTCDay();

type Day = { index: number; date: string; week: number; part: 'content' | 'review' | 'mock' | 'exam' };
/** The shape of one calendar: which days study, which weeks review and where the mock fortnight starts. */
function layout(startDate: string, examDate: string, restDay: number) {
  const total = examWindowDays(startDate, examDate), examIndex = total - 1, weeks = Math.ceil(total / 7), mockStart = (weeks - 2) * 7;
  const contentWeeks = Math.ceil(mockStart / 7), extra = Math.max(0, contentWeeks - BASE_CONTENT_WEEKS);
  // Review weeks are spread evenly through the content weeks, never the first one.
  const reviewWeeks = new Set(Array.from({ length: extra }, (_, j) => Math.round(((j + 1) * contentWeeks) / (extra + 1)) + 1).filter(w => w > 1 && w <= contentWeeks));
  const days: Day[] = [];
  for (let i = 0; i < total; i++) {
    const date = addDaysIso(startDate, i), week = Math.floor(i / 7) + 1;
    if (i === examIndex) { days.push({ index: i, date, week, part: 'exam' }); continue; }
    if (jsDay(date) === restDay) continue;
    days.push({ index: i, date, week, part: i >= mockStart ? 'mock' : reviewWeeks.has(week) ? 'review' : 'content' });
  }
  return { total, weeks, mockStart, mockWeek: Math.floor(mockStart / 7) + 1, contentWeeks, reviewWeeks: Array.from(reviewWeeks).sort((a, b) => a - b), days };
}

/** Which calendar governs each day: earlier calendars up to each move, then the current one. */
function regimes(s: ExamSchedule) {
  const moves = s.moves ?? [];
  return [...moves.map((m, i) => ({ examDate: m.examDate, restDay: m.restDay, from: i ? moves[i - 1].on : s.startDate, until: m.on as string | null })),
    { examDate: s.examDate, restDay: s.restDay, from: moves.length ? moves[moves.length - 1].on : s.startDate, until: null as string | null }];
}

export function buildExamRoute(s: ExamSchedule): ExamRoute {
  const info = EXAM_INFO[s.exam], exam = { ...info, id: s.exam }, level = info.target;
  const all = examModules(s.exam), placed = new Set<string>(), sessions: ExamSession[] = [];
  const current = layout(s.startDate, s.examDate, s.restDay);
  const half = Math.ceil(current.contentWeeks / 2), mockWeek = current.mockWeek;
  const phases = [
    { index: 1, from: 1, to: Math.min(half, mockWeek - 1), title: 'Learn the exam', aim: `Work through the ${info.name} course modules: task types, strategies and the language each part tests.` },
    { index: 2, from: half + 1, to: mockWeek - 1, title: 'Build exam skills', aim: 'Finish the modules and practise every skill at exam level, with review weeks when the calendar is long.' },
    { index: 3, from: mockWeek, to: current.weeks, title: 'Timed mocks', aim: `Two timed ${info.name} practice papers, with a review of each part in between.` },
  ].filter(p => p.from <= p.to);
  const phaseOf = (week: number) => (phases.find(p => week >= p.from && week <= p.to) ?? phases[phases.length - 1]).index;
  for (const r of regimes(s)) {
    const plan = layout(s.startDate, r.examDate, r.restDay);
    // This calendar is laid out from where it took over; only the days before the next move are kept.
    const rest = plan.days.filter(d => d.date >= r.from), window = rest.filter(d => r.until === null || d.date < r.until);
    // Modules not yet placed, spread evenly over this calendar's remaining content days (in course order).
    const queue = all.filter(m => !placed.has(m.key)), content = rest.filter(d => d.part === 'content');
    const moduleAt = new Map<number, RouteCourseLesson>();
    if (content.length >= queue.length) queue.forEach((m, j) => moduleAt.set(content[Math.floor((j * content.length) / Math.max(1, queue.length))].index, m));
    else content.forEach((d, j) => moduleAt.set(d.index, queue[j]));
    const freeContent = content.filter(d => !moduleAt.has(d.index)), slots = allocateSlots(info.weights, freeContent.length);
    const slotOf = new Map(freeContent.map((d, j) => [d.index, slots[j]]));
    const link = createPlanLinker(), weekSlot = new Map<number, number>(), reviewed: RouteCourseLesson[] = [...all.filter(m => placed.has(m.key))];
    const mockDays = plan.days.filter(d => d.part === 'mock'), secondMock = mockDays.find(d => d.index >= plan.mockStart + 7) ?? mockDays[Math.floor(mockDays.length / 2)];
    let reviewN = 0, practiceN = 0;
    for (const d of window) {
      const start = parseStudyDate(d.date, s.time), end = new Date(start.getTime() + EXAM_SESSION_MINUTES * 60000);
      const phase = phaseOf(d.week);
      const base = { id: `${s.id}-exam-${d.date}`, week: d.week, phase, start, end, minutes: EXAM_SESSION_MINUTES, level };
      const slot = weekSlot.get(d.week) ?? 0; weekSlot.set(d.week, slot + 1);
      const parts = (component: RouteComponent, main: { title: string; href: string }, lesson: boolean, extra: { module?: RouteCourseLesson; review?: boolean } = {}) =>
        link({ week: d.week, component, level, slot, main, lesson, exam: true, review: extra.review, module: extra.module && planModule(extra.module) });
      if (d.part === 'exam') {
        sessions.push({ ...base, component: 'reading', kind: 'exam', title: `Exam day · ${info.name}`, task: 'Your exam. No new study today: check the time, the place and the ID you need, and arrive early.', href: info.guide });
      } else if (d.part === 'mock') {
        const k = mockDays.indexOf(d), last = k === mockDays.length - 1;
        if (k === 0 || d === secondMock) {
          const first = k === 0;
          sessions.push({ ...base, component: 'reading', kind: 'mock', title: `Timed mock ${first ? 1 : 2} · ${info.name} practice paper`, task: first
            ? `Sit the ${info.name} practice paper under exam timing, in one sitting if you can. A full paper takes longer than a normal session, so keep the extra time free. Mark it straight after.`
            : `Sit the ${info.name} practice paper again under exam timing. Compare each part with mock 1 and note what changed.`, href: mockHref(s.exam) });
        } else if (last) {
          sessions.push({ ...base, component: 'language', kind: 'study', title: 'Before the exam · light review', task: 'Re-read your error log and your best answers. Check the exam format once more, prepare what you need and rest.', href: info.guide, review: true });
        } else {
          const component = (['reading', 'listening', 'writing', 'speaking'] as const)[reviewN++ % 4];
          sessions.push({ ...base, component, kind: 'study', review: true, title: `Mock review · ${ROUTE_COMPONENT_LABEL[component]}`,
            task: `Go through the ${ROUTE_COMPONENT_LABEL[component].toLowerCase()} part of your last ${info.name} mock: correct every mistake and write why the right answer is right. Then do one timed task of the same type.`,
            href: mockHref(s.exam) });
        }
      } else if (d.part === 'review') {
        const m = reviewed.length ? reviewed[practiceN++ % reviewed.length] : null;
        const title = m ? `Review week · ${m.title}` : 'Review week · your mistakes', href = m ? m.href : '/weak-areas', component = m?.component ?? 'language';
        sessions.push({ ...base, component, kind: 'study', review: true, title, href, lesson: m ?? undefined,
          task: m ? 'Review week: redo this module\'s practice without notes, compare with your first attempt and fix what you still miss.' : 'Review week: go back over the mistakes you saved and practise each one again.',
          parts: parts(component, { title, href }, !!m, { module: m ?? undefined, review: true }) });
      } else {
        const m = moduleAt.get(d.index);
        if (m) {
          placed.add(m.key); reviewed.push(m);
          const x: ExamSession = { ...base, component: m.component, kind: 'study', title: m.title, href: m.href, lesson: m, task: `${m.course.title} module: work through it, do the practice, then mark it complete.` };
          x.parts = parts(m.component, { title: m.title, href: m.href }, true, { module: m }); x.href = x.parts[1]?.href ?? m.href;
          sessions.push(x);
        } else {
          const component = slotOf.get(d.index)!, title = `${info.short} ${ROUTE_COMPONENT_LABEL[component].toLowerCase()} practice`;
          const x: ExamSession = { ...base, component, kind: 'study', title, href: PRACTICE_HREF[component], task: `Practise ${ROUTE_COMPONENT_LABEL[component].toLowerCase()} at ${level} with the four blocks below, then write down one thing to do better in the exam.` };
          x.parts = parts(component, { title, href: PRACTICE_HREF[component] }, false); x.href = x.parts[1]?.href ?? x.href;
          sessions.push(x);
        }
      }
    }
  }
  const at = (iso: string) => new Date(iso + 'T12:00:00');
  const checkpoints: ExamRoute['checkpoints'] = [
    ...current.reviewWeeks.map(w => ({ date: at(addDaysIso(s.startDate, (w - 1) * 7)), week: w, kind: 'review' as const })),
    { date: at(addDaysIso(s.startDate, current.mockStart)), week: mockWeek, kind: 'mocks' },
    { date: at(s.examDate), week: current.weeks, kind: 'exam' },
  ];
  return { exam, weeks: current.weeks, days: current.total, sessions, phases, checkpoints, modules: { total: all.length, scheduled: placed.size }, reviewWeeks: current.reviewWeeks, mockFrom: mockWeek };
}

/** Level gap: how far the learner is from the exam's usual level and whether the calendar has the hours for it. */
export function examGap(level: PlacementLevel, exam: ExamId, studySessions: number) {
  const target = EXAM_INFO[exam].target, short = CEFR_LEVELS.indexOf(target) - CEFR_LEVELS.indexOf(level);
  const planned = Math.round((studySessions * EXAM_SESSION_MINUTES) / 60), needed = Math.max(0, short) * HOURS_PER_LEVEL;
  return { target, short, planned, needed, large: short > 0 && planned < needed };
}

/** The study sessions of a calendar (mocks and the exam day excluded), for the level-gap check. */
export const studyHours = (route: ExamRoute) => route.sessions.filter(x => x.kind === 'study').length;

/** Today's week in the calendar, clamped to its weeks. */
export const examCurrentWeek = (s: ExamSchedule, weeks: number, today = localDateKey(new Date())) =>
  Math.min(weeks, Math.max(1, Math.floor((Date.parse(today) - Date.parse(s.startDate)) / (7 * 86400000)) + 1));

/** Move the exam date (or rest day). Sessions before tomorrow keep their content and their done state. */
export function moveExamDate(s: ExamSchedule, examDate: string, restDay: number, today = localDateKey(new Date()), at = new Date()): ExamSchedule {
  const on = addDaysIso(today, 1), moves = s.moves ?? [], lastOn = moves.length ? moves[moves.length - 1].on : s.startDate;
  // Before the calendar starts, or twice on one day, the date simply changes.
  if (on <= s.startDate || on <= lastOn || on > s.examDate) return { ...s, examDate, restDay, updatedAt: at.toISOString() };
  if (moves.length >= EXAM_MAX_MOVES) throw new Error('This calendar has been moved too many times. Make a new calendar instead.');
  return { ...s, examDate, restDay, updatedAt: at.toISOString(), moves: [...moves, { on, examDate: s.examDate, restDay: s.restDay }] };
}
