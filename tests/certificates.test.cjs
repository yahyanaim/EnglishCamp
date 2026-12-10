require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default;
const data=require('../src/data/placement/cefr.ts'),{CEFR_LEVELS:LEVELS,CEFR_QUESTIONS:Q,CEFR_LISTENING:L,CEFR_TEST_VERSION:VERSION}=data;
const c=require('../src/lib/cefrPlacement.ts'),{SPEAKING_ASSESSMENT_VERSION:SV,SPEAKING_DIMENSIONS:SD}=require('../src/lib/speakingAssessment.ts');
const {assessmentFingerprint}=require('../src/lib/assessmentReceipt.ts');
const {publicAccessPath}=require('../cloudflare/access.ts');
const {eraseLearner}=require('../cloudflare/learnerDeletion.ts');
const {issuePlacementCertificate,learnerCertificates}=require('../cloudflare/certificates.ts');
const DAY=86400,now=()=>Math.floor(Date.now()/1000);
const score=(dimensions,n)=>Object.fromEntries(dimensions.map(k=>[k,{score:n,evidence:'A specific observation grounded in the actual response.'}]));
const speech=(task,n)=>({status:'assessed',recorded:true,assessment:{version:SV,provider:'OpenAI',model:'gpt-audio-1.5',assessedAt:'2026-11-04T10:00:00Z',taskId:task.id,audioHash:'a'.repeat(64),transcript:'A clear recorded response with evidence relevant to the chosen task.',taskAchievement:3,dimensions:score(SD,n),strengths:['A clear main message.'],nextSteps:['Develop the explanation with a contrasting example.']}});
const writing=(task,n)=>{const text='This is an original written response used only by an isolated automated test.';return {status:'assessed',text,assessment:{version:c.WRITING_ASSESSMENT_VERSION,provider:'OpenAI',model:'gpt-audio-1.5',assessedAt:'2026-11-04T10:00:00Z',taskId:task.id,textHash:crypto.createHash('sha256').update(text).digest('hex'),taskAchievement:3,dimensions:score(c.WRITING_DIMENSIONS,n),strengths:['A clear argument.'],nextSteps:['Qualify the claim with a limitation.']}};};
function result(band=6){const level=LEVELS[Math.max(0,band-1)],answers=Object.fromEntries(Q.map(q=>[q.id,LEVELS.indexOf(q.level)<band?q.answer:-1])),listening=Object.fromEntries(L.map(q=>[q.id,LEVELS.indexOf(q.level)<band?q.answer:-1]));return {id:'cefr-result-qa',version:VERSION,completedAt:'2026-11-04T10:00:00Z',answers,listening,taskLevel:level,speaking:Object.fromEntries(c.cefrSpeakingTasks(level).map(t=>[t.id,speech(t,band)])),writing:Object.fromEntries(c.cefrWritingTasks(level).map(t=>[t.id,writing(t,band)]))};}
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

const learnerCall=(f,who,path,body)=>worker.fetch(new Request('https://camp.test'+path,{method:body?'POST':'GET',headers:{origin:'https://camp.test',cookie:who.cookie,'X-EnglishCamp-Learner':who.id,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),f.env);
const admin=(f,path,body,cookie='')=>worker.fetch(new Request('https://camp.test/api/invitations/admin/'+path,{method:body?'POST':'GET',headers:{origin:'https://camp.test',cookie,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),f.env);
// Issuing over HTTP opens with the final test (step 8); the shared issuing core is tested directly.
async function issue(f,who,body){try{const r=await issuePlacementCertificate(f.env.LEARNERS_DB,who.id,body);return{status:r.existing?200:201,json:async()=>({...r,certificates:await learnerCertificates(f.env.LEARNERS_DB,who.id)})};}catch(e){if(e.status)return{status:e.status,json:async()=>({error:e.message})};if(/completed CEFR/.test(e.message))return{status:400,json:async()=>({})};throw e;}}
const owner=async f=>(await admin(f,'login',{password:'test-admin-key'})).headers.get('set-cookie').split(';')[0];
async function receipts(f,who,r){for(const item of [...Object.values(r.writing),...Object.values(r.speaking)])if(item.status==='assessed')f.sql.prepare('INSERT INTO cloud_assessment_receipts VALUES(?,?,unixepoch())').run(who.id,await assessmentFingerprint(item.assessment));}

test('no finished test, no certificate; a finished test gets one ID per result, re-graded on the server',async()=>{
 const f=fixture();try{
  const who=await f.learner(),r=result(3);
  assert.equal((await issue(f,who,{})).status,400);
  const unfinished={...r,answers:{}};assert.equal((await issue(f,who,{result:unfinished})).status,400,'an unfinished test gets no certificate');
  assert.equal((await issue(f,who,{result:{...r,version:'old-test'}})).status,400);
  await receipts(f,who,r);
  const first=await issue(f,who,{result:r});assert.equal(first.status,201);const a=await first.json();
  assert.match(a.id,/^[A-HJ-NP-Z2-9]{16}$/);assert.equal(a.certificates[0].level,'B1');assert.equal(a.certificates[0].levelName,'Intermediate');assert.equal(a.certificates[0].name,'Synthetic billing learner');
  const again=await(await issue(f,who,{result:r})).json();assert.equal(again.id,a.id,'the same result returns the same certificate');
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_certificates').get().n,1);
 }finally{f.sql.close();}
});

test('a tampered score is corrected by the server; productive scores need a receipt from the assessment endpoint',async()=>{
 const f=fixture();try{
  const who=await f.learner(),r=result(2);
  // Claim C2 reading by rewriting answers is impossible without the key, so tamper with the productive scores instead.
  const forged=JSON.parse(JSON.stringify(r));for(const item of [...Object.values(forged.writing),...Object.values(forged.speaking)])for(const d of Object.values(item.assessment.dimensions))d.score=6;
  const d=await(await issue(f,who,{result:{...forged,id:'cefr-forged-1'}})).json();
  const cert=d.certificates.find(c=>c.id===d.id);assert.equal(cert.skills.writing.level,null,'writing without a receipt is not assessed');assert.equal(cert.skills.speaking.level,null);assert.equal(cert.skills.reading.level,'A2');
  // The client-side level label is never read: the stored level comes from the answers.
  await receipts(f,who,r);
  const real=await(await issue(f,who,{result:{...r,id:'cefr-real-1',level:'C2',report:{level:'C2'}}})).json();
  const c2=real.certificates.find(c=>c.id===real.id);assert.equal(c2.level,'A2');assert.equal(c2.skills.writing.level,'A2','a receipted assessment counts');
 }finally{f.sql.close();}
});

test('the public check shows name, level, date and status only; revoked shows revoked; the page and API are public',async()=>{
 const f=fixture();try{
  const who=await f.learner(),r=result(4);await receipts(f,who,r);
  const {id}=await(await issue(f,who,{result:r})).json();
  const pub=await worker.fetch(new Request('https://camp.test/api/certificates/'+id),f.env);assert.equal(pub.status,200);
  const body=await pub.json();assert.deepEqual(Object.keys(body).sort(),['id','issuedAt','kind','level','levelName','name','status']);assert.equal(body.status,'valid');assert.equal(body.level,'B2');
  assert.equal((await worker.fetch(new Request('https://camp.test/api/certificates/NOTANID'),f.env)).status,404);
  assert.equal((await worker.fetch(new Request('https://camp.test/api/certificates/ABCDEFGHJKLMNPQR'),f.env)).status,404);
  assert.ok(publicAccessPath('/certificate/'+id));assert.ok(publicAccessPath('/api/certificates/'+id));assert.ok(!publicAccessPath('/api/learners/certificate'));
  const c=await owner(f);
  assert.equal((await admin(f,'certificate-revoke',{id,reason:'Test'},'')).status,401,'owner only');
  assert.equal((await admin(f,'certificate-revoke',{id},c)).status,400,'a reason is required');
  assert.equal((await admin(f,'certificate-revoke',{id,reason:'Taken by someone else.'},c)).status,200);
  assert.equal((await admin(f,'certificate-revoke',{id,reason:'again'},c)).status,409);
  assert.equal((await(await worker.fetch(new Request('https://camp.test/api/certificates/'+id),f.env)).json()).status,'revoked');
  assert.ok(f.sql.prepare("SELECT detail FROM cloud_admin_audit WHERE action='certificate-revoke'").get().detail.includes(id));
 }finally{f.sql.close();}
});

test('the owner can search certificates by ID or name, filter by kind and status, and see them in the learner panel',async()=>{
 const f=fixture();try{
  const a=await f.learner('a'),b=await f.learner('b');for(const [who,band,rid] of [[a,2,'r-aaaaaa'],[b,5,'r-bbbbbb']]){const r={...result(band),id:rid};await receipts(f,who,r);await issue(f,who,{result:r});}
  f.sql.prepare("UPDATE cloud_learners SET name='Sara Amrani' WHERE id=?").run(b.id);f.sql.prepare("UPDATE cloud_certificates SET name_on_certificate='Sara Amrani' WHERE learner_id=?").run(b.id);
  const c=await owner(f),list=async q=>(await admin(f,'certificates?'+q,undefined,c)).json();
  let d=await list('');assert.equal(d.total,2);assert.equal(d.counts.placement,2);
  d=await list('q=amrani');assert.equal(d.total,1);assert.equal(d.items[0].level,'C1');assert.ok(d.items[0].number>0);
  const id=d.items[0].id;d=await list('q='+id.toLowerCase().replace(/(.{4})/g,'$1 '));assert.equal(d.total,1,'ID search ignores spaces and case');
  d=await list('kind=achievement');assert.equal(d.total,0);d=await list('status=revoked');assert.equal(d.total,0);
  assert.equal((await admin(f,'certificates?kind=bad',undefined,c)).status,400);
  const detail=await(await admin(f,'detail?id='+encodeURIComponent(b.id),undefined,c)).json();assert.equal(detail.learner.certificates[0].id,id);
  assert.equal(await eraseLearner(f.env.LEARNERS_DB,b.id),true);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_certificates').get().n,1,'certificates are deleted with the profile');
 }finally{f.sql.close();}
});

test('the first CEFR test keeps its browser certificate: the issuing endpoint is closed until the final test',async()=>{
 const f=fixture();try{const who=await f.learner();const r=await learnerCall(f,who,'/api/learners/certificate',{result:result(3)});assert.equal(r.status,404);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_certificates').get().n,0);
  const list=await(await learnerCall(f,who,'/api/learners/certificate')).json();assert.deepEqual(list.certificates,[]);}finally{f.sql.close();}
});

test('a successful assessment records a fingerprint only: no text, audio or feedback',async()=>{
 const {placementWithLimits}=require('../cloudflare/placementLimits.ts');
 const f=fixture();try{
  const who=await f.learner(),task=c.cefrWritingTasks('B1')[0],assessment=result(3).writing[task.id].assessment;
  const res=await placementWithLimits(new Request('https://camp.test/api/placement/writing',{method:'POST',headers:{origin:'https://camp.test',cookie:who.cookie}}),f.env,'placement-writing',async()=>Response.json({assessment}));
  assert.equal(res.status,200);const rows=f.sql.prepare('SELECT * FROM cloud_assessment_receipts').all();
  assert.equal(rows.length,1);assert.equal(rows[0].fingerprint,await assessmentFingerprint(assessment));assert.equal(Object.keys(rows[0]).length,3);
 }finally{f.sql.close();}
});

test('M10: share panel links, share counts per platform, privacy switch and link previews',async()=>{
 const f=fixture();try{
  const who=await f.learner(),r=result(3);await receipts(f,who,r);
  const {id}=await(await issue(f,who,{result:r})).json();
  const share=(platform,origin='https://camp.test')=>worker.fetch(new Request(`https://camp.test/api/certificates/${id}/share`,{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({platform})}),f.env);
  assert.ok(publicAccessPath(`/api/certificates/${id}/share`));assert.ok(publicAccessPath('/media/certificates/level-B1.png'));assert.ok(!publicAccessPath('/media/certificates/level-Z9.png'));
  for(const p of ['linkedin-profile','linkedin','x','whatsapp','whatsapp'])assert.equal((await share(p)).status,200);
  assert.equal((await share('myspace')).status,400,'unknown platform');assert.equal((await share('x','https://evil.test')).status,403,'from the page only');
  const rows=f.sql.prepare('SELECT platform,count FROM cloud_certificate_shares WHERE certificate_id=? ORDER BY platform').all(id).map(x=>({...x}));
  assert.deepEqual(rows,[{platform:'linkedin',count:1},{platform:'linkedin-profile',count:1},{platform:'whatsapp',count:2},{platform:'x',count:1}]);
  assert.deepEqual(Object.keys(f.sql.prepare('SELECT * FROM cloud_certificate_shares LIMIT 1').get()).sort(),['certificate_id','count','platform'],'numbers only');
  // The owner reads share counts by platform and per certificate.
  const c=await owner(f),rep=await(await admin(f,'certificates',undefined,c)).json();
  assert.deepEqual(rep.shares,[{platform:'linkedin',count:1},{platform:'linkedin-profile',count:1},{platform:'whatsapp',count:2},{platform:'x',count:1}]);assert.equal(rep.items[0].shares,5);
  // Link preview: the Worker adds the level image and "<name> reached B1 English" to the verify page.
  const env={...f.env,ASSETS:{fetch:async()=>new Response('<html><head><title>Certificate | EnglishCamp</title></head><body></body></html>',{headers:{'content-type':'text/html; charset=utf-8'}})}};
  const page=await(await worker.fetch(new Request('https://camp.test/certificate/'+id),env)).text();
  const name=f.sql.prepare('SELECT name_on_certificate n FROM cloud_certificates WHERE id=?').get(id).n;
  assert.ok(page.includes(`<meta property="og:title" content="${name} reached B1 English">`),page);
  assert.ok(page.includes('<meta property="og:image" content="https://camp.test/media/certificates/level-B1.png">'));assert.ok(page.includes('summary_large_image'));
  // Private: the API and the preview show no name, and nothing can be shared.
  const put=await worker.fetch(new Request('https://camp.test/api/learners/certificate',{method:'PUT',headers:{origin:'https://camp.test',cookie:who.cookie,'X-EnglishCamp-Learner':who.id,'Content-Type':'application/json'},body:JSON.stringify({id,public:false})}),f.env);
  assert.equal(put.status,200,await put.clone().text());
  const hidden=await(await worker.fetch(new Request('https://camp.test/api/certificates/'+id),f.env)).json();assert.deepEqual(Object.keys(hidden).sort(),['id','private','status']);
  const privatePage=await(await worker.fetch(new Request('https://camp.test/certificate/'+id),env)).text();assert.ok(!privatePage.includes(name));assert.ok(privatePage.includes('content="EnglishCamp certificate"'));
  assert.equal((await share('x')).status,404,'a private certificate is not shared');
  const other=await f.learner('d');
  assert.equal((await worker.fetch(new Request('https://camp.test/api/learners/certificate',{method:'PUT',headers:{origin:'https://camp.test',cookie:other.cookie,'X-EnglishCamp-Learner':other.id,'Content-Type':'application/json'},body:JSON.stringify({id,public:true})}),f.env)).status,404,'only the owner');
 }finally{f.sql.close();}
});

test('M10: LinkedIn Add to Profile and post links carry the name, issuer, date, URL, ID and the ready line',()=>{
 const {linkedInProfileUrl,shareLinks,shareLine}=require('../src/components/certificate/CertificateShare.tsx');
 const u=new URL(linkedInProfileUrl({id:'ABCD2345EFGH6789',level:'B1',issuedAt:Date.UTC(2027,5,12)/1000},'https://camp.test/certificate/ABCD2345EFGH6789'));
 assert.equal(u.origin+u.pathname,'https://www.linkedin.com/profile/add');
 assert.deepEqual(Object.fromEntries(u.searchParams),{startTask:'CERTIFICATION_NAME',name:'English — Level B1',organizationName:'EnglishCamp',issueYear:'2027',issueMonth:'6',certUrl:'https://camp.test/certificate/ABCD2345EFGH6789',certId:'ABCD2345EFGH6789'});
 assert.equal(shareLine('B1'),'I reached B1 in English with EnglishCamp');
 const l=shareLinks('B1','https://camp.test/certificate/X');
 assert.ok(l.x.includes(encodeURIComponent('I reached B1 in English with EnglishCamp')));assert.ok(l.whatsapp.startsWith('https://wa.me/?text='));
 assert.equal(new URL(l.linkedin).searchParams.get('url'),'https://camp.test/certificate/X');assert.equal(new URL(l.facebook).searchParams.get('u'),'https://camp.test/certificate/X');
 for(const lv of ['A1','A2','B1','B2','C1','C2']){const png=fs.readFileSync(`public/media/certificates/level-${lv}.png`);assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);}
 const img=fs.readFileSync('src/lib/certificateImage.ts','utf8');assert.ok(!/CEFR/.test(img),'no framework wording on the images');assert.match(img,/W = kind === 'full' \? 2000 : 1200, H = kind === 'full' \? 1414 : 630/);
});

