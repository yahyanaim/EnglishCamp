import {accessHash,accessJson} from './access';
import {globalDailyLimit,learnerDailyLimit} from './aiShared';
import {speechDailyChars} from './speechQuota';
import {placementDailyGlobal} from './usageLimits';
import {USAGE_SETTINGS,clearUsageSettingsCache,savedUsageSettings,usageSettingKeys,validUsageSetting,withUsageOverrides,type UsageSettingKey} from './usageSettings';
import type {LearnerEnv} from './learners';

/** Owner-only view of today's costly-service usage and the daily caps. Reading never consumes an allowance. */
class UsageAdminError extends Error{constructor(message:string,readonly status=400){super(message);}}
const now=()=>Math.floor(Date.now()/1000),PAGE=25;
const resolve=(env:object):Record<UsageSettingKey,number>=>({
 coachDailyPerLearner:learnerDailyLimit('coach',env),coachDailyGlobal:globalDailyLimit('coach',env),
 pronunciationDailyPerLearner:learnerDailyLimit('pronunciation',env),pronunciationDailyGlobal:globalDailyLimit('pronunciation',env),
 speechDailyChars:speechDailyChars(env as never),placementDailyGlobal:placementDailyGlobal(env),
});
const learnerBuckets=(id:string,day:number)=>({coach:`coach:learner:${id}:${day}`,pronunciation:`pronunciation:learner:${id}:${day}`,speech:`speech:learner:${id}:${day}`,
 placementSpeaking:`usage:placement-speaking:learner:${id}:86400:${day}`,placementWriting:`usage:placement-writing:learner:${id}:86400:${day}`});

async function report(url:URL,env:LearnerEnv){
 const db=env.LEARNERS_DB!,at=now(),day=(Math.floor(at/86400)+1)*86400,date=new Date(at*1000),month=Math.floor(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,1)/1000);
 const page=Number(url.searchParams.get('page')||1),q=(url.searchParams.get('q')||'').trim().toLowerCase();
 if(!Number.isInteger(page)||page<1||page>10000||q.length>80)throw new TypeError('Invalid usage filter');
 const saved=await savedUsageSettings(db,true),workerValues=resolve(env),effective=resolve(await withUsageOverrides(db,env));
 const flags=env as unknown as Record<string,string|undefined>;
 const limits=usageSettingKeys.map(key=>({key,...USAGE_SETTINGS[key],value:effective[key],workerValue:workerValues[key],source:key in saved?'saved':flags[USAGE_SETTINGS[key].env]!==undefined&&String(workerValues[key])===flags[USAGE_SETTINGS[key].env]?'worker':'default'}));
 const used=new Map<string,number>();
 const rows=JSON.parse((await db.prepare("SELECT json_group_array(json_array(bucket,used)) payload FROM cloud_ai_limits WHERE expires_at IN (?,?)").bind(day,month).first<{payload:string}>())?.payload||'[]') as [string,number][];
 for(const[bucket,value]of rows)used.set(bucket,value);
 let unmatched:Set<string>|null=null;
 const read=async(raw:string)=>{const h=await accessHash(raw);unmatched?.delete(h);return used.get(h)||0;};
 const site={coach:await read(`coach:global:86400:${day}`),pronunciation:await read(`pronunciation:global:86400:${day}`),pronunciationMonth:await read(`pronunciation:invited-month:${month}`),
  placementSpeaking:await read(`usage:placement-speaking:global:all:86400:${day}`),placementWriting:await read(`usage:placement-writing:global:all:86400:${day}`),speechChars:0,activeLearners:0};
 const people=JSON.parse((await db.prepare("SELECT json_group_array(json_object('id',id,'name',name,'number',number)) payload FROM (SELECT id,name,number FROM cloud_learners ORDER BY number LIMIT 1000)").first<{payload:string}>())?.payload||'[]') as {id:string;name:string;number:number}[];
 const learners=[];
 // Each read() removes a matched counter; once none are left, the remaining learners used nothing today.
 unmatched=new Set(used.keys());for(const raw of[`coach:global:86400:${day}`,`pronunciation:global:86400:${day}`,`pronunciation:invited-month:${month}`,`usage:placement-speaking:global:all:86400:${day}`,`usage:placement-writing:global:all:86400:${day}`])unmatched.delete(await accessHash(raw));
 for(const p of people){
  if(!unmatched.size)break;
  const b=learnerBuckets(p.id,day),u={coach:await read(b.coach),pronunciation:await read(b.pronunciation),speech:await read(b.speech),placement:await read(b.placementSpeaking)+await read(b.placementWriting)};
  site.speechChars+=u.speech;if(u.coach||u.pronunciation||u.speech||u.placement){site.activeLearners++;learners.push({...p,usage:u});}
 }
 const visible=learners.filter(l=>!q||l.name.toLowerCase().includes(q)||('ec-'+String(l.number).padStart(4,'0')).includes(q))
  .sort((a,b)=>b.usage.speech/effective.speechDailyChars+b.usage.coach/effective.coachDailyPerLearner+b.usage.pronunciation-(a.usage.speech/effective.speechDailyChars+a.usage.coach/effective.coachDailyPerLearner+a.usage.pronunciation)||b.number-a.number);
 const currentPage=Math.min(page,Math.max(1,Math.ceil(visible.length/PAGE)));
 return{asOf:at,resetsAt:new Date(day*1000).toISOString(),monthResetsAt:new Date(month*1000).toISOString(),limits,site,fixed:{pronunciationMonthly:500,coachDailyPerIp:30,pronunciationDailyPerIp:15},
  page:currentPage,total:visible.length,items:visible.slice((currentPage-1)*PAGE,currentPage*PAGE),cacheSeconds:30};
}

async function saveLimits(env:LearnerEnv,body:Record<string,unknown>){
 const db=env.LEARNERS_DB!,values=body.values;
 if(!values||typeof values!=='object'||Array.isArray(values))throw new UsageAdminError('Choose the limits to save.');
 const entries=Object.entries(values as Record<string,unknown>);
 if(!entries.length||entries.length>usageSettingKeys.length)throw new UsageAdminError('Choose the limits to save.');
 const saved=await savedUsageSettings(db,true),before=resolve(await withUsageOverrides(db,env)),at=now(),writes=[];
 for(const[key,value]of entries){
  if(!(key in USAGE_SETTINGS))throw new UsageAdminError('Unknown limit.');
  const k=key as UsageSettingKey,s=USAGE_SETTINGS[k];
  if(value===null){if(k in saved)writes.push(db.prepare('DELETE FROM cloud_usage_settings WHERE key=?').bind(k),db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'usage-limit',?)").bind(at,`${k}: ${before[k]} → default`));continue;}
  if(!validUsageSetting(k,value))throw new UsageAdminError(`${s.label} must be a whole number from ${s.min.toLocaleString('en')} to ${s.max.toLocaleString('en')}. Nothing was saved.`);
  if(before[k]===value&&k in saved)continue;
  writes.push(db.prepare('INSERT INTO cloud_usage_settings(key,value,updated_at) VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at').bind(k,value,at),
   db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'usage-limit',?)").bind(at,`${k}: ${before[k]} → ${value}`));
 }
 if(writes.length)await db.batch(writes);
 clearUsageSettingsCache(db);
 return{ok:true,changed:writes.length/2};
}

async function resetLearner(env:LearnerEnv,body:Record<string,unknown>){
 const db=env.LEARNERS_DB!,id=typeof body.id==='string'&&body.id.length<=64?body.id:'';
 if(!id)throw new UsageAdminError('Choose a learner.');
 if(!await db.prepare('SELECT id FROM cloud_learners WHERE id=?').bind(id).first())throw new UsageAdminError('Learner not found.',404);
 const day=(Math.floor(now()/86400)+1)*86400,buckets=await Promise.all(Object.values(learnerBuckets(id,day)).map(accessHash));
 const[removed]=await db.batch([db.prepare(`DELETE FROM cloud_ai_limits WHERE bucket IN (${buckets.map(()=>'?').join(',')})`).bind(...buckets),
  db.prepare("INSERT INTO cloud_admin_audit(at,action,learner_id,detail) VALUES(?,'usage-reset',?,'Daily allowances reset')").bind(now(),id)]);
 return{ok:true,cleared:removed?.meta?.changes||0};
}

export async function usageAdmin(action:string,request:Request,env:LearnerEnv,body?:Record<string,unknown>){
 try{
  if(action==='usage'&&request.method==='GET')return accessJson(await report(new URL(request.url),env));
  if(action==='usage-limits'&&request.method==='POST')return accessJson(await saveLimits(env,body||{}));
  if(action==='usage-reset'&&request.method==='POST')return accessJson(await resetLearner(env,body||{}));
  return accessJson({error:'Not found.'},404);
 }catch(e){
  if(e instanceof TypeError)return accessJson({error:'Choose valid filters and pagination.'},400);
  if(e instanceof UsageAdminError)return accessJson({error:e.message},e.status);
  return accessJson({error:'Usage records are temporarily unavailable. No limits were changed.'},503);
 }
}
