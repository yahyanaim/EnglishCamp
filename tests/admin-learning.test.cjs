require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default,{ROUTE_LESSONS}=require('../src/data/route-lessons.ts');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 function prepare(q){let v=[];const execute=()=>({meta:{changes:Number(sql.prepare(q).run(...v).changes)}});return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return execute()},execute}}
 const env={LEARNERS_DB:{prepare,async batch(s){sql.exec('BEGIN');try{const r=s.map(x=>x.execute());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}},INVITATION_REQUIRED:'true',INVITATION_ADMIN_HASH:hash('k'),ASSETS:{fetch:async()=>new Response('EnglishCamp')}};
 const call=(path,body,cookie='',origin='https://camp.test')=>worker.fetch(new Request('https://camp.test/api/invitations/admin/'+path,{method:body?'POST':'GET',headers:{origin,cookie,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 function bank(id,words){sql.prepare('INSERT INTO cloud_learners(id,name,fruit,recovery_hash,created_at) VALUES(?,?,?,?,?)').run(id,'L '+id,'apple','r-'+id,new Date().toISOString());
  const now=new Date().toISOString(),w=Object.fromEntries(words.map(([de,mastery,category='general'],i)=>[id+i,{de,en:'',category,notes:'PRIVATE NOTE '+id,example:'PRIVATE EXAMPLE',addedAt:now,updatedAt:now,timesReviewed:1,lastReview:now,mastery}]));
  sql.prepare('INSERT INTO cloud_vocabulary(learner_id,vocabulary_json,revision,updated_at) VALUES(?,?,1,?)').run(id,JSON.stringify({words:w,removed:{}}),now);}
 return{sql,env,call,bank,login:async()=>(await call('login',{password:'k'})).headers.get('set-cookie').split(';')[0]};
}
test('vocabulary analytics are owner-only aggregates: no notes, and no word that only one learner saved',async()=>{
 const f=fixture();try{
  f.bank('a',[['Resilient',3,'reading'],['Thrive',1],['secretword',0]]);f.bank('b',[['resilient',2],['thrive',0,'reading']]);f.bank('c',[['Resilient ',1]]);f.bank('d',[]);
  assert.equal((await f.call('vocabulary-report')).status,401);
  const r=await(await f.call('vocabulary-report',undefined,await f.login())).json();
  assert.equal(r.totals.learners,3);assert.equal(r.totals.profiles,4);assert.equal(r.totals.words,6);assert.equal(r.totals.added7,6);assert.equal(r.totals.reviewed7,6);
  assert.deepEqual(r.mastery.map(m=>m.value),[2,2,1,1]);
  assert.deepEqual(r.topWords,[{word:'Resilient',learners:3},{word:'Thrive',learners:2}]);
  const text=JSON.stringify(r);for(const p of ['PRIVATE','secretword','r-a'])assert.ok(!text.includes(p),p);
 }finally{f.sql.close()}
});
test('route-lesson review queue lists all lessons, validates input, requires a note for fixes and is audited',async()=>{
 const f=fixture();try{
  const c=await f.login(),id=ROUTE_LESSONS[0].id;
  let r=await(await f.call('route-reviews',undefined,c)).json();assert.equal(r.lessons.length,ROUTE_LESSONS.length);assert.equal(r.counts.unreviewed,ROUTE_LESSONS.length);
  assert.equal((await f.call('route-review',{id:'not-a-lesson',status:'approved'},c)).status,404);
  assert.equal((await f.call('route-review',{id,status:'published'},c)).status,400);
  assert.equal((await f.call('route-review',{id,status:'needs-fix',note:'  '},c)).status,400);
  assert.equal((await f.call('route-review',{id,status:'approved',note:'x'.repeat(1001)},c)).status,400);
  assert.equal((await f.call('route-review',{id,status:'approved'},c,'https://other.test')).status,403);
  assert.equal((await f.call('route-review',{id,status:'needs-fix',note:'Item 3 has two answers.'},c)).status,200);
  assert.equal((await f.call('route-review',{id:ROUTE_LESSONS[1].id,status:'approved'},c)).status,200);
  r=await(await f.call('route-reviews',undefined,c)).json();assert.deepEqual(r.counts,{total:ROUTE_LESSONS.length,unreviewed:ROUTE_LESSONS.length-2,approved:1,needsFix:1});
  assert.equal(r.lessons[0].note,'Item 3 has two answers.');
  assert.equal((await f.call('route-review',{id,status:'unreviewed'},c)).status,200);assert.equal(f.sql.prepare('SELECT COUNT(*) n FROM learning_route_reviews').get().n,1);
  assert.deepEqual(f.sql.prepare("SELECT detail FROM cloud_admin_audit WHERE action='route-review' ORDER BY id").all().map(a=>a.detail),[`${id}: needs-fix`,`${ROUTE_LESSONS[1].id}: approved`,`${id}: unreviewed`]);
 }finally{f.sql.close()}
});
test('both pages are registered under Learning',()=>{
 const nav=fs.readFileSync('src/components/admin/adminNavigation.ts','utf8');
 assert.match(nav,/id:'vocabulary'.*group:'Learning'/);assert.match(nav,/id:'review'.*group:'Learning'/);
 for(const p of ['vocabulary','review'])assert.ok(fs.existsSync(`src/app/admin/${p}/page.tsx`));
});
test('bulk approval is validated and audited per lesson; Needs fix pauses a lesson for learners through a public, note-free status',async()=>{
 const f=fixture();try{
  const c=await f.login(),[a,b,x]=ROUTE_LESSONS.map(l=>l.id);
  for(const bad of [{ids:[]},{ids:[a,a]},{ids:[a,'nope']},{ids:'x'}])assert.equal((await f.call('route-review-bulk',bad,c)).status,400,JSON.stringify(bad));
  assert.equal((await f.call('route-review-bulk',{ids:[a,b]},c,'https://other.test')).status,403);
  await f.call('route-review',{id:a,status:'needs-fix',note:'Keep this note'},c);
  assert.equal((await f.call('route-review-bulk',{ids:[a,b]},c)).status,200);
  const r=await(await f.call('route-reviews',undefined,c)).json(),byId=Object.fromEntries(r.lessons.map(l=>[l.id,l]));
  assert.equal(byId[a].status,'approved');assert.equal(byId[a].note,'Keep this note','notes are kept');assert.equal(byId[b].status,'approved');
  assert.equal(f.sql.prepare("SELECT COUNT(*) n FROM cloud_admin_audit WHERE detail LIKE '%: approved'").get().n,2);
  const open={...f.env,INVITATION_REQUIRED:'false'},status=()=>worker.fetch(new Request('https://camp.test/api/content/route-status'),open);
  assert.equal((await worker.fetch(new Request('https://camp.test/api/content/route-status'),f.env)).status,401,'learners only, like the catalogue');
  assert.deepEqual((await(await status()).json()).paused,[]);
  await f.call('route-review',{id:x,status:'needs-fix',note:'PRIVATE owner note'},c);
  const res=await status(),body=await res.text();assert.equal(res.status,200);assert.deepEqual(JSON.parse(body).paused,[x]);
  assert.ok(!body.includes('PRIVATE'),'notes never leave the admin');assert.match(res.headers.get('cache-control'),/max-age=60/);
  assert.equal((await worker.fetch(new Request('https://camp.test/api/content/route-status',{method:'POST',headers:{origin:'https://camp.test'}}),open)).status,405);
  const view=fs.readFileSync('src/components/placement/RouteLessonView.tsx','utf8');assert.match(view,/useRouteLessonPaused\(lesson\.id\)/);assert.match(view,/This lesson is being updated/);
 }finally{f.sql.close()}
});
