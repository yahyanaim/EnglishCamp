import type {LearnerDatabase} from './learners';
import {AiError} from './aiShared';

/**
 * Burst and daily limits for the services that cost money (Gemini coach, OpenPronounce, natural audio,
 * placement assessment). Counters live in D1 (cloud_ai_limits) so they hold across Worker isolates and
 * restarts. Buckets are SHA-256 hashes: no learner ID, IP address, message or recording is stored.
 */
export type LimitScope='learner'|'ip'|'global';
export type LimitWindow={scope:LimitScope;seconds:number;limit:number};
export type UsageKind='coach'|'pronunciation'|'speech'|'placement-speaking'|'placement-writing';

/** Per-learner bursts on top of the existing daily allowances. Abuse protection, not a learning quota. */
export const BURST_LIMITS:Record<UsageKind,LimitWindow[]>={
 coach:[{scope:'learner',seconds:60,limit:4},{scope:'learner',seconds:3600,limit:15}],
 pronunciation:[{scope:'learner',seconds:60,limit:2},{scope:'learner',seconds:3600,limit:6}],
 // Natural audio is the busiest endpoint: two windows only (each is one D1 write); the daily character budget caps the rest.
 speech:[{scope:'learner',seconds:60,limit:40},{scope:'ip',seconds:60,limit:120}],
 'placement-speaking':[{scope:'learner',seconds:3600,limit:3},{scope:'learner',seconds:86400,limit:6},{scope:'ip',seconds:86400,limit:10}],
 'placement-writing':[{scope:'learner',seconds:3600,limit:3},{scope:'learner',seconds:86400,limit:6},{scope:'ip',seconds:86400,limit:10}],
};
export type UsageLimitEnv={PLACEMENT_AI_DAILY_GLOBAL?:string};
/** Site-wide daily cap for each paid placement assessment (bounded 10–10,000, default 100). */
export function placementDailyGlobal(env?:UsageLimitEnv){const raw=Number(env?.PLACEMENT_AI_DAILY_GLOBAL);return Number.isInteger(raw)&&raw>=10&&raw<=10000?raw:100;}

async function digest(value:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(x=>x.toString(16).padStart(2,'0')).join('');}
const MESSAGE:Record<UsageKind,string>={
 coach:'You are sending messages very quickly. Wait a minute, then try again; your draft is kept.',
 pronunciation:'Too many pronunciation checks in a short time. Wait a little, then try again.',
 speech:'Natural audio is being requested too often. Wait a minute; bundled lesson recordings still work.',
 'placement-speaking':'You have reached the speaking assessment limit for now. Your recording stays on this device; try again later.',
 'placement-writing':'You have reached the writing assessment limit for now. Your answer is kept; try again later.',
};

/**
 * Consumes one use in every window, all or nothing: if any window is full, the uses already taken in
 * this call are given back and a 429 is thrown. Learner windows are skipped without a learner (the IP
 * and global windows still apply). Returns the buckets so a caller can refund them when the provider
 * produced nothing.
 */
export async function consumeUsage(db:LearnerDatabase,kind:UsageKind,windows:LimitWindow[],who:{learnerId?:string;ip?:string}):Promise<string[]>{
 const now=Math.floor(Date.now()/1000),taken:string[]=[];
 await pruneExpiredLimits(db,now);
 for(const w of windows){
  const subject=w.scope==='learner'?who.learnerId:w.scope==='ip'?(who.ip||'local'):'all';
  if(!subject)continue;
  const expiry=(Math.floor(now/w.seconds)+1)*w.seconds,bucket=await digest(`usage:${kind}:${w.scope}:${subject}:${w.seconds}:${expiry}`);
  const row=await db.prepare('INSERT INTO cloud_ai_limits(bucket,used,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET used=used+1 WHERE used<? RETURNING used').bind(bucket,expiry,w.limit).first();
  if(!row){await refundUsage(db,taken);throw new AiError(MESSAGE[kind],429);}
  taken.push(bucket);
 }
 return taken;
}
/**
 * Removes expired counters about once in 20 calls instead of on every request. Buckets carry their window in
 * their hash, so an expired row is never read as a live one; it only waits a little longer to be removed.
 */
export async function pruneExpiredLimits(db:LearnerDatabase,now=Math.floor(Date.now()/1000),chance=Math.random()){
 if(chance<0.05)await db.prepare('DELETE FROM cloud_ai_limits WHERE expires_at<?').bind(now).run().catch(()=>{});
}
export async function refundUsage(db:LearnerDatabase,buckets:string[]){for(const b of buckets)await db.prepare('UPDATE cloud_ai_limits SET used=MAX(0,used-1) WHERE bucket=?').bind(b).run().catch(()=>{});}
export const clientIp=(request:Request)=>request.headers.get('CF-Connecting-IP')||'local';
