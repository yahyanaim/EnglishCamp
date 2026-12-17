#!/usr/bin/env node
/**
 * Writes src/data/plan/catalogue.json: the small index of pages a study-plan session can open
 * (id, level, title). The plan links (src/lib/planLinks.ts) read this file, not the large lesson
 * banks, so study-plan pages stay light. Run after changing reading, listening, grammar,
 * conversation, shadowing or writing content; tests/plan-links.test.cjs fails when it is stale.
 */
const path = require('node:path'), fs = require('node:fs');
const root = path.join(__dirname, '..');
require(path.join(root, 'tests/register.cjs'));
const { READING_LESSONS } = require(path.join(root, 'src/data/reading-lessons.ts'));
const { BUNDLED_LISTENING } = require(path.join(root, 'src/lib/listeningLessons.ts'));
const { GRAMMAR_CURRICULUM } = require(path.join(root, 'src/data/grammar-curriculum.ts'));
const { CONVERSATIONS } = require(path.join(root, 'src/data/conversations.ts'));
const { SHADOW_LESSONS } = require(path.join(root, 'src/data/shadowing.ts'));
const { WRITING_PROMPTS } = require(path.join(root, 'src/data/writing.ts'));
const { GRAMMAR_ADVANCED } = require(path.join(root, 'src/data/grammar-reference-advanced.ts'));
const { GRAMMAR_CORE_NEW } = require(path.join(root, 'src/data/grammar-reference-core.ts'));
const { TOPICS } = require(path.join(root, 'src/data/themen-wortschatz.ts'));
const { topicLevel } = require(path.join(root, 'src/data/topic-levels.ts'));
const { VOCAB_LESSONS } = require(path.join(root, 'src/data/vocabulary-lessons.ts'));

const { GRAMMAR_FOUNDATIONS } = require(path.join(root, 'src/data/grammar-foundations.ts'));
const { GRAMMAR_LIBRARY } = require(path.join(root, 'src/data/grammar-reference-library.ts'));
const { GRAMMAR_MORE } = require(path.join(root, 'src/data/grammar-reference-more.ts'));
const { GRAMMAR_EXTENSIONS } = require(path.join(root, 'src/data/grammar-extensions.ts'));
const { courseCatalogue } = require(path.join(root, 'src/data/course-catalogue.ts'));
const { courseActivities } = require(path.join(root, 'src/data/course-activities.ts'));
const { courseEnrichment } = require(path.join(root, 'src/data/course-enrichment/index.ts'));
const { ROUTE_LESSONS } = require(path.join(root, 'src/data/route-lessons.ts'));
const { GRAMMAR_EXERCISES, EXERCISE_ROUND } = require(path.join(root, 'src/data/grammar-exercises.ts'));

/**
 * Study-time estimates (minutes), worked out from each page's own content so a plan session can be filled to its time.
 * Rates: careful reading 120 words a minute, listening at 130 words a minute and played twice, about 1.5 minutes per
 * comprehension question, writing about 8 words a minute including thinking, and a few minutes to check answers.
 * Estimates, not measurements: they decide how much a session holds, never a score.
 */
const textOf = v => typeof v === 'string' ? v : Array.isArray(v) ? v.map(textOf).join(' ') : v && typeof v === 'object' ? Object.values(v).map(textOf).join(' ') : '';
const wordsIn = (...v) => textOf(v).split(/\s+/).filter(Boolean).length;
const mins = n => Math.max(5, Math.round(n));
const grammarLessons = new Map([...GRAMMAR_FOUNDATIONS, ...GRAMMAR_LIBRARY, ...GRAMMAR_MORE, ...GRAMMAR_EXTENSIONS, ...GRAMMAR_CORE_NEW, ...GRAMMAR_ADVANCED].map(l => [l.id, l]));
const MINUTES = {
  reading: l => mins((wordsIn(l.paragraphs) / 120) * 2 + l.questions.length * 1.5 + (l.glossary?.length ?? 0) * 0.5 + 3),
  listening: l => mins(((l.seconds ? l.seconds / 60 : wordsIn(l.transcript) / 130) * 2) + l.questions.length * 1.5 + (l.words?.length ?? 0) * 0.5 + 3),
  // Lessons without structured data (the older reference tables) count as one 25-minute lesson.
  grammar: id => { const l = grammarLessons.get(id); return l ? mins(wordsIn(l.intro, l.content) / 100 + l.content.length * 3 + (l.practice ? 8 : 0)) : 25; },
  conversation: c => mins(c.lines.length * 1.5 + c.blanks.length + 5),
  shadowing: s => mins((((s.clipEnd ?? 0) - (s.clipStart ?? 0)) || s.duration || 60) * 6 / 60 + s.lines.length + 5),
  writing: p => mins((p.wordCount.min + p.wordCount.max) / 2 / 8 + 10),
  vocabulary: t => mins(t.words.length + 5),
  // A full lesson: the words, the scene and chunks, about a minute a practice question, and three sentences to write.
  vocabularyLesson: l => mins(l.words.length + 4 + l.gaps.length + l.oddOneOut.length + 5 + l.useIt.length * 2),
};
/** A course module: its lesson, then each practice task at the course's own time plus feedback. */
const taskMinutes = t => {
  if (t.kind === 'listening') return mins((wordsIn(t.audio?.transcript) / 130) * 2 + (t.questions?.length ?? 0) * 1.5 + 2);
  if (t.kind === 'speaking') return mins(((t.preparationSeconds ?? 0) + (t.seconds ?? 60) * 3) / 60 + 4);
  return mins((t.seconds ?? 600) / 60 + 3);
};
const modules = Object.fromEntries(courseCatalogue.flatMap(c => c.lessons).map(l => {
  const a = courseActivities.find(x => x.lessonId === l.id);
  if (!a) return [l.id, { learn: 15, tasks: [] }];
  // The lesson: its explanation, worked example and teaching notes, a short concept check, and the video segment when
  // there is one (segment lengths are not stored, so a segment counts as 8 minutes).
  const e = courseEnrichment[l.id] ?? {}, notes = [e.context, e.before, e.after, e.reasoning, e.rows, e.transfer, e.principle];
  return [l.id, { learn: mins((wordsIn(a.data.learn, a.data.worked) + wordsIn(notes)) / 120 + 3 + (e.video ? 8 : 0)), tasks: a.data.tasks.map(t => ({ title: t.title, min: taskMinutes(t) })) }];
}));
// Route lessons carry their own study time.
for (const l of ROUTE_LESSONS) modules[`route:${l.id}`] = { learn: l.minutes, tasks: [] };

// `review: true` marks a lesson waiting for the owner's approval: the session step opens its section until then.
const item = (id, level, title, review, min) => ({ id, level, title, ...(review ? { review: true } : {}), min });
const writingLevel = p => p.cefr ?? (p.wordCount.min >= 140 ? 'B2' : 'B1');
const catalogue = {
  reading: READING_LESSONS.map(l => item(l.id, l.level, l.title, l.status === 'review', MINUTES.reading(l))),
  listening: BUNDLED_LISTENING.map(l => item(l.id, l.level, l.title, l.status === 'review', MINUTES.listening(l))),
  grammar: [...GRAMMAR_CURRICULUM.flatMap(level => level.points.flatMap(point => point.lessons.map(id => item(id, level.level, point.title, point.review, MINUTES.grammar(id))))),
    ...GRAMMAR_ADVANCED.map(l => item(l.id, l.level, l.title, l.review, MINUTES.grammar(l.id)))],
  conversation: CONVERSATIONS.map(c => item(c.id, c.level, c.title, c.review, MINUTES.conversation(c))),
  shadowing: SHADOW_LESSONS.map(s => item(s.id, s.level, s.title, s.review, MINUTES.shadowing(s))),
  // Older writing prompts are graded in exam bands and ask for B2+ length; newer ones carry a CEFR level.
  writing: WRITING_PROMPTS.map(p => item(p.id, writingLevel(p), p.titleEn, p.review, MINUTES.writing(p))),
  vocabulary: [...VOCAB_LESSONS.map(l => item(l.id, l.level, l.label, l.review, MINUTES.vocabularyLesson(l))), ...TOPICS.map(t => item(t.id, topicLevel(t.id), t.label, false, MINUTES.vocabulary(t)))],
};
const reading = READING_LESSONS.filter(l => l.status === 'review'), listening = BUNDLED_LISTENING.filter(l => l.status === 'review');

/** Lessons waiting for the owner's review in Admin › Content, with the full text to read before approving. */
const clip = s => String(s).replace(/\s+/g, ' ').trim();
const reviews = [
  ...WRITING_PROMPTS.filter(p => p.review).map(p => ({ id: p.id, kind: 'writing', level: writingLevel(p), title: p.titleEn,
    preview: [`Task (${p.wordCount.min}–${p.wordCount.max} words): ${clip(p.instructions)}`, `Hints: ${p.hints.map(clip).join(' · ')}`, ...(p.pictures ? [`Pictures: ${p.pictures.map((x, i) => `${i + 1}. ${clip(x.alt)}`).join(' · ')}`] : []), `Model answer: ${clip(p.correction.en)}`, ...(p.modelWhy ? [`Why it works: ${p.modelWhy.map(clip).join(' · ')}`] : [])].join('\n\n') })),
  ...CONVERSATIONS.filter(c => c.review).map(c => ({ id: c.id, kind: 'conversation', level: c.level, title: c.title,
    preview: [...(c.canDo ? [`Can-do: ${clip(c.canDo)}`, `Function: ${clip(c.func ?? '')}`] : []), clip(c.context), ...c.lines.map(l => `${l.speaker === 'user' ? 'You' : 'Partner'}: ${clip(l.text)}`),
      ...c.blanks.map(b => `Gap in line ${b.lineIndex + 1}: ${b.correctAnswer} (options: ${b.options.join(', ')})`), ...(c.phrases ? [`Useful phrases: ${c.phrases.map(p => clip(p.en)).join(' · ')}`] : [])].join('\n') })),
  ...SHADOW_LESSONS.filter(s => s.review).map(s => ({ id: s.id, kind: 'shadowing', level: s.level, title: s.title, source: s.sourceUrl ?? `https://www.youtube.com/watch?v=${s.videoId}`,
    preview: [clip(s.focus), ...s.lines.map(l => `${l.start ?? ''}s ${clip(l.text)}`)].join('\n') })),
  ...[...GRAMMAR_CORE_NEW, ...GRAMMAR_ADVANCED].filter(l => l.review).map(l => ({ id: l.id, kind: 'grammar', level: l.level, title: l.title,
    preview: [clip(l.intro), ...l.content.map(c => `${c.title}: ${clip(c.formation)}\n  e.g. ${c.examples.map(e => clip(e.en)).join(' / ')}${c.notes ? `\n  note: ${c.notes.map(clip).join(' ')}` : ''}`)].join('\n') })),
  ...VOCAB_LESSONS.filter(l => l.review).map(l => ({ id: l.id, kind: 'vocabulary', level: l.level, title: l.label,
    preview: [`Can-do: ${clip(l.canDo)}`, `Scene (${clip(l.scene.title)}): ${clip(l.scene.text)}`, `Arabic: ${clip(l.scene.arabic)}`,
      `Words (${l.words.length}):`, ...l.words.map(w => `  ${w.word} (${w.pos}): ${clip(w.definition)}. “${clip(w.example)}” · ${w.arabic}`),
      `Collocations and chunks:`, ...l.collocations.map(c => `  ${c.phrase}: “${clip(c.example)}” · ${c.arabic}`),
      `Gap fill:`, ...l.gaps.map((g, i) => `  ${i + 1}. ${clip(g.sentence)} → ${g.answer} (options: ${g.options.join(', ')})`),
      `Odd one out:`, ...l.oddOneOut.map((o, i) => `  ${i + 1}. ${o.options.join(' · ')} → ${o.answer}. ${clip(o.why)}`),
      `Plus 5 meaning questions made from the words.`, `Use it: ${l.useIt.map(clip).join(' · ')}`].join('\n') })),
  ...GRAMMAR_EXERCISES.filter(e => e.review).map(e => ({ id: e.id, kind: 'grammar', level: e.level, title: `Exercise in “${e.lesson}”: ${e.title}`,
    preview: [`${EXERCISE_ROUND} questions a round, drawn from ${e.items.length}. Options are shown in random order.`, ...e.items.map((x, i) => `${i + 1}. ${clip(x.text)} → ${x.answer} (options: ${x.options.join(', ')})\n  why: ${clip(x.why)}`)].join('\n') })),
];
const outputs = { 'src/data/plan/catalogue.json': JSON.stringify(catalogue, null, 1) + '\n', 'src/data/plan/module-minutes.json': JSON.stringify(modules, null, 1) + '\n', 'src/data/plan/reviews.json': JSON.stringify(reviews, null, 1) + '\n' };
if (process.argv.includes('--check')) {
  for (const [name, text] of Object.entries(outputs)) {
    const file = path.join(root, name), current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    if (current !== text) { console.error(`${name} is out of date: run node scripts/build-plan-catalogue.cjs`); process.exit(1); }
  }
} else {
  for (const [name, text] of Object.entries(outputs)) fs.writeFileSync(path.join(root, name), text);
  console.log('plan catalogue:', Object.entries(catalogue).map(([k, v]) => `${k} ${v.length}`).join(', '), `· waiting for review: ${reviews.length + reading.length + listening.length}`);
}
