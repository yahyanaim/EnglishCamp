require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {buildSixMonthRoute,routeCalendar}=require('../src/lib/sixMonthRoute.ts');
const {validStudySchedule,FIXED_PLAN,FIXED_PLAN_FORMAT,SESSION_BLOCKS,studyDaysWithout,isFixedPlan}=require('../src/lib/placement.ts');
const fixed=(c={})=>({id:'fixed-plan-0001',updatedAt:'2026-12-08T10:00:00Z',startDate:'2026-12-09',time:'18:00',goal:'everyday',startingLevel:'A2',weeks:26,minutes:90,format:FIXED_PLAN_FORMAT,restDay:0,days:studyDaysWithout(c.restDay??0),...c});

test('M4: a new plan is 26 weeks × 6 days × 90 minutes = 156 sessions, 234 hours, with the rest day free',()=>{
 assert.deepEqual(FIXED_PLAN,{weeks:26,daysPerWeek:6,minutes:90,sessions:156,hours:234});
 assert.equal(SESSION_BLOCKS.reduce((n,b)=>n+b.minutes,0),90);assert.deepEqual(SESSION_BLOCKS.map(b=>b.minutes),[10,35,35,10]);
 for(const restDay of [0,3,6]){
  const s=fixed({restDay}),r=buildSixMonthRoute(s);assert.ok(validStudySchedule(s));
  assert.equal(r.sessions.length,156,'156 sessions');assert.equal(new Set(r.sessions.map(x=>x.week)).size,26);
  assert.ok(r.sessions.every(x=>x.start.getDay()!==restDay),'no session on the rest day');
  assert.ok(r.sessions.every(x=>x.end-x.start===90*60000));assert.equal(r.hours.planned,234);
  for(const x of r.sessions.filter(x=>x.kind==='study')){assert.equal(x.parts.length,4);assert.equal(x.parts.reduce((n,p)=>n+p.minutes,0),90);}
  for(let w=1;w<=26;w++)assert.equal(r.sessions.filter(x=>x.week===w).length,6,'six sessions in week '+w);
 }
});

test('M4: changing the time moves every session; changing the rest day keeps the session IDs, so done sessions stay',()=>{
 const a=buildSixMonthRoute(fixed()),b=buildSixMonthRoute(fixed({time:'07:30'})),c=buildSixMonthRoute(fixed({restDay:5}));
 assert.deepEqual(a.sessions.map(x=>x.id),b.sessions.map(x=>x.id));assert.ok(b.sessions.every(x=>x.start.getHours()===7&&x.start.getMinutes()===30));
 assert.deepEqual(a.sessions.map(x=>x.id),c.sessions.map(x=>x.id),'same IDs after a rest-day change');
 assert.ok(c.sessions.every(x=>x.start.getDay()!==5));
});

test('M4: old plans keep their settings and are labelled Custom plan; a broken fixed record is refused',()=>{
 const old={id:'old-plan-0001',updatedAt:'2026-11-01T10:00:00Z',startDate:'2026-11-02',time:'18:00',days:[1,3,5],minutes:40,goal:'ielts',startingLevel:'B1',weeks:26};
 assert.ok(validStudySchedule(old));assert.equal(isFixedPlan(old),false);
 const r=buildSixMonthRoute(old);assert.ok(r.sessions.every(x=>x.minutes===40&&!x.parts));
 for(const bad of [{minutes:60},{restDay:1,days:studyDaysWithout(0)},{days:[1,2,3]},{weeks:12},{format:'other'}])assert.equal(validStudySchedule(fixed(bad)),false,JSON.stringify(bad));
 assert.match(fs.readFileSync('src/components/placement/SixMonthRoute.tsx','utf8'),/Custom plan/);
 assert.match(fs.readFileSync('src/components/placement/StudyTimetable.tsx','utf8'),/· Custom plan<\/strong>/);
});

test('M4: the plan form asks only for level, start date, time and rest day; the calendar file carries the blocks',()=>{
 const s=fs.readFileSync('src/components/placement/StudyTimetable.tsx','utf8');
 assert.match(s,/const fixedForm=!schedule\|\|isFixedPlan\(schedule\)/);assert.match(s,/aria-label="Rest and catch-up day"/);
 assert.match(s,/days:studyDaysWithout\(rest\),minutes:FIXED_PLAN\.minutes,weeks:FIXED_PLAN\.weeks,format:FIXED_PLAN_FORMAT,restDay:rest/);
 assert.match(s,/useState\(tomorrow\)/,'start date defaults to tomorrow');
 const ics=routeCalendar(buildSixMonthRoute(fixed()),'Sara','https://camp.test');
 assert.ok(ics.replace(/\r\n /g,'').includes('35 min · Main lesson'));
 assert.match(fs.readFileSync('src/components/session/ProfileEditor.tsx','utf8'),/isFixedPlan\(r\.schedule\) \? \{ restDay: rest \}/);
});

test('M4: the admin overview shows the average sessions a week of shared 6-month plans',()=>{
 const {DatabaseSync}=require('node:sqlite'),sql=new DatabaseSync(':memory:');
 for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 const q=fs.readFileSync('cloudflare/adminReports.ts','utf8').match(/const pace=await db\.prepare\(`([\s\S]*?)`\)/)[1];
 const start=new Date(Date.now()-14*86400000).toISOString().slice(0,10);
 for(const [id,done] of [['a',12],['b',6]]){sql.prepare('INSERT INTO cloud_learners(id,name,fruit,recovery_hash,created_at) VALUES(?,?,?,?,?)').run(id,id,'apple','r'+id,new Date().toISOString());
  sql.prepare('INSERT INTO cloud_learning_records VALUES(?,?,?)').run(id,JSON.stringify({studyPlan:{weeks:26,startDate:start,lessonsDone:done}}),new Date().toISOString());}
 const r=sql.prepare(q).get();assert.equal(r.plans,2);assert.ok(Math.abs(r.perWeek-4.5)<0.01,'(12/2 + 6/2) / 2 = 4.5');
});
