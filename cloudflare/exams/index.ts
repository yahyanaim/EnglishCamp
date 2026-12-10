import { A1_PAPER } from './a1';
import { A1_PAPER_B } from './a1-b';
import { A2_PAPER_B } from './a2-b';
import { B1_PAPER_B } from './b1-b';
import { A2_PAPER } from './a2';
import { B1_PAPER } from './b1';
import { B2_PAPER } from './b2';
import { C1_PAPER } from './c1';
import { C2_PAPER } from './c2';
import { B2_PAPER_B } from './b2-b';
import { C1_PAPER_B } from './c1-b';
import { C2_PAPER_B } from './c2-b';
import { withAnswersAt } from './reletter';
import type { ExamItem, ExamPaper, ExamPart, ExamSkill, SectionId } from './types';

export type { ExamPaper, ExamLevel, ExamSkill, SectionId } from './types';

/** Every CEFR level has a written paper (each starts as a draft until the owner approves it). This is Form A. */
/**
 * Version 2 of C1 and C2 Form A: in version 1 every Part 1 answer was A (and every C2 Listening Part 3 answer B),
 * so the correct answers are now spread across the letters. Nothing else changes.
 */
const C1_PAPER_V2 = withAnswersAt(C1_PAPER, 2, { 'c1-r1-1': 2, 'c1-r1-2': 0, 'c1-r1-3': 3, 'c1-r1-4': 1, 'c1-r1-5': 3, 'c1-r1-6': 1, 'c1-r1-7': 2, 'c1-r1-8': 0 });
const C2_PAPER_V2 = withAnswersAt(C2_PAPER, 2, {
  'c2-r1-1': 1, 'c2-r1-2': 3, 'c2-r1-3': 0, 'c2-r1-4': 2, 'c2-r1-5': 2, 'c2-r1-6': 0, 'c2-r1-7': 3, 'c2-r1-8': 1,
  'c2-l3-1': 2, 'c2-l3-2': 0, 'c2-l3-3': 3, 'c2-l3-4': 1, 'c2-l3-5': 2,
});
export const EXAM_PAPERS: Record<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2', ExamPaper> = { A1: A1_PAPER, A2: A2_PAPER, B1: B1_PAPER, B2: B2_PAPER, C1: C1_PAPER_V2, C2: C2_PAPER_V2 };
/**
 * Every form of each level, Form A first. A retake gets the approved form the learner has taken least,
 * so the second attempt is a different paper with the same format and difficulty.
 */
export const EXAM_FORMS: Record<keyof typeof EXAM_PAPERS, ExamPaper[]> = {
  A1: [A1_PAPER, A1_PAPER_B], A2: [A2_PAPER, A2_PAPER_B], B1: [B1_PAPER, B1_PAPER_B], B2: [B2_PAPER, B2_PAPER_B], C1: [C1_PAPER_V2, C1_PAPER_B], C2: [C2_PAPER_V2, C2_PAPER_B],
};
export const ALL_PAPERS: ExamPaper[] = Object.values(EXAM_FORMS).flat();
/**
 * Earlier versions of current papers. They are kept so attempts started on them can still be scored and reviewed,
 * and an approved earlier version is still offered until the owner approves the version that replaces it.
 */
export const RETIRED_PAPERS: ExamPaper[] = [C1_PAPER, C2_PAPER];
/** A paper by id; without a version, the current one. */
export const findPaper = (id: string, version?: number) =>
  version === undefined ? ALL_PAPERS.find(p => p.id === id) : [...ALL_PAPERS, ...RETIRED_PAPERS].find(p => p.id === id && p.version === version);
/** The newest approved earlier version of a paper, if any. */
export const approvedEarlier = (paper: ExamPaper, approved: Set<string>) =>
  RETIRED_PAPERS.filter(r => r.id === paper.id && r.version < paper.version && approved.has(r.id + '@' + r.version)).sort((a, b) => b.version - a.version)[0];
/** The forms a level can offer now: each current form if approved, otherwise its approved earlier version. */
export const servableForms = (level: keyof typeof EXAM_FORMS, approved: Set<string>) =>
  EXAM_FORMS[level].map(p => (approved.has(p.id + '@' + p.version) ? p : approvedEarlier(p, approved))).filter((p): p is ExamPaper => !!p);
/** "Form A", "Form B"… from a paper's place in its level. */
export const formLabel = (paper: ExamPaper) => 'Form ' + String.fromCharCode(65 + Math.max(0, EXAM_FORMS[paper.level].findIndex(p => p.id === paper.id)));
export const UPCOMING_LEVELS = [] as const;

const objective = (item: ExamItem) => item.kind === 'choice' || item.kind === 'gap';

/** The paper as the learner may see it before submitting: no answers, explanations or listening scripts. */
export function publicPaper(paper: ExamPaper) {
  return {
    id: paper.id, level: paper.level, version: paper.version, title: paper.title, modelledOn: paper.modelledOn,
    sections: paper.sections.map(section => ({
      id: section.id, title: section.title, minutes: section.minutes, weight: section.weight,
      parts: section.parts.map(part => ({
        id: part.id, section: part.section, title: part.title, instructions: part.instructions,
        texts: part.texts, options: part.options, plays: part.plays, chooseOne: part.chooseOne,
        recordings: part.recordings?.map(r => ({ id: r.id })),
        items: part.items.map(item => {
          if (item.kind === 'choice') return { id: item.id, kind: item.kind, prompt: item.prompt, choices: item.choices };
          if (item.kind === 'gap') return { id: item.id, kind: item.kind, prompt: item.prompt };
          return item;
        }),
      })),
    })),
  };
}

export const normaliseGap = (value: string) => value.normalize('NFKC').trim().toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').replace(/[.!?,;:]+$/, '');

export function itemCorrect(item: ExamItem, answer: unknown): boolean {
  if (typeof answer !== 'string' || !answer) return false;
  if (item.kind === 'choice') return answer === item.answer;
  if (item.kind === 'gap') return item.answers.some(a => normaliseGap(a) === normaliseGap(answer));
  return false;
}

export type ObjectiveScore = {
  sections: Record<SectionId, { correct: number; total: number }>;
  skills: Partial<Record<ExamSkill, { correct: number; total: number }>>;
  items: { id: string; correct: boolean }[];
};

/** Scores every choice and gap question on the server. Writing and speaking are scored separately. */
export function scoreObjective(paper: ExamPaper, answers: Record<string, unknown>): ObjectiveScore {
  const sections = {} as ObjectiveScore['sections'];
  const skills: ObjectiveScore['skills'] = {};
  const items: ObjectiveScore['items'] = [];
  for (const section of paper.sections) {
    const tally = sections[section.id] = { correct: 0, total: 0 };
    for (const part of section.parts) for (const item of part.items) {
      if (!objective(item)) continue;
      const correct = itemCorrect(item, answers[item.id]);
      tally.total++; if (correct) tally.correct++;
      const skill = skills[item.skill] ??= { correct: 0, total: 0 };
      skill.total++; if (correct) skill.correct++;
      items.push({ id: item.id, correct });
    }
  }
  return { sections, skills, items };
}

export const paperItems = (paper: ExamPaper) => paper.sections.flatMap(s => s.parts.flatMap(p => p.items.map(item => ({ item, part: p as ExamPart, section: s.id }))));
