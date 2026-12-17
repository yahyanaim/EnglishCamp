require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {isApproved}=require('../src/lib/reviewGate.ts');
const {buildSixMonthRoute}=require('../src/lib/sixMonthRoute.ts');
const {FIXED_PLAN_FORMAT,studyDaysWithout}=require('../src/lib/placement.ts');
const {PLAN_CATALOGUE}=require('../src/lib/planLinks.ts');
const REVIEWS=require('../src/data/plan/reviews.json');
const plan=l=>buildSixMonthRoute({id:'test-plan-0001',updatedAt:'2026-12-08T10:00:00Z',startDate:'2027-01-04',time:'18:00',goal:'everyday',startingLevel:l,weeks:26,minutes:90,format:FIXED_PLAN_FORMAT,restDay:0,days:studyDaysWithout(0)});
const reviewIds=new Set(Object.values(PLAN_CATALOGUE).flat().filter(i=>i.review).map(i=>i.id));

test('review gate: a lesson waiting for review is hidden until the owner approves it, and a hidden lesson stays hidden',()=>{
 assert.equal(isApproved({id:'x',review:true},null),false,'before the catalogue loads');
 assert.equal(isApproved({id:'x',review:true},{}),false,'no decision yet');
 assert.equal(isApproved({id:'x',review:true},{x:{status:'published'}}),true,'approved');
 assert.equal(isApproved({id:'x',review:true},{x:{status:'hidden'}}),false,'kept hidden');
 assert.equal(isApproved({id:'y'},{}),true,'reviewed lessons always show');
 assert.equal(isApproved({id:'y'},{y:{status:'hidden'}}),false);
});

test('review gate: every plan step on a waiting lesson carries a published stand-in',()=>{
 for(const l of ['A1','A2','B1','B2','C1'])for(const s of plan(l).sessions)for(const p of s.parts||[]){
  if(!p.reviewId)continue;
  assert.ok(reviewIds.has(p.reviewId),'reviewId is a waiting lesson');
  assert.ok(p.alt&&p.alt.href&&p.alt.title,'stand-in present');
  const id=(p.alt.href.match(/[?#](?:[a-z]+=)?([a-z0-9-]+)$/)||[])[1];
  assert.ok(!id||!reviewIds.has(id),'the stand-in is not itself waiting: '+p.alt.href);
 }
});

test('review gate: the admin queue lists exactly the new lessons marked review, with their full text',()=>{
 require('child_process').execFileSync(process.execPath,['scripts/build-plan-catalogue.cjs','--check'],{stdio:'pipe'});
 const {WRITING_PROMPTS}=require('../src/data/writing.ts'),{CONVERSATIONS}=require('../src/data/conversations.ts'),{SHADOW_LESSONS}=require('../src/data/shadowing.ts'),{GRAMMAR_ADVANCED}=require('../src/data/grammar-reference-advanced.ts');
 const expected=[...WRITING_PROMPTS,...CONVERSATIONS,...SHADOW_LESSONS,...GRAMMAR_ADVANCED,...require('../src/data/grammar-reference-core.ts').GRAMMAR_CORE_NEW,...require('../src/data/grammar-exercises.ts').GRAMMAR_EXERCISES,...require('../src/data/vocabulary-lessons.ts').VOCAB_LESSONS].filter(i=>i.review).map(i=>i.id).sort();
 assert.deepEqual(REVIEWS.map(r=>r.id).sort(),expected);
 for(const r of REVIEWS){assert.ok(['writing','conversation','shadowing','grammar','vocabulary'].includes(r.kind));assert.ok(r.preview.length>40,'preview text for '+r.id);}
});

test('review gate: learner pages filter through it; the API and migration exist; there is no approve-all',()=>{
 for(const f of ['src/app/writing/page.tsx','src/app/conversation/page.tsx','src/app/shadowing-english/page.tsx','src/components/learn/GrammarReference.tsx','src/app/themen-wortschatz/page.tsx'])assert.match(fs.readFileSync(f,'utf8'),/useApproved\(\)/,f);
 assert.match(fs.readFileSync('src/components/learn/GrammarReference.tsx','utf8'),/export const SECTIONS: Section\[\] = \[\n  \.\.\.GRAMMAR_EXTENSIONS/,'SECTIONS (reused by Weak areas) holds no waiting lesson');
 assert.match(fs.readFileSync('migrations/0022_content_reviews.sql','utf8'),/CREATE TABLE IF NOT EXISTS learning_content_reviews/);
 const api=fs.readFileSync('cloudflare/learningContent.ts','utf8');
 assert.match(api,/action === 'content-review'/);assert.match(api,/REVIEWS\.find\(r => r\.id === input\.id\)/,'only listed lessons can be approved');
 assert.match(api,/stateMap\[r\.content_id\] = \{ status: r\.status \}/,'decisions reach learners');
 const queue=fs.readFileSync('src/components/admin/AdminReviewQueue.tsx','utf8');
 assert.match(queue,/disabled=\{!!working\|\|open!==r\.id\}/,'Approve needs the lesson open');assert.doesNotMatch(queue,/for\s*\(const \w+ of rows/,'no bulk approval loop');
});

test('every reviewed item has its own id, because an approval is stored by id alone', () => {
  const reviews = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'src/data/plan/reviews.json'), 'utf8'));
  const seen = new Map();
  const clashes = [];
  for (const r of reviews) {
    if (seen.has(r.id)) clashes.push(`${r.id} (${seen.get(r.id)} and ${r.kind})`);
    else seen.set(r.id, r.kind);
  }
  assert.deepEqual(clashes, []);
});
