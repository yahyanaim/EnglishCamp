require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {routeCourseLessons,routeCourses}=require('../src/lib/routeCourses.ts');
const {courseCatalogue}=require('../src/data/course-catalogue.ts');

test('M3: the start card offers three choices: find my level, I know my exam, explore first',()=>{
 const s=fs.readFileSync('src/components/placement/PlacementOffer.tsx','utf8');
 assert.match(s,/>Find my level</);assert.match(s,/>I know my exam</);assert.match(s,/>Explore first</);
 assert.match(s,/router\.push\('\/mock-exam'\)/,'I know my exam opens the exam pages');
 assert.match(s,/router\.push\('\/placement-test'\)/);
});

test('M3: new plans follow the CEFR path; the goal picker is gone and saved exam goals are kept',()=>{
 const s=fs.readFileSync('src/components/placement/StudyTimetable.tsx','utf8');
 assert.ok(!s.includes('aria-label="Learning goal"'),'no goal selector in the plan form');
 assert.match(s,/setGoal\(schedule\.goal\)/,'editing a saved plan keeps its goal');
 assert.match(s,/setGoal\('everyday'\)/,'a new plan is a CEFR plan');
 assert.match(s,/milestone: \{exam\.name\}/);assert.match(s,/href="\/mock-exam"/);
});

test('M3: a CEFR route never uses IELTS or TOEFL modules',()=>{
 const examCourses=new Set(['band5-6','band6-7']),examTask=/IELTS|TOEFL|General Training|\bTask [12]\b|\bPart [1-4]\b/i;
 for(const target of ['A2','B1','B2','C1','C2'])for(let phase=1;phase<=6;phase++)for(const l of routeCourseLessons(target,phase)){
  assert.ok(!/IELTS|TOEFL/i.test(l.course.title),`${target} ${l.key}: course title ${l.course.title}`);
  if(l.kind!=='course')continue;
  assert.ok(!examCourses.has(l.course.id),`${target} ${l.key} comes from an exam course`);
  assert.ok(!examTask.test(l.title),`${target} ${l.key}: ${l.title}`);
  assert.ok(!/ielts|toefl/.test(l.progressKey)||l.course.id==='band4-5',`${target} ${l.key}`);
 }
 for(const t of ['C1','C2'])assert.deepEqual(routeCourses(t).map(c=>c.title),['High-Band Masterclass (C1–C2)']);
 assert.ok(courseCatalogue.find(c=>c.id==='band7-8').title.includes('IELTS'),'the course itself keeps its name on the exam pages');
});

test('M3: the admin overview counts learners per path',()=>{
 const r=fs.readFileSync('cloudflare/adminReports.ts','utf8'),o=fs.readFileSync('src/components/admin/AdminOverview.tsx','utf8');
 assert.match(r,/tested,COALESCE\(SUM\(cefr\),0\) cefrPlan,COALESCE\(SUM\(exam\),0\) examPlan/);assert.match(r,/totals,paths,invitations/);
 for(const label of ['Took the level test','CEFR plan','Exam plan','Neither yet'])assert.ok(o.includes(label),label);
});
