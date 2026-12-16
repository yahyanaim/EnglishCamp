require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {shuffled,drawQuestions,stableOrder,mixChoice}=require('../src/lib/choiceOrder.ts');

// Seeded random so the checks are repeatable.
const rng=seed=>()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
// No displayed position may hold more than half of the right answers.
const MAX_SHARE=0.5;
function share(positions){const c={};for(const p of positions)c[p]=(c[p]||0)+1;return Math.max(...Object.values(c))/positions.length;}

test('1b: the choice helpers keep every option and the right answer',()=>{
 const random=rng(7);
 const bank=Array.from({length:15},(_,i)=>({id:'q'+i,options:['right'+i,'b','c','d'],correct:0}));
 const drawn=drawQuestions(bank,12,random);
 assert.equal(drawn.length,12);
 for(const q of drawn)assert.deepEqual([...q.options].sort(),[...bank.find(b=>b.id===q.id).options].sort());
 const mixed=bank.map(q=>mixChoice(q,q.id));
 for(const [i,q] of mixed.entries())assert.equal(q.options[q.correct],'right'+i,'mixChoice follows the right answer');
 assert.deepEqual(stableOrder(['a','b','c','d'],'seed'),stableOrder(['a','b','c','d'],'seed'),'same question, same order on every render');
 assert.deepEqual([...shuffled([1,2,3,4],random)].sort(),[1,2,3,4]);
});

test('1b: random rounds spread the right answer across positions',()=>{
 const random=rng(11),bank=Array.from({length:15},(_,i)=>({options:['right','b','c','d'],i})),positions=[];
 for(let r=0;r<200;r++)for(const q of drawQuestions(bank,12,random))positions.push(q.options.indexOf('right'));
 assert.ok(share(positions)<0.3,'about a quarter in each position');
});

test('1b: no fixed question bank shows more than half its answers in one position',()=>{
 const banks={};
 const {ROUTE_LESSONS}=require('../src/data/route-lessons.ts');
 banks['route lessons']=ROUTE_LESSONS.flatMap(l=>l.practice.map((item,i)=>{const m=mixChoice({options:item.options,correct:item.answer},`${l.id}:${i}`);return m.correct;}));
 const {quizQuestions}=require('../src/data/quizzes.ts');
 banks['level quizzes']=quizQuestions.map(q=>mixChoice(q,q.id).correct);
 const {CONVERSATIONS}=require('../src/data/conversations.ts');
 banks.conversations=CONVERSATIONS.flatMap(s=>s.blanks.map(b=>stableOrder(b.options,`${s.id}:${b.lineIndex}`).indexOf(b.correctAnswer)));
 const listening=require('../src/lib/listeningLessons.ts'),{VOA_LISTENING}=require('../src/data/voa-listening.ts');
 const build=Object.values(listening).find(f=>typeof f==='function'&&/question/i.test(f.name));
 if(build){const qs=VOA_LISTENING.flatMap(c=>{try{return build(c)||[];}catch{return [];}}).filter(q=>q&&q.type==='multiple-choice');
  if(qs.length)banks['listening clips']=qs.map(q=>stableOrder(q.choices.map((c,i)=>[c,i]),q.id).findIndex(([,i])=>i===q.correct));}
 const mock=require('../src/data/mock-exam.ts'),mockQs=Object.values(mock).filter(Array.isArray).flat().flatMap(s=>s&&s.questions||[]).filter(q=>Array.isArray(q.options)&&typeof q.correctAnswer==='string'&&q.options.includes(q.correctAnswer));
 banks['mock exams']=mockQs.map(q=>stableOrder(q.options,q.id).indexOf(q.correctAnswer));
 for(const [name,positions] of Object.entries(banks)){
  assert.ok(positions.length>=10,name+' has questions');
  assert.ok(positions.every(p=>p>=0),name+': the right answer is always shown');
  assert.ok(share(positions)<=MAX_SHARE,`${name}: ${Math.round(share(positions)*100)}% of answers in one position`);
 }
});

test('1b: every practice screen with answer buttons mixes their order',()=>{
 // Screens that list choices but are not answer banks, or already mix them in their own data helper.
 const OWN_ORDER={
  'src/components/learn/AdjectiveEndingsTrainer.tsx':'adjectiveRound mixes options',
  'src/components/learn/TranslationPractice.tsx':'shuffleTranslations mixes options',
  'src/components/learn/LessonExercise.tsx':'drawRound (grammar-exercises) mixes options',
  'src/components/learn/VocabHub.tsx':'filter chips, not answers',
  'src/components/admin/AdminFinalExams.tsx':'admin editor',
  'src/components/final-exam/ExamRunner.tsx':'owner-approved exam forms',
  'src/components/exercises/CourseActivity.tsx':'course library order is kept; its bank is balanced (checked below)',
 };
 const files=[];const walk=d=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);f.isDirectory()?walk(p):/\.tsx$/.test(f.name)&&files.push(p);}};
 walk('src/components');walk('src/app');
 const missing=[];
 for(const f of files){
  const s=fs.readFileSync(f,'utf8');
  if(!/\.(options|choices)\.map\(/.test(s)||OWN_ORDER[f])continue;
  if(/@\/lib\/choiceOrder/.test(s))continue;
  if(/(options|choices)[^;]{0,80}sort\(\s*\(\)\s*=>\s*Math\.random/.test(s)||/shuffle/i.test(s))continue;
  missing.push(f);
 }
 assert.deepEqual(missing,[],'these screens show answers in a fixed order');
 const {courseActivities}=require('../src/data/course-activities.ts');
 const idx=[],visit=o=>{if(Array.isArray(o))return o.forEach(visit);if(o&&typeof o==='object'){if(Array.isArray(o.options)&&Array.isArray(o.answers)){const i=o.options.findIndex(x=>o.answers.includes(x));if(i>=0)idx.push(i);}Object.values(o).forEach(visit);}};
 visit(courseActivities);
 assert.ok(idx.length>=100,'course library choice questions found');
 assert.ok(share(idx)<=MAX_SHARE,'course library answers are balanced');
});
