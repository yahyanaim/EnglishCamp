// Practice quality rules from the plan, section 16 (British Council / Cambridge item-writing practice):
// the question never gives the answer away, wrong answers are of the same kind, exactly one key, short reasons.
require('./register.cjs');
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');

test('16: compound words are practised in a sentence with four words of the same family and one key',()=>{
 const {COMPOUND_GAPS}=require('../src/data/compound-gaps.ts');
 assert.ok(COMPOUND_GAPS.length>=20);
 const seen=new Set();
 for(const g of COMPOUND_GAPS){
  assert.equal((g.sentence.match(/___/g)||[]).length,1,g.sentence);
  assert.equal(g.options.length,4);assert.equal(new Set(g.options.map(o=>o.toLowerCase())).size,4,g.sentence);
  assert.ok(g.options.includes(g.answer),g.sentence);
  assert.ok(!g.sentence.toLowerCase().includes(g.answer.toLowerCase()),'the sentence gives the answer: '+g.sentence);
  const start=/(^|[.!?] )___/.test(g.sentence);for(const o of g.options)assert.equal(/^[A-Z]/.test(o),start,'options are capitalised like the gap: '+g.sentence);
  assert.ok(g.why.length>10&&g.why.length<120,g.why);
  const key=g.answer+':'+[...g.options].sort().join(',');assert.ok(!seen.has(key),'two questions with the same answer and options: '+g.sentence);seen.add(key);
 }
 const trainer=fs.readFileSync('src/components/learn/DaKompositaUebersetzer.tsx','utf8');
 assert.match(trainer,/COMPOUND_GAPS/);assert.doesNotMatch(trainer,/TranslationPractice/,'no more single-word translation with the parts in the Arabic');
});

test('16: translators offer close wrong answers and no topic label before the answer',()=>{
 const {translationQuestion}=require('../src/lib/translationPractice.ts');
 const pool=[
  {id:'a',english:'depend on',arabic:'يعتمد على',topic:'a'},{id:'b',english:'insist on',arabic:'يصر على',topic:'b'},{id:'c',english:'focus on',arabic:'يركز على',topic:'c'},
  {id:'d',english:'apologise for',arabic:'يعتذر عن',topic:'d'},{id:'e',english:'take part in a long and very formal meeting',arabic:'يشارك في اجتماع',topic:'e'},{id:'f',english:'rely on',arabic:'يعول على',topic:'f'}];
 const q=translationQuestion(pool[0],pool,'ar',()=>0.5);
 assert.equal(q.options.length,4);assert.ok(q.options.includes('depend on'));
 assert.ok(!q.options.includes('take part in a long and very formal meeting'),'a wrong answer of another shape is not chosen while close ones exist');
 assert.ok(q.options.filter(o=>/ on$/.test(o)).length>=3,'wrong answers share the preposition');
 const shell=fs.readFileSync('src/components/learn/TranslationPractice.tsx','utf8');
 assert.doesNotMatch(shell,/detail: entry\.topic/,'the topic is not shown before answering');
});

test('16: the level test mixes the answer order for each attempt and stores the original choice',()=>{
 const page=fs.readFileSync('src/app/placement-test/page.tsx','utf8');
 assert.match(page,/stableOrder\(question\.options\.map\(\(_,i\)=>i\),c\.attemptId\+':'\+question\.id\)/);
 assert.match(page,/onChange=\{\(\)=>answer\(value\)\}/,'the stored value is the original option index, so scoring is unchanged');
});

test('16: compound nouns, conditionals, word pairs, confusing words and idioms never show the answer or its rule before answering',()=>{
 const read=f=>fs.readFileSync('src/components/learn/'+f,'utf8');
 const compound=read('CompoundNounTrainer.tsx');assert.doesNotMatch(compound,/clue: "[a-z]+ \+ [a-z]+ = \?"/,'no "rain + bow = ?" clues');
 for(const m of compound.matchAll(/clue: "([^"]+)", correct: "([^"]+)", options: \[([^\]]+)\]/g)){const opts=m[3].split(',').map(o=>o.trim().replace(/"/g,''));assert.equal(opts.length,4);assert.ok(opts.includes(m[2]));assert.ok(!m[1].toLowerCase().includes(m[2]),m[1]);}
 const cond=read('KonjunktivIITrainer.tsx');assert.doesNotMatch(cond,/\(would \+/,'no structure hint in brackets');
 for(const m of cond.matchAll(/prompt: "If I ___ [^"]*", correct: "were", options: \[([^\]]+)\]/g))assert.doesNotMatch(m[1],/"was"/,'informal "was" would be a second key');
 assert.doesNotMatch(read('WortpaareQuiz.tsx'),/detail: x\.focus/,'the choice rule is shown after answering');
 const ff=read('FalseFriendsUebersetzer.tsx');assert.match(ff,/x\.meaning2/);assert.match(ff,/x\.word2/);assert.doesNotMatch(ff,/Not to be confused with/);
 const idioms=read('RewendungenUebersetzer.tsx');assert.match(idioms,/similar\(o\.meaning, i\.meaning\)/);assert.match(idioms,/text: inContext\(x\)/);
});
