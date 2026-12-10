import type {LearnerDatabase} from './learners';
import {EXAM_IDS,examWeeks,examWindowProblem,type ExamId} from '../src/lib/examSchedule';
const reply=(body:object,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}});
const LEVELS=['A1','A2','B1','B2','C1','C2'],WEEKS=[4,8,12,26],MINUTES=[15,25,40,60,90];
const now=()=>Math.floor(Date.now()/1000);

export type StoredStudyPlan={id:string;kind:'six-month'|'short'|'exam';startingLevel:string;weeks:number;startDate:string;daysPerWeek:number;minutes:number;tested:boolean;exam?:ExamId;examDate?:string};

/** Accepts only the plan settings; anything else in the request is ignored. Returns null when invalid. */
export function cleanStudyPlan(value:unknown):StoredStudyPlan|null{
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const v=value as Record<string,unknown>,weeks=Number(v.weeks),days=Number(v.daysPerWeek),minutes=Number(v.minutes);
 if(typeof v.id!=='string'||!/^[\w-]{6,64}$/.test(v.id))return null;
 if(typeof v.startingLevel!=='string'||!LEVELS.includes(v.startingLevel))return null;
 if(typeof v.startDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.startDate)||Number.isNaN(Date.parse(v.startDate+'T00:00:00Z')))return null;
 // M6: an exam calendar. Its length comes from the dates, not from the request; the week is always 6 × 90 minutes.
 if(v.kind==='exam'){
  if(!EXAM_IDS.includes(v.exam as ExamId)||typeof v.examDate!=='string'||examWindowProblem(v.startDate,v.examDate))return null;
  return{id:v.id,kind:'exam',startingLevel:v.startingLevel,weeks:examWeeks(v.startDate,v.examDate),startDate:v.startDate,daysPerWeek:6,minutes:90,tested:v.tested===true,exam:v.exam as ExamId,examDate:v.examDate};
 }
 if(!WEEKS.includes(weeks)||!Number.isInteger(days)||days<1||days>7||!MINUTES.includes(minutes))return null;
 return{id:v.id,kind:weeks===26?'six-month':'short',startingLevel:v.startingLevel,weeks,startDate:v.startDate,daysPerWeek:days,minutes,tested:v.tested===true};
}

/**
 * The learner's active study plan and exam calendar, as settings only. PUT {plan} makes it the active plan of its kind
 * (archiving any other of that kind); PUT {plan:null} archives the CEFR plan, PUT {plan:null,kind:'exam'} the exam calendar. The owner reads these rows for the plan funnel.
 */
export async function studyPlanResponse(request:Request,db:LearnerDatabase,learnerId:string,input?:Record<string,unknown>){
 if(request.method==='GET'){
  const row=(exam:number)=>db.prepare("SELECT id,kind,starting_level,weeks,start_date,days_per_week,minutes,tested,created_at,exam,exam_date FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NULL AND (kind='exam')=?").bind(learnerId,exam).first<Record<string,string|number|null>>();
  const out=(row:Record<string,string|number|null>|null)=>row?{id:row.id,kind:row.kind,startingLevel:row.starting_level,weeks:row.weeks,startDate:row.start_date,daysPerWeek:row.days_per_week,minutes:row.minutes,tested:row.tested===1,createdAt:row.created_at,...(row.kind==='exam'?{exam:row.exam,examDate:row.exam_date}:{})}:null;
  const[plan,examPlan]=await Promise.all([row(0),row(1)]);
  return reply({plan:out(plan),examPlan:out(examPlan)});
 }
 if(request.method!=='PUT')return reply({error:'Method not allowed.'},405);
 if(!input||!('plan' in input))return reply({error:'Send the plan settings.'},400);
 const at=now();
 if(input.plan===null){
  // {plan:null} archives the CEFR plan; {plan:null,kind:'exam'} archives the exam calendar. The other one stays.
  const exam=input.kind==='exam'?1:0;
  await db.prepare("UPDATE cloud_study_plans SET archived_at=? WHERE learner_id=? AND archived_at IS NULL AND (kind='exam')=?").bind(at,learnerId,exam).run();
  return reply({plan:null});
 }
 const plan=cleanStudyPlan(input.plan);if(!plan)return reply({error:'These plan settings are not valid.'},400);
 const count=await db.prepare('SELECT COUNT(*) total FROM cloud_study_plans WHERE learner_id=?').bind(learnerId).first<{total:number}>();
 const known=await db.prepare('SELECT id FROM cloud_study_plans WHERE learner_id=? AND id=?').bind(learnerId,plan.id).first();
 // A learner builds a few plans over months; the cap only stops a runaway client.
 if(!known&&(count?.total||0)>=50)return reply({error:'Too many saved plans on this profile.'},429);
 await db.batch([
  db.prepare("UPDATE cloud_study_plans SET archived_at=? WHERE learner_id=? AND archived_at IS NULL AND id<>? AND (kind='exam')=?").bind(at,learnerId,plan.id,plan.kind==='exam'?1:0),
  db.prepare(`INSERT INTO cloud_study_plans(learner_id,id,kind,starting_level,weeks,start_date,days_per_week,minutes,tested,created_at,updated_at,exam,exam_date) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)
   ON CONFLICT(learner_id,id) DO UPDATE SET kind=excluded.kind,exam=excluded.exam,exam_date=excluded.exam_date,starting_level=excluded.starting_level,weeks=excluded.weeks,start_date=excluded.start_date,days_per_week=excluded.days_per_week,minutes=excluded.minutes,tested=MAX(cloud_study_plans.tested,excluded.tested),updated_at=excluded.updated_at,archived_at=NULL`)
   .bind(learnerId,plan.id,plan.kind,plan.startingLevel,plan.weeks,plan.startDate,plan.daysPerWeek,plan.minutes,plan.tested?1:0,at,at,plan.exam??null,plan.examDate??null),
 ]);
 return reply({plan});
}
