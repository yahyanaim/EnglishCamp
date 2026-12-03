require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default;
const {receiptType,pruneReceipts}=require('../cloudflare/transfers.ts');
const {eraseLearner}=require('../cloudflare/learnerDeletion.ts');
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

test('bank transfer stays hidden until the owner sets a price and account; settings are validated and audited',async()=>{
 const f=fixture();try{
  const{cookie}=await f.learner();
  let m=await status(f,cookie);assert.equal(m.transfer.ready,false);
  assert.equal((await upload(f,cookie)).status,503,'no price: no upload');
  const c=await owner(f);
  assert.equal((await configure(f,'')).status,401,'owner only');
  assert.equal((await configure(f,c,{rib:'1234'})).status,400,'RIB is 24 digits');
  assert.equal((await configure(f,c,{holder:''})).status,400,'a price needs an account holder');
  assert.equal((await configure(f,c,{priceMad:1.5})).status,400);
  assert.equal((await configure(f,c,{rib:'1818 1021 1112 3456 7890 1234'})).status,200,'spaces in the RIB are accepted');
  m=await status(f,cookie);assert.deepEqual({ready:m.transfer.ready,price:m.transfer.priceMad,rib:m.transfer.rib,months:m.transfer.months},{ready:true,price:200,rib:RIB,months:6});
  assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM cloud_admin_audit WHERE action='membership-transfer'").get().n,1);
  assert.equal((await configure(f,c,{priceMad:0})).status,200);m=await status(f,cookie);assert.equal(m.transfer.ready,false,'price 0 hides it again');
 }finally{f.sql.close();}
});

test('the learner uploads a real receipt once; type comes from the bytes, size and origin are enforced',async()=>{
 const f=fixture();try{
  const{id,cookie}=await f.learner(),c=await owner(f);await configure(f,c);
  assert.equal((await upload(f,cookie,{origin:'https://evil.test'})).status,403);
  assert.equal((await upload(f,cookie,{bytes:Buffer.from('<script>alert(1)</script>'.padEnd(64)),type:'image/png'})).status,415,'a renamed file is refused');
  assert.equal((await upload(f,cookie,{bytes:Buffer.concat([PNG,Buffer.alloc(1_600_000)])})).status,413);
  const r=await upload(f,cookie);assert.equal(r.status,200);const m=await r.json();
  assert.equal(m.transfer.latest.status,'pending');assert.equal(m.transfer.latest.amountMad,200);
  assert.equal((await upload(f,cookie)).status,409,'one receipt waits at a time');
  const row=f.sql.prepare('SELECT learner_id,receipt_mime,receipt_size,reference FROM cloud_transfer_requests').get();
  assert.deepEqual({...row},{learner_id:id,receipt_mime:'image/png',receipt_size:PNG.length,reference:'Sara ref 42'});
  assert.equal(receiptType(new Uint8Array(Buffer.from('%PDF-1.7 xxxxxxx'))),'application/pdf');assert.equal(receiptType(new Uint8Array(Buffer.from('RIFF0000WEBPxxxx'))),'image/webp');assert.equal(receiptType(new Uint8Array([0xff,0xd8,0xff,1,2,3,4,5,6,7,8,9])),'image/jpeg');
 }finally{f.sql.close();}
});

test('approval during the trial adds six months after the trial; the receipt is owner-only and inert; decisions happen once',async()=>{
 const f=fixture();try{
  const{id,cookie}=await f.learner(),c=await owner(f);await configure(f,c);await upload(f,cookie);
  const trial=f.sql.prepare('SELECT trial_until FROM cloud_memberships WHERE learner_id=?').get(id).trial_until;
  const list=await(await admin(f,'membership-transfers',undefined,c)).json();
  assert.equal(list.counts.pending,1);const t=list.items[0];assert.equal(t.receipt,true);assert.equal(t.name,'Synthetic billing learner');
  assert.equal((await admin(f,'membership-transfer-receipt?id='+t.id)).status,401,'receipts are owner-only');
  const file=await admin(f,'membership-transfer-receipt?id='+t.id,undefined,c);
  assert.equal(file.status,200);assert.equal(file.headers.get('content-type'),'image/png');assert.match(file.headers.get('content-security-policy'),/sandbox/);assert.equal(file.headers.get('x-content-type-options'),'nosniff');
  assert.deepEqual(Buffer.from(await file.arrayBuffer()),PNG);
  const settings=await(await admin(f,'settings',undefined,c)).json();assert.equal(settings.transfersPending,1,'the owner is told a receipt waits');
  assert.equal((await admin(f,'membership-transfer-decide',{id:t.id,action:'approve'},c)).status,200);
  const row=f.sql.prepare('SELECT paid_from,paid_until FROM cloud_transfer_requests WHERE id=?').get(t.id);
  assert.equal(row.paid_from,trial,'the free days are kept');
  const months=new Date(trial*1000);months.setUTCMonth(months.getUTCMonth()+6);assert.ok(Math.abs(row.paid_until-months.getTime()/1000)<=3*DAY);
  const m=await status(f,cookie);assert.equal(m.paidUntil,row.paid_until);assert.equal(m.transfer.latest.status,'approved');
  assert.equal((await admin(f,'membership-transfer-decide',{id:t.id,action:'reject',note:'x'},c)).status,409,'a decision cannot be changed by a second click');
  assert.ok(f.sql.prepare("SELECT detail FROM cloud_admin_audit WHERE action='membership-transfer' AND learner_id=?").get(id).detail.startsWith('Bank transfer approved'));
  f.expire(id);f.sql.prepare('UPDATE cloud_memberships SET trial_until=0 WHERE learner_id=?').run(id);
  assert.notEqual((await f.call('/api/pronunciation/assess',{},cookie)).status,402,'paid by transfer passes the access gate');
  const report=await(await admin(f,'membership',undefined,c)).json();assert.equal(report.counts.paid,1);assert.equal(report.items.find(x=>x.id===id).transfer,1);
  assert.equal(report.funnel.find(r=>r.days===30).paid,1);
 }finally{f.sql.close();}
});

test('rejection needs a reason the learner sees; a new receipt can follow; a second approval extends paid time',async()=>{
 const f=fixture();try{
  const{id,cookie}=await f.learner(),c=await owner(f);await configure(f,c);f.expire(id);
  await upload(f,cookie);let t=(await(await admin(f,'membership-transfers',undefined,c)).json()).items[0];
  assert.equal((await admin(f,'membership-transfer-decide',{id:t.id,action:'reject'},c)).status,400);
  assert.equal((await admin(f,'membership-transfer-decide',{id:t.id,action:'reject',note:'Received 150 MAD, not 200 MAD.'},c)).status,200);
  let m=await status(f,cookie);assert.equal(m.transfer.latest.status,'rejected');assert.equal(m.transfer.latest.note,'Received 150 MAD, not 200 MAD.');assert.equal(m.allowed,false);
  assert.equal((await upload(f,cookie)).status,200,'a corrected receipt can be sent');
  t=(await(await admin(f,'membership-transfers',undefined,c)).json()).items[0];
  const before=now();await admin(f,'membership-transfer-decide',{id:t.id,action:'approve'},c);
  const first=f.sql.prepare('SELECT paid_from,paid_until FROM cloud_transfer_requests WHERE id=?').get(t.id);assert.ok(first.paid_from>=before&&first.paid_from<=before+5,'after the trial, access starts at approval');
  await upload(f,cookie);t=(await(await admin(f,'membership-transfers',undefined,c)).json()).items[0];await admin(f,'membership-transfer-decide',{id:t.id,action:'approve'},c);
  const second=f.sql.prepare('SELECT paid_from FROM cloud_transfer_requests WHERE id=?').get(t.id);assert.equal(second.paid_from,first.paid_until,'renewal starts when paid time ends');
  m=await status(f,cookie);assert.ok(m.paidUntil>first.paid_until+150*DAY);
 }finally{f.sql.close();}
});

test('receipts are deleted 90 days after the decision and on profile deletion; the decision record stays anonymous',async()=>{
 const f=fixture();try{
  const{id,cookie}=await f.learner(),c=await owner(f);await configure(f,c);await upload(f,cookie);
  const t=(await(await admin(f,'membership-transfers',undefined,c)).json()).items[0];await admin(f,'membership-transfer-decide',{id:t.id,action:'approve'},c);
  f.sql.prepare('UPDATE cloud_transfer_requests SET decided_at=? WHERE id=?').run(now()-91*DAY,t.id);
  await pruneReceipts(f.env.LEARNERS_DB);assert.equal(f.sql.prepare('SELECT receipt FROM cloud_transfer_requests').get().receipt,null);assert.equal((await admin(f,'membership-transfer-receipt?id='+t.id,undefined,c)).status,404);
  const other=await f.learner('d');await upload(f,other.cookie);
  assert.equal(await eraseLearner(f.env.LEARNERS_DB,other.id),true);
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_transfer_requests WHERE learner_id IS NULL').get().n,0,'an unchecked receipt is removed with the profile');
  assert.equal(await eraseLearner(f.env.LEARNERS_DB,id),true);
  const kept=f.sql.prepare('SELECT learner_id,receipt,reference,status FROM cloud_transfer_requests').get();assert.deepEqual({...kept},{learner_id:null,receipt:null,reference:null,status:'approved'});
 }finally{f.sql.close();}
});

test('learners never see bank transfer while billing is off or on a grandfathered profile',async()=>{
 const f=fixture();try{
  f.env.BILLING_ENABLED='false';const{cookie}=await f.learner();f.env.BILLING_ENABLED='true';
  const c=await owner(f);await configure(f,c);
  const m=await status(f,cookie);assert.equal(m.mode,'legacy');assert.equal(m.transfer,null);
  assert.equal((await upload(f,cookie)).status,409);
 }finally{f.sql.close();}
});
