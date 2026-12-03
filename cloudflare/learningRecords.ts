import type {LearnerDatabase} from './learners';
import {cleanLearningRecords} from '../src/lib/learningRecords';
const reply=(body:object,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});

/**
 * Opt-in sharing of placement, study-plan and mock-exam summaries with the owner.
 * Nothing is stored without consent: {consent:true,records} stores a validated summary, {consent:false}
 * deletes it immediately. Profile deletion removes it through the foreign key.
 */
export async function learningRecordsResponse(request:Request,db:LearnerDatabase,id:string,input?:Record<string,unknown>){
 if(request.method==='GET'){
  const row=await db.prepare('SELECT updated_at FROM cloud_learning_records WHERE learner_id=?').bind(id).first<{updated_at:string}>();
  return reply({consent:!!row,updatedAt:row?.updated_at||null});
 }
 if(request.method!=='PUT')return reply({error:'Method not allowed.'},405);
 if(!input||typeof input.consent!=='boolean')return reply({error:'Choose whether to share your learning records.'},400);
 if(!input.consent){await db.prepare('DELETE FROM cloud_learning_records WHERE learner_id=?').bind(id).run();return reply({consent:false,updatedAt:null});}
 const records=cleanLearningRecords(input.records),json=JSON.stringify(records),now=new Date().toISOString();
 if(json.length>16000)return reply({error:'These records are too large to share.'},413);
 await db.prepare('INSERT INTO cloud_learning_records(learner_id,records_json,updated_at) VALUES(?,?,?) ON CONFLICT(learner_id) DO UPDATE SET records_json=excluded.records_json,updated_at=excluded.updated_at').bind(id,json,now).run();
 return reply({consent:true,updatedAt:now});
}
