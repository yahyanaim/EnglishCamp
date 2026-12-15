require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const {buildSixMonthRoute}=require('../src/lib/sixMonthRoute.ts');
const {FIXED_PLAN_FORMAT,studyDaysWithout}=require('../src/lib/placement.ts');
const {PLAN_CATALOGUE,TRAINER_POOLS}=require('../src/lib/planLinks.ts');
const {validPlanHref}=require('../cloudflare/planLinks.ts');
const routes=fs.readFileSync('src/lib/english-routes.mjs','utf8');
const aliases=new Set([...routes.matchAll(/:\s*"([a-z0-9-]+)"/g)].map(m=>m[1]));
const plan=l=>buildSixMonthRoute({id:'test-plan-0001',updatedAt:'2026-12-08T10:00:00Z',startDate:'2027-01-04',time:'18:00',goal:'everyday',startingLevel:l,weeks:26,minutes:90,format:FIXED_PLAN_FORMAT,restDay:0,days:studyDaysWithout(0)});
const LEVELS=['A1','A2','B1','B2','C1'];
const KIND={reading:'reading',listening:'listening',grammar:'grammar',conversation:'conversation','shadowing-english':'shadowing',writing:'writing','topic-vocabulary':'vocabulary'};
const trainers=new Set(Object.values(TRAINER_POOLS).flat().map(t=>t.id));

test('M5: the plan catalogue is up to date with the lesson data',()=>{
 execFileSync(process.execPath,['scripts/build-plan-catalogue.cjs','--check'],{stdio:'pipe'});
 for(const k of Object.keys(PLAN_CATALOGUE))assert.ok(PLAN_CATALOGUE[k].length>0,k+' has items');
});

test('M5: every block of every plan opens a real page or a real item',()=>{
 for(const l of LEVELS)for(const s of plan(l).sessions){
  if(s.kind!=='study')continue;
  assert.equal(s.parts.length,4,'four blocks');assert.equal(s.href,s.parts[1].href,'the session opens its main lesson');
  for(const p of s.parts.flatMap(b=>[b,...(b.steps||[])])){
   assert.ok(p.title&&p.href.startsWith('/'),'block has a title and an internal address');
   if(/^\/(study-plan\/lesson|levels)\//.test(p.href))continue;
   const m=p.href.match(/^\/([a-z0-9-]+)(?:\?(lesson|scenario|task|trainer|topic)=([a-z0-9-]+)|#([a-z0-9-]+))?$/);
   assert.ok(m,'valid address '+p.href);
   const[,page,,id,anchor]=m;
   assert.ok(fs.existsSync('src/app/'+page)||aliases.has(page),'page exists: '+page);
   const key=id||anchor;if(!key)continue;
   if(page==='practice')assert.ok(trainers.has(key),'trainer exists: '+key);
   else assert.ok(PLAN_CATALOGUE[KIND[page]].some(i=>i.id===key),'item exists: '+p.href);
  }
 }
});

test('M5: no page repeats inside a week; a gap note marks every fallback',()=>{
 for(const l of LEVELS){
  const weeks=new Map();
  for(const s of plan(l).sessions)for(const p of s.parts||[]){
   if(!/[?#]/.test(p.href)&&p.key==='main')assert.ok(p.gap||/^\/(study-plan|levels)\//.test(p.href),'a section page as main lesson carries a gap note');
   // Practice steps count too; a module's own practice tab may come back when the module continues in a later session.
   for(const href of new Set([p.href,...(p.steps||[]).map(x=>x.href)])){
    if(/^\/(review|flashcards|daily-challenge|weak-areas|vocabulary|my-notes|text-analyzer|pronunciation)$/.test(href)||/^\/levels\/[^#]+#practice$/.test(href))continue;
    const w=weeks.get(s.week)||new Set();assert.ok(!w.has(href),`${l} week ${s.week} repeats ${href}`);w.add(href);weeks.set(s.week,w);
   }
  }
 }
});

test('M5: the linked pages open the exact item from the address',()=>{
 assert.match(fs.readFileSync('src/app/conversation/page.tsx','utf8'),/get\(["']scenario["']\)/);
 assert.match(fs.readFileSync('src/app/shadowing-english/page.tsx','utf8'),/get\(["']lesson["']\)/);
 assert.match(fs.readFileSync('src/app/writing/page.tsx','utf8'),/get\(["']task["']\)/);
 const cal=fs.readFileSync('src/components/placement/RouteCalendar.tsx','utf8');
 assert.match(cal,/function SessionSteps/);assert.match(cal,/<SessionSteps parts=\{session\.parts\}/);
});

test('M5: an admin can pause a link; the API only accepts internal addresses',()=>{
 const sql=fs.readFileSync('migrations/0021_plan_link_pauses.sql','utf8');assert.match(sql,/CREATE TABLE IF NOT EXISTS cloud_plan_link_pauses/);
 for(const ok of ['/reading?lesson=a1-cafe','/practice?trainer=tenses','/grammar#present-simple','/review'])assert.equal(validPlanHref(ok),true,ok);
 for(const bad of ['https://evil.example/','//evil.example','/x?y=1&z=2','javascript:alert(1)','',null,'/'+'a'.repeat(300)])assert.equal(validPlanHref(bad),false,String(bad));
 assert.match(fs.readFileSync('cloudflare/worker.ts','utf8'),/\/api\/plan-links/);
 assert.match(fs.readFileSync('cloudflare/invitationAdmin.ts','utf8'),/plan-links/);
 assert.match(fs.readFileSync('src/components/admin/adminNavigation.ts','utf8'),/id:'plan-links'/);
 assert.match(fs.readFileSync('src/components/admin/AdminPlanLinks.tsx','utf8'),/adminRequest\('plan-links-pause'/);
});

test('a plan page that comes back is labelled Review, and the plan remembers where a lesson was opened from', () => {
  const { buildSixMonthRoute } = require('../src/lib/sixMonthRoute.ts');
  const { FIXED_PLAN_FORMAT, studyDaysWithout } = require('../src/lib/placement.ts');
  for (const startingLevel of ['A1', 'A2', 'B1']) {
    const route = buildSixMonthRoute({ id: 'review-check', updatedAt: '2026-12-15T10:00:00Z', startDate: '2026-12-16', time: '18:00', goal: 'everyday', startingLevel, weeks: 26, minutes: 90, format: FIXED_PLAN_FORMAT, restDay: 0, days: studyDaysWithout(0) });
    const seen = new Set(); let reviews = 0;
    for (const s of route.sessions) for (const p of s.parts ?? []) {
      if (!['main', 'wrap-up'].includes(p.key) || !/[?#]/.test(p.href)) continue;
      const key = p.href + '|' + p.title.replace(/^Review: /, '');
      if (p.title.startsWith('Review: ')) reviews++;
      else assert.ok(!seen.has(key), `${startingLevel}: ${p.title} repeats without Review`);
      seen.add(key);
    }
    assert.ok(reviews > 0, startingLevel);
  }
  const { planReturnPath, readPlanReturn, rememberPlanReturn, PLAN_RETURN_HOURS } = require('../src/lib/planReturn.ts');
  const store = {}; global.sessionStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  assert.equal(planReturnPath('/reading?lesson=a2-lost-phone'), '/reading'); assert.equal(planReturnPath('/grammar#id-like'), '/grammar');
  const t = Date.parse('2026-12-15T10:00:00Z');
  rememberPlanReturn('plan-1-w3-d2', 'Read for the main idea · A2', '/reading?lesson=a2-lost-phone', t);
  assert.equal(readPlanReturn('/reading', t + 60_000)?.sessionId, 'plan-1-w3-d2');
  assert.equal(readPlanReturn('/listening', t + 60_000), null, 'other pages do not show it');
  assert.equal(readPlanReturn('/reading', t + PLAN_RETURN_HOURS * 3_600_000 + 1), null, 'it expires');
  delete global.sessionStorage;
});

test('vocabulary topics have a CEFR level, and plans open them only at the learner level or below', () => {
  const { TOPICS } = require('../src/data/themen-wortschatz.ts'), { TOPIC_LEVELS } = require('../src/data/topic-levels.ts');
  assert.deepEqual(Object.keys(TOPIC_LEVELS).sort(), TOPICS.map(t => t.id).sort(), 'every topic has a level');
  const order = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], topics = new Map(PLAN_CATALOGUE.vocabulary.map(i => [i.id, i.level]));
  for (const l of LEVELS) {
    let opened = 0;
    for (const s of plan(l).sessions) for (const p of s.parts || []) {
      const m = p.href.match(/^\/topic-vocabulary\?topic=([a-z0-9-]+)$/); if (!m) continue; opened++;
      assert.ok(order.indexOf(topics.get(m[1])) <= order.indexOf(s.level), `${l}: ${m[1]} (${topics.get(m[1])}) in a ${s.level} session`);
    }
    if (order.indexOf(l) >= order.indexOf('B1')) assert.ok(opened > 0, `${l} plans open topic words`);
  }
});

test('1b: every session holds about 90 minutes of study, worked out from its pages (72–108)',()=>{
 const {sessionEstimate}=require('../src/lib/planLinks.ts'),{buildExamRoute}=require('../src/lib/examRoute.ts'),{defaultExamDate}=require('../src/lib/examSchedule.ts');
 const exam=e=>buildExamRoute({id:'exam-plan-0001',updatedAt:'2026-12-10T10:00:00Z',kind:'exam',exam:e,startDate:'2027-01-04',examDate:defaultExamDate('2027-01-04'),time:'18:00',restDay:0,startingLevel:'B1',levelSource:'cefr'});
 const plans={'General English B1':plan('B1'),'General English A1':plan('A1'),'IELTS Academic':exam('ielts-academic'),'TOEFL iBT':exam('toefl-ibt'),'B2 First':exam('b2-first')};
 for(const [name,r] of Object.entries(plans))for(const s of r.sessions.filter(x=>x.parts)){
  const t=sessionEstimate(s.parts),practice=s.parts.find(p=>p.key==='practice');
  assert.ok(t>=72&&t<=108,`${name} week ${s.week} ${s.title}: ${t} min`);
  assert.ok(practice.steps.length>=1&&practice.steps.every(x=>x.minutes>0),'the practice block lists timed activities');
  assert.equal(practice.href,practice.steps[0].href,'the practice block opens its first activity');
 }
});

test('1b: exam calendars keep to the course: module sessions carry all the module tasks, and other sessions revisit them first',()=>{
 const {buildExamRoute,examModules}=require('../src/lib/examRoute.ts'),{defaultExamDate}=require('../src/lib/examSchedule.ts'),{moduleTime}=require('../src/lib/planLinks.ts');
 for(const e of ['ielts-academic','toefl-ibt']){
  const r=buildExamRoute({id:'exam-plan-0001',updatedAt:'2026-12-10T10:00:00Z',kind:'exam',exam:e,startDate:'2027-01-04',examDate:defaultExamDate('2027-01-04'),time:'18:00',restDay:0,startingLevel:'B1',levelSource:'cefr'});
  const study=r.sessions.filter(s=>s.kind==='study'&&s.parts);
  for(const m of examModules(e)){
   const time=moduleTime(m.key.replace(/^course:/,''));assert.ok(time&&time.tasks.length,'timing for '+m.key);
   // Every task after the guided one appears once: in the module's own session or a session that continues it.
   const titles=study.flatMap(s=>s.parts.flatMap(p=>[p.title,...(p.steps||[]).map(x=>x.title)]));
   for(const t of time.tasks.slice(1))assert.ok(titles.some(x=>x.includes(t.title)&&x.includes(m.title)),`${m.title}: ${t.title} is scheduled`);
  }
  const fromCourse=study.filter(s=>/^\/levels\//.test(s.parts[1].href)).length;
  assert.ok(fromCourse/study.length>=0.7,`${e}: ${fromCourse}/${study.length} sessions open a course module`);
 }
});
