require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default,{aiAllowance}=require('../cloudflare/aiShared.ts');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),day=()=>(Math.floor(Date.now()/1000/86400)+1)*86400;
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 function prepare(q){let v=[];const execute=()=>({meta:{changes:Number(sql.prepare(q).run(...v).changes)}});return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return execute()},execute}}
 const env={LEARNERS_DB:{prepare,async batch(s){sql.exec('BEGIN');try{const r=s.map(x=>x.execute());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}},INVITATION_REQUIRED:'true',INVITATION_ADMIN_HASH:hash('test-admin-key'),ASSETS:{fetch:async()=>new Response('EnglishCamp')}};
 const call=(path,body,cookie='',origin='https://camp.test')=>worker.fetch(new Request('https://camp.test/api/invitations/admin/'+path,{method:body?'POST':'GET',headers:{origin,cookie,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 const login=async()=>(await call('login',{password:'test-admin-key'})).headers.get('set-cookie').split(';')[0];
 function learner(id){sql.prepare('INSERT INTO cloud_learners(id,name,fruit,recovery_hash,created_at) VALUES(?,?,?,?,?)').run(id,'Learner '+id,'apple','recovery-'+id,new Date().toISOString());}
 const bucket=(raw,used,expires=day())=>sql.prepare('INSERT INTO cloud_ai_limits(bucket,used,expires_at) VALUES(?,?,?)').run(hash(raw),used,expires);
 return{sql,env,call,login,learner,bucket};
}
const byKey=d=>Object.fromEntries(d.limits.map(l=>[l.key,l]));
test('usage report is owner-only, reads today’s counters without consuming them and shows where each limit comes from',async()=>{
 const f=fixture();try{
  f.learner('one');f.learner('two');f.learner('idle');const d=day();
  f.bucket(`coach:learner:one:${d}`,7);f.bucket(`speech:learner:one:${d}`,12000);f.bucket(`pronunciation:learner:two:${d}`,1);f.bucket(`coach:global:86400:${d}`,9);f.bucket(`coach:learner:one:${d-86400}`,99,d-86400);
  f.env.AI_COACH_DAILY_GLOBAL='300';
  assert.equal((await f.call('usage')).status,401);
  const c=await f.login(),before=JSON.stringify(f.sql.prepare('SELECT * FROM cloud_ai_limits ORDER BY bucket').all()),r=await(await f.call('usage',undefined,c)).json();
  assert.equal(JSON.stringify(f.sql.prepare('SELECT * FROM cloud_ai_limits ORDER BY bucket').all()),before,'reading changes no counters');
  const l=byKey(r);assert.equal(l.coachDailyPerLearner.value,20);assert.equal(l.coachDailyPerLearner.source,'default');assert.equal(l.coachDailyGlobal.value,300);assert.equal(l.coachDailyGlobal.source,'worker');assert.equal(l.speechDailyChars.value,30000);
  assert.equal(r.site.coach,9);assert.equal(r.site.speechChars,12000);assert.equal(r.site.activeLearners,2);
  assert.deepEqual(r.items.map(i=>i.id).sort(),['one','two']);assert.equal(r.items.find(i=>i.id==='one').usage.coach,7,'yesterday is not counted');
  assert.ok(!JSON.stringify(r).includes('recovery-'));
 }finally{f.sql.close()}
});
test('saved limits are bounded, audited, override Worker variables at once and can return to the default',async()=>{
 const f=fixture();try{
  const c=await f.login(),db=f.env.LEARNERS_DB;
  assert.equal((await aiAllowance(db,'coach','x',f.env)).limit,20);
  for(const bad of [{coachDailyPerLearner:0},{coachDailyPerLearner:101},{coachDailyGlobal:5000},{speechDailyChars:2.5},{unknown:3},{pronunciationDailyPerLearner:'5'}]){const r=await f.call('usage-limits',{values:bad},c);assert.equal(r.status,400,JSON.stringify(bad));}
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_usage_settings').get().n,0,'a rejected request saves nothing');
  assert.equal((await f.call('usage-limits',{values:{coachDailyPerLearner:5,speechDailyChars:10000}},c,'https://other.test')).status,403);
  assert.equal((await f.call('usage-limits',{values:{coachDailyPerLearner:5,speechDailyChars:10000}},c)).status,200);
  assert.equal((await aiAllowance(db,'coach','x',f.env)).limit,5,'the saved value applies to learners immediately in this isolate');
  const r=byKey(await(await f.call('usage',undefined,c)).json());assert.equal(r.coachDailyPerLearner.source,'saved');assert.equal(r.speechDailyChars.value,10000);assert.equal(r.speechDailyChars.workerValue,30000);
  f.env.AI_COACH_DAILY_PER_LEARNER='50';assert.equal((await aiAllowance(db,'coach','x',f.env)).limit,5,'saved values win over Worker variables');
  assert.equal((await f.call('usage-limits',{values:{coachDailyPerLearner:null}},c)).status,200);assert.equal((await aiAllowance(db,'coach','x',f.env)).limit,50);
  const audit=f.sql.prepare("SELECT detail FROM cloud_admin_audit WHERE action='usage-limit' ORDER BY id").all().map(a=>a.detail);
  assert.deepEqual(audit,['coachDailyPerLearner: 20 → 5','speechDailyChars: 30000 → 10000','coachDailyPerLearner: 5 → default']);
 }finally{f.sql.close()}
});
test('reset today clears only that learner’s daily allowances and is audited',async()=>{
 const f=fixture();try{
  f.learner('one');f.learner('two');const d=day();f.bucket(`coach:learner:one:${d}`,20);f.bucket(`speech:learner:one:${d}`,30000);f.bucket(`coach:learner:two:${d}`,20);f.bucket(`coach:global:86400:${d}`,40);
  const c=await f.login();assert.equal((await f.call('usage-reset',{id:'missing'},c)).status,404);
  const r=await(await f.call('usage-reset',{id:'one'},c)).json();assert.equal(r.cleared,2);
  assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM cloud_ai_limits').get().n,2,'the other learner and the site total are kept');
  assert.equal((await aiAllowance(f.env.LEARNERS_DB,'coach','one',f.env)).used,0);assert.equal((await aiAllowance(f.env.LEARNERS_DB,'coach','two',f.env)).used,20);
  assert.equal(f.sql.prepare("SELECT learner_id FROM cloud_admin_audit WHERE action='usage-reset'").get().learner_id,'one');
 }finally{f.sql.close()}
});
test('usage page is registered under Operations with confirmations for every change',()=>{
 const nav=fs.readFileSync('src/components/admin/adminNavigation.ts','utf8'),page=fs.readFileSync('src/components/admin/AdminUsage.tsx','utf8');
 assert.match(nav,/id:'usage'.*group:'Operations'/);assert.ok(fs.existsSync('src/app/admin/usage/page.tsx'));
 assert.match(page,/usage-limits/);assert.match(page,/usage-reset/);assert.equal((page.match(/<AdminConfirm /g)||[]).length,2);
});
