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

const item = (id, level, title) => ({ id, level, title });
const catalogue = {
  reading: READING_LESSONS.filter(l => l.status === 'published').map(l => item(l.id, l.level, l.title)),
  listening: BUNDLED_LISTENING.filter(l => l.status === 'published').map(l => item(l.id, l.level, l.title)),
  grammar: GRAMMAR_CURRICULUM.flatMap(level => level.points.flatMap(point => point.lessons.map(id => item(id, level.level, point.title)))),
  conversation: CONVERSATIONS.map(c => item(c.id, c.level, c.title)),
  shadowing: SHADOW_LESSONS.map(s => item(s.id, s.level, s.title)),
  // Writing prompts are graded in exam bands; all of them ask for B2+ length (140 words or more).
  writing: WRITING_PROMPTS.map(p => item(p.id, p.wordCount.min >= 140 ? 'B2' : 'B1', p.titleEn)),
};
const text = JSON.stringify(catalogue, null, 1) + '\n';
const file = path.join(root, 'src/data/plan/catalogue.json');
if (process.argv.includes('--check')) {
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (current !== text) { console.error('src/data/plan/catalogue.json is out of date: run node scripts/build-plan-catalogue.cjs'); process.exit(1); }
} else { fs.writeFileSync(file, text); console.log('plan catalogue:', Object.entries(catalogue).map(([k, v]) => `${k} ${v.length}`).join(', ')); }
