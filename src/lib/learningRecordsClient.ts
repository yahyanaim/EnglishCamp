"use client";
import { cloudLearnerPrefix, learnerStorage } from './learnerStorage';
import { readSessionProfile } from './sessionProfile';
import { readPlacement, placementProfile, gradePlacement } from './placement';
import { historyStorageKey, resultFor, type ExamAttempt } from './mockExam';
import { MOCK_PAPERS } from '@/data/mock-exams';
import type { Certification } from '@/data/mock-exams/types';
import { summariseLearningRecords, type LearningRecords } from './learningRecords';
import { buildExamRoute } from './examRoute';

const consentKey = (id: string) => cloudLearnerPrefix(id) + 'records-share-v1';
export const currentCloudId = () => { try { return readSessionProfile(sessionStorage)?.cloudId || null; } catch { return null; } };
export function localShareConsent(id: string) { try { return localStorage.getItem(consentKey(id)) === 'on'; } catch { return false; } }
export function setLocalShareConsent(id: string, on: boolean) { try { if (on) localStorage.setItem(consentKey(id), 'on'); else localStorage.removeItem(consentKey(id)); } catch { /* storage unavailable */ } }

/** Builds the summary from this device. Malformed or partial local data is simply left out. */
export function localLearningRecords(): LearningRecords {
  const record = readPlacement(learnerStorage);
  const latest = [...record.results].sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
  let placement = null;
  try { if (latest) { const core = gradePlacement(latest.answers), profile = placementProfile(latest); placement = { completedAt: latest.completedAt, profile, core }; } } catch { placement = null; }
  let exams: Parameters<typeof summariseLearningRecords>[0]['exams'] = [];
  try {
    const list = JSON.parse(learnerStorage.getItem(historyStorageKey) || '[]');
    exams = (Array.isArray(list) ? list : []).flatMap((attempt: ExamAttempt) => {
      const paper = MOCK_PAPERS[attempt?.certification as Certification];
      if (!paper || !attempt.finishedAt) return [];
      try { return [{ certification: attempt.certification, form: attempt.form, finishedAt: attempt.finishedAt, result: resultFor(paper, attempt) }]; } catch { return []; }
    });
  } catch { exams = []; }
  // Exam-calendar sessions are counted with the exam plan, not with the CEFR plan.
  const examIds = new Set<string>(), es = record.examSchedule;
  let examPlan = null;
  try { if (es) { const route = buildExamRoute(es); route.sessions.forEach(x => examIds.add(x.id)); examPlan = { exam: es.exam, examDate: es.examDate, startDate: es.startDate, weeks: route.weeks, done: (record.studyDone ?? []).filter(id => examIds.has(id)).length, total: route.sessions.length, updatedAt: es.updatedAt }; } } catch { examPlan = null; }
  const cefrDone = (record.studyDone ?? []).filter(id => !id.includes('-exam-')).length;
  return summariseLearningRecords({ placement, schedule: record.schedule, lessonsDone: cefrDone, examPlan, exams });
}

async function send(id: string, body: object) {
  const r = await fetch('/api/learners/records', { method: 'PUT', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'X-EnglishCamp-Learner': id }, body: JSON.stringify(body) });
  const result = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(result.error || 'Your choice could not be saved. Nothing was shared.');
  return result as { consent: boolean; updatedAt: string | null };
}
export const shareLearningRecords = (id: string) => send(id, { consent: true, records: localLearningRecords() });
export const stopSharingLearningRecords = (id: string) => send(id, { consent: false });
/** Refreshes the shared copy only when this learner already chose to share. Silent on failure. */
export function refreshSharedRecords() { const id = currentCloudId(); if (id && localShareConsent(id)) void shareLearningRecords(id).catch(() => {}); }
