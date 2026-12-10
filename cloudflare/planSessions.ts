import type {LearnerDatabase} from './learners';
import {openSessions} from '../src/lib/planSessionRule';

/**
 * Done sessions of the learner's active CEFR plan, counted on the server (certificate rule, admin table).
 * Session n of a plan with d study days a week falls in week floor(n/d)+1; a session is accepted only once its
 * week has started, so a whole plan cannot be ticked on day one. Learners still mark sessions themselves.
 */
const reply=(body:object,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
type Plan={id:string;weeks:number;days_per_week:number;start_date:string};
async function activePlan(db:LearnerDatabase,learnerId:string){
 return db.prepare("SELECT id,weeks,days_per_week,start_date FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NULL AND kind<>'exam'").bind(learnerId).first<Plan>();
}
export async function serverSessionsDone(db:LearnerDatabase,learnerId:string){
 const plan=await activePlan(db,learnerId);if(!plan)return 0;
 return (await db.prepare('SELECT COUNT(*) n FROM cloud_plan_sessions WHERE learner_id=? AND plan_id=?').bind(learnerId,plan.id).first<{n:number}>())?.n||0;
}

export async function planSessionsResponse(request:Request,db:LearnerDatabase,learnerId:string,input?:Record<string,unknown>){
 const plan=await activePlan(db,learnerId);
 if(request.method==='GET'){
  if(!plan)return reply({plan:null});
  return reply({planId:plan.id,done:await serverSessionsDone(db,learnerId),total:plan.weeks*plan.days_per_week,open:openSessions(plan)});
 }
 if(request.method!=='PUT')return reply({error:'Method not allowed.'},405);
 if(!plan)return reply({error:'Save your study plan first.'},409);
 if(!input||input.planId!==plan.id)return reply({error:'This is not your current plan.'},409);
 const list=Array.isArray(input.sessions)?input.sessions:null;
 if(!list||list.length>400)return reply({error:'Send the done sessions.'},400);
 const total=plan.weeks*plan.days_per_week,open=openSessions(plan);
 const accepted=Array.from(new Set(list.filter((n):n is number=>Number.isInteger(n)&&(n as number)>=0&&(n as number)<total&&(n as number)<open))).sort((a,b)=>a-b);
 const at=Math.floor(Date.now()/1000),json=JSON.stringify(accepted);
 await db.batch([
  db.prepare('DELETE FROM cloud_plan_sessions WHERE learner_id=? AND plan_id=? AND session NOT IN (SELECT value FROM json_each(?))').bind(learnerId,plan.id,json),
  db.prepare('INSERT OR IGNORE INTO cloud_plan_sessions(learner_id,plan_id,session,done_at) SELECT ?,?,value,? FROM json_each(?)').bind(learnerId,plan.id,at,json),
 ]);
 return reply({planId:plan.id,done:accepted.length,total,open,ignored:list.length-accepted.length});
}
