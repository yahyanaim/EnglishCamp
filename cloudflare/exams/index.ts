import { A1_PAPER } from './a1';
import { A2_PAPER } from './a2';
import { B1_PAPER } from './b1';
import { B2_PAPER } from './b2';
import { C1_PAPER } from './c1';
import { C2_PAPER } from './c2';
import type { ExamItem, ExamPaper, ExamPart, ExamSkill, SectionId } from './types';

export type { ExamPaper, ExamLevel, ExamSkill, SectionId } from './types';

/** Every CEFR level has a written paper (each starts as a draft until the owner approves it). */
export const EXAM_PAPERS: Record<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2', ExamPaper> = { A1: A1_PAPER, A2: A2_PAPER, B1: B1_PAPER, B2: B2_PAPER, C1: C1_PAPER, C2: C2_PAPER };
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
