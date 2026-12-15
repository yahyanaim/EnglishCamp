require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const {A1_CONVERSATIONS}=require('../src/data/conversations-a1.ts');
const {CONVERSATIONS}=require('../src/data/conversations.ts');
const reviews=require('../src/data/plan/reviews.json');

test('3: ten new A1 conversations follow the conversation template of the spec (section 4)',()=>{
 assert.equal(A1_CONVERSATIONS.length,10);
 const ids=new Set(CONVERSATIONS.map(c=>c.id));assert.equal(ids.size,CONVERSATIONS.length,'ids are unique');
 for(const c of A1_CONVERSATIONS){
  assert.equal(c.level,'A1');assert.equal(c.review,true,c.id+' waits for approval');
  assert.ok(CONVERSATIONS.includes(c),c.id+' is in the library');
  assert.match(c.canDo,/^You can .+\.$/,c.id+' can-do');assert.ok(c.func&&c.func.length>8,c.id+' function');
  assert.ok(c.lines.length>=8&&c.lines.length<=14,c.id+' 8–14 lines');
  assert.equal(c.phrases.length,6,c.id+' six useful phrases');
  assert.ok(c.blanks.length>=3,c.id+' at least three gaps');
  assert.ok(c.titleAr&&c.subtitleAr&&c.contextAr&&c.tipsAr.length===c.tips.length,c.id+' Arabic support at A1');
  for(const l of c.lines){assert.ok(l.text.trim()&&l.ar&&l.ar.trim(),c.id+' line with Arabic');assert.equal(l.translation,l.text);}
  for(const p of c.phrases)assert.ok(p.en&&p.ar,c.id+' phrase with Arabic');
  for(const b of c.blanks){
   const l=c.lines[b.lineIndex];assert.equal(l.speaker,'user',c.id+' gaps are in the learner’s lines');
   assert.equal(l.text.split(b.correctAnswer).length-1,1,`${c.id}: “${b.correctAnswer}” appears once in its line`);
   assert.equal(b.options.length,4);assert.equal(new Set(b.options).size,4);assert.ok(b.options.includes(b.correctAnswer));
  }
  assert.ok(reviews.some(r=>r.id===c.id&&r.kind==='conversation'&&/Can-do:/.test(r.preview)),c.id+' shows in Admin › Content › Reviews with its can-do');
 }
 const functions=new Set(A1_CONVERSATIONS.map(c=>c.func));assert.equal(functions.size,10,'one function per conversation');
});

test('3: the conversation page hides the missing word until the learner answers, and offers a role-play',()=>{
 const page=require('node:fs').readFileSync('src/app/conversation/page.tsx','utf8');
 assert.match(page,/blank && !selectedAnswer \? l\.text\.replace\(blank\.correctAnswer, "_____"\)/);
 assert.match(page,/Role-play: say your part/);assert.match(page,/<ShadowRecorder/);
});
