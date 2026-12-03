require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default;
const {planLocked}=require('../src/components/placement/usePlanAccess.ts');
const {syncStudyPlan,studyPlanPayload}=require('../src/lib/studyPlanSync.ts');
const {cleanStudyPlan}=require('../cloudflare/studyPlans.ts');
const DAY=86400,now=()=>Math.floor(Date.now()/1000);
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),plan={id:'P-TEST',status:'ACTIVE',billing_cycles:[{tenure_type:'REGULAR',total_cycles:0,frequency:{interval_unit:'MONTH',interval_count:6},pricing_scheme:{fixed_price:{currency_code:'USD',value:'20.00'}}}],payment_preferences:{setup_fee:{value:'0'}},taxes:{percentage:'0'}};
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 function prepare(q){let v=[];const execute=()=>({meta:{changes:Number(sql.prepare(q).run(...v).changes)}});return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return execute()},execute}}
 const env={LEARNERS_DB:{prepare,async batch(s){sql.exec('BEGIN');try{const r=s.map(x=>x.execute());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}},INVITATION_REQUIRED:'true',BILLING_ENABLED:'true',PAYPAL_ENV:'sandbox',PAYPAL_PLAN_ID:'P-TEST',PAYPAL_CLIENT_ID:'synthetic-id',PAYPAL_CLIENT_SECRET:'synthetic-secret',PAYPAL_WEBHOOK_ID:'test-webhook',INVITATION_ADMIN_HASH:hash('test-admin-key'),ASSETS:{fetch:async()=>new Response('EnglishCamp')}};
 const call=(path,body,cookie='',origin='https://camp.test',headers={})=>worker.fetch(new Request('https://camp.test'+path,{method:body?'POST':'GET',headers:{origin,cookie,...headers,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 async function learner(){const code='ECI-'+'c'.repeat(32);sql.prepare("INSERT INTO cloud_invitations(id,code_hash,display_code,label,created_at,expires_at) VALUES('test',?,'masked','Fixture',unixepoch(),9999999999)").run(hash(code));const r=await call('/api/learners/create',{name:'Synthetic billing learner',invitationCode:code,progress:{xp:150},badges:{'first-login':{unlockedAt:new Date().toISOString()}}});assert.equal(r.status,201);const {account}=await r.json();return{id:account.id,cookie:r.headers.get('set-cookie').split(';')[0]};}
 function expire(id){sql.prepare('UPDATE cloud_memberships SET trial_until=0 WHERE learner_id=?').run(id);}
 function paypalMock(id){let status='APPROVAL_PENDING',transactions=[],valid=true,requests=[];return{setStatus:v=>status=v,setTransactions:v=>transactions=v,setSignature:v=>valid=v,requests,fetch:async(url,options={})=>{const u=new URL(url);assert.equal(u.origin,'https://api-m.sandbox.paypal.com');requests.push({path:u.pathname,method:options.method||'GET',requestId:options.headers?.['PayPal-Request-Id'],body:options.body?String(options.body):''});if(u.pathname.endsWith('/oauth2/token'))return Response.json({access_token:'test-oauth'});if(u.pathname==='/v1/billing/plans/P-TEST')return Response.json(plan);if(u.pathname==='/v1/billing/subscriptions'&&options.method==='POST'){const b=JSON.parse(options.body);assert.equal(b.plan_id,'P-TEST');assert.equal(b.custom_id,id);assert.equal(b.quantity,'1');return Response.json({id:'I-TEST',status:'APPROVAL_PENDING',links:[{rel:'approve',href:'https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token=test'}]});}if(u.pathname==='/v1/notifications/verify-webhook-signature')return Response.json({verification_status:valid?'SUCCESS':'FAILURE'});if(u.pathname.endsWith('/cancel')){status='CANCELLED';return new Response(null,{status:204});}if(u.pathname.endsWith('/transactions'))return Response.json({transactions});if(u.pathname==='/v1/billing/subscriptions/I-TEST')return Response.json({id:'I-TEST',plan_id:'P-TEST',custom_id:id,status,quantity:'1',plan_overridden:false});throw Error('Unexpected mock path: '+u.pathname);}};}
 const headers={'paypal-auth-algo':'SHA256withRSA','paypal-cert-url':'https://api.paypal.com/v1/notifications/certs/test','paypal-transmission-id':'transmission','paypal-transmission-sig':'test','paypal-transmission-time':new Date().toISOString()};
 return{sql,env,call,learner,expire,paypalMock,headers};
}

/** PayPal stand-in that records the checkout body. Status is set by the test; no payment exists unless added. */
function paypal(id,state={status:'APPROVAL_PENDING',transactions:[]}){
 const created=[];
 const fetch=async(url,options={})=>{const u=new URL(url);
  if(u.pathname.endsWith('/oauth2/token'))return Response.json({access_token:'t'});
  if(u.pathname==='/v1/billing/plans/P-TEST')return Response.json(plan);
  if(u.pathname==='/v1/billing/subscriptions'&&options.method==='POST'){const b=JSON.parse(options.body);created.push(b);const sid='I-NEW'+created.length;return Response.json({id:sid,status:'APPROVAL_PENDING',links:[{rel:'approve',href:'https://www.sandbox.paypal.com/webapps/billing/subscriptions?ba_token='+sid}]});}
  if(u.pathname.endsWith('/cancel')){state.status='CANCELLED';return new Response(null,{status:204});}
  if(u.pathname.endsWith('/transactions'))return Response.json({transactions:state.transactions});
  const m=u.pathname.match(/^\/v1\/billing\/subscriptions\/(I-[A-Z0-9]+)$/);if(m)return Response.json({id:m[1],plan_id:'P-TEST',custom_id:id,status:state.status,quantity:'1',plan_overridden:false});
  throw Error('Unexpected mock path: '+u.pathname);};
 return{fetch,created,state};
}
const record=(over={})=>({version:1,status:'complete',answers:{},startedAt:'',results:[],schedule:{id:'plan-abc123',updatedAt:'2026-12-01T10:00:00.000Z',startDate:'2026-12-01',time:'19:00',days:[1,2,3,4,5,6],minutes:90,goal:'general',startingLevel:'A2',weeks:26},cefr:{status:'complete',results:[{taskLevel:'A2'}]},...over});

test('during the trial checkout opens with the first charge on the trial’s last day; subscribing unlocks the plan, cancelling returns to preview',async()=>{
 const f=fixture(),original=global.fetch;try{
  const{id,cookie}=await f.learner(),trialUntil=f.sql.prepare('SELECT trial_until FROM cloud_memberships WHERE learner_id=?').get(id).trial_until;
  const pp=paypal(id);global.fetch=pp.fetch;
  let m=await(await f.call('/api/billing/status',undefined,cookie)).json();
  assert.equal(m.allowed,true);assert.equal(m.subscribed,false);assert.equal(m.planLock,true,'the owner switch is on by default');
  assert.equal(planLocked(m,record()),true,'a tested learner on the trial sees week 1 only');
  assert.equal(planLocked(m,record({cefr:undefined})),false,'without a finished test the normal trial applies');
  assert.equal(planLocked(m,record({schedule:null})),false);
  const r=await f.call('/api/billing/start',{acceptTerms:true},cookie);assert.equal(r.status,200,'the trial no longer blocks checkout');
  assert.equal(pp.created.length,1);assert.equal(pp.created[0].start_time,new Date(trialUntil*1000).toISOString().replace(/\.\d{3}Z$/,'Z'),'PayPal starts billing when the trial ends');
  assert.match(pp.created[0].start_time,/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  pp.state.status='APPROVED';f.sql.exec('UPDATE cloud_subscriptions SET verified_at=0');
  m=await(await f.call('/api/billing/refresh',{},cookie)).json();
  assert.equal(m.subscribed,true);assert.equal(m.firstChargeAt,trialUntil);assert.equal(m.paidUntil,0,'approval is not payment');
  assert.equal(planLocked(m,record()),false,'subscribed during the trial unlocks weeks 2–26');
  pp.state.status='ACTIVE';f.sql.exec('UPDATE cloud_subscriptions SET verified_at=0');
  m=await(await f.call('/api/billing/cancel',{},cookie)).json();
  assert.equal(m.subscribed,false);assert.equal(m.firstChargeAt,null);assert.equal(m.allowed,true,'the free trial continues');
  assert.equal(planLocked(m,record()),true,'cancelling before the first charge returns the plan to preview');
 }finally{global.fetch=original;f.sql.close();}
});

test('a deferred subscription keeps access for three days after the trial while PayPal collects; never longer without payment',async()=>{
 const f=fixture(),original=global.fetch;try{
  const{id,cookie}=await f.learner(),pp=paypal(id);global.fetch=pp.fetch;
  await f.call('/api/billing/start',{acceptTerms:true},cookie);
  f.sql.prepare("UPDATE cloud_subscriptions SET status='ACTIVE',verified_at=unixepoch()").run();
  const gated=async()=>(await f.call('/api/pronunciation/assess',{},cookie)).status;
  f.sql.prepare('UPDATE cloud_memberships SET trial_until=? WHERE learner_id=?').run(now()-DAY,id);
  f.sql.prepare('UPDATE cloud_subscriptions SET created_at=?').run(now()-5*DAY);
  let m=await(await f.call('/api/billing/status',undefined,cookie)).json();
  assert.equal(m.allowed,true,'one day after the trial, the first charge may still be on its way');
  assert.notEqual(await gated(),402,'the access gate uses the same rule');
  f.sql.prepare('UPDATE cloud_memberships SET trial_until=? WHERE learner_id=?').run(now()-4*DAY,id);
  m=await(await f.call('/api/billing/status',undefined,cookie)).json();
  assert.equal(m.allowed,false,'no payment three days after the trial: access stops');
  assert.equal(await gated(),402);
  f.sql.prepare('UPDATE cloud_subscriptions SET created_at=?').run(now()-DAY);
  f.sql.prepare('UPDATE cloud_memberships SET trial_until=? WHERE learner_id=?').run(now()-2*DAY,id);
  m=await(await f.call('/api/billing/status',undefined,cookie)).json();
  assert.equal(m.allowed,false,'a subscription opened after the trial gets no grace: it is charged at once');
 }finally{global.fetch=original;f.sql.close();}
});

test('paid time still refuses a second checkout; an unapproved trial checkout is reused during the trial and replaced after it',async()=>{
 const f=fixture(),original=global.fetch;try{
  const{id,cookie}=await f.learner(),pp=paypal(id);global.fetch=pp.fetch;
  const a=await(await f.call('/api/billing/start',{acceptTerms:true},cookie)).json();
  const b=await(await f.call('/api/billing/start',{acceptTerms:true},cookie)).json();
  assert.equal(a.approvalUrl,b.approvalUrl,'the same checkout is resumed while the trial lasts');assert.equal(pp.created.length,1);
  f.sql.prepare('UPDATE cloud_subscriptions SET created_at=?').run(now()-2*DAY);f.sql.prepare('UPDATE cloud_checkout_locks SET created_at=?').run(now()-2*DAY);
  f.sql.prepare('UPDATE cloud_memberships SET trial_until=? WHERE learner_id=?').run(now()-60,id);
  const c=await(await f.call("/api/billing/start",{acceptTerms:true},cookie)).json();
  assert.equal(pp.created.length,2,'its first-charge date has passed, so a new checkout is created');assert.notEqual(c.approvalUrl,a.approvalUrl);
  assert.equal(pp.created[1].start_time,undefined,'after the trial, billing starts at once');
  assert.equal(f.sql.prepare("SELECT status FROM cloud_subscriptions WHERE id='I-NEW1'").get().status,'CANCELLED');
  f.sql.prepare("INSERT INTO cloud_subscriptions(id,learner_id,plan_id,status,created_at) VALUES('I-PAID',?,'P-TEST','CANCELLED',unixepoch())").run(id);
  f.sql.prepare("INSERT INTO cloud_subscription_payments VALUES('S-PAID','I-PAID','paid',unixepoch(),?)").run(now()+90*DAY);
  assert.equal((await f.call('/api/billing/start',{acceptTerms:true},cookie)).status,409,'paid access still refuses a second agreement');
 }finally{global.fetch=original;f.sql.close();}
});

test('the plan endpoint stores settings only, keeps one active plan, archives on removal and is deleted with the profile',async()=>{
 const f=fixture();try{
  const{id,cookie}=await f.learner(),put=body=>(worker.fetch(new Request('https://camp.test/api/learners/plan',{method:'PUT',headers:{origin:'https://camp.test',cookie,'Content-Type':'application/json','X-EnglishCamp-Learner':id},body:JSON.stringify(body)}),f.env));
  const plan1={...studyPlanPayload(record()),answers:{q1:'secret'}};
  assert.equal((await put({plan:plan1})).status,200);
  let rows=f.sql.prepare('SELECT * FROM cloud_study_plans').all().map(r=>({...r}));
  assert.equal(rows.length,1);assert.equal(rows[0].kind,'six-month');assert.equal(rows[0].days_per_week,6);assert.equal(rows[0].minutes,90);assert.equal(rows[0].tested,1);
  assert.ok(!JSON.stringify(rows).includes('secret'),'only plan settings are stored');
  assert.equal((await put({plan:{...plan1,weeks:9}})).status,400);assert.equal((await put({plan:{...plan1,startingLevel:'Z9'}})).status,400);assert.equal((await put({})).status,400);
  assert.equal((await put({plan:{...plan1,id:'plan-second1',startingLevel:'B1'}})).status,200);
  rows=f.sql.prepare('SELECT id,archived_at FROM cloud_study_plans ORDER BY created_at,id').all();
  assert.equal(rows.filter(r=>r.archived_at===null).length,1,'one active plan');assert.equal(rows.find(r=>r.archived_at===null).id,'plan-second1');
  const got=await(await worker.fetch(new Request('https://camp.test/api/learners/plan',{headers:{cookie,'X-EnglishCamp-Learner':id}}),f.env)).json();assert.equal(got.plan.startingLevel,'B1');
  assert.equal((await put({plan:null})).status,200);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_study_plans WHERE archived_at IS NULL').get().n,0);
  assert.equal(cleanStudyPlan({...plan1,startDate:'2026-13-45'}),null);
  f.sql.prepare('DELETE FROM cloud_learners WHERE id=?').run(id);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_study_plans').get().n,0,'profile deletion removes plan rows');
 }finally{f.sql.close();}
});

test('the client sends the plan once per change with the learner header, and never for local-only profiles',async()=>{
 const store=new Map(),marker={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))},sent=[];
 const fetcher=async(url,o)=>{sent.push({url,o});return new Response('{}',{status:200});};
 assert.equal(await syncStudyPlan(record(),null,marker,fetcher),false);assert.equal(sent.length,0);
 assert.equal(await syncStudyPlan(record({schedule:null}),'c1',marker,fetcher),false,'nothing to remove yet');
 assert.equal(await syncStudyPlan(record(),'c1',marker,fetcher),true);assert.equal(await syncStudyPlan(record(),'c1',marker,fetcher),false,'unchanged plan is not resent');
 assert.equal(sent.length,1);assert.equal(sent[0].url,'/api/learners/plan');assert.equal(sent[0].o.headers['X-EnglishCamp-Learner'],'c1');
 const body=JSON.parse(sent[0].o.body);assert.deepEqual(Object.keys(body.plan).sort(),['daysPerWeek','id','minutes','startDate','startingLevel','tested','weeks']);
 assert.equal(await syncStudyPlan(record({schedule:null}),'c1',marker,fetcher),true,'removal is sent once');assert.equal(JSON.parse(sent[1].o.body).plan,null);
});

test('owner switch: plan lock can be turned off with an audit row; the report shows the plan-to-payment funnel',async()=>{
 const f=fixture(),original=global.fetch;try{
  const admin=(path,body,cookie='')=>worker.fetch(new Request('https://camp.test/api/invitations/admin/'+path,{method:body?'POST':'GET',headers:{origin:'https://camp.test',cookie,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),f.env);
  const{id,cookie}=await f.learner();
  f.sql.prepare("INSERT INTO cloud_study_plans(learner_id,id,kind,starting_level,weeks,start_date,days_per_week,minutes,tested,created_at,updated_at) VALUES(?,'plan-x12345','six-month','A2',26,'2026-12-01',6,90,1,unixepoch(),unixepoch())").run(id);
  f.sql.prepare("INSERT INTO cloud_subscriptions(id,learner_id,plan_id,status,created_at) VALUES('I-FUNNEL',?,'P-TEST','ACTIVE',unixepoch())").run(id);
  assert.equal((await admin('membership-settings',{planPreviewLock:false})).status,401,'owner only');
  const c=(await admin('login',{password:'test-admin-key'})).headers.get('set-cookie').split(';')[0];
  let d=await(await admin('membership',undefined,c)).json();
  assert.equal(d.settings.planPreviewLock.value,true);
  const month=d.funnel.find(r=>r.days===30);assert.deepEqual({...month},{days:30,signedUp:1,planned:1,subscribed:1,duringTrial:1,paid:0});
  assert.equal((await admin('membership-settings',{planPreviewLock:'no'},c)).status,400);
  assert.equal((await admin('membership-settings',{planPreviewLock:false},c)).status,200);
  d=await(await admin('membership',undefined,c)).json();assert.equal(d.settings.planPreviewLock.value,false);
  assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM cloud_admin_audit WHERE action='membership-settings'").get().n,1);
  assert.equal((await admin('membership-settings',{planPreviewLock:false},c)).status,200);assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM cloud_admin_audit WHERE action='membership-settings'").get().n,1,'no change, no audit row');
  const m=await(await f.call('/api/billing/status',undefined,cookie)).json();assert.equal(m.planLock,false);
  const usage=f.sql.prepare("SELECT value FROM cloud_usage_settings WHERE key='planPreviewLock'").get();assert.equal(usage.value,0);
  const detail=await(await admin('detail?id='+encodeURIComponent(id),undefined,c)).json();assert.equal(detail.learner.studyPlan.startingLevel,'A2');assert.equal(detail.learner.membership.subscribed,true);
 }finally{global.fetch=original;f.sql.close();}
});
