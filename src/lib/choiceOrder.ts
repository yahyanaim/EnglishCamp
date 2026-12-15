/**
 * Fair random order for multiple-choice practice. Question banks often list the correct answer first; these
 * helpers make sure the learner never sees it in the same place every time.
 */
export function shuffled<T>(values: readonly T[], random: () => number = Math.random): T[] {
  const out = [...values];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

/** `count` questions in random order, each with its options in random order. */
export function drawQuestions<T extends { options: readonly string[] }>(items: readonly T[], count: number, random: () => number = Math.random): T[] {
  return shuffled(items, random).slice(0, count).map(item => ({ ...item, options: shuffled(item.options, random) }));
}

/** The same mixed order every time for one question (so a re-render does not move the buttons). */
export function stableOrder<T>(values: readonly T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  const random = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  return shuffled(values, random);
}

/** A question whose answer is stored as an option index, with its options mixed the same way every time. */
export function mixChoice<T extends { options: readonly string[]; correct: number }>(question: T, seed: string): T {
  const order = stableOrder(question.options.map((_, i) => i), seed);
  return { ...question, options: order.map(i => question.options[i]), correct: order.indexOf(question.correct) };
}
