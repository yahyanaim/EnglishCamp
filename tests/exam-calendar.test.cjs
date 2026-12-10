require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {buildExamRoute,examGap,studyHours,moveExamDate,EXAM_INFO,EXAM_OF_COURSE,examModules}=require('../src/lib/examRoute.ts');
const {validExamSchedule,defaultExamDate,addDaysIso,examWindowProblem,EXAM_IDS}=require('../src/lib/examSchedule.ts');
const {readPlacement,savePlacement,PLACEMENT_KEY}=require('../src/lib/placement.ts');
const {cleanStudyPlan}=require('../cloudflare/studyPlans.ts');
const {planLocked}=require('../src/components/placement/usePlanAccess.ts');
const {cleanLearningRecords}=require('../src/lib/learningRecords.ts');
const {localDateKey}=require('../src/lib/studyPlanner.ts');

const START='2027-01-04';
const plan=(c={})=>({id:'exam-plan-0001',updatedAt:'2026-12-10T10:00:00Z',kind:'exam',exam:'ielts-academic',startDate:START,examDate:defaultExamDate(START),time:'18:00',restDay:0,startingLevel:'B1',levelSource:'cefr',...c});
const day=d=>localDateKey(d);

test('M6 acceptance: with the default date the calendar shows 26 weeks and ends on the exam day',()=>{
 for(const exam of EXAM_IDS){
  const s=plan({exam}),r=buildExamRoute(s);assert.ok(validExamSchedule(s));
  assert.equal(r.weeks,26,exam);assert.equal(new Set(r.sessions.map(x=>x.week)).size,26);
  const last=r.sessions.at(-1);assert.equal(last.kind,'exam');assert.equal(day(last.start),s.examDate,'the last day is the exam day');
  for(let w=1;w<26;w++)assert.equal(r.sessions.filter(x=>x.week===w).length,6,'six sessions in week '+w);
  // The exam day replaces that day's session, or adds one when it falls on the rest day.
  assert.equal(r.sessions.filter(x=>x.kind!=='exam').length,new Date(s.examDate+'T12:00:00').getDay()===s.restDay?156:155);
  assert.ok(r.sessions.every(x=>x.minutes===90&&x.end-x.start===90*60000));
  assert.ok(r.sessions.filter(x=>x.kind!=='exam').every(x=>x.start.getDay()!==0),'no session on the rest day');
  assert.deepEqual(r.modules,{total:25,scheduled:25},'every course module has a date');
  for(const x of r.sessions.filter(x=>x.kind==='study'&&!x.review))assert.equal(x.parts.length,4,'M5 four blocks');
 }
});

test('M6 acceptance: the last two weeks show mock papers for that exam only',()=>{
 for(const exam of EXAM_IDS){
  const r=buildExamRoute(plan({exam})),lastTwo=r.sessions.filter(x=>x.week>=r.weeks-1);
  const mocks=r.sessions.filter(x=>x.kind==='mock');
  assert.equal(mocks.length,2,'two timed mocks');assert.ok(mocks.every(x=>x.week>=r.weeks-1),'mocks only in the last two weeks');
  assert.ok(lastTwo.every(x=>x.kind!=='study'||x.review),'no new course content in the last two weeks');
  const links=lastTwo.flatMap(x=>[x.href,...(x.parts||[]).map(p=>p.href)]).filter(h=>h.includes('mock-exam'));
  assert.ok(links.length>=2);assert.ok(links.every(h=>h===`/mock-exam?exam=${exam}`),exam+': '+links.join(' '));
  assert.ok(r.sessions.filter(x=>x.week<r.weeks-1).every(x=>x.kind==='study'&&!x.href.includes('mock-exam')));
 }
});

test('M6 acceptance: moving the exam date rebuilds the remaining weeks and keeps done sessions',()=>{
 const s=plan(),before=buildExamRoute(s),today='2027-03-01';
 const done=before.sessions.filter(x=>day(x.start)<=today).map(x=>x.id);assert.ok(done.length>40);
 for(const examDate of ['2027-09-30','2027-05-20']){
  const moved=moveExamDate(s,examDate,3,today,new Date('2027-03-01T09:00:00Z'));assert.ok(validExamSchedule(moved));
  assert.deepEqual(moved.moves,[{on:'2027-03-02',examDate:s.examDate,restDay:0}]);
  const after=buildExamRoute(moved),pick=r=>r.sessions.filter(x=>day(x.start)<=today).map(x=>[x.id,x.title,x.href,x.kind]);
  assert.deepEqual(pick(after),pick(before),'sessions up to today are unchanged');
  const ids=new Set(after.sessions.map(x=>x.id));assert.ok(done.every(id=>ids.has(id)),'every done session is still in the calendar');
  assert.equal(day(after.sessions.at(-1).start),examDate,'ends on the new exam day');
  assert.ok(after.sessions.filter(x=>day(x.start)>today&&x.kind!=='exam').every(x=>x.start.getDay()!==3),'new rest day from tomorrow');
  assert.deepEqual(after.modules.total,25);
  if(examDate>'2027-07-01')assert.equal(after.modules.scheduled,25);
 }
 // A second move keeps the first move's weeks too.
 const once=moveExamDate(s,'2027-09-30',0,'2027-03-01'),twice=moveExamDate(once,'2027-10-28',0,'2027-05-10');
 const a=buildExamRoute(once),b=buildExamRoute(twice),upTo=(r,d)=>r.sessions.filter(x=>day(x.start)<=d).map(x=>x.id+x.title);
 assert.deepEqual(upTo(b,'2027-05-10'),upTo(a,'2027-05-10'));assert.equal(twice.moves.length,2);
 // Before the calendar starts the date simply changes.
 assert.equal(moveExamDate(s,'2027-08-01',0,'2026-12-20').moves,undefined);
});

test('M6: 4 weeks minimum, 12 months maximum; longer windows add review weeks',()=>{
 assert.match(examWindowProblem(START,addDaysIso(START,26)),/4 weeks/);
 assert.equal(examWindowProblem(START,addDaysIso(START,27)),'');
 assert.equal(examWindowProblem(START,addDaysIso(START,365)),'');
 assert.match(examWindowProblem(START,addDaysIso(START,366)),/12 months/);
 const short=buildExamRoute(plan({examDate:addDaysIso(START,27)}));assert.equal(short.weeks,4);
 assert.ok(short.sessions.filter(x=>x.kind!=='exam').every(x=>x.start.getDay()!==0));assert.equal(short.sessions.filter(x=>x.week===1).length,6,'same weekly rhythm');
 assert.ok(short.modules.scheduled<25,'a short window cannot fit every module');
 const year=buildExamRoute(plan({examDate:addDaysIso(START,365)}));assert.equal(year.weeks,53);
 assert.ok(year.reviewWeeks.length>0);assert.equal(year.modules.scheduled,25);
 assert.ok(year.sessions.some(x=>x.title.startsWith('Review week')));
 const six=buildExamRoute(plan());assert.deepEqual(six.reviewWeeks,[],'no review weeks at six months');
 assert.equal(validExamSchedule(plan({examDate:addDaysIso(START,20)})),false);
});

test('M6: a big level gap for the time left shows a warning that points to the CEFR plan',()=>{
 const three=buildExamRoute(plan({examDate:addDaysIso(START,90)}));
 const gap=examGap('A2','ielts-academic',studyHours(three));assert.equal(gap.large,true);assert.equal(gap.short,2);assert.ok(gap.planned<gap.needed);
 assert.equal(examGap('B2','ielts-academic',studyHours(three)).large,false,'already at the usual level');
 assert.equal(examGap('B1','ielts-academic',studyHours(buildExamRoute(plan()))).large,false,'one level in six months is realistic');
 assert.equal(examGap('B1','ielts-general',studyHours(three)).large,true,'IELTS General usually needs C1');
 const ui=fs.readFileSync('src/components/placement/ExamCalendarPlanner.tsx','utf8');
 assert.match(ui,/Start with the CEFR plan instead/);assert.match(ui,/href="\/study-plan"/);
});

test('M6: the exam calendar is stored next to the CEFR plan and both survive a reload',()=>{
 const storage={m:new Map(),getItem(k){return this.m.get(k)??null;},setItem(k,v){this.m.set(k,String(v));},removeItem(k){this.m.delete(k);}};
 const schedule={id:'fixed-plan-0001',updatedAt:'2026-12-08T10:00:00Z',startDate:'2026-12-09',time:'18:00',goal:'everyday',startingLevel:'B1',weeks:26,minutes:90,format:'fixed-26x6x90',restDay:0,days:[1,2,3,4,5,6]};
 const examSchedule=plan(),r0=buildExamRoute(examSchedule);
 savePlacement(storage,{version:1,status:'complete',answers:{},startedAt:'',results:[],schedule,examSchedule,studyDone:[r0.sessions[0].id,'fixed-plan-0001-route-0']});
 const back=readPlacement(storage);assert.deepEqual(back.examSchedule,examSchedule);assert.equal(back.schedule.id,schedule.id);
 assert.deepEqual(back.studyDone,[r0.sessions[0].id,'fixed-plan-0001-route-0']);
 savePlacement(storage,{...back,examSchedule:{...examSchedule,exam:'cambridge-c2'}});assert.equal(readPlacement(storage).examSchedule,undefined,'an unknown exam is dropped');
 assert.equal(PLACEMENT_KEY,'englishcamp-placement-v1');
});

test('M6: the server keeps exam plans as their own kind, with the exam and its date',()=>{
 const ok=cleanStudyPlan({kind:'exam',id:'exam-plan-0001',exam:'toefl-ibt',examDate:defaultExamDate(START),startingLevel:'B1',startDate:START,weeks:4,daysPerWeek:2,minutes:15,tested:true});
 assert.deepEqual(ok,{id:'exam-plan-0001',kind:'exam',startingLevel:'B1',weeks:26,startDate:START,daysPerWeek:6,minutes:90,tested:true,exam:'toefl-ibt',examDate:defaultExamDate(START)},'length and rhythm come from the dates');
 assert.equal(cleanStudyPlan({kind:'exam',id:'exam-plan-0001',exam:'cambridge-c2',examDate:defaultExamDate(START),startingLevel:'B1',startDate:START}),null);
 assert.equal(cleanStudyPlan({kind:'exam',id:'exam-plan-0001',exam:'b2-first',examDate:addDaysIso(START,10),startingLevel:'B1',startDate:START}),null,'under 4 weeks');
 assert.equal(cleanStudyPlan({id:'cefr-plan-001',startingLevel:'B1',weeks:26,startDate:START,daysPerWeek:6,minutes:90}).kind,'six-month','CEFR plans unchanged');
 const sql=fs.readFileSync('migrations/0023_exam_plans.sql','utf8');
 assert.match(sql,/ADD COLUMN exam TEXT/);assert.match(sql,/ADD COLUMN exam_date TEXT/);assert.match(sql,/DROP INDEX IF EXISTS cloud_study_plans_active;/);
 assert.match(sql,/UNIQUE INDEX IF NOT EXISTS cloud_study_plans_active_kind ON cloud_study_plans\(learner_id, kind = 'exam'\) WHERE archived_at IS NULL/);
 // Everything that means "the CEFR plan" ignores exam rows.
 const finalExam=fs.readFileSync('cloudflare/finalExam.ts','utf8');assert.equal((finalExam.match(/cloud_study_plans[^;]*archived_at IS NULL(?! AND (p\.)?kind<>(\\'|')exam(\\'|'))/g)||[]).length,0);
 const reports=fs.readFileSync('cloudflare/adminReports.ts','utf8');assert.match(reports,/examPlan:await db\.prepare/);assert.match(reports,/GROUP BY exam/);
});

test('M6: same payment rule as the CEFR plan, and progress is shared only with the records',()=>{
 const m={mode:'trial',planLock:true,enabled:true,subscribed:false,paidUntil:0,trialUntil:0,allowed:true,price:'$20',currency:'USD',subscription:null};
 const rec={version:1,status:'complete',answers:{},startedAt:'',results:[],schedule:null,examSchedule:plan(),cefr:{results:[{}]}};
 assert.equal(planLocked(m,rec,Date.now()/1000,'exam'),true);assert.equal(planLocked(m,rec),false,'no CEFR plan to lock');
 assert.equal(planLocked({...m,subscribed:true},rec,Date.now()/1000,'exam'),false);
 const ui=fs.readFileSync('src/components/placement/ExamCalendar.tsx','utf8');assert.match(ui,/afterWeek: 1/);assert.match(ui,/examLocked/);
 const clean=cleanLearningRecords({examPlan:{exam:'b2-first',examDate:'2027-07-04',startDate:START,weeks:26,done:12,total:156,updatedAt:'2026-12-10T10:00:00Z'}});
 assert.deepEqual(clean.examPlan,{exam:'b2-first',examDate:'2027-07-04',startDate:START,weeks:26,done:12,total:156,updatedAt:'2026-12-10T10:00:00.000Z'});
 assert.equal(cleanLearningRecords({examPlan:{exam:'b2-first',examDate:'x',startDate:START,weeks:26,done:12,total:156,updatedAt:'2026-12-10T10:00:00Z'}}).examPlan,null);
});

test('M6: Plan my calendar on each exam course page; modules come from that course',()=>{
 assert.deepEqual(EXAM_OF_COURSE,{'band5-6':'ielts-academic','band7-8':'ielts-general','band6-7':'toefl-ibt','band4-5':'b2-first'});
 for(const exam of EXAM_IDS){const mods=examModules(exam);assert.equal(mods.length,25);assert.ok(mods.every(m=>m.href.startsWith(`/levels/${EXAM_INFO[exam].course}/lessons/`)));}
 const course=fs.readFileSync('src/components/course/CourseOverview.tsx','utf8');assert.match(course,/Plan my calendar/);assert.match(course,/<ExamCalendarPlanner exam=/);
 for(const [page,c] of [['src/app/ielts/page.tsx','band5-6'],['src/app/toefl/page.tsx','band6-7']])assert.ok(fs.readFileSync(page,'utf8').includes(`/levels/${c}#plan-calendar`));
 const hub=fs.readFileSync('src/app/study-plan/page.tsx','utf8');assert.match(hub,/<ExamCalendar record=/);assert.match(hub,/camp-plan-both/);
});

test('M6 follow-up: guide buttons open their own course and mock; anchored sections scroll into view after loading',()=>{
 for(const [page,c,exam] of [['src/app/ielts/page.tsx','band5-6','ielts-academic'],['src/app/toefl/page.tsx','band6-7','toefl-ibt']]){
  const src=fs.readFileSync(page,'utf8');assert.ok(!src.includes('href="/levels/band4-5"'),page+' no longer sends learners to the B2 First course');
  assert.ok(src.includes(`<Link href="/levels/${c}">`));assert.ok(src.includes(`/mock-exam?exam=${exam}`));
 }
 assert.match(fs.readFileSync('src/components/placement/ExamCalendarPlanner.tsx','utf8'),/getElementById\("plan-calendar"\)\?\.scrollIntoView/);
 assert.match(fs.readFileSync('src/components/placement/ExamCalendar.tsx','utf8'),/getElementById\("exam-calendar"\)\?\.scrollIntoView/);
});

test('the plan progress bars are not styled as the page-loading bar at the top of the window',()=>{
 const loading=fs.readFileSync('src/components/ui/page-loading.css','utf8');
 assert.ok(!/\.camp-route-progress/.test(loading),'the loading bar has its own class');assert.match(loading,/\.camp-nav-progress\{[^}]*position:fixed/);
 assert.match(fs.readFileSync('src/components/ui/PageLoading.tsx','utf8'),/className="camp-nav-progress"/);
 for(const f of ['src/components/placement/SixMonthRoute.tsx','src/components/placement/ExamCalendar.tsx'])assert.match(fs.readFileSync(f,'utf8'),/className="camp-route-progress" role="progressbar"/);
});

