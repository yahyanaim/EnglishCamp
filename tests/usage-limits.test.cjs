require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{DatabaseSync}=require('node:sqlite');
const {consumeUsage,refundUsage,BURST_LIMITS,placementDailyGlobal}=require('../cloudflare/usageLimits.ts');
const {aiQuota}=require('../cloudflare/aiShared.ts');
const {placementWithLimits}=require('../cloudflare/placementLimits.ts');
const {speechWithQuota}=require('../cloudflare/speechQuota.ts');

function database(){
 const sql=new DatabaseSync(':memory:');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 const prepare=q=>{let v=[];return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return{meta:{changes:Number(sql.prepare(q).run(...v).changes)}}}}};
 return{sql,db:{prepare,batch:async()=>[]}};
}
const req=(path,ip,body={text:'Hello there.'},extra={})=>new Request('https://camp.test'+path,{method:'POST',headers:{origin:'https://camp.test','Content-Type':'application/json','CF-Connecting-IP':ip,...extra},body:JSON.stringify(body)});

test('usage windows are all-or-nothing and store only hashed buckets',async()=>{
 const {sql,db}=database(),w=[{scope:'learner',seconds:60,limit:2},{scope:'ip',seconds:60,limit:3}];
 await consumeUsage(db,'coach',w,{learnerId:'L1',ip:'1.1.1.1'});await consumeUsage(db,'coach',w,{learnerId:'L1',ip:'1.1.1.1'});
 await assert.rejects(consumeUsage(db,'coach',w,{learnerId:'L1',ip:'1.1.1.1'}),e=>e.status===429);
 const rows=sql.prepare('SELECT bucket,used FROM cloud_ai_limits').all();
 assert.ok(rows.every(r=>/^[0-9a-f]{64}$/.test(r.bucket)),'no raw learner id or IP is stored');
 assert.deepEqual(rows.map(r=>r.used).sort(),[2,2],'the refused call gave back the IP use it took');
 const taken=await consumeUsage(db,'coach',w,{learnerId:'L2',ip:'1.1.1.1'});await refundUsage(db,taken);
 assert.deepEqual(sql.prepare('SELECT used FROM cloud_ai_limits').all().map(r=>r.used).sort(),[0,2,2]);
});

test('the coach and pronunciation cap one learner per minute even across many IP addresses',async()=>{
 const {db}=database();
 for(let i=0;i<4;i++)await aiQuota(req('/api/coach','10.0.0.'+i),db,'coach','learner-a');
 await assert.rejects(aiQuota(req('/api/coach','10.0.0.9'),db,'coach','learner-a'),e=>e.status===429&&/very quickly/.test(e.message));
 await aiQuota(req('/api/coach','10.0.0.9'),db,'coach','learner-b');
 assert.deepEqual(BURST_LIMITS.coach.map(w=>[w.seconds,w.limit]),[[60,4],[3600,15]]);
 assert.deepEqual(BURST_LIMITS.pronunciation.map(w=>[w.seconds,w.limit]),[[60,2],[3600,6]]);
});

test('natural audio is limited per IP and per learner per minute before the provider is called',async()=>{
 const {db}=database();let calls=0;const fetcher=async()=>{calls++;return new Response('x');};
 const env={LEARNERS_DB:db,INVITATION_REQUIRED:'false'};
 let last;for(let i=0;i<121;i++)last=await speechWithQuota(req('/api/speech','203.0.113.5'),env,fetcher);
 assert.equal(last.status,429);assert.equal((await last.json()).code,'speech_rate');
 assert.notEqual((await speechWithQuota(req('/api/speech','203.0.113.6'),env,fetcher)).status,429,'another address is not affected');
});

test('placement assessments have durable limits, refund failed attempts and keep a site-wide daily cap',async()=>{
 const {db}=database(),env={LEARNERS_DB:db,INVITATION_REQUIRED:'false'};let ok=true;const handler=async()=>ok?Response.json({assessment:{}}):Response.json({error:'x'},{status:502});
 ok=false;for(let i=0;i<12;i++)assert.equal((await placementWithLimits(req('/api/placement/writing','198.51.100.1'),env,'placement-writing',handler)).status,502,'failed assessments do not use the allowance');
 ok=true;for(let i=0;i<10;i++)assert.equal((await placementWithLimits(req('/api/placement/writing','198.51.100.1'),env,'placement-writing',handler)).status,200);
 const r=await placementWithLimits(req('/api/placement/writing','198.51.100.1'),env,'placement-writing',handler);assert.equal(r.status,429);assert.match((await r.json()).error,/writing assessment limit/);
 assert.equal((await placementWithLimits(req('/api/placement/speaking','198.51.100.1'),env,'placement-speaking',handler)).status,200,'speaking and writing are counted separately');
 assert.equal((await placementWithLimits(new Request('https://camp.test/api/placement/writing',{method:'POST',headers:{origin:'https://evil.test'}}),env,'placement-writing',handler)).status,403);
 assert.equal(placementDailyGlobal({}),100);assert.equal(placementDailyGlobal({PLACEMENT_AI_DAILY_GLOBAL:'40'}),40);assert.equal(placementDailyGlobal({PLACEMENT_AI_DAILY_GLOBAL:'5'}),100);
});

test('the worker routes placement POSTs through the durable limits',()=>{
 const w=fs.readFileSync('cloudflare/worker.ts','utf8');assert.match(w,/placementWithLimits\(request, env/);
});
