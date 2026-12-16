require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default,{cleanLearningRecords,summariseLearningRecords,MAX_SHARED_EXAMS}=require('../src/lib/learningRecords.ts');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 function prepare(q){let v=[];const execute=()=>({meta:{changes:Number(sql.prepare(q).run(...v).changes)}});return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return execute()},execute}}
 const env={LEARNERS_DB:{prepare,async batch(s){sql.exec('BEGIN');try{const r=s.map(x=>x.execute());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}},INVITATION_REQUIRED:'true',INVITATION_ADMIN_HASH:hash('k'),ASSETS:{fetch:async()=>new Response('EnglishCamp')}};
 const call=(path,{method='GET',body,cookie='',headers={}}={})=>worker.fetch(new Request('https://camp.test'+path,{method,headers:{origin:'https://camp.test',cookie,...headers,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 async function learner(){const code='ECI-'+'d'.repeat(32);sql.prepare("INSERT INTO cloud_invitations(id,code_hash,display_code,label,created_at,expires_at) VALUES('t',?,'m','F',unixepoch(),9999999999)").run(hash(code));const r=await call('/api/learners/create',{method:'POST',body:{name:'Records learner',invitationCode:code}});assert.equal(r.status,201);const{account}=await r.json();return{id:account.id,cookie:r.headers.get('set-cookie').split(';')[0]};}
 const admin=async()=>(await call('/api/invitations/admin/login',{method:'POST',body:{password:'k'}})).headers.get('set-cookie').split(';')[0];
 return{sql,call,learner,admin};
}
const exam=(i,extra={})=>({certification:'ielts-academic',form:'01',finishedAt:new Date(Date.now()-i*60000).toISOString(),listening:{earned:30,possible:40},reading:{earned:25,possible:40},useOfEnglish:{earned:0,possible:0},writingTasks:2,speakingRecorded:3,...extra});
const records={placement:{completedAt:new Date().toISOString(),level:'B1',language:'B1',listening:'A2',speaking:null,correct:40,total:60,domains:{grammar:{earned:12,possible:20},vocabulary:{earned:14,possible:20},reading:{earned:14,possible:20}},answers:{q1:2}},
 studyPlan:{goal:'ielts',startingLevel:'B1',minutes:40,daysPerWeek:4,weeks:12,startDate:'2026-11-01',updatedAt:new Date().toISOString(),lessonsDone:3,time:'18:00'},
 exams:[exam(1,{answers:{a:'PRIVATE ANSWER'},writing:{w1:'PRIVATE ESSAY'},recordings:['blob']}),exam(2)]};
test('records are shared only with consent, stored as summaries, readable by the owner, and deleted when consent is withdrawn',async()=>{
 const f=fixture();try{
  const{id,cookie}=await f.learner(),h={'X-EnglishCamp-Learner':id};
  assert.equal((await f.call('/api/learners/records')).status,401);
  assert.deepEqual(await(await f.call('/api/learners/records',{cookie,headers:h})).json(),{consent:false,updatedAt:null});
  assert.equal((await f.call('/api/learners/records',{method:'PUT',cookie,headers:h,body:{records}})).status,400,'consent must be explicit');
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_learning_records').get().n,0);
  const r=await f.call('/api/learners/records',{method:'PUT',cookie,headers:h,body:{consent:true,records}});assert.equal(r.status,200);assert.equal((await r.json()).consent,true);
  const stored=f.sql.prepare('SELECT records_json FROM cloud_learning_records').get().records_json;
  for(const p of ['PRIVATE','answers','blob','"time"'])assert.ok(!stored.includes(p),p); // the study time field is not stored (checked by key, not by the value 18:00, which a timestamp can contain)
  const owner=await f.admin(),view=await(await f.call('/api/invitations/admin/learner-records?id='+id,{cookie:owner})).json();
  assert.equal(view.consent,true);assert.equal(view.records.placement.level,'B1');assert.equal(view.records.exams.length,2);assert.equal(view.records.studyPlan.daysPerWeek,4);
  assert.equal((await f.call('/api/invitations/admin/learner-records?id='+id)).status,401,'owner session required');
  assert.equal((await f.call('/api/learners/records',{method:'PUT',cookie,headers:h,body:{consent:false}})).status,200);
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_learning_records').get().n,0,'withdrawing consent deletes the shared copy');
  assert.equal((await(await f.call('/api/invitations/admin/learner-records?id='+id,{cookie:owner})).json()).consent,false);
  await f.call('/api/learners/records',{method:'PUT',cookie,headers:h,body:{consent:true,records}});f.sql.prepare('DELETE FROM cloud_learners WHERE id=?').run(id);
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_learning_records').get().n,0,'profile deletion removes it');
 }finally{f.sql.close()}
});
test('validation drops anything malformed and caps the exam list',()=>{
 const bad=cleanLearningRecords({placement:{...records.placement,level:'Z9'},studyPlan:{...records.studyPlan,minutes:7},exams:[exam(1,{certification:'other'}),exam(2,{listening:{earned:50,possible:40}}),...Array.from({length:40},(_,i)=>exam(i+3))]});
 assert.equal(bad.placement,null);assert.equal(bad.studyPlan,null);assert.equal(bad.exams.length,MAX_SHARED_EXAMS);
 assert.ok(bad.exams.every((e,i,a)=>!i||a[i-1].finishedAt>=e.finishedAt),'newest first');
 const built=summariseLearningRecords({placement:{completedAt:new Date().toISOString(),profile:{level:'A2',language:'B1',listening:'A2',speaking:null},core:{correct:30,total:60,domains:{grammar:{correct:10,total:20},vocabulary:{correct:10,total:20},reading:{correct:10,total:20}}}},schedule:{goal:'everyday',startingLevel:'A2',minutes:25,days:[1,3,5],startDate:'2026-11-01',updatedAt:new Date().toISOString()},lessonsDone:2,exams:[]});
 assert.equal(built.placement.level,'A2');assert.equal(built.placement.domains.grammar.earned,10);assert.equal(built.studyPlan.daysPerWeek,3);
});
test('sharing is off by default and offered on the Examination track with a switch; the owner sees it in the learner panel',()=>{
 const share=fs.readFileSync('src/components/placement/LearningRecordsShare.tsx','utf8'),plan=fs.readFileSync('src/app/mock-exam/page.tsx','utf8'),panel=fs.readFileSync('src/components/admin/AdminLearnerPanel.tsx','utf8');
 assert.match(share,/role="switch"/);assert.match(share,/useState\(false\)/);assert.match(plan,/<LearningRecordsShare \/>/);assert.match(panel,/AdminLearnerRecords/);
});
