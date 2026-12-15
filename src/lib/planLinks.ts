import { CEFR_LEVELS } from '@/data/placement/cefr';
import type { PlacementLevel } from '@/data/placement/questions';
import { practiceLevel, practiceMinutes } from '@/data/practice-meta';
import CATALOGUE from '@/data/plan/catalogue.json';
import MODULE_MINUTES from '@/data/plan/module-minutes.json';
import type { RouteComponent } from './sixMonthRouteData';
import type { RouteCourseLesson } from './routeCourses';

/**
 * M5: every block of a 90-minute plan session opens an exact page (a reading passage, a listening
 * lesson, a grammar topic, a Practice trainer, a conversation...). Pages come from
 * src/data/plan/catalogue.json (built by scripts/build-plan-catalogue.cjs). When a level has no page
 * for a slot, the block uses the nearest level and carries a `gap` note for the Not linked yet report.
 */
export type PlanCheck = { kind: 'exercise'; id: string } | { kind: 'trainer'; id: string } | { kind: 'writing'; id: string } | { kind: 'conversation'; id: string };
export type PlanBlockKey = 'warm-up' | 'main' | 'practice' | 'wrap-up';
/** `reviewId`: the page waits for the owner's approval of that item; until then the session shows `alt`, a published page. */
export type PlanAlt = { title: string; href: string; check?: PlanCheck; gap?: string; estimate?: number };
/** One activity of the practice block, with its estimated minutes. */
export type PlanStep = { title: string; href: string; minutes: number; check?: PlanCheck };
/**
 * `minutes` is the block's time box (10/35/35/10). `estimate` is how long its page takes, worked out from the content
 * (scripts/build-plan-catalogue.cjs). The practice block lists `steps` that fill the time the main lesson leaves.
 */
export type PlanBlock = { key: PlanBlockKey; label: string; minutes: number; title: string; href: string; check?: PlanCheck; gap?: string; reviewId?: string; alt?: PlanAlt; estimate?: number; steps?: PlanStep[] };
type Item = { id: string; level: string; title: string; review?: true; min: number };
/** A course module or route lesson placed in a session; `id` is the key in module-minutes.json. */
export type PlanModule = { id: string; title: string; href: string; component: RouteComponent };
type ModuleTime = { learn: number; tasks: { title: string; min: number }[] };
const MODULES = MODULE_MINUTES as Record<string, ModuleTime>;

/** A session aims at 90 minutes of study; estimates within 20% either way fit the time box. */
export const SESSION_TARGET = 90;
/** The shortest trainer round counted when deciding whether another one fits (Practice Hub estimates: 2, 5 or 10 minutes). */
const MIN_ROUND = 5;
/** A section page opened instead of an exact item. */
const SECTION_MINUTES = 25;
const MAX_STEPS = 9;
/** Estimated minutes of a session: the fixed warm-up and wrap-up, the main page and every practice step. */
export const sessionEstimate = (parts: PlanBlock[]) => parts.reduce((n, b) => n + (b.steps ? b.steps.reduce((m, x) => m + x.minutes, 0) : b.estimate ?? b.minutes), 0);
export const moduleTime = (id: string): ModuleTime | undefined => MODULES[id];
export const planModule = (l: RouteCourseLesson): PlanModule => ({ id: l.kind === 'course' ? l.key.replace(/^course:/, '') : l.key, title: l.title, href: l.href, component: l.component });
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
/** A short written response checked in the Text Analyzer, after the drills, when the session still has time. */
const RESPOND: Partial<Record<RouteComponent, string>> = {
  reading: 'Write three sentences about the text and check them in the Text Analyzer',
  listening: 'Write three sentences about what you heard and check them in the Text Analyzer',
  writing: 'Check your text in the Text Analyzer and correct every sentence it flags',
};
/** Review tools (they work on today's own material) that end a practice block when the week has no unused drills left. */
const CONSOLIDATE: [string, string, number][] = [['Review queue: redo the mistakes from today', '/review', 10], ['Flashcards: save and review today’s new words', '/flashcards', 10], ['My notes: write what you learned today in three lines', '/my-notes', 5],
  ['Pronunciation: read three of today’s sentences aloud and check them', '/pronunciation', 10]];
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
    const block: PlanBlock = { key, ...BLOCK_META[key], title: named(r), href: href(r.item), check: check(r.item), gap: r.gap, ...(key === 'main' ? { estimate: r.item.min } : {}) };
    if (!r.item.review) return block;
    const alt = r.alt ? { title: named(r.alt), href: href(r.alt.item), check: check(r.alt.item), gap: r.alt.gap, estimate: r.alt.item.min } : { ...fallback, estimate: SECTION_MINUTES };
    if (r.alt) thisWeek.add(alt.href);
    return { ...block, reviewId: r.item.id, alt };
  };
  /** Trainers of a skill that fit the level, the closest to the level first. */
  const fitting = (component: RouteComponent, level: PlacementLevel) => {
    const list = TRAINER_POOLS[component], fits = list.filter(t => idx(practiceLevel(t.id)) <= idx(level));
    return (fits.length ? fits : list).slice().sort((a, b) => idx(practiceLevel(b.id)) - idx(practiceLevel(a.id)));
  };
  /** A trainer not yet used this week (the skill's own first, then a language one); null when every one was. */
  const trainer = (component: RouteComponent, level: PlacementLevel) =>
    next(`trainer:${component}:${level}`, fitting(component, level), t => planHref.trainer(t.id)) ?? next(`trainer:language:${level}`, fitting('language', level), t => planHref.trainer(t.id));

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

  function main(component: RouteComponent, level: PlacementLevel, fallback: { title: string; href: string }): { block: PlanBlock; kind: Kind | null } {
    // Every third language session learns a topic word set at the learner's level (never a higher one), when one exists.
    if (component === 'language' && (used['language-main'] = (used['language-main'] ?? 0) + 1) % 3 === 0) {
      const words = from('vocabulary', level, true);
      if (words) return { kind: 'vocabulary', block: linked('main', words, LINKS.vocabulary.title, LINKS.vocabulary.href, LINKS.vocabulary.check, section(component, level, fallback)) };
    }
    const kind: Kind | null = KIND_OF[component] ?? ((used['speaking-main'] = (used['speaking-main'] ?? 0) + 1) % 2 ? 'conversation' : 'shadowing');
    // Writing tasks never come from a higher level: an A1 learner gets the writing section instead of a B2 essay.
    const r = from(kind, level, kind === 'writing');
    const sec = section(component, level, fallback);
    if (r) return { kind, block: linked('main', r, LINKS[kind].title, LINKS[kind].href, LINKS[kind].check, sec) };
    return { kind: null, block: { key: 'main', ...BLOCK_META.main, title: sec.title, href: sec.href, gap: sec.gap, estimate: SECTION_MINUTES } };
  }

  /** A second, shorter page of the same skill for practice after a short main lesson (published pages only). */
  const SECOND: Partial<Record<Kind, Kind>> = { reading: 'reading', listening: 'listening', conversation: 'shadowing', shadowing: 'shadowing' };
  /** Pages of the same skill that can fill practice time when the trainers of the week are used up. */
  const EXTRA: Record<RouteComponent, Kind[]> = { reading: ['reading', 'vocabulary'], listening: ['listening', 'shadowing'], speaking: ['shadowing', 'conversation'], language: ['vocabulary'], writing: [] };
  const VERB: Partial<Record<Kind, string>> = { reading: 'Read a second text', listening: 'Listen: a second recording', shadowing: 'Shadow', conversation: 'Conversation', vocabulary: 'Words' };
  /** A published page of `k` not used this week, never above the level. */
  const extra = (k: Kind, level: PlacementLevel): PlanStep | null => {
    const r = pick(k, PLAN_CATALOGUE[k].filter(i => !i.review), level, `${k}:second`, true);
    if (!r) return null;
    return { title: `${r.repeat ? 'Review' : VERB[k] ?? 'Practise'}: ${r.item.title}`, href: LINKS[k].href(r.item), minutes: r.item.min, check: LINKS[k].check(r.item) };
  };
  const second = (kind: Kind, level: PlacementLevel): PlanStep | null => (SECOND[kind] ? extra(SECOND[kind]!, level) : null);
  const round = (component: RouteComponent, level: PlacementLevel): PlanStep | null => {
    const t = trainer(component, level);
    return t && { title: `Trainer: ${t.title}`, href: planHref.trainer(t.id), minutes: practiceMinutes(t.id), check: { kind: 'trainer', id: t.id } };
  };
  /** Module tasks left over when a module needs more than one session; they open the next free session. */
  const carry: { m: PlanModule; tasks: { title: string; min: number }[] }[] = [];
  const studied: Partial<Record<RouteComponent, PlanModule[]>> = {};
  const practiceOf = (m: PlanModule) => `${m.href}#practice`;

  function wrapUp(slot: number, level: PlacementLevel): PlanBlock {
    const block = (title: string, href: string): PlanBlock => ({ key: 'wrap-up', ...BLOCK_META['wrap-up'], title, href });
    const linkedOr = (kind: Kind, title: (i: Item) => string, fallback: PlanAlt) => {
      const r = from(kind, level);
      return r ? linked('wrap-up', r, title, LINKS[kind].href, LINKS[kind].check, fallback) : block(fallback.title, fallback.href);
    };
    switch (slot % 6) {
      case 0: return block('Speak for one minute about today’s topic with the English coach', '/english-coach');
      case 1: return block('Record one sentence and check your pronunciation', '/pronunciation');
      case 2: return linkedOr('shadowing', i => `Shadow: ${i.title}`, { title: 'Read three of today’s sentences aloud and check your pronunciation', href: '/pronunciation' });
      case 3: return block('Write three sentences with today’s phrases', '/useful-phrases');
      case 4: return block('Describe a picture aloud for one minute', '/picture-description');
      default: return linkedOr('conversation', LINKS.conversation.title, { title: 'Practise a dialogue from the conversation library', href: '/conversation' });
    }
  }

  /**
   * The four blocks of one study session. `slot` is the session's place in its week (0–5). `module` is the course module
   * or route lesson of a lesson session. With `exam`, sessions without a module revisit a module of their skill already
   * studied before any generic page, so exam calendars keep to the course's own content.
   */
  return function blocks(input: { week: number; component: RouteComponent; level: PlacementLevel; slot: number; main: { title: string; href: string }; lesson?: boolean; module?: PlanModule; exam?: boolean; review?: boolean }): PlanBlock[] {
    if (input.week !== week) { week = input.week; thisWeek = new Set(); }
    const [warmTitle, warmHref] = WARM_UPS[input.slot % WARM_UPS.length];
    const out: PlanBlock[] = [];
    const add = (b: PlanBlock) => { out.push(b); thisWeek.add(b.href); };
    add({ key: 'warm-up', ...BLOCK_META['warm-up'], title: warmTitle, href: warmHref });
    const steps: PlanStep[] = [];
    const fixed = BLOCK_META['warm-up'].minutes + BLOCK_META['wrap-up'].minutes;
    let mainBlock: PlanBlock, kind: Kind | null = null;
    const room = () => SESSION_TARGET - fixed - (mainBlock.estimate ?? mainBlock.minutes) - steps.reduce((n, x) => n + x.minutes, 0);
    const time = input.module && MODULES[input.module.id];
    if (input.review && input.module && time) {
      // A review week: the module's practice tasks again, without notes, as many as the session holds.
      const m = input.module, tasks = time.tasks.slice(1).length ? time.tasks.slice(1) : time.tasks;
      let est = 0; for (const t of tasks) if (est + t.min <= SESSION_TARGET - fixed) est += t.min;
      mainBlock = { key: 'main', ...BLOCK_META.main, title: input.main.title, href: practiceOf(m), estimate: est || SECTION_MINUTES };
    } else if (input.lesson && input.module && time) {
      // The module's lesson and its first (guided) task, then as many of its other tasks as the session holds.
      const m = input.module, [first, ...rest] = time.tasks;
      mainBlock = { key: 'main', ...BLOCK_META.main, title: input.main.title, href: input.main.href, estimate: time.learn + (first?.min ?? 0) };
      const left: typeof rest = [];
      for (const t of rest) { if (!left.length && room() + 10 >= t.min) steps.push({ title: `${m.title}: ${t.title}`, href: practiceOf(m), minutes: t.min }); else left.push(t); }
      if (left.length) carry.push({ m, tasks: left });
      (studied[m.component] ??= []).push(m);
    } else if (input.lesson) {
      mainBlock = { key: 'main', ...BLOCK_META.main, title: input.main.title, href: input.main.href, estimate: time ? time.learn : BLOCK_META.main.minutes };
    } else if (carry.length) {
      // The rest of a module that did not fit in its own session.
      const c = carry[0], t = c.tasks.shift()!;
      mainBlock = { key: 'main', ...BLOCK_META.main, title: `Continue ${c.m.title}: ${t.title}`, href: practiceOf(c.m), estimate: t.min };
      while (c.tasks.length && room() + 10 >= c.tasks[0].min) { const u = c.tasks.shift()!; steps.push({ title: `${c.m.title}: ${u.title}`, href: practiceOf(c.m), minutes: u.min }); }
      if (!c.tasks.length) carry.shift();
    } else if (input.exam && studied[input.component]?.length) {
      // Redo one practice task of a module of this skill, most recent first, without notes.
      const list = studied[input.component]!, n = (used[`revisit:${input.component}`] = (used[`revisit:${input.component}`] ?? -1) + 1);
      const m = list[list.length - 1 - (n % list.length)], tasks = MODULES[m.id]?.tasks ?? [];
      // The independent and transfer tasks first; the guided one too when they are short.
      let est = 0; for (const t of [...tasks.slice(1), ...tasks.slice(0, 1)]) if (est + t.min <= 50) est += t.min;
      mainBlock = { key: 'main', ...BLOCK_META.main, title: `Revisit ${m.title}: redo its practice without notes`, href: practiceOf(m), estimate: est || SECTION_MINUTES };
    } else {
      ({ block: mainBlock, kind } = main(input.component, input.level, input.main));
      thisWeek.add(mainBlock.href);
      const s = kind && room() >= 30 ? second(kind, input.level) : null;
      if (s && s.minutes <= room()) { steps.push(s); thisWeek.add(s.href); }
    }
    add(mainBlock);
    // More pages of the same skill while they leave time for drills; a language session writes with today's language;
    // trainer rounds of the skill fill the rest.
    for (const k of EXTRA[input.component]) {
      if (steps.length >= MAX_STEPS - 2) break;
      const x = extra(k, input.level);
      if (x && room() - x.minutes >= 10) { steps.push(x); thisWeek.add(x.href); }
    }
    if (input.component === 'language' && room() >= 20) steps.push({ title: 'Write five sentences with today’s language and check them in the Text Analyzer', href: '/text-analyzer', minutes: 10 });
    while (steps.length < MAX_STEPS && (room() >= MIN_ROUND - 2 || !steps.length)) { const r = round(input.component, input.level); if (!r) break; steps.push(r); thisWeek.add(r.href); }
    const respond = RESPOND[input.component];
    if (respond && steps.length < MAX_STEPS && room() >= 8) steps.push({ title: respond, href: '/text-analyzer', minutes: 10 });
    // Short of drills this week (common at A1 and A2): consolidate today's work with the learner's own review tools.
    for (const [title, href, minutes] of CONSOLIDATE) {
      if (steps.length >= MAX_STEPS || room() < 5) break;
      if (href !== warmHref) steps.push({ title, href, minutes });
    }
    // Every trainer was used this week: one more round of the skill's first trainer rather than an empty block.
    if (!steps.length) { const t = fitting(input.component, input.level)[0]; steps.push({ title: `Trainer: ${t.title}`, href: planHref.trainer(t.id), minutes: practiceMinutes(t.id), check: { kind: 'trainer', id: t.id } }); }
    if (input.component === 'language' && room() >= 8) steps.push({ title: 'Write five sentences with today’s language and check them in the Text Analyzer', href: '/text-analyzer', minutes: 10 });
    const [head] = steps;
    add({ key: 'practice', ...BLOCK_META.practice, title: steps.length > 1 ? `Practice: ${steps.length} activities` : `Practice: ${head.title.replace(/^Trainer: /, '')}`, href: head.href, check: head.check, steps });
    add(wrapUp(input.slot, input.level));
    return out;
  };
}

/** The address a paused link falls back to: the section page without the item. */
export const sectionOf = (href: string) => href.split(/[?#]/)[0] || '/';
