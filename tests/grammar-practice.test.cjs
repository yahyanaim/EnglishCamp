require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {GRAMMAR_PRACTICE,PRACTICE_PAGES}=require('../src/data/grammar-practice.ts');
const {GRAMMAR_CURRICULUM}=require('../src/data/grammar-curriculum.ts');
const {GRAMMAR_ADVANCED}=require('../src/data/grammar-reference-advanced.ts');

test('grammar lessons: Practise it opens a real trainer for the same rule',()=>{
 const lessons=new Set([...GRAMMAR_CURRICULUM.flatMap(l=>l.points.flatMap(p=>p.lessons)),...GRAMMAR_ADVANCED.map(l=>l.id)]);
 const page=fs.readFileSync('src/app/practice/page.tsx','utf8');
 const trainers=new Set([...page.matchAll(/\{ id: "([a-z0-9-]+)", label: "([^"]+)"/g)].map(m=>m[1]+'|'+m[2]));
 for(const [id,{trainer,label}] of Object.entries(GRAMMAR_PRACTICE)){
  assert.ok(lessons.has(id),'a real lesson: '+id);
  assert.ok([...trainers].some(t=>t.startsWith(trainer+'|')),'a real trainer: '+trainer);
 }
 assert.ok(Object.keys(GRAMMAR_PRACTICE).length>=55);
 const lesson=fs.readFileSync('src/components/learn/GrammarFoundationLesson.tsx','utf8');
 assert.match(lesson,/\/practice\?trainer=\$\{trainer\.trainer\}/);assert.match(lesson,/Read more on this topic/);
 for(const p of PRACTICE_PAGES)assert.ok(fs.existsSync('src/app/'+(fs.readFileSync('src/lib/english-routes.mjs','utf8').match(new RegExp(`"([a-z0-9-]+)":\\s*"${p.slice(1)}"`))?.[1]??p.slice(1))+'/page.tsx'),p);
});
