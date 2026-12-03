import type {PlacementRecord} from './placement';

/** Plan settings shared with the server, so the owner can see who built a plan. No answers or results leave the device. */
export function studyPlanPayload(record:PlacementRecord){
 const s=record.schedule;if(!s)return null;
 return{id:s.id,startingLevel:s.startingLevel,weeks:s.weeks||12,startDate:s.startDate,daysPerWeek:s.days.length,minutes:s.minutes,tested:!!record.cefr?.results.length};
}
const inFlight=new Map<string,Promise<boolean>>();
const signature=(record:PlacementRecord)=>{const p=studyPlanPayload(record);return p?JSON.stringify(p):'none';};

/**
 * Sends the active plan (or its removal) once per change. `marker` keeps the last value the server accepted,
 * so a reload does not resend it. Failures are silent: the plan always works on this device.
 */
export async function syncStudyPlan(record:PlacementRecord,cloudId:string|null|undefined,marker:Storage,fetcher:typeof fetch=fetch){
 if(!cloudId)return false;
 const key='camp:plan-synced:'+cloudId,value=signature(record);
 try{if(marker.getItem(key)===value)return false;}catch{return false;}
 if(value==='none'&&!marker.getItem(key))return false;
 const flightKey=key+'|'+value,running=inFlight.get(flightKey);if(running)return running;
 const job=(async()=>{try{
  const r=await fetcher('/api/learners/plan',{method:'PUT',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-EnglishCamp-Learner':cloudId},body:JSON.stringify({plan:studyPlanPayload(record)})});
  if(!r.ok)return false;
  try{marker.setItem(key,value);}catch{}
  return true;
 }catch{return false;}finally{inFlight.delete(flightKey);}})();
 inFlight.set(flightKey,job);return job;
}
