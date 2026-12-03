require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default,hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function fixture(){
 const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 function prepare(q){let v=[];return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return{meta:{changes:Number(sql.prepare(q).run(...v).changes)}}}}}
 const env={LEARNERS_DB:{prepare,async batch(s){return Promise.all(s.map(x=>x.run()))}},INVITATION_REQUIRED:'true',INVITATION_ADMIN_HASH:hash('k'),ASSETS:{fetch:async()=>new Response('EnglishCamp')}};
 const call=(path,body,cookie='')=>worker.fetch(new Request('https://camp.test/api/invitations/admin/'+path,{method:body?'POST':'GET',headers:{origin:'https://camp.test',cookie,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 return{sql,call,login:async()=>(await call('login',{password:'k'})).headers.get('set-cookie').split(';')[0]};
}
test('the owner-action audit log is owner-only, read-only, newest first and paginated by 25',async()=>{
 const f=fixture();try{
  const insert=f.sql.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,?,?)");
  for(let i=0;i<30;i++)insert.run(1000+i,i%2?'usage-limit':'route-review','item '+i);
  assert.equal((await f.call('audit')).status,401);
  const c=await f.login(),first=await(await f.call('audit',undefined,c)).json();
  assert.equal(first.total,30);assert.equal(first.items.length,25);assert.equal(first.items[0].detail,'item 29');
  const second=await(await f.call('audit?page=2',undefined,c)).json();assert.equal(second.items.length,5);assert.equal(second.page,2);
  const filtered=await(await f.call('audit?action=usage-limit',undefined,c)).json();assert.equal(filtered.total,15);assert.ok(filtered.items.every(i=>i.action==='usage-limit'));
  assert.equal((await f.call('audit?action=drop-table',undefined,c)).status,400);assert.equal((await f.call('audit?page=0',undefined,c)).status,400);
  assert.equal((await f.call('audit',{x:1},c)).status,404,'no writes');
  const beyond=await(await f.call('audit?page=99',undefined,c)).json();assert.equal(beyond.page,2,'out-of-range pages clamp to the last page');
 }finally{f.sql.close()}
});
test('every admin table or list that can grow is paginated',()=>{
 const read=f=>fs.readFileSync('src/components/admin/'+f,'utf8');
 for(const f of ['AdminLearners.tsx','AdminInvitations.tsx','AdminCodeInvitations.tsx','AdminMembership.tsx','AdminUsage.tsx','AdminContent.tsx','AdminSecurity.tsx','AdminRouteReview.tsx','AdminLearnerActivity.tsx','AdminLearnerRecords.tsx','AdminAuditLog.tsx'])assert.match(read(f),/<AdminPagination /,f);
 assert.equal((read('AdminContent.tsx').match(/<AdminPagination /g)||[]).length,2,'drafts and the bundled library');
 assert.ok(!read('AdminSecurity.tsx').includes('days.slice(0,7)'),'all days in the period are reachable');
 assert.ok(!read('AdminLearnerPanel.tsx').includes('.slice(0,30)'),'all practice results are reachable');
 assert.match(read('AdminControls.tsx'),/export function useClientPage/);assert.match(read('AdminControls.tsx'),/export function useAdminUrlState/);
});
