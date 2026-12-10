require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {LEVEL_TITLE,levelLabel,levelTitle}=require('../src/data/levelTitles.ts');
const {CEFR_LABELS}=require('../src/data/cefr-labels.ts');

test('one name per level, the same on every page, certificate and API',()=>{
 assert.deepEqual(LEVEL_TITLE,{'Pre-A1':'Foundations',A1:'Beginner',A2:'Elementary',B1:'Intermediate',B2:'Upper intermediate',C1:'Advanced',C2:'Proficient'});
 assert.equal(levelLabel('A2'),'A2 · Elementary');assert.equal(levelLabel('X9'),'X9');assert.equal(levelTitle('C2'),'Proficient');
 assert.deepEqual(CEFR_LABELS,{A1:'A1 · Beginner',A2:'A2 · Elementary',B1:'B1 · Intermediate',B2:'B2 · Upper intermediate',C1:'C1 · Advanced',C2:'C2 · Proficient'});
 // No page keeps its own copy of the names.
 for(const f of ['src/components/certificate/CertificateSheet.tsx','src/components/learn/GrammarReference.tsx','src/components/practice/PracticeHubHome.tsx','src/app/conversation/page.tsx','cloudflare/certificates.ts']){
  const s=fs.readFileSync(f,'utf8');assert.match(s,/LEVEL_TITLE/,f);assert.ok(!/"Upper intermediate"|'Upper intermediate'|"Elementary"|'Elementary'/.test(s),f+' has its own list');
 }
 // Names shown where a level appears on its own.
 for(const [f,re] of [['src/components/placement/SixMonthRoute.tsx',/camp-route-level-names/],['src/app/study-plan/page.tsx',/levelLabel\(schedule\.startingLevel\)/],['src/app/placement-test/page.tsx',/value:levelLabel\(report\.level\)/],
  ['src/app/final-exam/page.tsx',/Your Level \{levelLabel\(certLevel\)\} certificate/],['src/components/placement/ExamCalendar.tsx',/levelLabel\(schedule\.startingLevel\)/],['src/components/admin/AdminLearnerPanel.tsx',/levelLabel\(l\.studyPlan\.startingLevel\)/]])
  assert.match(fs.readFileSync(f,'utf8'),re,f);
});
