process.env.TZ = 'Europe/Paris';
require('./register.cjs');
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { toggleStudySession, planCheckpoint, archiveActivePlan, planSessionCount, planDoneCount, skillChanges, STUDY_SESSION_XP, STUDY_SESSION_XP_DAILY_CAP } = require('../src/lib/studyProgress.ts');
const { readPlacement, savePlacement, emptyPlacement } = require('../src/lib/placement.ts');
const { CEFR_TEST_VERSION, CEFR_QUESTIONS, CEFR_LISTENING } = require('../src/data/placement/cefr.ts');
const { cefrSpeakingTasks, cefrWritingTasks } = require('../src/lib/cefrPlacement.ts');

const schedule = (c = {}) => ({ id: 'plan-a2-0001', updatedAt: '2027-01-04T09:00:00Z', startDate: '2027-01-04', time: '18:00', days: [1, 2, 3, 4, 5, 6], minutes: 90, goal: 'everyday', startingLevel: 'A2', weeks: 26, ...c });
const result = (id, completedAt, correctUpTo = 'A2') => {
  const upTo = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(correctUpTo);
  const pick = q => ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(q.level) <= upTo ? q.answer : (q.answer + 1) % q.options.length;
  return { id, version: CEFR_TEST_VERSION, completedAt, taskLevel: 'A2',
    answers: Object.fromEntries(CEFR_QUESTIONS.map(q => [q.id, pick(q)])),
    listening: Object.fromEntries(CEFR_LISTENING.map(q => [q.id, pick(q)])),
    speaking: Object.fromEntries(cefrSpeakingTasks('A2').map(t => [t.id, { status: 'skipped' }])),
    writing: Object.fromEntries(cefrWritingTasks('A2').map(t => [t.id, { status: 'skipped', text: '' }])) };
};
const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

test('a session earns XP once, un-ticking keeps it, and at most six sessions pay per day', () => {
  let r = { ...emptyPlacement(), schedule: schedule() };
  let out = toggleStudySession(r, 'plan-a2-0001-route-0', '2027-01-04');
  assert.equal(out.xp, STUDY_SESSION_XP); r = out.record;
  out = toggleStudySession(r, 'plan-a2-0001-route-0', '2027-01-04');
  assert.equal(out.xp, 0); assert.deepEqual(out.record.studyDone, []); r = out.record;
  out = toggleStudySession(r, 'plan-a2-0001-route-0', '2027-01-04');
  assert.equal(out.xp, 0, 'ticking the same session again never pays twice'); r = out.record;
  for (let i = 1; i < STUDY_SESSION_XP_DAILY_CAP; i++) { out = toggleStudySession(r, `plan-a2-0001-route-${i}`, '2027-01-04'); assert.equal(out.xp, STUDY_SESSION_XP); r = out.record; }
  out = toggleStudySession(r, 'plan-a2-0001-route-50', '2027-01-04');
  assert.equal(out.xp, 0, 'the seventh session of the day is ticked without XP'); assert.ok(out.record.studyDone.includes('plan-a2-0001-route-50'));
  out = toggleStudySession(out.record, 'plan-a2-0001-route-51', '2027-01-05');
  assert.equal(out.xp, STUDY_SESSION_XP, 'a new day pays again');
});

test('a re-test after the plan was saved is a mid-point checkpoint that keeps the plan and its done sessions', () => {
  const done = Array.from({ length: 78 }, (_, i) => `plan-a2-0001-route-${i}`);
  const r = { ...emptyPlacement(), status: 'complete', schedule: schedule(), studyDone: [...done, 'old-plan-route-1'],
    cefr: { status: 'complete', answers: {}, listening: {}, speaking: {}, writing: {}, results: [result('first-result', '2027-01-03T10:00:00Z'), result('week-13-result', '2027-03-29T10:00:00Z', 'B1')] } };
  const cp = planCheckpoint(r, new Date('2027-03-29T12:00:00Z'));
  assert.equal(cp.stage, 'mid-point'); assert.equal(cp.start.id, 'first-result'); assert.equal(cp.now.id, 'week-13-result');
  assert.equal(cp.done, 78); assert.equal(cp.total, planSessionCount(schedule())); assert.equal(cp.total, 156); assert.equal(cp.week, 13);
  assert.equal(planDoneCount(r), 78, 'only sessions of the active plan count');
  const changes = skillChanges(cp.start, cp.now);
  assert.deepEqual(changes.map(c => c.skill), ['reading', 'listening', 'writing', 'speaking']);
  assert.deepEqual(changes.find(c => c.skill === 'reading'), { skill: 'reading', start: 'A2', now: 'B1' });
  assert.equal(changes.find(c => c.skill === 'speaking').now, null, 'skipped skills stay unassessed');
  const end = planCheckpoint(r, new Date('2027-07-05T12:00:00Z'));
  assert.equal(end.stage, 'final', 'after week 26 the checkpoint becomes the six-month summary');
  assert.equal(planCheckpoint({ ...r, cefr: { ...r.cefr, results: [result('first-result', '2027-01-03T10:00:00Z')] } }), null, 'no re-test, no checkpoint');
  assert.equal(planCheckpoint({ ...r, schedule: null }), null, 'no plan, no checkpoint');
});

test('rebuilding archives the old plan with its counts and clears the active plan', () => {
  const r = { ...emptyPlacement(), schedule: schedule(), studyDone: ['plan-a2-0001-route-0', 'plan-a2-0001-route-1'] };
  const next = archiveActivePlan(r, new Date('2027-07-05T12:00:00Z'));
  assert.equal(next.schedule, null); assert.deepEqual(next.studyDone, r.studyDone, 'history of done sessions is kept');
  assert.deepEqual(next.archivedPlans, [{ id: 'plan-a2-0001', startDate: '2027-01-04', startingLevel: 'A2', weeks: 26, done: 2, total: 156, archivedAt: '2027-07-05T12:00:00.000Z' }]);
});

test('saved records keep session XP and archived plans, and drop malformed entries', () => {
  const store = memory();
  savePlacement(store, { ...emptyPlacement(), studyXp: { 'plan-a2-0001-route-0': '2027-01-04', bad: 'x', 'plan-a2-0001-route-1': 'not-a-day' },
    archivedPlans: [{ id: 'plan-a2-0001', startDate: '2027-01-04', startingLevel: 'A2', weeks: 26, done: 120, total: 156, archivedAt: '2027-07-05T12:00:00.000Z' }, { id: '<script>', startDate: 'x' }] });
  const r = readPlacement(store);
  assert.deepEqual(r.studyXp, { 'plan-a2-0001-route-0': '2027-01-04' });
  assert.equal(r.archivedPlans.length, 1); assert.equal(r.archivedPlans[0].done, 120);
  const old = memory(); savePlacement(old, emptyPlacement());
  const legacy = readPlacement(old); assert.equal(legacy.studyXp, undefined); assert.equal(legacy.archivedPlans, undefined);
});

test('finishing a re-test no longer replaces the plan id or its starting level', () => {
  const page = fs.readFileSync(path.join(__dirname, '..', 'src/app/placement-test/page.tsx'), 'utf8');
  assert.doesNotMatch(page, /schedule:r\.schedule\?\{\.\.\.r\.schedule,id:crypto\.randomUUID\(\)/);
  assert.match(page, /schedule:r\.schedule\}/);
  assert.match(page, /<PlanCheckpointCard /);
});
