import type {PlacementRecord} from './placement';
import {routeSessionIndexes} from './planSessionRule';

/** Plan settings shared with the server, so the owner can see who built a plan. No answers or results leave the device. */
export function studyPlanPayload(record:PlacementRecord){
 const s=record.schedule;if(!s)return null;
 return{id:s.id,startingLevel:s.startingLevel,weeks:s.weeks||12,startDate:s.startDate,daysPerWeek:s.days.length,minutes:s.minutes,tested:!!record.cefr?.results.length};
}
/** M6: the exam calendar's settings (exam and dates), sent as a plan of kind 'exam'. */
export function examPlanPayload(record:PlacementRecord){
 const s=record.examSchedule;if(!s)return null;
 return{kind:'exam',id:s.id,exam:s.exam,examDate:s.examDate,startingLevel:s.startingLevel,startDate:s.startDate,tested:!!record.cefr?.results.length};
}
const inFlight=new Map<string,Promise<boolean>>();
const signature=(record:PlacementRecord,exam=false)=>{const p=exam?examPlanPayload(record):studyPlanPayload(record);return p?JSON.stringify(p):'none';};

/**
 * Sends the active plan (or its removal) once per change. `marker` keeps the last value the server accepted,
 * so a reload does not resend it. Failures are silent: the plan always works on this device.
 */
export async function syncStudyPlan(record:PlacementRecord,cloudId:string|null|undefined,marker:Storage,fetcher:typeof fetch=fetch,exam=false){
 if(!cloudId)return false;
 const key=(exam?'camp:exam-plan-synced:':'camp:plan-synced:')+cloudId,value=signature(record,exam);
 try{if(marker.getItem(key)===value)return false;}catch{return false;}
 if(value==='none'&&!marker.getItem(key))return false;
 const flightKey=key+'|'+value,running=inFlight.get(flightKey);if(running)return running;
 const job=(async()=>{try{
  const r=await fetcher('/api/learners/plan',{method:'PUT',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-EnglishCamp-Learner':cloudId},body:JSON.stringify(exam?{plan:examPlanPayload(record),kind:'exam'}:{plan:studyPlanPayload(record)})});
  if(!r.ok)return false;
  try{marker.setItem(key,value);}catch{}
  return true;
 }catch{return false;}finally{inFlight.delete(flightKey);}})();
 inFlight.set(flightKey,job);return job;
}

/**
 * Sends the done sessions of a 26-week route to the server, which counts them for the certificate.
 * Sent once per change; the server ignores sessions whose week has not started.
 */
export async function syncPlanSessions(record:PlacementRecord,cloudId:string|null|undefined,marker:Storage,fetcher:typeof fetch=fetch){
 const s=record.schedule;if(!cloudId||!s||s.weeks!==26)return false;
 const sessions=routeSessionIndexes(s.id,record.studyDone??[]),key='camp:plan-sessions-synced:'+cloudId,value=s.id+':'+sessions.join(',');
 try{if(marker.getItem(key)===value)return false;}catch{return false;}
 const flightKey=key+'|'+value,running=inFlight.get(flightKey);if(running)return running;
 const job=(async()=>{try{
  const r=await fetcher('/api/learners/plan-sessions',{method:'PUT',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-EnglishCamp-Learner':cloudId},body:JSON.stringify({planId:s.id,sessions})});
  if(!r.ok)return false;
  try{marker.setItem(key,value);}catch{}
  return true;
 }catch{return false;}finally{inFlight.delete(flightKey);}})();
 inFlight.set(flightKey,job);return job;
}
