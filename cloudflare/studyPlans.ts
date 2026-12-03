import type {LearnerDatabase} from './learners';
const reply=(body:object,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
const LEVELS=['A1','A2','B1','B2','C1','C2'],WEEKS=[4,8,12,26],MINUTES=[15,25,40,60,90];
const now=()=>Math.floor(Date.now()/1000);

export type StoredStudyPlan={id:string;kind:'six-month'|'short';startingLevel:string;weeks:number;startDate:string;daysPerWeek:number;minutes:number;tested:boolean};

/** Accepts only the plan settings; anything else in the request is ignored. Returns null when invalid. */
export function cleanStudyPlan(value:unknown):StoredStudyPlan|null{
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const v=value as Record<string,unknown>,weeks=Number(v.weeks),days=Number(v.daysPerWeek),minutes=Number(v.minutes);
 if(typeof v.id!=='string'||!/^[\w-]{6,64}$/.test(v.id))return null;
 if(typeof v.startingLevel!=='string'||!LEVELS.includes(v.startingLevel))return null;
 if(!WEEKS.includes(weeks)||!Number.isInteger(days)||days<1||days>7||!MINUTES.includes(minutes))return null;
 if(typeof v.startDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.startDate)||Number.isNaN(Date.parse(v.startDate+'T00:00:00Z')))return null;
 return{id:v.id,kind:weeks===26?'six-month':'short',startingLevel:v.startingLevel,weeks,startDate:v.startDate,daysPerWeek:days,minutes,tested:v.tested===true};
}

/**
 * The learner's active study plan, as settings only. PUT {plan} makes it the active plan (archiving any other);
 * PUT {plan:null} archives the active plan. The owner reads these rows for the plan funnel.
 */
export async function studyPlanResponse(request:Request,db:LearnerDatabase,learnerId:string,input?:Record<string,unknown>){
 if(request.method==='GET'){
  const row=await db.prepare('SELECT id,kind,starting_level,weeks,start_date,days_per_week,minutes,tested,created_at FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NULL').bind(learnerId).first<Record<string,string|number>>();
  return reply({plan:row?{id:row.id,kind:row.kind,startingLevel:row.starting_level,weeks:row.weeks,startDate:row.start_date,daysPerWeek:row.days_per_week,minutes:row.minutes,tested:row.tested===1,createdAt:row.created_at}:null});
 }
 if(request.method!=='PUT')return reply({error:'Method not allowed.'},405);
 if(!input||!('plan' in input))return reply({error:'Send the plan settings.'},400);
 const at=now();
 if(input.plan===null){
  await db.prepare('UPDATE cloud_study_plans SET archived_at=? WHERE learner_id=? AND archived_at IS NULL').bind(at,learnerId).run();
  return reply({plan:null});
 }
 const plan=cleanStudyPlan(input.plan);if(!plan)return reply({error:'These plan settings are not valid.'},400);
 const count=await db.prepare('SELECT COUNT(*) total FROM cloud_study_plans WHERE learner_id=?').bind(learnerId).first<{total:number}>();
 const known=await db.prepare('SELECT id FROM cloud_study_plans WHERE learner_id=? AND id=?').bind(learnerId,plan.id).first();
 // A learner builds a few plans over months; the cap only stops a runaway client.
 if(!known&&(count?.total||0)>=50)return reply({error:'Too many saved plans on this profile.'},429);
 await db.batch([
  db.prepare('UPDATE cloud_study_plans SET archived_at=? WHERE learner_id=? AND archived_at IS NULL AND id<>?').bind(at,learnerId,plan.id),
  db.prepare(`INSERT INTO cloud_study_plans(learner_id,id,kind,starting_level,weeks,start_date,days_per_week,minutes,tested,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)
   ON CONFLICT(learner_id,id) DO UPDATE SET kind=excluded.kind,starting_level=excluded.starting_level,weeks=excluded.weeks,start_date=excluded.start_date,days_per_week=excluded.days_per_week,minutes=excluded.minutes,tested=MAX(cloud_study_plans.tested,excluded.tested),updated_at=excluded.updated_at,archived_at=NULL`)
   .bind(learnerId,plan.id,plan.kind,plan.startingLevel,plan.weeks,plan.startDate,plan.daysPerWeek,plan.minutes,plan.tested?1:0,at,at),
 ]);
 return reply({plan});
}
