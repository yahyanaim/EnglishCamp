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

// `review: true` marks a lesson waiting for the owner's approval: the session step opens its section until then.
const item = (id, level, title, review) => ({ id, level, title, ...(review ? { review: true } : {}) });
const writingLevel = p => p.cefr ?? (p.wordCount.min >= 140 ? 'B2' : 'B1');
const catalogue = {
  reading: READING_LESSONS.map(l => item(l.id, l.level, l.title, l.status === 'review')),
  listening: BUNDLED_LISTENING.map(l => item(l.id, l.level, l.title, l.status === 'review')),
  grammar: [...GRAMMAR_CURRICULUM.flatMap(level => level.points.flatMap(point => point.lessons.map(id => item(id, level.level, point.title, point.review)))),
    ...GRAMMAR_ADVANCED.map(l => item(l.id, l.level, l.title, l.review))],
  conversation: CONVERSATIONS.map(c => item(c.id, c.level, c.title, c.review)),
  shadowing: SHADOW_LESSONS.map(s => item(s.id, s.level, s.title, s.review)),
  // Older writing prompts are graded in exam bands and ask for B2+ length; newer ones carry a CEFR level.
  writing: WRITING_PROMPTS.map(p => item(p.id, writingLevel(p), p.titleEn, p.review)),
  vocabulary: TOPICS.map(t => item(t.id, topicLevel(t.id), t.label)),
};
const reading = READING_LESSONS.filter(l => l.status === 'review'), listening = BUNDLED_LISTENING.filter(l => l.status === 'review');

/** Lessons waiting for the owner's review in Admin › Content, with the full text to read before approving. */
const clip = s => String(s).replace(/\s+/g, ' ').trim();
const reviews = [
  ...WRITING_PROMPTS.filter(p => p.review).map(p => ({ id: p.id, kind: 'writing', level: writingLevel(p), title: p.titleEn,
    preview: [`Task (${p.wordCount.min}–${p.wordCount.max} words): ${clip(p.instructions)}`, `Hints: ${p.hints.map(clip).join(' · ')}`, `Model answer: ${clip(p.correction.en)}`].join('\n\n') })),
  ...CONVERSATIONS.filter(c => c.review).map(c => ({ id: c.id, kind: 'conversation', level: c.level, title: c.title,
    preview: [clip(c.context), ...c.lines.map(l => `${l.speaker === 'user' ? 'You' : 'Partner'}: ${clip(l.text)}`)].join('\n') })),
  ...SHADOW_LESSONS.filter(s => s.review).map(s => ({ id: s.id, kind: 'shadowing', level: s.level, title: s.title, source: s.sourceUrl ?? `https://www.youtube.com/watch?v=${s.videoId}`,
    preview: [clip(s.focus), ...s.lines.map(l => `${l.start ?? ''}s ${clip(l.text)}`)].join('\n') })),
  ...[...GRAMMAR_CORE_NEW, ...GRAMMAR_ADVANCED].filter(l => l.review).map(l => ({ id: l.id, kind: 'grammar', level: l.level, title: l.title,
    preview: [clip(l.intro), ...l.content.map(c => `${c.title}: ${clip(c.formation)}\n  e.g. ${c.examples.map(e => clip(e.en)).join(' / ')}${c.notes ? `\n  note: ${c.notes.map(clip).join(' ')}` : ''}`)].join('\n') })),
];
const outputs = { 'src/data/plan/catalogue.json': JSON.stringify(catalogue, null, 1) + '\n', 'src/data/plan/reviews.json': JSON.stringify(reviews, null, 1) + '\n' };
if (process.argv.includes('--check')) {
  for (const [name, text] of Object.entries(outputs)) {
    const file = path.join(root, name), current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    if (current !== text) { console.error(`${name} is out of date: run node scripts/build-plan-catalogue.cjs`); process.exit(1); }
  }
} else {
  for (const [name, text] of Object.entries(outputs)) fs.writeFileSync(path.join(root, name), text);
  console.log('plan catalogue:', Object.entries(catalogue).map(([k, v]) => `${k} ${v.length}`).join(', '), `· waiting for review: ${reviews.length + reading.length + listening.length}`);
}
