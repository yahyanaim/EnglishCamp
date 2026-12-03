import {accessJson} from './access';
import {cleanLearningRecords} from '../src/lib/learningRecords';
import type {LearnerEnv} from './learners';

/** Owner-only: the learning records a learner chose to share, shown in the learner panel. */
class LearningAdminError extends Error{constructor(message:string,readonly status=400){super(message);}}

/** Read-only: what a learner chose to share. Nothing is returned without their consent row. */
async function learnerRecords(url:URL,env:LearnerEnv){
 const id=url.searchParams.get('id')||'';if(!id||id.length>64)throw new LearningAdminError('Choose a learner.');
 const row=await env.LEARNERS_DB!.prepare('SELECT records_json,updated_at FROM cloud_learning_records WHERE learner_id=?').bind(id).first<{records_json:string;updated_at:string}>();
 return row?{consent:true,updatedAt:row.updated_at,records:cleanLearningRecords(JSON.parse(row.records_json))}:{consent:false,updatedAt:null,records:null};
}

export async function learningAdmin(action:string,request:Request,env:LearnerEnv){
 try{
  if(action==='learner-records'&&request.method==='GET')return accessJson(await learnerRecords(new URL(request.url),env));
  return accessJson({error:'Not found.'},404);
 }catch(e){
  if(e instanceof LearningAdminError)return accessJson({error:e.message},e.status);
  return accessJson({error:'Learning reports are temporarily unavailable. Nothing was changed.'},503);
 }
}
