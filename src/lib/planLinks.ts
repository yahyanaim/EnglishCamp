import { CEFR_LEVELS } from '@/data/placement/cefr';
import type { PlacementLevel } from '@/data/placement/questions';
import { practiceLevel } from '@/data/practice-meta';
import CATALOGUE from '@/data/plan/catalogue.json';
import type { RouteComponent } from './sixMonthRouteData';

/**
 * M5: every block of a 90-minute plan session opens an exact page (a reading passage, a listening
 * lesson, a grammar topic, a Practice trainer, a conversation...). Pages come from
 * src/data/plan/catalogue.json (built by scripts/build-plan-catalogue.cjs). When a level has no page
 * for a slot, the block uses the nearest level and carries a `gap` note for the Not linked yet report.
 */
export type PlanCheck = { kind: 'exercise'; id: string } | { kind: 'trainer'; id: string } | { kind: 'writing'; id: string } | { kind: 'conversation'; id: string };
export type PlanBlockKey = 'warm-up' | 'main' | 'practice' | 'wrap-up';
export type PlanBlock = { key: PlanBlockKey; label: string; minutes: number; title: string; href: string; check?: PlanCheck; gap?: string };
type Item = { id: string; level: string; title: string };
type Kind = keyof typeof CATALOGUE;

export const PLAN_CATALOGUE: Record<Kind, Item[]> = CATALOGUE;
const LEVELS = CEFR_LEVELS as readonly PlacementLevel[];
const idx = (level: string) => LEVELS.indexOf(level as PlacementLevel);

export const BLOCK_META: Record<PlanBlockKey, { label: string; minutes: number }> = {
  'warm-up': { label: 'Warm-up and review', minutes: 10 },
  main: { label: 'Main lesson', minutes: 35 },
  practice: { label: 'Practice', minutes: 35 },
  'wrap-up': { label: 'Wrap-up: recap and a speaking or writing check', minutes: 10 },
};

/** Deep links each page understands. */
export const planHref = {
  reading: (id: string) => `/reading?lesson=${id}`,
  listening: (id: string) => `/listening?lesson=${id}`,
  grammar: (id: string) => `/grammar#${id}`,
  conversation: (id: string) => `/conversation?scenario=${id}`,
  shadowing: (id: string) => `/shadowing-english?lesson=${id}`,
  writing: (id: string) => `/writing?task=${id}`,
  trainer: (id: string) => `/practice?trainer=${id}`,
};

/** Practice trainers by plan skill (ids from the Practice library). */
export const TRAINER_POOLS: Record<RouteComponent, { id: string; title: string }[]> = {
  language: [
    ['noun-gender', 'Articles (a / an)'], ['sentence-builder', 'Sentence Builder'], ['negation', 'Negation'], ['frageworter', 'Question Words'], ['prepositions', 'Prepositions'],
    ['plural', 'Plural Forms'], ['possessives', 'Possessives'], ['numbers', 'Numbers'], ['spelling', 'Spelling'], ['prep-contractions', 'Contractions'],
    ['conjugation', 'Verb Conjugation'], ['comparative', 'Comparatives'], ['future-tense', 'Future Tense'], ['word-order', 'Word Order'], ['modal-verbs', 'Modal Verbs'],
    ['conjunctions', 'Conjunctions'], ['imperative', 'Imperative'], ['two-way-prepositions', 'Direction vs Location'], ['case', 'Noun & Pronoun Forms'], ['compound-nouns', 'Compound Nouns'],
    ['passive-voice', 'Passive Voice'], ['relative-clauses', 'Relative Clauses'], ['konjunktiv2', 'Conditionals'], ['infinitiv-mit-zu', 'Infinitives & Gerunds'], ['narrative-past', 'Narrative Past'],
    ['separable-verbs', 'Phrasal Verbs'], ['collocations', 'Collocations'], ['word-formation', 'Word Formation'], ['sub-clauses', 'Subordinate Clauses'], ['question-formation', 'Question Formation'],
    ['double-infinitive', 'Modal Perfects'], ['idioms', 'Idioms'], ['da-compounds', 'Pronominal Adverbs'],
  ].map(([id, title]) => ({ id, title })),
  reading: [['reading', 'Reading Comprehension'], ['cloze-text', 'Cloze Text'], ['synonyms', 'Synonyms'], ['false-friends', 'False Friends'], ['themen-vokabeln', 'Topic Vocab']].map(([id, title]) => ({ id, title })),
  listening: [['dictation', 'Dictation'], ['dialogue', 'Dialogue Practice'], ['dialog-ubersetzer', 'Dialogue Translator']].map(([id, title]) => ({ id, title })),
  speaking: [['redemittel', 'Phrases Practice'], ['fragen-ubersetzer', 'Questions Practice'], ['modal-particles', 'Discourse Markers'], ['idiom-match', 'Idiom Match']].map(([id, title]) => ({ id, title })),
  writing: [['korrektur', 'Proofreading'], ['konjunktionen', 'Conjunctions'], ['satz-ubersetzer', 'Sentence Translator'], ['tenses', 'Tenses Quiz'], ['satzmuster-ubersetzer', 'Patterns Practice'], ['briefe', 'Letter Writing']].map(([id, title]) => ({ id, title })),
};

/** One warm-up and one wrap-up page per study day of the week, so no page repeats in a week. */
const WARM_UPS = [['Review queue: redo your recent mistakes', '/review'], ['Flashcards: review saved words', '/flashcards'], ['Daily challenge', '/daily-challenge'],
  ['Weak areas: one short drill', '/weak-areas'], ['Word bank: say five words in sentences', '/vocabulary'], ['My notes: reread this week’s notes', '/my-notes']] as const;
const WRITING_FALLBACK = ['/writing', '/letter-writing', '/essay-templates'];
const SKILL: Record<RouteComponent, string> = { language: 'grammar', reading: 'reading', listening: 'listening', speaking: 'speaking', writing: 'writing' };

/** Items at the level, else the nearest lower level, else the nearest higher one. */
function pool(list: Item[], level: PlacementLevel): { items: Item[]; level: string | null } {
  const at = (l: string) => list.filter(i => i.level === l);
  if (at(level).length) return { items: at(level), level };
  const order = LEVELS.map(l => l as string).filter(l => l !== level).sort((a, b) => {
    const da = idx(a) - idx(level), db = idx(b) - idx(level);
    return (da < 0 ? -da : da + 0.5) - (db < 0 ? -db : db + 0.5);
  });
  for (const l of order) if (at(l).length) return { items: at(l), level: l };
  return { items: [], level: null };
}

/** A linker for one plan: it remembers what it used so pages rotate instead of repeating. */
export function createPlanLinker() {
  const used: Record<string, number> = {};
  let week = 0, thisWeek = new Set<string>();
  /** Rotates through `items`, skipping pages already used this week; null when every one was. */
  const next = <T,>(key: string, items: T[], hrefOf: (item: T) => string): T | null => {
    for (let tries = 0; tries < items.length; tries++) {
      const n = used[key] ?? 0; used[key] = n + 1;
      const item = items[n % items.length];
      if (!thisWeek.has(hrefOf(item))) return item;
    }
    return null;
  };
  const from = (kind: Kind, level: PlacementLevel) => {
    const p = pool(PLAN_CATALOGUE[kind], level), href = planHref[kind];
    const item = p.items.length ? next(`${kind}:${p.level}`, p.items, i => href(i.id)) : null;
    return item ? { item, gap: p.level !== level ? `No ${kind} page at ${level} yet; uses ${p.level}.` : undefined } : null;
  };
  const trainer = (component: RouteComponent, level: PlacementLevel) => {
    const list = TRAINER_POOLS[component], fits = list.filter(t => idx(practiceLevel(t.id)) <= idx(level));
    const sorted = (fits.length ? fits : list).slice().sort((a, b) => idx(practiceLevel(b.id)) - idx(practiceLevel(a.id)));
    return next(`trainer:${component}:${level}`, sorted, t => planHref.trainer(t.id)) ?? next(`trainer:language:${level}`, TRAINER_POOLS.language, t => planHref.trainer(t.id)) ?? sorted[0];
  };

  function main(component: RouteComponent, level: PlacementLevel, fallback: { title: string; href: string }): PlanBlock {
    const block = (title: string, href: string, check?: PlanCheck, gap?: string): PlanBlock => ({ key: 'main', ...BLOCK_META.main, title, href, check, gap });
    if (component === 'reading') { const r = from('reading', level); if (r) return block(`Read: ${r.item.title}`, planHref.reading(r.item.id), { kind: 'exercise', id: `reading:${r.item.id}` }, r.gap); }
    if (component === 'listening') { const r = from('listening', level); if (r) return block(`Listen: ${r.item.title}`, planHref.listening(r.item.id), { kind: 'exercise', id: `listening:${r.item.id}` }, r.gap); }
    if (component === 'language') { const r = from('grammar', level); if (r) return block(`Grammar: ${r.item.title}`, planHref.grammar(r.item.id), { kind: 'exercise', id: `reference-grammar-${r.item.id}` }, r.gap); }
    if (component === 'speaking') {
      const kind: Kind = (used['speaking-main'] = (used['speaking-main'] ?? 0) + 1) % 2 ? 'conversation' : 'shadowing';
      const r = from(kind, level);
      if (r) return kind === 'conversation'
        ? block(`Conversation: ${r.item.title}`, planHref.conversation(r.item.id), { kind: 'conversation', id: r.item.id }, r.gap)
        : block(`Shadowing: ${r.item.title}`, planHref.shadowing(r.item.id), undefined, r.gap);
    }
    if (component === 'writing' && idx(level) >= idx('B2')) { const r = from('writing', level); if (r) return block(`Write: ${r.item.title}`, planHref.writing(r.item.id), { kind: 'writing', id: r.item.id }, r.gap); }
    const href = component === 'writing' ? next('writing-fallback', WRITING_FALLBACK, h => h) ?? '/writing' : fallback.href;
    return block(fallback.title, href, undefined, `No ${SKILL[component]} task at ${level} yet; opens the ${SKILL[component]} section.`);
  }

  function wrapUp(slot: number, level: PlacementLevel): PlanBlock {
    const block = (title: string, href: string, check?: PlanCheck, gap?: string): PlanBlock => ({ key: 'wrap-up', ...BLOCK_META['wrap-up'], title, href, check, gap });
    switch (slot % 6) {
      case 0: return block('Speak for one minute about today’s topic with the English coach', '/english-coach');
      case 1: return block('Record one sentence and check your pronunciation', '/pronunciation');
      case 2: { const r = from('shadowing', level); if (r) return block(`Shadow: ${r.item.title}`, planHref.shadowing(r.item.id), undefined, r.gap); return block('Write three sentences with today’s phrases', '/useful-phrases'); }
      case 3: return block('Write three sentences with today’s phrases', '/useful-phrases');
      case 4: return block('Describe a picture aloud for one minute', '/picture-description');
      default: { const r = from('conversation', level); if (r) return block(`Conversation: ${r.item.title}`, planHref.conversation(r.item.id), { kind: 'conversation', id: r.item.id }, r.gap); return block('Practise a dialogue from the conversation library', '/conversation'); }
    }
  }

  /** The four blocks of one study session. `slot` is the session's place in its week (0–5). */
  return function blocks(input: { week: number; component: RouteComponent; level: PlacementLevel; slot: number; main: { title: string; href: string }; lesson?: boolean }): PlanBlock[] {
    if (input.week !== week) { week = input.week; thisWeek = new Set(); }
    const [warmTitle, warmHref] = WARM_UPS[input.slot % WARM_UPS.length];
    const out: PlanBlock[] = [];
    const add = (b: PlanBlock) => { out.push(b); thisWeek.add(b.href); };
    add({ key: 'warm-up', ...BLOCK_META['warm-up'], title: warmTitle, href: warmHref });
    add(input.lesson ? { key: 'main', ...BLOCK_META.main, title: input.main.title, href: input.main.href } : main(input.component, input.level, input.main));
    const t = trainer(input.component, input.level);
    add({ key: 'practice', ...BLOCK_META.practice, title: `Practice: ${t.title}`, href: planHref.trainer(t.id), check: { kind: 'trainer', id: t.id } });
    add(wrapUp(input.slot, input.level));
    return out;
  };
}

/** The address a paused link falls back to: the section page without the item. */
export const sectionOf = (href: string) => href.split(/[?#]/)[0] || '/';
