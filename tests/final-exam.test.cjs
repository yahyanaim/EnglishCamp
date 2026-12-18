require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default;
const {EXAM_PAPERS,paperItems}=require('../cloudflare/exams/index.ts');
const {scoreAttempt,productivePercent}=require('../cloudflare/finalExam.ts');
const DAY=86400,now=()=>Math.floor(Date.now()/1000);
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),plan={id:'P-TEST',status:'ACTIVE',billing_cycles:[{tenure_type:'REGULAR',total_cycles:0,frequency:{interval_unit:'MONTH',interval_count:6},pricing_scheme:{fixed_price:{currency_code:'USD',value:'20.00'}}}],payment_preferences:{setup_fee:{value:'0'}},taxes:{percentage:'0'}};
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 function prepare(q){let v=[];const execute=()=>({meta:{changes:Number(sql.prepare(q).run(...v).changes)}});return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return execute()},execute}}
 const env={LEARNERS_DB:{prepare,async batch(s){sql.exec('BEGIN');try{const r=s.map(x=>x.execute());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}},INVITATION_REQUIRED:'true',BILLING_ENABLED:'true',PAYPAL_ENV:'sandbox',PAYPAL_PLAN_ID:'P-TEST',PAYPAL_CLIENT_ID:'synthetic-id',PAYPAL_CLIENT_SECRET:'synthetic-secret',PAYPAL_WEBHOOK_ID:'test-webhook',INVITATION_ADMIN_HASH:hash('test-admin-key'),ASSETS:{fetch:async()=>new Response('EnglishCamp')}};
 const call=(path,body,cookie='',origin='https://camp.test',headers={})=>worker.fetch(new Request('https://camp.test'+path,{method:body?'POST':'GET',headers:{origin,cookie,...headers,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 async function learner(tag='c'){const code='ECI-'+tag.repeat(32);sql.prepare("INSERT INTO cloud_invitations(id,code_hash,display_code,label,created_at,expires_at) VALUES(?,?,'masked','Fixture',unixepoch(),9999999999)").run('inv-'+tag,hash(code));const r=await call('/api/learners/create',{name:'Synthetic billing learner',invitationCode:code,progress:{xp:150},badges:{'first-login':{unlockedAt:new Date().toISOString()}}});assert.equal(r.status,201);const {account}=await r.json();return{id:account.id,cookie:r.headers.get('set-cookie').split(';')[0]};}
 function expire(id){sql.prepare('UPDATE cloud_memberships SET trial_until=0 WHERE learner_id=?').run(id);}
 function paypalMock(id){let status='APPROVAL_PENDING',transactions=[],valid=true,requests=[];return{setStatus:v=>status=v,setTransactions:v=>transactions=v,setSignature:v=>valid=v,requests,fetch:async(url,options={})=>{const u=new URL(url);assert.equal(u.origin,'https://api-m.sandbox.paypal.com');requests.push({path:u.pathname,method:options.method||'GET',requestId:options.headers?.['PayPal-Request-Id'],body:options.body?String(options.body):''});if(u.pathname.endsWith('/oauth2/token'))return Response.json({access_token:'test-oauth'});if(u.pathname==='/v1/billing/plans/P-TEST')return Response.json(plan);if(u.pathname==='/v1/billing/subscriptions'&&options.method==='POST'){const b=JSON.parse(options.body);assert.equal(b.plan_id,'P-TEST');assert.equal(b.custom_id,id);assert.equal(b.quantity,'1');return Response.json({id:'I-TEST',status:'APPROVAL_PENDING',links:[{rel:'approve',href:'https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token=test'}]});}if(u.pathname==='/v1/notifications/verify-webhook-signature')return Response.json({verification_status:valid?'SUCCESS':'FAILURE'});if(u.pathname.endsWith('/cancel')){status='CANCELLED';return new Response(null,{status:204});}if(u.pathname.endsWith('/transactions'))return Response.json({transactions});if(u.pathname==='/v1/billing/subscriptions/I-TEST')return Response.json({id:'I-TEST',plan_id:'P-TEST',custom_id:id,status,quantity:'1',plan_overridden:false});throw Error('Unexpected mock path: '+u.pathname);}};}
 const headers={'paypal-auth-algo':'SHA256withRSA','paypal-cert-url':'https://api.paypal.com/v1/notifications/certs/test','paypal-transmission-id':'transmission','paypal-transmission-sig':'test','paypal-transmission-time':new Date().toISOString()};
 return{sql,env,call,learner,expire,paypalMock,headers};
}

const PNG=Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),Buffer.alloc(40,1)]);
const RIB='181810211112345678901234';
async function upload(f,cookie,{bytes=PNG,type='image/png',name='receipt.png',reference='Sara ref 42',origin='https://camp.test'}={}){
 const form=new FormData();form.append('receipt',new Blob([bytes],{type}),name);if(reference)form.append('reference',reference);
 const draft=new Request('https://camp.test/api/billing/transfer',{method:'POST',body:form}),body=await draft.arrayBuffer();
 return worker.fetch(new Request('https://camp.test/api/billing/transfer',{method:'POST',headers:{origin,cookie,'content-type':draft.headers.get('content-type'),'content-length':String(body.byteLength)},body}),f.env);
}
const admin=(f,path,body,cookie='')=>worker.fetch(new Request('https://camp.test/api/invitations/admin/'+path,{method:body?'POST':'GET',headers:{origin:'https://camp.test',cookie,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),f.env);
const owner=async f=>(await admin(f,'login',{password:'test-admin-key'})).headers.get('set-cookie').split(';')[0];
const status=async(f,cookie)=>(await f.call('/api/billing/status',undefined,cookie)).json();
const configure=async(f,c,over={})=>admin(f,'membership-transfer-settings',{priceMad:200,holder:'Yahia Naim',bank:'CIH Bank',rib:RIB,instructions:'Write your EnglishCamp name in the reason.',...over},c);


const approve=(f,c,level='B1')=>admin(f,'exam-paper-decide',{paperId:EXAM_PAPERS[level].id,version:EXAM_PAPERS[level].version,action:'approve'},c);
const exam=(f,path,body,cookie)=>f.call('/api/exam/'+path,body,cookie);
const keys=level=>Object.fromEntries(paperItems(EXAM_PAPERS[level]).filter(x=>x.item.kind==='choice'||x.item.kind==='gap').map(x=>[x.item.id,x.item.kind==='choice'?x.item.answer:x.item.answers[0]]));
const markSessions=(f,who,list,planId='plan-1')=>worker.fetch(new Request('https://camp.test/api/learners/plan-sessions',{method:'PUT',headers:{origin:'https://camp.test',cookie:who.cookie,'X-EnglishCamp-Learner':who.id,'Content-Type':'application/json'},body:JSON.stringify({planId,sessions:list})}),f.env);
const range=n=>Array.from({length:n},(_,i)=>i);
function setPlan(f,id,startDate){f.sql.prepare("INSERT INTO cloud_study_plans(learner_id,id,kind,starting_level,weeks,start_date,days_per_week,minutes,tested,created_at,updated_at) VALUES(?,'plan-1','six-month','A2',26,?,6,90,1,unixepoch(),unixepoch())").run(id,startDate);}
const isoDaysAgo=d=>new Date(Date.now()-d*DAY*1000).toISOString().slice(0,10);
function paypalOrders(){const calls=[];let captured=null;return{calls,fetch:async(url,o={})=>{const u=new URL(url);calls.push({path:u.pathname,method:o.method||'GET',body:o.body&&String(o.body).startsWith('{')?JSON.parse(String(o.body)):null,requestId:o.headers?.['PayPal-Request-Id']});
 if(u.pathname==='/v1/oauth2/token')return Response.json({access_token:'t'});
 if(u.pathname==='/v2/checkout/orders'){captured=JSON.parse(String(o.body)).purchase_units[0].custom_id;return Response.json({id:'ORDER12345',status:'PAYER_ACTION_REQUIRED',links:[{rel:'payer-action',href:'https://www.sandbox.paypal.com/checkoutnow?token=ORDER12345'}]});}
 if(u.pathname==='/v2/checkout/orders/ORDER12345/capture')return Response.json({id:'ORDER12345',status:'COMPLETED',purchase_units:[{custom_id:captured,payments:{captures:[{status:'COMPLETED',custom_id:captured,amount:{currency_code:'USD',value:'3.00'}}]}}]});
 throw new Error('unexpected '+u.pathname);}};}

test('a paper is hidden until the owner approves it; only the owner can approve',async()=>{
 const f=fixture();try{
  const{cookie}=await f.learner();
  let s=await(await exam(f,'status',undefined,cookie)).json();
  assert.deepEqual(s.levels.filter(l=>!l.upcoming).map(l=>[l.level,l.available]),[['A1',false],['A2',false],['B1',false],['B2',false],['C1',false],['C2',false]]);
  assert.deepEqual(s.levels.filter(l=>l.upcoming).map(l=>l.level),[]);
  assert.equal((await approve(f,'')).status,401);
  const c=await owner(f);assert.equal((await approve(f,c)).status,200);
  s=await(await exam(f,'status',undefined,cookie)).json();assert.equal(s.levels.find(l=>l.level==='B1').available,true);
  assert.equal((await exam(f,'start',{level:'B1'},cookie)).status,402,'not paid');
 }finally{}
});

test('PayPal checkout, server-side capture, week-26 lock, server scoring and owner confirmation with certificate',async()=>{
 const f=fixture(),original=global.fetch;try{
  const{id,cookie}=await f.learner();const c=await owner(f);await approve(f,c);
  const pp=paypalOrders();global.fetch=pp.fetch;
  const r=await exam(f,'checkout',{level:'B1'},cookie);assert.equal(r.status,200,await r.clone().text());assert.match((await r.json()).approvalUrl,/^https:\/\/www\.sandbox\.paypal\.com\/checkoutnow/);
  const order=pp.calls.find(x=>x.path==='/v2/checkout/orders');assert.equal(order.body.purchase_units[0].amount.value,'3.00');
  assert.equal((await exam(f,'capture',{orderId:'ORDER12345'},'')).status,401);
  const other=await f.learner('d');assert.equal((await exam(f,'capture',{orderId:'ORDER12345'},other.cookie)).status,404,'another learner cannot claim the order');
  assert.equal((await exam(f,'capture',{orderId:'ORDER12345'},cookie)).status,200);
  global.fetch=original;
  assert.equal((await exam(f,'start',{level:'B1'},cookie)).status,409,'no six-month plan: not open');
  setPlan(f,id,isoDaysAgo(100));assert.equal((await exam(f,'start',{level:'B1'},cookie)).status,409,'before week 26');
  f.sql.prepare('UPDATE cloud_study_plans SET start_date=? WHERE learner_id=?').run(isoDaysAgo(180),id);
  assert.equal((await markSessions(f,{id,cookie},range(150))).status,200);
  const started=await exam(f,'start',{level:'B1'},cookie);assert.equal(started.status,201);const {attemptId}=await started.json();
  assert.equal((await exam(f,'start',{level:'B1'},cookie)).status,409,'one attempt in progress');
  const view=await(await f.call('/api/exam/paper?attempt='+attemptId,undefined,cookie)).json();
  assert.ok(!/"answer"|"explanation"|"turns"/.test(JSON.stringify(view.paper)),'no keys before submission');
  assert.equal((await f.call('/api/exam/result?attempt='+attemptId,undefined,cookie)).status,409,'no review before submission');
  assert.equal((await f.call('/api/exam/paper?attempt='+attemptId,undefined,other.cookie)).status,404,'not someone else’s attempt');
  const answers=keys('B1');answers['b1-r1-1']='A';answers['b1-w1']='My answer text';answers['unknown-item']='x';
  assert.equal((await exam(f,'save',{attemptId,answers},cookie)).status,200);
  assert.equal((await exam(f,'assess-writing',{attemptId,taskId:'b1-w1',text:'hello',consent:'wrong'},cookie)).status,403);
  assert.equal((await exam(f,'submit',{attemptId},cookie)).status,200);
  assert.equal((await exam(f,'save',{attemptId,answers},cookie)).status,409,'closed after submission');
  const result=await(await f.call('/api/exam/result?attempt='+attemptId,undefined,cookie)).json();
  assert.equal(result.provisional,true);assert.equal(result.score.sections.reading,97);assert.equal(result.score.sections.listening,100);
  assert.equal(result.score.sections.writing,0);assert.equal(result.passed,false,'writing and speaking not assessed');
  assert.equal(result.writing['b1-w1'].text,'My answer text');assert.ok(!('unknown-item' in result.answers));
  // The owner reviews the productive work and confirms; a pass issues the end-of-programme certificate.
  const confirmed=await(await admin(f,'exam-confirm',{attemptId,writing:70,speaking:65,note:'Checked'},c)).json();
  assert.equal(confirmed.score.passed,true);assert.match(confirmed.certificateId,/^[A-HJ-NP-Z2-9]{16}$/);
  const cert=f.sql.prepare('SELECT kind,level,start_level,result_id,sessions_done,hours FROM cloud_certificates WHERE id=?').get(confirmed.certificateId);
  assert.deepEqual({...cert},{kind:'achievement',level:'B1',start_level:'A2',result_id:attemptId,sessions_done:150,hours:225});
  const again=await(await admin(f,'exam-confirm',{attemptId,writing:70,speaking:65},c)).json();assert.equal(again.certificateId,confirmed.certificateId,'no second certificate');
  assert.equal((await exam(f,'start',{level:'B1'},cookie)).status,402,'one payment, one attempt');
 }finally{global.fetch=original;}
});

test('a bank transfer can pay for an exam; approval unlocks it without adding membership months',async()=>{
 const f=fixture();try{
  const{id,cookie}=await f.learner();const c=await owner(f);await approve(f,c,'A2');await configure(f,c);
  await admin(f,'exam-settings',{priceMad:50,passOverall:60,passSection:40},c);
  const form=new FormData();form.append('receipt',new Blob([PNG],{type:'image/png'}),'r.png');
  const draft=new Request('https://camp.test/api/exam/transfer?level=A2',{method:'POST',body:form}),buf=await draft.arrayBuffer();
  const sent=await worker.fetch(new Request('https://camp.test/api/exam/transfer?level=A2',{method:'POST',headers:{origin:'https://camp.test',cookie,'content-type':draft.headers.get('content-type'),'content-length':String(buf.byteLength)},body:buf}),f.env);
  assert.equal(sent.status,201);
  const row=f.sql.prepare("SELECT id,purpose,amount_mad FROM cloud_transfer_requests WHERE learner_id=?").get(id);assert.equal(row.purpose,'exam-A2');assert.equal(row.amount_mad,50);
  assert.equal((await upload(f,cookie)).status,200,'a membership receipt can still be sent while the exam one is pending');
  assert.equal((await admin(f,'membership-transfer-decide',{id:row.id,action:'approve'},c)).status,200);
  assert.equal(f.sql.prepare("SELECT status FROM cloud_exam_unlocks WHERE learner_id=? AND level='A2'").get(id).status,'paid');
  assert.equal(f.sql.prepare("SELECT paid_until FROM cloud_transfer_requests WHERE id=?").get(row.id).paid_until,null,'no membership months');
  // The owner can also open an exam at once, before week 26.
  await approve(f,c,'A1');const n=f.sql.prepare('SELECT number FROM cloud_learners WHERE id=?').get(id).number;
  assert.equal((await admin(f,'exam-grant',{number:n,level:'A1'},c)).status,200);
  assert.equal((await exam(f,'start',{level:'A1'},cookie)).status,201);
 }finally{}
});

test('productive scores reward work at the exam level and the pass rule needs every skill',()=>{
 const a={taskAchievement:4,dimensions:{grammar:{score:3},vocabulary:{score:3},coherence:{score:2},register:{score:4}}};
 assert.equal(productivePercent(a,'B1'),Math.round(100*(.4+.6*(3.5/4))));
 assert.equal(productivePercent({taskAchievement:0,dimensions:{g:{score:0}}},'B1'),0);
 const paper=EXAM_PAPERS.A2,all=keys('A2');
 const strong=scoreAttempt(paper,all,{writing:{},speaking:{}},{priceMad:0,passOverall:60,passSection:40},{writing:80,speaking:80});
 assert.equal(strong.overall,90);assert.equal(strong.passed,true);
 const weak=scoreAttempt(paper,all,{writing:{},speaking:{}},{priceMad:0,passOverall:60,passSection:40},{writing:90,speaking:30});
 assert.equal(weak.passed,false,'one skill under the minimum fails even with a high total');
});

test('listening audio is made on the server for the attempt owner only, from the script with distinct voices',async()=>{
 const f=fixture(),original=global.fetch;try{
  const{id,cookie}=await f.learner();const c=await owner(f);await approve(f,c,'A1');
  const n=f.sql.prepare('SELECT number FROM cloud_learners WHERE id=?').get(id).number;await admin(f,'exam-grant',{number:n,level:'A1'},c);
  const {attemptId}=await(await exam(f,'start',{level:'A1'},cookie)).json();
  const get=(q,ck=cookie)=>f.call('/api/exam/audio?'+q,undefined,ck);
  assert.equal((await get(`attempt=${attemptId}&rec=a1-l4`)).status,503,'no speech key configured');
  f.env.AZURE_SPEECH_KEY='synthetic';f.env.AZURE_SPEECH_REGION='westeurope';let sent='';
  global.fetch=async(url,o)=>{assert.match(String(url),/westeurope\.tts\.speech\.microsoft\.com/);sent=String(o.body);return new Response(new Uint8Array([0xff,0xfb,1,2]),{headers:{'Content-Type':'audio/mpeg'}});};
  const r=await get(`attempt=${attemptId}&rec=a1-l4`);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'audio/mpeg');
  assert.match(sent,/en-GB-SoniaNeural/);assert.match(sent,/en-GB-RyanNeural/);assert.match(sent,/Omar Benali/);
  assert.equal((await get(`attempt=${attemptId}&rec=b1-l4`)).status,404,'only recordings of this paper');
  const other=await f.learner('d');assert.equal((await get(`attempt=${attemptId}&rec=a1-l4`,other.cookie)).status,404,'not another learner');
 }finally{global.fetch=original;}
});

test('the final exam costs US$3 and shows the certificate the learner can earn',()=>{
 const fs=require('node:fs');
 assert.match(fs.readFileSync('cloudflare/finalExam.ts','utf8'),/export const EXAM_PRICE=\{value:'3\.00',currency:'USD'\}/);
 const page=fs.readFileSync('src/app/final-exam/page.tsx','utf8');
 assert.match(page,/<CertificateSheet sample /,'a sample certificate at the learner\'s level');
 assert.match(page,/name: profile\?\.name \|\| "Your name", level: certLevel/);
 assert.match(page,/action=\{heroNext\}/,'the hero leads to paying, starting or the certificate');
 const sheet=fs.readFileSync('src/components/certificate/CertificateSheet.tsx','utf8');
 assert.match(sheet,/sample \? "XXXX XXXX XXXX"/,'a sample never shows a real-looking ID');
 assert.match(fs.readFileSync('src/app/certificate/page.tsx','utf8'),/CertificateSheet as Sheet/,'the real certificate uses the same sheet');
});

test('M10: the certificate needs the admin share of plan sessions (75% of 156 = 117), counted on the server',async()=>{
 const f=fixture();
 const{id,cookie}=await f.learner(),who={id,cookie};const c=await owner(f);await approve(f,c);
 setPlan(f,id,isoDaysAgo(180));
 f.sql.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,created_at,paid_at) VALUES('u-1',?,'B1','admin','paid',unixepoch(),unixepoch())").run(id);
 const st=await(await exam(f,'status',undefined,cookie)).json();assert.deepEqual(st.certificate,{share:75,total:156,required:117});assert.equal(st.sessionsDone,0);
 assert.equal((await markSessions(f,who,range(116))).status,200);
 assert.deepEqual((await(await exam(f,'rule',undefined,cookie)).json()),{certificate:{share:75,total:156,required:117},sessionsDone:116});
 const {attemptId}=await(await exam(f,'start',{level:'B1',sessionsDone:156},cookie)).json();
 assert.equal(f.sql.prepare('SELECT sessions_done n FROM cloud_exam_attempts WHERE id=?').get(attemptId).n,116,'the server count, not a number sent by the page');
 await exam(f,'save',{attemptId,answers:keys('B1')},cookie);await exam(f,'submit',{attemptId},cookie);
 const confirmed=await(await admin(f,'exam-confirm',{attemptId,writing:80,speaking:80},c)).json();
 assert.equal(confirmed.score.passed,true);assert.equal(confirmed.certificateId,null,'116 sessions: no certificate yet');assert.equal(confirmed.sessionsLeft,1,'1 session left');
 assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM cloud_certificates WHERE kind='achievement'").get().n,0);
 const still=await(await exam(f,'progress',{sessionsDone:200},cookie)).json();assert.deepEqual(still.issued,[]);assert.equal(still.sessionsLeft,1,'a number sent by the page changes nothing');
 assert.equal((await markSessions(f,who,range(117))).status,200);
 const done=await(await exam(f,'progress',{},cookie)).json();assert.equal(done.issued.length,1,'117 sessions: the certificate is issued');
 const cert=f.sql.prepare('SELECT kind,level,sessions_done,hours,result_id FROM cloud_certificates WHERE id=?').get(done.issued[0]);
 assert.deepEqual({...cert},{kind:'achievement',level:'B1',sessions_done:117,hours:176,result_id:attemptId});
 assert.deepEqual((await(await exam(f,'progress',{},cookie)).json()).issued,[],'only one certificate');
 // The admin share changes the number learners see on their next visit.
 assert.equal((await admin(f,'exam-settings',{priceMad:0,passOverall:60,passSection:40,certificateShare:49},c)).status,400);
 assert.equal((await admin(f,'exam-settings',{priceMad:0,passOverall:60,passSection:40,certificateShare:90},c)).status,200);
 assert.deepEqual((await(await exam(f,'rule',undefined,cookie)).json()).certificate,{share:90,total:156,required:141});
 const a=(await(await admin(f,'exams',undefined,c)).json());assert.equal(a.settings.certificateShare,90);assert.equal(a.attempts[0].sessionsDone,117);
 // Admin › Learners shows the sessions and the certificate for each learner.
 const dir=await(await admin(f,'directory',undefined,c)).json(),row=dir.items.find(l=>l.id===id);
 assert.deepEqual(row.plan,{total:156,done:117});assert.equal(row.certificate,done.issued[0]);assert.equal(dir.certificateShare,90);
});

test('the server accepts only sessions of the current plan whose week has started',async()=>{
 const f=fixture();
 const{id,cookie}=await f.learner(),who={id,cookie};
 assert.equal((await markSessions(f,who,[0])).status,409,'no plan yet');
 setPlan(f,id,isoDaysAgo(10));// week 2: sessions 0–11 are open
 const r=await(await markSessions(f,who,[0,1,5,11,12,40,155,-1,2.5,'x',11])).json();
 assert.deepEqual({done:r.done,total:r.total,open:r.open,ignored:r.ignored},{done:4,total:156,open:12,ignored:7});
 assert.deepEqual(f.sql.prepare('SELECT session FROM cloud_plan_sessions WHERE learner_id=? ORDER BY session').all(id).map(x=>x.session),[0,1,5,11]);
 const first=f.sql.prepare('SELECT done_at FROM cloud_plan_sessions WHERE learner_id=? AND session=0').get(id).done_at;
 await markSessions(f,who,[0,3]);assert.deepEqual(f.sql.prepare('SELECT session FROM cloud_plan_sessions WHERE learner_id=? ORDER BY session').all(id).map(x=>x.session),[0,3],'un-ticked sessions are removed');
 assert.equal(f.sql.prepare('SELECT done_at FROM cloud_plan_sessions WHERE learner_id=? AND session=0').get(id).done_at,first,'the first time is kept');
 assert.equal((await markSessions(f,who,[0],'other-plan')).status,409,'only the current plan');
 const get=await(await worker.fetch(new Request('https://camp.test/api/learners/plan-sessions',{headers:{origin:'https://camp.test',cookie,'X-EnglishCamp-Learner':id}}),f.env)).json();
 assert.deepEqual(get,{planId:'plan-1',done:2,total:156,open:12});
 const {openSessions,routeSessionIndexes}=require('../src/lib/planSessionRule.ts');
 assert.equal(openSessions({weeks:26,days_per_week:6,start_date:'2027-01-04'},Date.parse('2027-01-03T12:00:00Z')/1000),6,'a day of slack');
 assert.equal(openSessions({weeks:26,days_per_week:6,start_date:'2027-01-04'},Date.parse('2027-12-01T00:00:00Z')/1000),156);
 assert.deepEqual(routeSessionIndexes('p1',['p1-route-3','p1-route-0','p1-route-3','p2-route-1','p1-exam-2027-01-04']),[0,3]);
});

test('M10: learners see the rule in the plan and on the final-exam card',()=>{
 const {certificateProgress}=require('../src/lib/certificateRule.ts');
 assert.deepEqual(certificateProgress({share:75,total:156,required:117},98),{left:19,line:'Certificate: 117 of 156 sessions needed · you have 98',detail:'19 sessions left before the certificate can be issued.'});
 assert.equal(certificateProgress({share:75,total:156,required:117},116).detail,'1 session left before the certificate can be issued.');
 assert.equal(certificateProgress({share:75,total:156,required:117},117).left,0);
 assert.match(fs.readFileSync('src/components/placement/SixMonthRoute.tsx','utf8'),/certificate\.line/);
 const page=fs.readFileSync('src/app/final-exam/page.tsx','utf8');assert.match(page,/certificateProgress\(status\.certificate, sessionsDone\)/);assert.match(page,/const sessionsDone = status\.sessionsDone \?\? localDone/);
 assert.match(fs.readFileSync('migrations/0024_certificate_rule.sql','utf8'),/certificate_share INTEGER NOT NULL DEFAULT 75/);
});

test('a retake gets the approved form the learner has not taken; one approved form keeps working',async()=>{
 const {EXAM_FORMS}=require('../cloudflare/exams/index.ts');
 const f=fixture();
 const{id,cookie}=await f.learner();const c=await owner(f);
 const decide=(p,action='approve')=>admin(f,'exam-paper-decide',{paperId:p.id,version:p.version,action},c);
 const grant=n=>f.sql.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,created_at,paid_at) VALUES(?,?,'A1','admin','paid',unixepoch(),unixepoch())").run('u-a1-'+n,id);
 const take=async n=>{grant(n);const r=await(await exam(f,'start',{level:'A1'},cookie)).json();assert.ok(r.attemptId,JSON.stringify(r));
  const paper=f.sql.prepare('SELECT paper_id p FROM cloud_exam_attempts WHERE id=?').get(r.attemptId).p;
  f.sql.prepare("UPDATE cloud_exam_attempts SET status='submitted',submitted_at=unixepoch() WHERE id=?").run(r.attemptId);return paper;};
 const [a,b]=EXAM_FORMS.A1;
 // Only Form A approved: every attempt uses it.
 assert.equal((await decide(a)).status,200);
 assert.equal(await take(1),a.id);
 // Form B approved: the retake gets it, then the least-taken form again.
 assert.equal((await decide(b)).status,200);
 assert.equal(await take(2),b.id,'the retake is a different paper');
 assert.equal(await take(3),a.id);
 // Withdrawing Form A leaves Form B, and the level stays open.
 assert.equal((await decide(a,'withdraw')).status,200);
 assert.equal(await take(4),b.id);
 const st=await(await exam(f,'status',undefined,cookie)).json();assert.equal(st.levels.find(l=>l.level==='A1').available,true);
 // The admin lists both forms.
 const papers=(await(await admin(f,'exams',undefined,c)).json()).papers.filter(p=>p.level==='A1');
 assert.deepEqual(papers.map(p=>[p.id,p.form]),[[a.id,'Form A'],[b.id,'Form B']]);
 // An attempt on Form B is read back with Form B's paper.
 const last=f.sql.prepare("SELECT id FROM cloud_exam_attempts WHERE paper_id=? ORDER BY started_at DESC LIMIT 1").get(b.id).id;
 f.sql.prepare("UPDATE cloud_exam_attempts SET status='in_progress',deadline=unixepoch()+3600 WHERE id=?").run(last);
 const paperRes=await(await exam(f,'paper?attempt='+last,undefined,cookie)).json();
 assert.equal(paperRes.paper?.id,b.id,JSON.stringify(paperRes).slice(0,200));
});


test('C1 Form A v2: learners keep the approved v1 until v2 is approved, and v1 attempts still open',async()=>{
 const {EXAM_FORMS,RETIRED_PAPERS}=require('../cloudflare/exams/index.ts');
 const f=fixture();
 const{id,cookie}=await f.learner();const c=await owner(f);
 const v2=EXAM_FORMS.C1[0],v1=RETIRED_PAPERS.find(p=>p.id===v2.id&&p.version===1);
 assert.equal(v2.version,2);assert.ok(v1);
 const decide=(p,action='approve')=>admin(f,'exam-paper-decide',{paperId:p.id,version:p.version,action},c);
 const grant=n=>f.sql.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,created_at,paid_at) VALUES(?,?,'C1','admin','paid',unixepoch(),unixepoch())").run('u-c1-'+n,id);
 const take=async n=>{grant(n);const r=await(await exam(f,'start',{level:'C1'},cookie)).json();assert.ok(r.attemptId,JSON.stringify(r));
  const row=f.sql.prepare('SELECT paper_id p,paper_version v FROM cloud_exam_attempts WHERE id=?').get(r.attemptId);return [r.attemptId,row.p+'@'+row.v];};
 // The owner had approved v1 (an earlier decision, made before v2 existed).
 f.sql.prepare("INSERT INTO cloud_exam_papers(paper_id,version,status,decided_at) VALUES(?,1,'approved',unixepoch())").run(v1.id);
 const st=await(await exam(f,'status',undefined,cookie)).json();assert.equal(st.levels.find(l=>l.level==='C1').available,true);
 const [first,used]=await take(1);assert.equal(used,v1.id+'@1','v1 is still offered');
 const listed=(await(await admin(f,'exams',undefined,c)).json()).papers.find(p=>p.id===v2.id);
 assert.deepEqual([listed.version,listed.inUse],[2,1]);
 // The v1 attempt is read back with the v1 paper.
 const paperRes=await(await exam(f,'paper?attempt='+first,undefined,cookie)).json();
 assert.equal(paperRes.paper?.version,1,JSON.stringify(paperRes).slice(0,200));
 f.sql.prepare("UPDATE cloud_exam_attempts SET status='submitted',submitted_at=unixepoch() WHERE id=?").run(first);
 // Once v2 is approved, new attempts get v2.
 assert.equal((await decide(v2)).status,200);
 assert.equal((await take(2))[1],v2.id+'@2');
});

test('one payment gives two attempts: the second only when the owner confirms the first as not passed (or time ran out)',async()=>{
 const {EXAM_FORMS}=require('../cloudflare/exams/index.ts');
 const f=fixture();
 const{id,cookie}=await f.learner();const c=await owner(f);
 for(const p of EXAM_FORMS.A1)await admin(f,'exam-paper-decide',{paperId:p.id,version:p.version,action:'approve'},c);
 f.sql.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,created_at,paid_at) VALUES('u-pay',?,'A1','admin','paid',unixepoch(),unixepoch())").run(id);
 const level=async()=>(await(await exam(f,'status',undefined,cookie)).json()).levels.find(l=>l.level==='A1');
 const first=(await(await exam(f,'start',{level:'A1'},cookie)).json()).attemptId;assert.ok(first);
 assert.equal((await level()).retake,false,'no retake while the first attempt is running');
 assert.equal((await exam(f,'start',{level:'A1'},cookie)).status,409,'one attempt at a time');
 // A confirmed pass gives no retake.
 f.sql.prepare("UPDATE cloud_exam_attempts SET status='confirmed',submitted_at=unixepoch(),confirmed_at=unixepoch(),passed=1 WHERE id=?").run(first);
 assert.equal((await level()).retake,false);assert.equal((await exam(f,'start',{level:'A1'},cookie)).status,402,'passed: a new exam needs a new payment');
 f.sql.prepare("UPDATE cloud_exam_attempts SET status='submitted',confirmed_at=NULL WHERE id=?").run(first);
 // A provisional fail waits for the owner: no retake yet, and paying again is refused meanwhile.
 f.sql.prepare("UPDATE cloud_exam_attempts SET passed=0 WHERE id=?").run(first);
 assert.equal((await level()).retake,false,'a provisional score can still change');assert.equal((await level()).retakeAfterReview,true);
 assert.equal((await exam(f,'checkout',{level:'A1'},cookie)).status,409,'the result is being checked');
 assert.equal((await exam(f,'start',{level:'A1'},cookie)).status,402);
 // Confirmed not passed: the second attempt is ready, paying again is refused, and it uses the other paper.
 f.sql.prepare("UPDATE cloud_exam_attempts SET status='confirmed',confirmed_at=unixepoch() WHERE id=?").run(first);
 assert.equal((await level()).retake,true);assert.equal((await level()).retakeAfterReview,false);
 assert.equal((await exam(f,'checkout',{level:'A1'},cookie)).status,409,'the payment already includes the retake');
 const second=(await(await exam(f,'start',{level:'A1'},cookie)).json()).attemptId;assert.ok(second);
 const rows=f.sql.prepare('SELECT paper_id p,unlock_id u FROM cloud_exam_attempts WHERE learner_id=? ORDER BY started_at').all(id);
 assert.notEqual(rows[0].p,rows[1].p,'a different paper');
 assert.equal(f.sql.prepare('SELECT reference r FROM cloud_exam_unlocks WHERE id=?').get(rows[1].u).r,'retake:u-pay');
 // The retake gives no third attempt, and the owner's paid count does not count it as a payment.
 f.sql.prepare("UPDATE cloud_exam_attempts SET status='confirmed',submitted_at=unixepoch(),passed=0 WHERE id=?").run(second);
 assert.equal((await level()).retake,false);assert.equal((await exam(f,'start',{level:'A1'},cookie)).status,402);
 const stats=(await(await admin(f,'exams',undefined,c)).json()).unlocks;assert.equal(stats.paid,1);assert.equal(stats.retakes,1);
 assert.match(fs.readFileSync('src/components/admin/AdminFinalExams.tsx','utf8'),/free retakes/,'the owner sees retakes apart');
 // Time running out without a submission counts as not passed.
 f.sql.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,created_at,paid_at) VALUES('u-pay2',?,'A1','admin','paid',unixepoch(),unixepoch())").run(id);
 const third=(await(await exam(f,'start',{level:'A1'},cookie)).json()).attemptId;
 f.sql.prepare("UPDATE cloud_exam_attempts SET deadline=unixepoch()-120 WHERE id=?").run(third);
 assert.equal((await level()).retake,true,'time ran out');
});
