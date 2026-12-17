require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const {WRITING_PROMPTS}=require('../src/data/writing.ts'),{CONVERSATIONS}=require('../src/data/conversations.ts'),{GRAMMAR_ADVANCED}=require('../src/data/grammar-reference-advanced.ts');
const words=s=>s.trim().split(/\s+/).length,ar=/[؀-ۿ]/;
// Cambridge English lengths: A2 Key 25–35+, B1 Preliminary ~100, C1 Advanced 220–260, C2 Proficiency 280–320.
const RANGE={A1:[25,40],A2:[40,70],B1:[90,120],C1:[220,260],C2:[280,320]};

test('level writing tasks: six per level, each waiting for review, with a model answer inside its own word range',()=>{
 // The first six tasks of each level; phase 3 batches (src/data/writing-levels-a2.ts, writing-levels-b1.ts) and the photo stories (writing-picture-stories.ts) are checked in task-feedback.test.cjs.
 const a2=require('../src/data/writing-levels-a2.ts'),b1=require('../src/data/writing-levels-b1.ts'),photos=require('../src/data/writing-picture-stories.ts'),batch=new Set([...a2.WRITING_A2_BATCH,...a2.WRITING_A2_STORIES,...b1.WRITING_B1_BATCH,...photos.WRITING_PICTURE_STORIES].map(p=>p.id));
 const level=WRITING_PROMPTS.filter(p=>p.cefr&&!batch.has(p.id));
 for(const l of Object.keys(RANGE))assert.equal(level.filter(p=>p.cefr===l).length,6,l);
 for(const p of WRITING_PROMPTS.filter(p=>batch.has(p.id))){const n=words(p.correction.en);assert.equal(p.review,true,p.id);assert.ok(n>=p.wordCount.min&&n<=p.wordCount.max,`${p.id}: ${n} words`);}
 for(const p of level){
  assert.equal(p.review,true,p.id);assert.deepEqual([p.wordCount.min,p.wordCount.max],RANGE[p.cefr],p.id);
  const n=words(p.correction.en);assert.ok(n>=p.wordCount.min&&n<=p.wordCount.max,`${p.id}: ${n} words`);
  assert.match(p.titleAr,ar);assert.match(p.instructionsAr,ar);assert.equal(p.hints.length,p.hintsAr.length);assert.ok(p.hints.length>=3);
 }
 assert.equal(new Set(WRITING_PROMPTS.map(p=>p.id)).size,WRITING_PROMPTS.length);
});

test('C1–C2 conversations: four per level, bilingual, with blanks on your own lines and one correct option each',()=>{
 const adv=CONVERSATIONS.filter(s=>s.level==='C1'||s.level==='C2');
 assert.equal(adv.filter(s=>s.level==='C1').length,4);assert.equal(adv.filter(s=>s.level==='C2').length,4);
 for(const s of adv){
  assert.equal(s.review,true);assert.ok(s.lines.length>=8);assert.match(s.titleAr,ar);assert.match(s.contextAr,ar);
  for(const l of s.lines){assert.equal(l.translation,l.text);assert.match(l.ar,ar);}
  for(const b of s.blanks){const line=s.lines[b.lineIndex];assert.equal(line.speaker,'user');assert.ok(line.text.includes(b.correctAnswer),b.correctAnswer);assert.ok(b.options.includes(b.correctAnswer));assert.equal(new Set(b.options).size,b.options.length);}
 }
});

test('C1–C2 grammar: six lessons per level, each with four parts, examples and an intro',()=>{
 for(const l of ['C1','C2'])assert.equal(GRAMMAR_ADVANCED.filter(g=>g.level===l).length,6);
 for(const g of GRAMMAR_ADVANCED){assert.equal(g.review,true);assert.ok(g.intro.length>80);assert.equal(g.content.length,4);for(const c of g.content){assert.ok(c.formation&&c.examples.length>=1);}}
});

test('C1–C2 listening: public-domain recordings on allowed hosts, waiting for review, with valid questions',()=>{
 const {BUNDLED_LISTENING}=require('../src/lib/listeningLessons.ts');const fs=require('node:fs');
 const csp=fs.readFileSync('cloudflare/securityHeaders.ts','utf8');
 const adv=BUNDLED_LISTENING.filter(l=>l.level==='C1'||l.level==='C2');
 assert.ok(adv.filter(l=>l.level==='C1').length>=4);assert.ok(adv.filter(l=>l.level==='C2').length>=3);
 for(const l of adv){
  assert.equal(l.status,'review',l.id);assert.ok(l.sourceName&&/public domain/.test(l.attribution),l.id);
  const host=new URL(l.audioUrl).host;assert.ok(['archive.org','upload.wikimedia.org'].includes(host),host);assert.ok(csp.includes('https://'+host),'media-src allows '+host);
  assert.ok(l.seconds>60);assert.ok(l.words.length>=4&&l.words.every(w=>ar.test(w.arabic)&&w.example));
  assert.ok(l.questions.length>=4);
  for(const q of l.questions){assert.ok(q.evidence&&q.feedback,q.id);if(q.type==='multiple-choice')assert.ok(q.correct>=0&&q.correct<q.choices.length&&new Set(q.choices).size===q.choices.length,q.id);}
 }
 assert.match(csp,/https:\/\/\*\.archive\.org/,'archive.org downloads redirect to its data hosts');
 const player=fs.readFileSync('src/components/learn/ListeningSection.tsx','utf8');
 assert.match(player,/lesson\.origin === "imported" \|\| lesson\.sourceName \? lesson\.audioUrl/,'non-VOA lessons play their own address');
 assert.match(player,/lesson\.origin === "bundled" && !lesson\.sourceName/,'only VOA clips ask the Worker for a fresh MP3');
});


test('C1–C2 speech shadowing: the owner-approved exception stays narrow (one speaker, C1–C2, under a minute, every line timed)',()=>{
 const {SHADOW_LESSONS,shadowTimedCues}=require('../src/data/shadowing.ts'),{shadowCueAt}=require('../src/lib/shadowTimeline.ts');
 const speech=SHADOW_LESSONS.filter(l=>l.kind==='speech');
 for(const lv of ['C1','C2'])assert.ok(speech.filter(l=>l.level===lv).length>=3,lv);
 for(const l of SHADOW_LESSONS)if(l.level==='C1'||l.level==='C2')assert.equal(l.kind,'speech','only speeches at C1–C2');
 for(const l of speech){
  assert.ok(l.level==='C1'||l.level==='C2',l.id);assert.equal(l.review,true);assert.match(l.videoId,/^[\w-]{11}$/);
  assert.equal(l.channel,'John F. Kennedy Library Foundation');assert.ok(l.sourceUrl.startsWith('https://www.jfklibrary.org/'));
  assert.ok(l.duration<=60&&l.duration===l.clipEnd-l.clipStart&&l.clipEnd<=l.sourceDuration,l.id);
  const cues=shadowTimedCues(l);assert.equal(cues.length,l.lines.length,'every line timed');
  for(let i=0;i<cues.length;i++){const c=cues[i];assert.ok(c.start>=l.clipStart&&c.end<=l.clipEnd&&c.end>c.start,l.id);if(i)assert.ok(cues[i-1].end<=c.start);assert.equal(shadowCueAt(cues,(c.start+c.end)/2),i);assert.match(l.lines[i].ar,ar);}
 }
});
