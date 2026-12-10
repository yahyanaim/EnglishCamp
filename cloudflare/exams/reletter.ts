import type { ExamPaper } from './types';

const L = 'ABCDEFGH';

/**
 * A new version of a paper in which the listed choice items have their correct answer moved to another letter.
 * Only the order of the choices changes: texts, recordings, prompts and explanations stay the same.
 * `moves` maps an item id to the position (0 = A) its correct answer should take.
 */
export function withAnswersAt(paper: ExamPaper, version: number, moves: Record<string, number>): ExamPaper {
  const next: ExamPaper = JSON.parse(JSON.stringify(paper));
  next.version = version;
  const done = new Set<string>();
  for (const section of next.sections) for (const part of section.parts) for (const item of part.items) {
    if (!(item.id in moves)) continue;
    if (item.kind !== 'choice' || !item.choices) throw new Error(`${item.id} has no choices to reorder`);
    const to = moves[item.id];
    if (to < 0 || to >= item.choices.length) throw new Error(`${item.id}: position ${to} is out of range`);
    const correct = item.choices.find(c => c.id === item.answer)!;
    const others = item.choices.filter(c => c !== correct);
    others.splice(to, 0, correct);
    item.choices = others.map((c, i) => ({ id: L[i], text: c.text }));
    item.answer = L[to];
    done.add(item.id);
  }
  const missing = Object.keys(moves).filter(id => !done.has(id));
  if (missing.length) throw new Error(`Unknown items: ${missing.join(', ')}`);
  return next;
}
