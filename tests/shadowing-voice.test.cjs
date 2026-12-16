require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {VOICE_SHADOW_LESSONS}=require('../src/data/shadowing-voice-a1.ts');
const {SHADOW_LESSONS,shadowChannel}=require('../src/data/shadowing.ts');
const reviews=require('../src/data/plan/reviews.json');

test('3: ten A1 voice shadowing lessons, original texts read by the Microsoft voice (owner-approved source)',()=>{
 assert.equal(VOICE_SHADOW_LESSONS.length,10);
 const points=new Set();
 for(const l of VOICE_SHADOW_LESSONS){
  assert.equal(l.level,'A1');assert.equal(l.kind,'voice');assert.equal(l.review,true,l.id+' waits for approval');assert.equal(l.videoId,'');
  assert.ok(SHADOW_LESSONS.includes(l));assert.equal(shadowChannel(l),'EnglishCamp · Microsoft voice');
  assert.match(l.focus,/^Pronunciation point: /,l.id+' names one pronunciation point');points.add(l.focus.split('.')[0]);
  const words=l.lines.reduce((n,x)=>n+x.text.split(/\s+/).length,0);assert.ok(words>=85&&words<=220,`${l.id}: ${words} words (about one to two minutes)`);
  assert.ok(l.lines.length>=12&&l.lines.every(x=>x.text.trim()&&x.ar.trim()),l.id+' lines');
  assert.ok(l.lines.every(x=>x.start===undefined),'no video timing');
  assert.ok(reviews.some(r=>r.id===l.id&&r.kind==='shadowing'),l.id+' in Admin › Content › Reviews');
 }
 assert.equal(points.size,10,'a different pronunciation point in each lesson');
 assert.equal(new Set(SHADOW_LESSONS.map(l=>l.id)).size,SHADOW_LESSONS.length);
 const page=fs.readFileSync('src/app/shadowing-english/page.tsx','utf8');
 assert.match(page,/lesson\.kind === "voice" \? <ShadowVoice/);
});
