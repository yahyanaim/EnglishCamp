require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {VOCAB_LESSONS}=require('../src/data/vocabulary-lessons.ts');
const {VOCAB_A1}=require('../src/data/vocabulary-a1.ts');
const {VOCAB_A2}=require('../src/data/vocabulary-a2.ts');
const {TOPICS}=require('../src/data/themen-wortschatz.ts');
const {topicLevel}=require('../src/data/topic-levels.ts');
const {PLAN_CATALOGUE}=require('../src/lib/planLinks.ts');
const REVIEWS=require('../src/data/plan/reviews.json');
const RANGE={A1:[12,15],A2:[15,18],B1:[18,20]};
const words=s=>s.trim().split(/\s+/).length;

test('A1 vocabulary: the twelve topics of the plan, each waiting for the owner\'s review',()=>{
 assert.deepEqual(VOCAB_A1.map(l=>l.label),['Personal information & numbers','Countries, nationalities & languages','Family & friends','Daily routine & telling the time','Food & drink','House & rooms','Places in town','Shopping & prices','Clothes & colours','Jobs','Weather & seasons','Hobbies & free time']);
 for(const l of VOCAB_A1){assert.equal(l.level,'A1');assert.equal(l.review,true,l.id);}
 const ids=[...VOCAB_LESSONS.map(l=>l.id),...TOPICS.map(t=>t.id)];assert.equal(new Set(ids).size,ids.length,'topic ids are unique');
});

test('A2 vocabulary: the sixteen A2 Key topics, each waiting for review',()=>{
 assert.deepEqual(VOCAB_A2.map(l=>l.label),['Clothes & accessories','Communication & technology','Education','Entertainment & media','Family & relationships','Food, cooking & restaurants','Health & exercise','Hobbies & leisure','House & home','Feelings & opinions','Places: town, buildings & countryside','Services (bank, post office, repairs)','Shopping','Sport','Travel & transport','Work & jobs']);
 for(const l of VOCAB_A2){assert.equal(l.level,'A2');assert.equal(l.review,true,l.id);}
});

test('every vocabulary lesson meets the section-4 minimum',()=>{
 for(const l of VOCAB_LESSONS){
  const [min,max]=RANGE[l.level];
  assert.ok(l.words.length>=min&&l.words.length<=max,`${l.id}: ${l.words.length} words, expected ${min}–${max}`);
  assert.ok(l.canDo.startsWith('I can '),l.id+' can-do');
  assert.ok(words(l.scene.text)>=25&&l.scene.arabic.trim(),l.id+' scene with Arabic');
  assert.ok(l.collocations.length>=4,l.id+' at least 4 collocations');
  assert.equal(l.useIt.length,3,l.id+' three sentences about your life');
  assert.equal(new Set(l.words.map(w=>w.word.toLowerCase())).size,l.words.length,l.id+' no repeated word');
  for(const w of l.words){
   for(const k of ['word','pos','definition','example','arabic'])assert.ok(String(w[k]??'').trim(),`${l.id} ${w.word}: ${k}`);
   assert.match(w.arabic,/[\u0600-\u06ff]/,`${l.id} ${w.word}: Arabic`);
   assert.match(w.example,/[.?!]$/,`${l.id} ${w.word}: example is a sentence`);
  }
  for(const c of l.collocations)assert.ok(c.phrase&&c.example&&/[\u0600-\u06ff]/.test(c.arabic),`${l.id} ${c.phrase}`);
 }
});

test('practice: one gap, one right answer among distinct options, and a reason for each odd one out',()=>{
 for(const l of VOCAB_LESSONS){
  assert.ok(l.gaps.length>=6,l.id+' gap fill');assert.ok(l.oddOneOut.length>=3,l.id+' odd one out');
  for(const g of l.gaps){
   assert.equal((g.sentence.match(/___/g)||[]).length,1,`${l.id}: ${g.sentence}`);
   assert.equal(g.options.length,3);assert.equal(new Set(g.options).size,3);assert.ok(g.options.includes(g.answer),g.sentence);
  }
  for(const o of l.oddOneOut){assert.equal(o.options.length,4);assert.equal(new Set(o.options).size,4);assert.ok(o.options.includes(o.answer));assert.ok(o.why.length>10);}
 }
});

test('lessons appear in the plan and in Admin › Content, and stay hidden on the topic page until approved',()=>{
 const plan=new Map(PLAN_CATALOGUE.vocabulary.map(i=>[i.id,i]));
 for(const l of VOCAB_LESSONS){
  const item=plan.get(l.id);assert.ok(item,l.id+' in the plan');assert.equal(item.level,l.level);assert.equal(topicLevel(l.id),l.level);
  assert.equal(!!item.review,!!l.review);
  if(l.review){const r=REVIEWS.find(x=>x.id===l.id);assert.ok(r,l.id+' in Admin review');assert.equal(r.kind,'vocabulary');for(const w of l.words)assert.ok(r.preview.includes(w.word),`${l.id}: preview shows ${w.word}`);}
 }
 const page=fs.readFileSync('src/app/themen-wortschatz/page.tsx','utf8');
 assert.match(page,/VOCAB_LESSONS\.filter\(approved\)/,'lessons waiting for review are filtered out');
 assert.match(fs.readFileSync('src/components/admin/AdminReviewQueue.tsx','utf8'),/vocabulary:'Vocabulary topic'/);
 const sections=fs.readFileSync('src/components/learn/VocabLessonSections.tsx','utf8');
 for(const part of ['Can-do','Collocations and chunks','Use it: write about your life','to my flashcards','<ChoicePractice'])assert.ok(sections.includes(part),part);
});

test('the reviews table accepts vocabulary decisions and the migration keeps every earlier decision',()=>{
 const sql=fs.readFileSync('migrations/0027_vocabulary_reviews.sql','utf8');
 assert.match(sql,/CHECK \(kind IN \('writing','conversation','shadowing','grammar','vocabulary'\)\)/);
 assert.match(sql,/INSERT OR IGNORE INTO learning_content_reviews_next\(content_id,kind,status,updated_at\)\n  SELECT content_id,kind,status,updated_at FROM learning_content_reviews;/,'earlier decisions are copied');
 assert.ok(sql.indexOf('INSERT OR IGNORE')<sql.indexOf('DROP TABLE learning_content_reviews;'),'copied before the old table is dropped');
 assert.match(sql,/ALTER TABLE learning_content_reviews_next RENAME TO learning_content_reviews;/);
 assert.equal((sql.match(/DROP TABLE/g)||[]).length,1,'only the old reviews table is dropped');assert.doesNotMatch(sql,/cloud_|learner_/,'no learner table is touched');
 // A small run of the real SQL on an in-memory database.
 const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(':memory:');
 db.exec(fs.readFileSync('migrations/0022_content_reviews.sql','utf8'));
 db.exec("INSERT INTO learning_content_reviews VALUES('a1-write-about-me','writing','published',1),('ex-verb-be','grammar','hidden',2)");
 db.exec(sql);
 db.exec("INSERT INTO learning_content_reviews VALUES('a1-words-food','vocabulary','published',3)");
 assert.deepEqual(db.prepare('SELECT content_id,kind,status FROM learning_content_reviews ORDER BY updated_at').all().map(r=>({...r})),[{content_id:'a1-write-about-me',kind:'writing',status:'published'},{content_id:'ex-verb-be',kind:'grammar',status:'hidden'},{content_id:'a1-words-food',kind:'vocabulary',status:'published'}]);
});
