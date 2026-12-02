require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite');
const worker=require('../cloudflare/worker.ts').default,hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function fixture(vars={}){
 const sql=new DatabaseSync(':memory:');for(const f of fs.readdirSync('migrations').filter(f=>f.endsWith('.sql')).sort())sql.exec(fs.readFileSync('migrations/'+f,'utf8'));
 function prepare(q){let v=[];const execute=()=>({meta:{changes:Number(sql.prepare(q).run(...v).changes)}});return{bind(...a){v=a;return this},async first(){return sql.prepare(q).get(...v)||null},async run(){return execute()},execute}}
 const env={LEARNERS_DB:{prepare,async batch(s){return s.map(x=>x.execute())}},INVITATION_REQUIRED:'true',INVITATION_ADMIN_HASH:hash('k'),ASSETS:{fetch:async()=>new Response('EnglishCamp')},...vars};
 const call=(path,body,cookie='')=>worker.fetch(new Request('https://camp.test/api/invitations/admin/'+path,{method:body?'POST':'GET',headers:{origin:'https://camp.test',cookie,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})}),env);
 return{sql,call,login:async()=>(await call('login',{password:'k'})).headers.get('set-cookie').split(';')[0]};
}
test('the admin workspace is told whether it runs on staging, so staging never reads “Production”',async()=>{
 for(const[vars,expected]of[[{},'production'],[{ENGLISHCAMP_ENVIRONMENT:'staging',PAYPAL_ENV:'sandbox'},'staging'],[{ENGLISHCAMP_ENVIRONMENT:'other'},'production']]){
  const f=fixture(vars);try{const c=await f.login(),s=await(await f.call('settings',undefined,c)).json();assert.equal(s.environment,expected);}finally{f.sql.close()}
 }
 const {stagingConfig}=require('../scripts/staging-config.cjs');
 const workspace=fs.readFileSync('src/components/admin/AdminWorkspace.tsx','utf8'),infra=fs.readFileSync('src/components/admin/AdminInfrastructure.tsx','utf8');
 assert.match(workspace,/settings\?\.environment==='staging'\?'Staging':'Production'/);assert.match(workspace,/billing\?\.sandbox\?'Sandbox':'D1'/);
 assert.ok(!/'Local preview':'Production'/.test(workspace+infra),'the label is not guessed from the hostname alone');assert.match(infra,/adminEnvironmentLabel\(settings\.data\)/);
});
test('admin surfaces use the liquid-glass tokens of the learner hubs in light and dark',()=>{
 const css=fs.readFileSync('src/components/admin/admin-glass.css','utf8'),shell=fs.readFileSync('src/components/admin/AdminShell.tsx','utf8');
 assert.match(shell,/import '\.\/admin-glass\.css'/);
 for(const token of ['--g-card','--g-sheen','--g-card-shadow','--g-control','--g-primary'])assert.ok(css.includes(token+':'),token);
 assert.match(css,/\.dark \.camp-admin \{/);assert.ok(!css.includes('!important'));
});
