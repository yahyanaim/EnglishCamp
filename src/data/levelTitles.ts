/**
 * One name per level, used everywhere a level appears: lessons, plans, results, exams, certificates and admin.
 * "B1 · Intermediate" is the full label; the certificate line reads "Level B1 · Intermediate".
 */
export const LEVEL_TITLE = {
  'Pre-A1': 'Foundations', A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', C2: 'Proficient',
} as const;
export type TitledLevel = keyof typeof LEVEL_TITLE;
export const levelTitle = (level: string) => (LEVEL_TITLE as Record<string, string>)[level] ?? '';
/** "B1 · Intermediate", or the level alone when it has no title. */
export const levelLabel = (level: string) => (levelTitle(level) ? `${level} · ${levelTitle(level)}` : level);
