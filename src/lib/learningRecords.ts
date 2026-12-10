/**
 * Learning records a learner may choose to share with the owner: a summary of their latest placement,
 * their study plan settings and their mock-exam results. Opt-in only, and summaries only: no individual
 * answers, written texts, recordings or speaking transcripts ever leave the device through this path.
 */
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export const EXAMS = ['ielts-academic', 'ielts-general', 'toefl-ibt', 'b2-first'] as const;
export const GOALS = ['everyday', 'ielts', 'toefl', 'b2-first'] as const;
type Level = typeof LEVELS[number];
export type Score = { earned: number; possible: number };
export type LearningRecords = {
  placement: null | { completedAt: string; level: Level; language: Level; listening: Level | null; speaking: Level | null; correct: number; total: number; domains: Record<'grammar' | 'vocabulary' | 'reading', Score> };
  studyPlan: null | { goal: typeof GOALS[number]; startingLevel: Level; minutes: number; daysPerWeek: number; weeks: number | null; startDate: string; updatedAt: string; lessonsDone: number };
  /** M6: the exam calendar's dates and how many of its sessions are done. */
  examPlan?: null | { exam: typeof EXAMS[number]; examDate: string; startDate: string; weeks: number; done: number; total: number; updatedAt: string };
  exams: { certification: typeof EXAMS[number]; form: string; finishedAt: string; listening: Score; reading: Score; useOfEnglish: Score; writingTasks: number; speakingRecorded: number }[];
};
export const MAX_SHARED_EXAMS = 30;

const obj = (v: unknown): Record<string, any> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, any> : {};
const level = (v: unknown): Level | null => LEVELS.includes(v as Level) ? v as Level : null;
const int = (v: unknown, max: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max ? v as number : null;
const iso = (v: unknown) => typeof v === 'string' && v.length <= 40 && Number.isFinite(Date.parse(v)) && Date.parse(v) <= Date.now() + 86400000 ? new Date(v).toISOString() : null;
const score = (v: unknown): Score | null => { const s = obj(v), possible = int(s.possible, 1000), earned = int(s.earned, 1000); return possible !== null && earned !== null && earned <= possible ? { earned, possible } : null; };

/** Server- and client-side validation. Anything unexpected is dropped, never stored. */
export function cleanLearningRecords(value: unknown): LearningRecords {
  const v = obj(value), p = obj(v.placement), s = obj(v.studyPlan);
  let placement: LearningRecords['placement'] = null;
  const domains = obj(p.domains), d = { grammar: score(domains.grammar), vocabulary: score(domains.vocabulary), reading: score(domains.reading) };
  if (iso(p.completedAt) && level(p.level) && level(p.language) && int(p.correct, 500) !== null && int(p.total, 500) && (p.correct as number) <= p.total && d.grammar && d.vocabulary && d.reading)
    placement = { completedAt: iso(p.completedAt)!, level: level(p.level)!, language: level(p.language)!, listening: level(p.listening), speaking: level(p.speaking), correct: p.correct, total: p.total, domains: d as Record<'grammar' | 'vocabulary' | 'reading', Score> };
  let studyPlan: LearningRecords['studyPlan'] = null;
  if (GOALS.includes(s.goal) && level(s.startingLevel) && [15, 25, 40, 60, 90].includes(s.minutes) && int(s.daysPerWeek, 7) && typeof s.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.startDate) && iso(s.updatedAt) && int(s.lessonsDone, 1000) !== null)
    studyPlan = { goal: s.goal, startingLevel: level(s.startingLevel)!, minutes: s.minutes, daysPerWeek: s.daysPerWeek, weeks: [4, 8, 12, 26].includes(s.weeks) ? s.weeks : null, startDate: s.startDate, updatedAt: iso(s.updatedAt)!, lessonsDone: s.lessonsDone };
  const e = obj(v.examPlan), day = (x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
  let examPlan: LearningRecords['examPlan'] = null;
  if (EXAMS.includes(e.exam) && day(e.examDate) && day(e.startDate) && int(e.weeks, 53) && int(e.total, 400) && int(e.done, 400) !== null && (e.done as number) <= e.total && iso(e.updatedAt))
    examPlan = { exam: e.exam, examDate: e.examDate, startDate: e.startDate, weeks: e.weeks, done: e.done, total: e.total, updatedAt: iso(e.updatedAt)! };
  const exams: LearningRecords['exams'] = [];
  for (const raw of Array.isArray(v.exams) ? v.exams.slice(0, MAX_SHARED_EXAMS * 2) : []) {
    const e = obj(raw), listening = score(e.listening), reading = score(e.reading), useOfEnglish = score(e.useOfEnglish), finishedAt = iso(e.finishedAt);
    if (!EXAMS.includes(e.certification) || typeof e.form !== 'string' || !/^[\w.-]{1,40}$/.test(e.form) || !finishedAt || !listening || !reading || !useOfEnglish) continue;
    exams.push({ certification: e.certification, form: e.form, finishedAt, listening, reading, useOfEnglish, writingTasks: int(e.writingTasks, 10) ?? 0, speakingRecorded: int(e.speakingRecorded, 50) ?? 0 });
  }
  exams.sort((a, b) => b.finishedAt.localeCompare(a.finishedAt));
  return { placement, studyPlan, examPlan, exams: exams.slice(0, MAX_SHARED_EXAMS) };
}

/** Builds the shareable summary from this device's own records. Pure: the caller passes what it read. */
export function summariseLearningRecords(input: {
  placement?: { completedAt: string; profile: { level: string; language: string; listening: string | null; speaking: string | null }; core: { correct: number; total: number; domains: Record<string, { correct: number; total: number }> } } | null;
  schedule?: { goal: string; startingLevel: string; minutes: number; days: number[]; weeks?: number; startDate: string; updatedAt: string } | null;
  lessonsDone?: number;
  examPlan?: { exam: string; examDate: string; startDate: string; weeks: number; done: number; total: number; updatedAt: string } | null;
  exams?: { certification: string; form: string; finishedAt: number; result: { listening: Score; reading: Score; useOfEnglish: Score; writing: unknown[]; speakingRecorded: number } }[];
}): LearningRecords {
  const p = input.placement, s = input.schedule, d = (k: string) => ({ earned: p?.core.domains[k]?.correct ?? 0, possible: p?.core.domains[k]?.total ?? 0 });
  return cleanLearningRecords({
    placement: p ? { completedAt: p.completedAt, level: p.profile.level, language: p.profile.language, listening: p.profile.listening, speaking: p.profile.speaking, correct: p.core.correct, total: p.core.total, domains: { grammar: d('grammar'), vocabulary: d('vocabulary'), reading: d('reading') } } : null,
    studyPlan: s ? { goal: s.goal, startingLevel: s.startingLevel, minutes: s.minutes, daysPerWeek: s.days.length, weeks: s.weeks ?? null, startDate: s.startDate, updatedAt: s.updatedAt, lessonsDone: input.lessonsDone ?? 0 } : null,
    examPlan: input.examPlan ?? null,
    exams: (input.exams || []).map(e => ({ certification: e.certification, form: e.form, finishedAt: new Date(e.finishedAt).toISOString(), listening: { earned: e.result.listening.earned, possible: e.result.listening.possible }, reading: { earned: e.result.reading.earned, possible: e.result.reading.possible }, useOfEnglish: { earned: e.result.useOfEnglish.earned, possible: e.result.useOfEnglish.possible }, writingTasks: e.result.writing.length, speakingRecorded: e.result.speakingRecorded })),
  });
}
