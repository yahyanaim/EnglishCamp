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
 assert.ok(Object.keys(GRAMMAR_PRACTICE).length>=53);
 const lesson=fs.readFileSync('src/components/learn/GrammarFoundationLesson.tsx','utf8');
 assert.match(lesson,/\/practice\?trainer=\$\{trainer\.trainer\}/);assert.match(lesson,/Read more on this topic/);
 for(const p of PRACTICE_PAGES)assert.ok(fs.existsSync('src/app/'+(fs.readFileSync('src/lib/english-routes.mjs','utf8').match(new RegExp(`"([a-z0-9-]+)":\\s*"${p.slice(1)}"`))?.[1]??p.slice(1))+'/page.tsx'),p);
});

test('grammar lessons: practice questions match the lesson, and the feedback rule matches the verb',()=>{
 const {VERB_TENSES,tenseRule}=require('../src/lib/verbTenses.ts');
 const {VERBS}=require('../src/data/conjugaise.ts');
 // Lessons on one verb or one tense open the trainer on that verb or tense.
 assert.equal(GRAMMAR_PRACTICE['verb-be'].params,'verb=be&tense=present');
 assert.equal(GRAMMAR_PRACTICE['was-were'].params,'verb=be&tense=past');
 assert.equal(GRAMMAR_PRACTICE['past-continuous'].params,'tense=past-continuous');
 assert.equal(GRAMMAR_PRACTICE['present-perfect-experience'].params,'tense=perfect');
 for(const [id,p] of Object.entries(GRAMMAR_PRACTICE)){
  if(!p.params)continue;
  const q=new URLSearchParams(p.params);
  if(q.get('tense'))assert.ok(VERB_TENSES.some(t=>t.id===q.get('tense')),id+': a real tense');
  if(q.get('verb'))assert.ok(VERBS.some(v=>v.infinitive===q.get('verb')),id+': a real verb');
 }
 // No trainer drills these rules yet, so the lessons show no Practise it link (exercises come inside the lesson, phase 5).
 for(const id of ['for-since','predictions-modals','wish-if-only'])assert.equal(GRAMMAR_PRACTICE[id],undefined,id);
 const lesson=fs.readFileSync('src/components/learn/GrammarFoundationLesson.tsx','utf8');
 assert.match(lesson,/trainer\.params\?`&\$\{trainer\.params\}`/);
 // The trainer reads the focus from the link and explains each answer with the rule for that verb.
 const trainer=fs.readFileSync('src/components/learn/ConjugationTrainer.tsx','utf8');
 assert.match(trainer,/get\('verb'\)/);assert.match(trainer,/get\('tense'\)/);
 assert.match(trainer,/tenseRule\(item\.verb,tense\)/);assert.match(trainer,/Practise all verbs/);
 const be=VERBS.find(v=>v.infinitive==='be');
 assert.doesNotMatch(tenseRule(be,'present').rule,/-s\/-es/);
 assert.match(tenseRule(be,'present').rule,/I am; he, she and it is; you, we and they are/);
 // The general tip after a conjugation mistake names be and have as irregular.
 assert.match(fs.readFileSync('src/components/learn/KnowledgeCheck.tsx','utf8'),/be \(am, is, are\) and have \(has\) are irregular/);
});

test('grammar lessons: quick practice inside the lesson practises the same rule and waits for approval',()=>{
 const {GRAMMAR_EXERCISES,EXERCISE_ROUND,exerciseForLesson}=require('../src/data/grammar-exercises.ts');
 const lessons=new Set([...GRAMMAR_CURRICULUM.flatMap(l=>l.points.flatMap(p=>p.lessons)),...GRAMMAR_ADVANCED.map(l=>l.id)]);
 assert.equal(EXERCISE_ROUND,6);
 for(const ex of GRAMMAR_EXERCISES){
  assert.ok(lessons.has(ex.lesson),'a real lesson: '+ex.lesson);
  assert.equal(ex.review,true,'new sets wait for the owner: '+ex.id);
  assert.ok(ex.items.length>=12,'enough items for new rounds: '+ex.id);
  const texts=new Set();
  for(const it of ex.items){
   assert.equal((it.text.match(/___/g)||[]).length,1,'one gap: '+it.text);
   assert.ok(it.options.includes(it.answer),'answer is an option: '+it.text);
   assert.equal(new Set(it.options).size,it.options.length,'no repeated option: '+it.text);
   assert.ok(it.why.length>10&&it.why.length<130,'a short reason: '+it.text);
   assert.ok(!texts.has(it.text));texts.add(it.text);
  }
  // Each set covers the parts of its lesson: affirmative, negative and questions.
  assert.ok(ex.items.some(i=>/n’t|not$/.test(i.answer)),'a negative: '+ex.id);
  assert.ok(ex.items.some(i=>/^___/.test(i.text)),'a question: '+ex.id);
 }
 // Every round has a negative and a question or short answer, with no repeats.
 const {drawRound,isNegativeItem,isQuestionItem}=require('../src/data/grammar-exercises.ts');
 for(const ex of GRAMMAR_EXERCISES)for(let s=1;s<200;s++){let x=s;const r=drawRound(ex.items,EXERCISE_ROUND,()=>{x=(x*16807)%2147483647;return x/2147483647;});
  assert.equal(r.length,EXERCISE_ROUND);assert.equal(new Set(r.map(i=>i.text)).size,EXERCISE_ROUND);assert.ok(r.some(isNegativeItem)&&r.some(isQuestionItem),ex.id+' round '+s);}
 assert.equal(exerciseForLesson('verb-be').id,'ex-verb-be');assert.equal(exerciseForLesson('was-were').id,'ex-was-were');
 const reviews=require('../src/data/plan/reviews.json');
 for(const ex of GRAMMAR_EXERCISES)assert.ok(reviews.some(r=>r.id===ex.id&&r.kind==='grammar'&&r.preview.includes(ex.items[0].text)),'in Admin › Content: '+ex.id);
 const comp=fs.readFileSync('src/components/learn/LessonExercise.tsx','utf8');
 assert.match(comp,/approved\(exercise\)/);assert.match(comp,/drawRound\(/);assert.match(comp,/role="status"/);
 assert.match(fs.readFileSync('src/components/learn/GrammarFoundationLesson.tsx','utf8'),/<LessonExercise exercise=\{exercise\}\/>/);
 // Liquid glass, like the rest of the hub.
 const css=fs.readFileSync('src/components/learn/grammar-practice.css','utf8');
 assert.match(css,/\.camp-lesson-exercise:not\(#_\) \{[^}]*var\(--g-sheen\), var\(--g-card\)/);
 assert.match(css,/\.camp-lesson-exercise-options button:not\(#_\) \{[^}]*var\(--g-control\)/);
});

test('grammar lessons: Practise it on a lesson with its own set opens every question of the set, in liquid glass',()=>{
 const {GRAMMAR_EXERCISES,lessonPracticeHref}=require('../src/data/grammar-exercises.ts');
 assert.equal(lessonPracticeHref('verb-be'),'/grammar-practice?lesson=verb-be');
 for(const ex of GRAMMAR_EXERCISES)assert.ok(ex.lessonTitle.length>3,ex.id);
 const lesson=fs.readFileSync('src/components/learn/GrammarFoundationLesson.tsx','utf8');
 assert.match(lesson,/exercise=set&&approved\(set\)\?set:undefined/,'a set waiting for approval keeps the trainer link');
 assert.match(lesson,/const practice=exercise\?\{label:`\$\{exercise\.items\.length\} questions`,href:lessonPracticeHref\(lesson\.id\)\}/);
 const page=fs.readFileSync('src/app/grammar-practice/page.tsx','utf8');
 assert.match(page,/<LessonExercise exercise=\{exercise\} count=\{exercise\.items\.length\}/);assert.match(page,/approved\(exercise\)/);
 assert.match(page,/<HubHero /);assert.match(page,/Back to the lesson/);
 assert.match(fs.readFileSync('src/lib/learningNavigation.ts','utf8'),/"\/grammar-practice": "grammar"/);
});
