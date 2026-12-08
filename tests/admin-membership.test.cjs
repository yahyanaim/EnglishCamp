require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default;
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),now=()=>Math.floor(Date.now()/1000),DAY=86400;
const plan={id:'P-TEST1234',status:'ACTIVE',billing_cycles:[{tenure_type:'REGULAR',total_cycles:0,frequency:{interval_unit:'MONTH',interval_count:6},pricing_scheme:{fixed_price:{currency_code:'USD',value:'20.00'}}}],payment_preferences:{setup_fee:{value:'0'}},taxes:{percentage:'0'}};
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 function prepare(q){let v=[];const execute=()=>({meta:{changes:Number(sql.prepare(q).run(...v).changes)}});return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return execute()},execute}}
 const env={LEARNERS_DB:{prepare,async batch(s){sql.exec('BEGIN');try{const r=s.map(x=>x.execute());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}},INVITATION_REQUIRED:'true',INVITATION_ADMIN_HASH:hash('test-admin-key'),BILLING_ENABLED:'true',PAYPAL_ENV:'sandbox',PAYPAL_PLAN_ID:'P-TEST1234',PAYPAL_LEGACY_PLAN_ID:'P-OLD9876',PAYPAL_CLIENT_ID:'synthetic-id',PAYPAL_CLIENT_SECRET:'PRIVATE_SECRET',PAYPAL_WEBHOOK_ID:'test-webhook',TRIAL_DAYS:'7',ASSETS:{fetch:async()=>new Response('EnglishCamp')}};
 const call=(path,body,cookie='',origin='https://camp.test')=>worker.fetch(new Request('https://camp.test/api/invitations/admin/'+path,{method:body?'POST':'GET',headers:{origin,cookie,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 const login=async()=>(await call('login',{password:'test-admin-key'})).headers.get('set-cookie').split(';')[0];
 function learner(id,mode,trialUntil){sql.prepare('INSERT INTO cloud_learners(id,name,fruit,recovery_hash,created_at) VALUES(?,?,?,?,?)').run(id,'Learner '+id,'apple','recovery-'+id,new Date().toISOString());sql.prepare("INSERT INTO cloud_access VALUES(?,'approved','invitation',unixepoch())").run(id);sql.prepare('INSERT OR REPLACE INTO cloud_memberships(learner_id,mode,trial_until,created_at) VALUES(?,?,?,unixepoch())').run(id,mode,trialUntil);return sql.prepare('SELECT number FROM cloud_learners WHERE id=?').get(id).number;}
 function subscription(id,learnerId,status,paidUntil=0,planId='P-TEST1234'){sql.prepare('INSERT INTO cloud_subscriptions(id,learner_id,plan_id,status,paid_until,created_at) VALUES(?,?,?,?,?,unixepoch())').run(id,learnerId,planId,status,paidUntil);if(paidUntil)sql.prepare("INSERT INTO cloud_subscription_payments VALUES(?,?,'paid',?,?)").run('S'+id,id,paidUntil-180*DAY,paidUntil);}
 return{sql,env,call,login,learner,subscription};
}
test('membership report is owner-only, counts each state once and never exposes secrets or full plan IDs',async()=>{
 const f=fixture();try{
  f.learner('paid','trial',0);f.subscription('I-PAID','paid','ACTIVE',now()+20*DAY);
  f.learner('long','trial',0);f.subscription('I-LONG','long','ACTIVE',now()+150*DAY);
  f.learner('trial','trial',now()+3*DAY);
  f.learner('ended','trial',now()-DAY);f.subscription('I-GONE','ended','CANCELLED');
  f.learner('pending','trial',0);f.subscription('I-WAIT','pending','APPROVAL_PENDING');
  f.learner('old','legacy',null);
  assert.equal((await f.call('membership')).status,401);
  const c=await f.login(),r=await f.call('membership',undefined,c),d=await r.json();assert.equal(r.status,200);
  assert.deepEqual({paid:d.counts.paid,trial:d.counts.trial,ended:d.counts.ended,renewing:d.counts.renewing,cancelled:d.counts.cancelled,pending:d.counts.pending,grandfathered:d.counts.grandfathered,total:d.counts.total},{paid:2,trial:1,ended:2,renewing:1,cancelled:1,pending:1,grandfathered:1,total:5});
  assert.equal(d.offer.price,'20.00');assert.equal(d.offer.months,6);assert.equal(d.offer.trialDays,7);assert.equal(d.offer.environment,'sandbox');assert.equal(d.offer.plan,'P-…1234');assert.equal(d.offer.legacyPlan,'P-…9876');
  assert.equal(d.offer.dashboard,'https://www.sandbox.paypal.com/billing/subscriptions');
  const text=JSON.stringify(d);for(const secret of ['PRIVATE_SECRET','P-TEST1234','recovery-','synthetic-id'])assert.ok(!text.includes(secret),secret);
  assert.ok(!d.items.some(i=>i.id==='old'),'grandfathered profiles are counted, not listed');
  const paid=d.items.find(i=>i.id==='paid');assert.equal(paid.state,'paid');assert.equal(paid.subscriptionId,'I-PAID');assert.equal(paid.plan,'current');
  const filtered=await(await f.call('membership?status=renewing',undefined,c)).json();assert.deepEqual(filtered.items.map(i=>i.id),['paid']);
  const search=await(await f.call('membership?q=I-WAIT',undefined,c)).json();assert.deepEqual(search.items.map(i=>i.id),['pending']);
  assert.equal((await f.call('membership?status=everything',undefined,c)).status,400);
 }finally{f.sql.close()}
});
test('extend free access is bounded, idempotent, audited and never touches grandfathered or other profiles',async()=>{
 const f=fixture();try{
  const start=now()+2*DAY;f.learner('one','trial',start);f.learner('two','trial',start);f.learner('old','legacy',null);const c=await f.login();
  const body={id:'one',days:14,requestId:crypto.randomUUID()};
  assert.equal((await f.call('membership-extend',body,c,'https://other.test')).status,403);
  for(const bad of [{...body,days:100},{...body,days:3},{...body,requestId:'x'},{...body,id:''}])assert.equal((await f.call('membership-extend',bad,c)).status,400);
  assert.equal((await f.call('membership-extend',{...body,id:'old'},c)).status,409);assert.equal(f.sql.prepare("SELECT trial_until t FROM cloud_memberships WHERE learner_id='old'").get().t,null);
  const r=await f.call('membership-extend',body,c),d=await r.json();assert.equal(r.status,200);assert.equal(d.trialUntil,start+14*DAY);
  const again=await(await f.call('membership-extend',body,c)).json();assert.equal(again.repeated,true);assert.equal(f.sql.prepare("SELECT trial_until t FROM cloud_memberships WHERE learner_id='one'").get().t,start+14*DAY,'a retried request is applied once');
  assert.equal(f.sql.prepare("SELECT trial_until t FROM cloud_memberships WHERE learner_id='two'").get().t,start);
  const audit=f.sql.prepare('SELECT * FROM cloud_admin_audit').all();assert.equal(audit.length,1);assert.equal(audit[0].action,'membership-extend');assert.equal(audit[0].detail,'+14 days');assert.equal(audit[0].learner_id,'one');
  // Expired trials restart from today; the total stays within 90 days ahead.
  f.sql.prepare("UPDATE cloud_memberships SET trial_until=? WHERE learner_id='two'").run(now()-30*DAY);
  const restarted=await(await f.call('membership-extend',{id:'two',days:30,requestId:crypto.randomUUID()},c)).json();assert.ok(Math.abs(restarted.trialUntil-(now()+30*DAY))<5);
  for(let i=0;i<2;i++)assert.equal((await f.call('membership-extend',{id:'two',days:30,requestId:crypto.randomUUID()},c)).status,200);
  assert.equal((await f.call('membership-extend',{id:'two',days:7,requestId:crypto.randomUUID()},c)).status,409,'cannot exceed 90 days ahead');
  const report=await(await f.call('membership',undefined,c)).json();assert.equal(report.audit[0].action,'membership-extend');assert.equal(report.audit.length,4);
  f.sql.exec("DELETE FROM cloud_learners WHERE id='one'");assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM cloud_admin_audit WHERE learner_id IS NULL").get().n,1,'deleting a profile unlinks its audit rows');
 }finally{f.sql.close()}
});
test('refresh from PayPal reuses webhook reconciliation, records the result and reports provider failures without changes',async()=>{
 const f=fixture(),original=global.fetch;try{
  f.learner('member','trial',0);f.subscription('I-SUB','member','APPROVAL_PENDING');const c=await f.login();let fail=false;
  global.fetch=async(url,options={})=>{const u=new URL(url);assert.equal(u.origin,'https://api-m.sandbox.paypal.com');if(fail)return new Response('PROVIDER_BODY',{status:500});
   if(u.pathname.endsWith('/oauth2/token'))return Response.json({access_token:'test'});if(u.pathname==='/v1/billing/plans/P-TEST1234')return Response.json(plan);
   if(u.pathname.endsWith('/transactions'))return Response.json({transactions:[{id:'SALE1',status:'COMPLETED',time:new Date(Date.now()-60000).toISOString(),amount_with_breakdown:{gross_amount:{currency_code:'USD',value:'20.00'}}}]});
   if(u.pathname==='/v1/billing/subscriptions/I-SUB')return Response.json({id:'I-SUB',plan_id:'P-TEST1234',custom_id:'member',status:'ACTIVE',quantity:'1',plan_overridden:false});throw Error('Unexpected '+u.pathname);};
  assert.equal((await f.call('membership-refresh',{id:'not-an-id'},c)).status,400);assert.equal((await f.call('membership-refresh',{id:'I-MISSING'},c)).status,404);
  const r=await f.call('membership-refresh',{id:'I-SUB'},c),d=await r.json();assert.equal(r.status,200);assert.equal(d.status,'ACTIVE');assert.ok(d.paidUntil>now()+170*DAY);
  assert.equal(f.sql.prepare("SELECT detail FROM cloud_admin_audit WHERE action='membership-refresh'").get().detail,'APPROVAL_PENDING → ACTIVE');
  fail=true;const failed=await f.call('membership-refresh',{id:'I-SUB'},c);assert.equal(failed.status,503);assert.ok(!(await failed.text()).includes('PROVIDER_BODY'));
  assert.equal(f.sql.prepare("SELECT status FROM cloud_subscriptions WHERE id='I-SUB'").get().status,'ACTIVE');
  global.fetch=async()=>{throw new TypeError('fetch failed');};const offline=await f.call('membership-refresh',{id:'I-SUB'},c);assert.equal(offline.status,503);assert.match((await offline.json()).error,/could not be reached/);
 }finally{global.fetch=original;f.sql.close()}
});
test('membership page is registered in the admin navigation with confirmations for every change',()=>{
 const nav=fs.readFileSync('src/components/admin/adminNavigation.ts','utf8'),page=fs.readFileSync('src/components/admin/AdminMembership.tsx','utf8');
 assert.match(nav,/id:'membership'.*group:'Operations'/);assert.ok(fs.existsSync('src/app/admin/membership/page.tsx'));
 assert.match(page,/membership-extend/);assert.match(page,/membership-refresh/);assert.match(page,/randomUUID/);assert.match(page,/membership-settings/);assert.equal((page.match(/<Dialog /g)||[]).length+(page.match(/<AdminConfirm /g)||[]).length,3,'extend, refresh and the plan payment switch each confirm first');
});
test('the learners table can extend a free trial with the same audited action',()=>{
 const page=fs.readFileSync('src/components/admin/AdminLearners.tsx','utf8');
 assert.match(page,/ExtendDialog/);assert.match(page,/Extend free trial/);
 assert.match(page,/payment\.mode==='legacy'\|\|\(payment\.mode==='trial'&&payment\.paidUntil<=billing\.asOf\)/,'grandfathered profiles, and trial profiles without paid access');
 assert.match(page,/legacy:l\.payment\.mode==='legacy'/);
 assert.match(fs.readFileSync('src/components/admin/AdminMembership.tsx','utf8'),/membership-extend/);
});
test('a grandfathered profile moves to a dated free trial only on an explicit request, once, with an audit row',async()=>{
 const f=fixture();try{
  f.learner('old','legacy',null);f.learner('bare','trial',0);f.sql.exec("DELETE FROM cloud_memberships WHERE learner_id='bare'");const c=await f.login();
  assert.equal((await f.call('membership-extend',{id:'old',days:14,requestId:crypto.randomUUID()},c)).status,409,'plain extend leaves grandfathered access alone');
  assert.equal(f.sql.prepare("SELECT mode FROM cloud_memberships WHERE learner_id='old'").get().mode,'legacy');
  const body={id:'old',days:14,requestId:crypto.randomUUID(),fromLegacy:true};
  const d=await(await f.call('membership-extend',body,c)).json();assert.equal(d.fromLegacy,true);assert.ok(Math.abs(d.trialUntil-(now()+14*DAY))<5);
  const row=f.sql.prepare("SELECT mode,trial_until t FROM cloud_memberships WHERE learner_id='old'").get();assert.equal(row.mode,'trial');assert.equal(row.t,d.trialUntil);
  const again=await(await f.call('membership-extend',body,c)).json();assert.equal(again.repeated,true);assert.equal(f.sql.prepare("SELECT trial_until t FROM cloud_memberships WHERE learner_id='old'").get().t,d.trialUntil);
  // A profile from before billing has no membership row; it is grandfathered too and gets a row.
  const bare=await(await f.call('membership-extend',{id:'bare',days:7,requestId:crypto.randomUUID(),fromLegacy:true},c)).json();assert.ok(Math.abs(bare.trialUntil-(now()+7*DAY))<5);
  assert.equal(f.sql.prepare("SELECT mode FROM cloud_memberships WHERE learner_id='bare'").get().mode,'trial');
  assert.equal((await f.call('membership-extend',{id:'ghost',days:7,requestId:crypto.randomUUID(),fromLegacy:true},c)).status,404);
  const audit=f.sql.prepare("SELECT learner_id,detail FROM cloud_admin_audit ORDER BY at").all();assert.deepEqual(audit.map(a=>a.detail),['grandfathered → trial, 14 days','grandfathered → trial, 7 days']);
 }finally{f.sql.close()}
});
