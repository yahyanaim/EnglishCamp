require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const {WRITING_PROMPTS}=require('../src/data/writing.ts'),{CONVERSATIONS}=require('../src/data/conversations.ts'),{GRAMMAR_ADVANCED}=require('../src/data/grammar-reference-advanced.ts');
const words=s=>s.trim().split(/\s+/).length,ar=/[؀-ۿ]/;
// Cambridge English lengths: A2 Key 25–35+, B1 Preliminary ~100, C1 Advanced 220–260, C2 Proficiency 280–320.
const RANGE={A1:[25,40],A2:[40,70],B1:[90,120],C1:[220,260],C2:[280,320]};

test('level writing tasks: six per level, each waiting for review, with a model answer inside its own word range',()=>{
 const level=WRITING_PROMPTS.filter(p=>p.cefr);
 for(const l of Object.keys(RANGE))assert.equal(level.filter(p=>p.cefr===l).length,6,l);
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
