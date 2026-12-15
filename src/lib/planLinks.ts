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
/** `reviewId`: the page waits for the owner's approval of that item; until then the session shows `alt`, a published page. */
export type PlanAlt = { title: string; href: string; check?: PlanCheck; gap?: string };
export type PlanBlock = { key: PlanBlockKey; label: string; minutes: number; title: string; href: string; check?: PlanCheck; gap?: string; reviewId?: string; alt?: PlanAlt };
type Item = { id: string; level: string; title: string; review?: true };
type Kind = keyof typeof CATALOGUE;

export const PLAN_CATALOGUE = CATALOGUE as unknown as Record<Kind, Item[]>;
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
  vocabulary: (id: string) => `/topic-vocabulary?topic=${id}`,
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

/** Items at the level, else the nearest lower level, else (unless `lowerOnly`) the nearest higher one. */
function pool(list: Item[], level: PlacementLevel, lowerOnly = false): { items: Item[]; level: string | null } {
  const at = (l: string) => list.filter(i => i.level === l);
  if (at(level).length) return { items: at(level), level };
  const order = LEVELS.map(l => l as string).filter(l => l !== level && (!lowerOnly || idx(l) < idx(level))).sort((a, b) => {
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
  /** `repeat`: every page of this pool was used before, so this one comes back as a review. */
  type Pick = { item: Item; gap?: string; repeat?: true };
  const pick = (kind: Kind, list: Item[], level: PlacementLevel, key: string, lowerOnly: boolean): Pick | null => {
    const p = pool(list, level, lowerOnly), href = planHref[kind], k = `${key}:${p.level}`;
    const item = p.items.length ? next(k, p.items, i => href(i.id)) : null;
    if (!item) return null;
    const repeat = (used[k] ?? 0) - 1 >= p.items.length;
    return { item, gap: p.level !== level ? `No ${kind} page at ${level} yet; uses ${p.level}.` : undefined, ...(repeat ? { repeat: true as const } : {}) };
  };
  /** A page for `kind`; when it waits for review, `alt` is the published page to show until it is approved. */
  const from = (kind: Kind, level: PlacementLevel, lowerOnly = false): (Pick & { alt?: Pick | null }) | null => {
    const r = pick(kind, PLAN_CATALOGUE[kind], level, kind, lowerOnly);
    if (!r?.item.review) return r;
    return { ...r, alt: pick(kind, PLAN_CATALOGUE[kind].filter(i => !i.review), level, `${kind}:published`, lowerOnly) };
  };
  /** Builds a block from a pick: the reviewed page, or the draft page with its published stand-in. */
  const linked = (key: PlanBlockKey, r: Pick & { alt?: Pick | null }, title: (i: Item) => string, href: (i: Item) => string, check: (i: Item) => PlanCheck | undefined, fallback: PlanAlt): PlanBlock => {
    const named = (p: Pick) => (p.repeat ? `Review: ${title(p.item)}` : title(p.item));
    const block: PlanBlock = { key, ...BLOCK_META[key], title: named(r), href: href(r.item), check: check(r.item), gap: r.gap };
    if (!r.item.review) return block;
    const alt = r.alt ? { title: named(r.alt), href: href(r.alt.item), check: check(r.alt.item), gap: r.alt.gap } : fallback;
    if (r.alt) thisWeek.add(alt.href);
    return { ...block, reviewId: r.item.id, alt };
  };
  const trainer = (component: RouteComponent, level: PlacementLevel) => {
    const list = TRAINER_POOLS[component], fits = list.filter(t => idx(practiceLevel(t.id)) <= idx(level));
    const sorted = (fits.length ? fits : list).slice().sort((a, b) => idx(practiceLevel(b.id)) - idx(practiceLevel(a.id)));
    return next(`trainer:${component}:${level}`, sorted, t => planHref.trainer(t.id)) ?? next(`trainer:language:${level}`, TRAINER_POOLS.language, t => planHref.trainer(t.id)) ?? sorted[0];
  };

  const section = (component: RouteComponent, level: PlacementLevel, fallback: { title: string; href: string }): PlanAlt => ({
    title: fallback.title, href: component === 'writing' ? next('writing-fallback', WRITING_FALLBACK, h => h) ?? '/writing' : fallback.href,
    gap: `No ${SKILL[component]} task at ${level} yet; opens the ${SKILL[component]} section.` });
  const KIND_OF: Record<RouteComponent, Kind | null> = { reading: 'reading', listening: 'listening', language: 'grammar', speaking: null, writing: 'writing' };
  const LINKS: Record<Kind, { title: (i: Item) => string; href: (i: Item) => string; check: (i: Item) => PlanCheck | undefined }> = {
    reading: { title: i => `Read: ${i.title}`, href: i => planHref.reading(i.id), check: i => ({ kind: 'exercise', id: `reading:${i.id}` }) },
    listening: { title: i => `Listen: ${i.title}`, href: i => planHref.listening(i.id), check: i => ({ kind: 'exercise', id: `listening:${i.id}` }) },
    grammar: { title: i => `Grammar: ${i.title}`, href: i => planHref.grammar(i.id), check: i => ({ kind: 'exercise', id: `reference-grammar-${i.id}` }) },
    conversation: { title: i => `Conversation: ${i.title}`, href: i => planHref.conversation(i.id), check: i => ({ kind: 'conversation', id: i.id }) },
    shadowing: { title: i => `Shadowing: ${i.title}`, href: i => planHref.shadowing(i.id), check: () => undefined },
    writing: { title: i => `Write: ${i.title}`, href: i => planHref.writing(i.id), check: i => ({ kind: 'writing', id: i.id }) },
    vocabulary: { title: i => `Words: ${i.title}`, href: i => planHref.vocabulary(i.id), check: () => undefined },
  };

  function main(component: RouteComponent, level: PlacementLevel, fallback: { title: string; href: string }): PlanBlock {
    // Every third language session learns a topic word set at the learner's level (never a higher one), when one exists.
    if (component === 'language' && (used['language-main'] = (used['language-main'] ?? 0) + 1) % 3 === 0) {
      const words = from('vocabulary', level, true);
      if (words) return linked('main', words, LINKS.vocabulary.title, LINKS.vocabulary.href, LINKS.vocabulary.check, section(component, level, fallback));
    }
    const kind: Kind | null = KIND_OF[component] ?? ((used['speaking-main'] = (used['speaking-main'] ?? 0) + 1) % 2 ? 'conversation' : 'shadowing');
    // Writing tasks never come from a higher level: an A1 learner gets the writing section instead of a B2 essay.
    const r = from(kind, level, kind === 'writing');
    const sec = section(component, level, fallback);
    if (r) return linked('main', r, LINKS[kind].title, LINKS[kind].href, LINKS[kind].check, sec);
    return { key: 'main', ...BLOCK_META.main, title: sec.title, href: sec.href, gap: sec.gap };
  }

  function wrapUp(slot: number, level: PlacementLevel): PlanBlock {
    const block = (title: string, href: string): PlanBlock => ({ key: 'wrap-up', ...BLOCK_META['wrap-up'], title, href });
    const linkedOr = (kind: Kind, title: (i: Item) => string, fallback: PlanAlt) => {
      const r = from(kind, level);
      return r ? linked('wrap-up', r, title, LINKS[kind].href, LINKS[kind].check, fallback) : block(fallback.title, fallback.href);
    };
    switch (slot % 6) {
      case 0: return block('Speak for one minute about today’s topic with the English coach', '/english-coach');
      case 1: return block('Record one sentence and check your pronunciation', '/pronunciation');
      case 2: return linkedOr('shadowing', i => `Shadow: ${i.title}`, { title: 'Write three sentences with today’s phrases', href: '/useful-phrases' });
      case 3: return block('Write three sentences with today’s phrases', '/useful-phrases');
      case 4: return block('Describe a picture aloud for one minute', '/picture-description');
      default: return linkedOr('conversation', LINKS.conversation.title, { title: 'Practise a dialogue from the conversation library', href: '/conversation' });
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
