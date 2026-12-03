import {approvedLearner,invitationRequired} from './access';
import {AiError} from './aiShared';
import type {LearnerEnv} from './learners';
import {withUsageOverrides} from './usageSettings';
import {assessmentFingerprint} from '../src/lib/assessmentReceipt';
import {BURST_LIMITS,clientIp,consumeUsage,placementDailyGlobal,refundUsage,type UsageLimitEnv} from './usageLimits';

export type PlacementLimitEnv=LearnerEnv&UsageLimitEnv;
const json=(body:object,status:number)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});

/**
 * Durable limits in front of the paid placement assessments (speaking audio and writing). The route's own
 * in-memory hourly counter only covers one Worker isolate, so these D1 windows are the real cap:
 * per learner 3 an hour and 6 a day, per IP 10 a day, and a site-wide daily total (PLACEMENT_AI_DAILY_GLOBAL).
 * Uses are given back when the assessment did not succeed.
 */
export async function placementWithLimits(request:Request,env:PlacementLimitEnv,kind:'placement-speaking'|'placement-writing',handler:(request:Request)=>Promise<Response>):Promise<Response>{
 const db=env.LEARNERS_DB;
 if(!db)return handler(request);
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Invalid origin.'},403);
 const learnerId=invitationRequired(env)?await approvedLearner(request,db):undefined;
 if(invitationRequired(env)&&!learnerId)return json({error:'Restore your invited learning profile to use automatic assessment.'},401);
 let taken:string[];
 try{taken=await consumeUsage(db,kind,[...BURST_LIMITS[kind],{scope:'global',seconds:86400,limit:placementDailyGlobal(await withUsageOverrides(db,env))}],{learnerId:learnerId||undefined,ip:clientIp(request)});}
 catch(error){if(error instanceof AiError)return json({error:error.message},error.status);throw error;}
 const response=await handler(request).catch(async error=>{await refundUsage(db,taken);throw error;});
 if(!response.ok)await refundUsage(db,taken);
 else if(learnerId)await recordReceipt(db,learnerId,response);
 return response;
}

/** Keeps a fingerprint of a successful assessment so a certificate can trust its scores. Never blocks the reply. */
async function recordReceipt(db:NonNullable<PlacementLimitEnv['LEARNERS_DB']>,learnerId:string,response:Response){
 try{
  const data=await response.clone().json() as {assessment?:Parameters<typeof assessmentFingerprint>[0]};
  if(!data.assessment)return;
  await db.prepare('INSERT OR IGNORE INTO cloud_assessment_receipts(learner_id,fingerprint,created_at) VALUES(?,?,?)').bind(learnerId,await assessmentFingerprint(data.assessment),Math.floor(Date.now()/1000)).run();
 }catch{/* Table missing or response not JSON: the learner still gets the assessment. */}
}
