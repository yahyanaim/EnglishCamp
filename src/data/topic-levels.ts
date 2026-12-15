import type { CefrLevel } from './placement/cefr';

/**
 * CEFR level of each topic-vocabulary set (src/data/themen-wortschatz.ts), judged from its words against the
 * Cambridge B1 Preliminary and B2 First vocabulary. The study plan opens a topic only at the learner's level or
 * below; A1 and A2 sets come with the A1–B1 content plan.
 */
export const TOPIC_LEVELS: Record<string, CefrLevel> = {
  travel: 'B1', food: 'B1', fashion: 'B1', media: 'B1', health: 'B1', work: 'B1', education: 'B1', 'digital-life': 'B1', 'cities-housing': 'B1',
  'science-research': 'B2', 'arts-culture': 'B2', 'public-services': 'B2', 'time-projects': 'B2', environment: 'B2', technology: 'B2', relationships: 'B2', finance: 'B2', crime: 'B2',
};
export const topicLevel = (id: string): CefrLevel => TOPIC_LEVELS[id] ?? 'B2';
