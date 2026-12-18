import {accessHash,accessJson,approvedLearner} from './access';
import {ALL_PAPERS,EXAM_PAPERS,UPCOMING_LEVELS,approvedEarlier,findPaper,formLabel,paperItems,publicPaper,scoreObjective,servableForms} from './exams';
import type {ExamPaper,SpeakingTask,WritingTask} from './exams/types';
import {billingConfigured} from './membership';
import {BillingError,paypal} from './paypal';
import {submitTransfer,transferSettings,TransferError} from './transfers';
import {certificateId} from './certificates';
import {serverSessionsDone} from './planSessions';
import type {LearnerDatabase,LearnerEnv} from './learners';
import {assessPlacementWriting} from '../src/lib/writingAssessmentServer';
import {assessSpeakingAudio,AssessmentError,MAX_ASSESSMENT_BYTES,speakingServiceReady} from '../src/lib/speakingAssessmentServer';
import {WRITING_CONSENT_VERSION} from '../src/lib/cefrPlacement';
import {SPEAKING_CONSENT_VERSION} from '../src/lib/speakingAssessment';

/**
 * End-of-programme exam (step 8). One payment (US$5 by PayPal, or a bank transfer the owner approves) unlocks one
 * attempt at one level. The exam opens in week 26 of the learner's six-month plan, or at once when the owner grants
 * it. A paper is offered only after the owner approves that version. Objective questions are scored here from keys
 * that never leave the Worker. Writing and speaking use the same assessor as the CEFR test; those scores are
 * provisional until the owner confirms the attempt, and only a confirmed pass issues the certificate.
 */
export const EXAM_PRICE={value:'3.00',currency:'USD'} as const;
export const ASSESSMENTS_PER_TASK=2,LEVELS=['A1','A2','B1','B2','C1','C2'] as const;
type Level=keyof typeof EXAM_PAPERS;
const BAND:Record<Level,number>={A1:1,A2:2,B1:3,B2:4,C1:5,C2:6};
const now=()=>Math.floor(Date.now()/1000);
const DAY=86400,WEEK26=25*7;
export class ExamError extends Error{constructor(message:string,readonly status=400){super(message);}}
const isLevel=(v:unknown):v is Level=>typeof v==='string'&&v in EXAM_PAPERS;
const uuid=(v:unknown)=>typeof v==='string'&&/^[0-9a-f-]{36}$/.test(v)?v:'';

async function body(request:Request,max=200_000){
 const reader=request.body?.getReader();let text='',size=0;const decoder=new TextDecoder();
 if(reader)for(;;){const c=await reader.read();if(c.done)break;size+=c.value.length;if(size>max){await reader.cancel();throw new ExamError('This request is too large.',413);}text+=decoder.decode(c.value,{stream:true});}
 try{const v=JSON.parse(text||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw 0;return v as Record<string,unknown>;}catch{throw new ExamError('Use a valid request.');}
}
async function rate(db:LearnerDatabase,key:string,period:number,max:number){
 const end=(Math.floor(now()/period)+1)*period;
 const r=await db.prepare('INSERT INTO cloud_auth_limits(bucket,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<? RETURNING attempts').bind(await accessHash(key+':'+end),end,max).first();
 if(!r)throw new ExamError('Too many requests. Please wait a little and try again.',429);
}

// ---- Settings, approvals and scoring ----

export type ExamSettings={priceMad:number;passOverall:number;passSection:number;certificateShare:number};
export async function examSettings(db:LearnerDatabase):Promise<ExamSettings>{
 try{const r=await db.prepare('SELECT price_mad,pass_overall,pass_section,certificate_share FROM cloud_exam_settings WHERE id=1').first<{price_mad:number;pass_overall:number;pass_section:number;certificate_share:number}>();
  return{priceMad:r?.price_mad||0,passOverall:r?.pass_overall??60,passSection:r?.pass_section??40,certificateShare:r?.certificate_share??75};}catch{return{priceMad:0,passOverall:60,passSection:40,certificateShare:75};}
}

// ---- M10: the certificate needs a share of the plan's sessions ----

/** Sessions needed for the achievement certificate: the admin's share of the plan's sessions (75% of 156 = 117). */
export type CertificateRule={share:number;total:number;required:number};
export function certificateRule(plan:{weeks:number;days_per_week:number}|null,share:number):CertificateRule|null{
 if(!plan||!(plan.weeks>0)||!(plan.days_per_week>0))return null;
 const total=plan.weeks*plan.days_per_week;
 return{share,total,required:Math.ceil(total*share/100-1e-9)};
}
async function learnerRule(db:LearnerDatabase,learnerId:string,settings:ExamSettings){
 const plan=await db.prepare("SELECT weeks,days_per_week FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NULL AND kind<>'exam'").bind(learnerId).first<{weeks:number;days_per_week:number}>();
 return certificateRule(plan,settings.certificateShare);
}
/** Hours studied: each plan session is 90 minutes. */
export const sessionHours=(sessions:number)=>Math.round(sessions*1.5);
async function approvedPapers(db:LearnerDatabase){
 const r=await db.prepare("SELECT json_group_array(paper_id||'@'||version) payload FROM cloud_exam_papers WHERE status='approved'").first<{payload:string}>();
 return new Set(JSON.parse(r?.payload||'[]') as string[]);
}
const paperKey=(p:ExamPaper)=>p.id+'@'+p.version;

type Productive={writing:Record<string,{text:string;assessment?:{taskAchievement:number;dimensions:Record<string,{score:number}>}&Record<string,unknown>}>;speaking:Record<string,{assessment:{taskAchievement:number;dimensions:Record<string,{score:number}>}&Record<string,unknown>}>};
/** The stored writing texts, assessments and assessment counts, with missing parts filled in. */
function loadProductive(json:string|null){const p=parse<Partial<Productive>&{counts?:Record<string,number>}>(json,{});return{writing:p.writing||{},speaking:p.speaking||{},counts:p.counts||{}} as Productive&{counts:Record<string,number>};}

/** A task at the exam's level: 40% task achievement, 60% language; a dimension at the level counts fully, one band below counts half. */
export function productivePercent(a:{taskAchievement:number;dimensions:Record<string,{score:number}>},level:Level){
 const band=BAND[level],dims=Object.values(a.dimensions).map((d):number=>d.score>=band?1:d.score===band-1?.5:0);
 return Math.round(100*(.4*a.taskAchievement/4+.6*(dims.reduce((n,x)=>n+x,0)/Math.max(1,dims.length))));
}

export type ExamScore={sections:Record<'listening'|'reading'|'writing'|'speaking',number>;skills:{grammar:number|null;vocabulary:number|null};overall:number;passed:boolean;objective:ReturnType<typeof scoreObjective>;adjusted?:{writing?:number;speaking?:number}};
export function scoreAttempt(paper:ExamPaper,answers:Record<string,unknown>,productive:Productive,settings:ExamSettings,adjusted?:ExamScore['adjusted']):ExamScore{
 const objective=scoreObjective(paper,answers),pct=(t?:{correct:number;total:number})=>t&&t.total?Math.round(100*t.correct/t.total):0;
 const level=paper.level as Level,section=(id:'writing'|'speaking')=>{
  const parts=paper.sections.find(s=>s.id===id)?.parts||[];let sum=0,count=0;
  for(const part of parts){
   const scores=part.items.map(i=>{const a=id==='writing'?productive.writing[i.id]?.assessment:productive.speaking[i.id]?.assessment;return a?productivePercent(a,level):0;});
   if(part.chooseOne){sum+=Math.max(0,...scores);count++;}else{sum+=scores.reduce((n,x)=>n+x,0);count+=scores.length;}
  }
  return count?Math.round(sum/count):0;
 };
 const sections={listening:pct(objective.sections.listening),reading:pct(objective.sections.reading),writing:adjusted?.writing??section('writing'),speaking:adjusted?.speaking??section('speaking')};
 const overall=Math.round(paper.sections.reduce((n,s)=>n+sections[s.id]*s.weight,0)/paper.sections.reduce((n,s)=>n+s.weight,0));
 const passed=overall>=settings.passOverall&&Object.values(sections).every(v=>v>=settings.passSection);
 const skill=(k:'grammar'|'vocabulary')=>objective.skills[k]?pct(objective.skills[k]):null;
 return{sections,skills:{grammar:skill('grammar'),vocabulary:skill('vocabulary')},overall,passed,objective,...(adjusted?{adjusted}:{})};
}

// ---- Learner ----

type Plan={kind:string;starting_level:string;start_date:string};
const examOpensAt=(plan:Plan|null)=>plan&&plan.kind==='six-month'?Math.floor(Date.parse(plan.start_date+'T00:00:00Z')/1000)+WEEK26*DAY:null;
const targetOf=(start:string)=>LEVELS[Math.min(LEVELS.indexOf(start as typeof LEVELS[number])+1,LEVELS.length-1)];

export async function examStatus(db:LearnerDatabase,learnerId:string,env:LearnerEnv){
 const[settings,approved,plan,transfer]=await Promise.all([examSettings(db),approvedPapers(db),
  db.prepare('SELECT kind,starting_level,start_date FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NULL AND kind<>\'exam\'').bind(learnerId).first<Plan>(),transferSettings(db)]);
 const unlocks=JSON.parse((await db.prepare("SELECT json_group_array(json_object('id',id,'level',level,'method',method,'status',status,'createdAt',created_at,'paidAt',paid_at)) payload FROM (SELECT * FROM cloud_exam_unlocks WHERE learner_id=? AND status IN ('pending','paid') ORDER BY created_at DESC LIMIT 20)").bind(learnerId).first<{payload:string}>())?.payload||'[]') as {id:string;level:string;method:string;status:string}[];
 const attempts=JSON.parse((await db.prepare("SELECT json_group_array(json_object('id',id,'level',level,'status',status,'startedAt',started_at,'deadline',deadline,'submittedAt',submitted_at,'passed',passed,'certificateId',certificate_id,'sessionsDone',sessions_done,'overall',json_extract(score_json,'$.overall'))) payload FROM (SELECT * FROM cloud_exam_attempts WHERE learner_id=? ORDER BY started_at DESC LIMIT 20)").bind(learnerId).first<{payload:string}>())?.payload||'[]');
 const pendingTransfers=JSON.parse((await db.prepare("SELECT json_group_array(purpose) payload FROM cloud_transfer_requests WHERE learner_id=? AND status='pending' AND purpose LIKE 'exam-%'").bind(learnerId).first<{payload:string}>())?.payload||'[]') as string[];
 const opensAt=examOpensAt(plan);
 // A first attempt (not itself a retake) that is submitted and waits for the owner: its retake opens if it is not a pass.
 const reviewing=JSON.parse((await db.prepare(`SELECT json_group_array(DISTINCT a.level) payload FROM cloud_exam_attempts a JOIN cloud_exam_unlocks u ON u.id=a.unlock_id
  WHERE a.learner_id=? AND a.status='submitted' AND (u.reference IS NULL OR u.reference NOT LIKE '${RETAKE_PREFIX}%')`).bind(learnerId).first<{payload:string}>())?.payload||'[]') as string[];
 const retakes=(await Promise.all(Object.values(EXAM_PAPERS).map(async p=>!unlocks.some(u=>u.level===p.level&&u.status==='paid')&&await retakeOf(db,learnerId,p.level)?p.level:null))).filter(Boolean) as string[];
 return{
  plan:plan?{kind:plan.kind,startingLevel:plan.starting_level,target:targetOf(plan.starting_level),startDate:plan.start_date,examOpensAt:opensAt}:null,
  levels:[...Object.values(EXAM_PAPERS).map(p=>({level:p.level,title:p.title,modelledOn:p.modelledOn.exam,minutes:p.sections.reduce((n,s)=>n+s.minutes,0),
   sections:p.sections.map(s=>({id:s.id,title:s.title,minutes:s.minutes})),available:servableForms(p.level,approved).length>0,
   paid:unlocks.some(u=>u.level===p.level&&u.status==='paid'),retake:retakes.includes(p.level),retakeAfterReview:reviewing.includes(p.level),adminGranted:unlocks.some(u=>u.level===p.level&&u.status==='paid'&&u.method==='admin'),
   transferPending:pendingTransfers.includes('exam-'+p.level)})),...UPCOMING_LEVELS.map(level=>({level,upcoming:true}))],
  attempts,
  price:{usd:EXAM_PRICE.value,mad:settings.priceMad,attempts:2},
  paypal:billingConfigured(env),
  transfer:settings.priceMad>0&&!!transfer.holder&&!!transfer.rib?{priceMad:settings.priceMad,holder:transfer.holder,bank:transfer.bank,rib:transfer.rib,instructions:transfer.instructions}:null,
  pass:{overall:settings.passOverall,section:settings.passSection},
  certificate:await learnerRule(db,learnerId,settings),
  sessionsDone:await serverSessionsDone(db,learnerId),
  writingAvailable:speakingServiceReady(),
 };
}

async function paidUnlock(db:LearnerDatabase,learnerId:string,level:Level){
 return db.prepare("SELECT id,method FROM cloud_exam_unlocks WHERE learner_id=? AND level=? AND status='paid' ORDER BY paid_at LIMIT 1").bind(learnerId,level).first<{id:string;method:string}>();
}
/**
 * One payment gives two attempts. The second opens only when the first is final and not passed: the owner confirmed
 * it as not passed (a provisional score can still change, so the learner never spends the retake on a result the
 * owner then turns into a pass), or time ran out without a submission (nothing left to review).
 * The retake is its own unlock row, `reference = 'retake:<first unlock>'`, so the unique (method, reference) index
 * allows exactly one retake per payment, and a retake gives no further retake.
 */
const RETAKE_PREFIX='retake:';
/** A first attempt at this level that waits for the owner's check: paying again would waste the included retake. */
async function awaitingReview(db:LearnerDatabase,learnerId:string,level:Level){
 return db.prepare(`SELECT a.id FROM cloud_exam_attempts a JOIN cloud_exam_unlocks u ON u.id=a.unlock_id
  WHERE a.learner_id=? AND a.level=? AND a.status='submitted' AND (u.reference IS NULL OR u.reference NOT LIKE '${RETAKE_PREFIX}%') LIMIT 1`).bind(learnerId,level).first<{id:string}>();
}
async function retakeOf(db:LearnerDatabase,learnerId:string,level:Level){
 return db.prepare(`SELECT u.id,u.method FROM cloud_exam_unlocks u JOIN cloud_exam_attempts a ON a.unlock_id=u.id
  WHERE u.learner_id=? AND u.level=? AND u.status='used' AND (u.reference IS NULL OR u.reference NOT LIKE '${RETAKE_PREFIX}%')
   AND ((a.status='confirmed' AND COALESCE(a.passed,0)=0) OR (a.status='in_progress' AND a.deadline+60<?))
   AND NOT EXISTS (SELECT 1 FROM cloud_exam_unlocks r WHERE r.method=u.method AND r.reference='${RETAKE_PREFIX}'||u.id)
  ORDER BY u.used_at DESC LIMIT 1`).bind(learnerId,level,now()).first<{id:string;method:string}>();
}
/**
 * The approved form to give: the one this learner has taken least (Form A first). A retake gets a different paper.
 * Without a learner it only checks that the level has an approved form.
 */
async function requireApproved(db:LearnerDatabase,level:Level,learnerId?:string){
 const approved=await approvedPapers(db),forms=servableForms(level,approved);
 if(!forms.length)throw new ExamError('This exam is not open yet.',409);
 if(!learnerId||forms.length===1)return forms[0];
 const taken=JSON.parse((await db.prepare('SELECT json_group_object(paper_id,n) payload FROM (SELECT paper_id,COUNT(*) n FROM cloud_exam_attempts WHERE learner_id=? AND level=? GROUP BY paper_id)').bind(learnerId,level).first<{payload:string}>())?.payload||'{}') as Record<string,number>;
 return forms.reduce((best,p)=>(taken[p.id]||0)<(taken[best.id]||0)?p:best,forms[0]);
}

/** PayPal Orders v2 checkout for one exam. The order's custom_id is the unlock id; capture verifies it. */
async function checkout(db:LearnerDatabase,learnerId:string,env:LearnerEnv,input:Record<string,unknown>,origin:string){
 if(!isLevel(input.level))throw new ExamError('Choose an exam level.');
 if(!billingConfigured(env))throw new ExamError('PayPal is not available right now. You can pay by bank transfer if it is offered.',503);
 await requireApproved(db,input.level);
 if(await paidUnlock(db,learnerId,input.level))throw new ExamError('This exam is already paid. You can start it when it opens.',409);
 if(await retakeOf(db,learnerId,input.level))throw new ExamError('Your payment includes a second attempt. Start it from this page.',409);
 if(await awaitingReview(db,learnerId,input.level))throw new ExamError('Your result is being checked. If it is not a pass, your second attempt is included.',409);
 await rate(db,'exam-checkout:'+learnerId,3600,6);
 const id=crypto.randomUUID(),api=await paypal(env);
 const order=await api('/v2/checkout/orders','POST',{intent:'CAPTURE',purchase_units:[{reference_id:'exam-'+input.level,custom_id:id,description:`EnglishCamp ${input.level} end-of-programme exam`,amount:{currency_code:EXAM_PRICE.currency,value:EXAM_PRICE.value}}],
  payment_source:{paypal:{experience_context:{brand_name:'EnglishCamp',user_action:'PAY_NOW',shipping_preference:'NO_SHIPPING',return_url:origin+'/final-exam?paid='+input.level,cancel_url:origin+'/final-exam'}}}},id);
 if(typeof order.id!=='string'||!/^[A-Z0-9]{8,40}$/.test(order.id))throw new BillingError('PayPal did not confirm the order.');
 const link=(Array.isArray(order.links)?order.links:[]).find((l:{rel?:string})=>l.rel==='payer-action'||l.rel==='approve')?.href;
 const sandbox=env.PAYPAL_ENV==='sandbox',url=typeof link==='string'?new URL(link):null;
 if(!url||url.origin!==(sandbox?'https://www.sandbox.paypal.com':'https://www.paypal.com')||url.pathname!=='/checkoutnow')throw new BillingError('PayPal returned an unexpected approval link.');
 await db.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,reference,amount,created_at) VALUES(?,?,?,'paypal','pending',?,?,?)").bind(id,learnerId,input.level,order.id,EXAM_PRICE.value+' '+EXAM_PRICE.currency,now()).run();
 return{approvalUrl:url.toString()};
}

/** Called when PayPal sends the learner back. The order is captured and checked on PayPal's side, never trusted from the browser. */
async function capture(db:LearnerDatabase,learnerId:string,env:LearnerEnv,input:Record<string,unknown>){
 const orderId=typeof input.orderId==='string'&&/^[A-Z0-9]{8,40}$/.test(input.orderId)?input.orderId:'';
 if(!orderId)throw new ExamError('The PayPal order was not recognised.');
 const unlock=await db.prepare("SELECT id,level,status FROM cloud_exam_unlocks WHERE learner_id=? AND method='paypal' AND reference=?").bind(learnerId,orderId).first<{id:string;level:string;status:string}>();
 if(!unlock)throw new ExamError('This PayPal order does not belong to your profile.',404);
 if(unlock.status==='paid'||unlock.status==='used')return{ok:true,level:unlock.level};
 const api=await paypal(env);let order;
 try{order=await api(`/v2/checkout/orders/${orderId}/capture`,'POST',{},'capture-'+unlock.id);}
 catch(e){if(e instanceof BillingError&&e.providerStatus===422)order=await api('/v2/checkout/orders/'+orderId);else throw e;}
 const unit=order?.purchase_units?.[0],cap=unit?.payments?.captures?.[0];
 if(order?.status!=='COMPLETED'||cap?.status!=='COMPLETED'||cap?.custom_id!==unlock.id&&unit?.custom_id!==unlock.id||cap?.amount?.currency_code!==EXAM_PRICE.currency||cap?.amount?.value!==EXAM_PRICE.value)
  throw new ExamError('PayPal has not confirmed this payment yet. If you paid, refresh in a minute.',402);
 await db.prepare("UPDATE cloud_exam_unlocks SET status='paid',paid_at=? WHERE id=? AND status='pending'").bind(now(),unlock.id).run();
 return{ok:true,level:unlock.level};
}

async function start(db:LearnerDatabase,learnerId:string,input:Record<string,unknown>){
 if(!isLevel(input.level))throw new ExamError('Choose an exam level.');
 const paper=await requireApproved(db,input.level,learnerId);
 const open=await db.prepare("SELECT id FROM cloud_exam_attempts WHERE learner_id=? AND status='in_progress' AND deadline>?").bind(learnerId,now()).first<{id:string}>();
 if(open)throw new ExamError('You already have an exam in progress.',409);
 let unlock=await paidUnlock(db,learnerId,input.level);
 if(!unlock){
  const first=await retakeOf(db,learnerId,input.level);
  if(first){
   await db.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,reference,amount,created_at,paid_at) VALUES(?,?,?,?,'paid',?,'0',?,?) ON CONFLICT DO NOTHING")
    .bind(crypto.randomUUID(),learnerId,input.level,first.method,RETAKE_PREFIX+first.id,now(),now()).run();
   unlock=await paidUnlock(db,learnerId,input.level);
  }
 }
 if(!unlock)throw new ExamError('Pay for this exam to unlock it.',402);
 if(unlock.method!=='admin'){
  const plan=await db.prepare('SELECT kind,starting_level,start_date FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NULL AND kind<>\'exam\'').bind(learnerId).first<Plan>();
  const opens=examOpensAt(plan);if(!opens||opens>now())throw new ExamError('The exam opens in week 26 of your six-month plan.',409);
 }
 const id=crypto.randomUUID(),at=now(),deadline=at+(paper.sections.reduce((n,s)=>n+s.minutes,0)+20)*60;
 const[r]=await db.batch([
  db.prepare("UPDATE cloud_exam_unlocks SET status='used',used_at=? WHERE id=? AND status='paid'").bind(at,unlock.id),
  db.prepare("INSERT INTO cloud_exam_attempts(id,learner_id,unlock_id,level,paper_id,paper_version,status,started_at,deadline,sessions_done) SELECT ?,?,?,?,?,?,'in_progress',?,?,? WHERE changes()>0").bind(id,learnerId,unlock.id,paper.level,paper.id,paper.version,at,deadline,await serverSessionsDone(db,learnerId)),
 ]);
 if(!r?.meta?.changes)throw new ExamError('This exam was just started on another device.',409);
 return{attemptId:id};
}

type AttemptRow={id:string;learner_id:string;sessions_done:number|null;level:Level;paper_id:string;paper_version:number;status:string;started_at:number;deadline:number;answers_json:string;productive_json:string;assess_count:number;score_json:string|null;passed:number|null;certificate_id:string|null;submitted_at:number|null;confirmed_at:number|null;review_note:string|null};
async function attempt(db:LearnerDatabase,learnerId:string|null,id:string){
 if(!uuid(id))throw new ExamError('Choose an exam attempt.');
 const row=await db.prepare(`SELECT * FROM cloud_exam_attempts WHERE id=?${learnerId?' AND learner_id=?':''}`).bind(...(learnerId?[id,learnerId]:[id])).first<AttemptRow>();
 if(!row)throw new ExamError('This exam attempt was not found.',404);
 const paper=findPaper(row.paper_id,row.paper_version);if(!paper||paper.level!==row.level)throw new ExamError('This paper version is no longer available. Contact the owner.',409);
 return{row,paper};
}
function parse<T>(s:string|null,fallback:T):T{try{return s?JSON.parse(s) as T:fallback;}catch{return fallback;}}
const open=(row:AttemptRow)=>row.status==='in_progress'&&now()<=row.deadline+60;

async function paperView(db:LearnerDatabase,learnerId:string,id:string){
 const{row,paper}=await attempt(db,learnerId,id);
 const productive=loadProductive(row.productive_json),counts=productive.counts||{};
 return{attemptId:row.id,status:row.status,startedAt:row.started_at,deadline:row.deadline,now:now(),paper:publicPaper(paper),answers:parse(row.answers_json,{}),
  writing:Object.fromEntries(Object.entries(productive.writing).map(([k,v])=>[k,{text:v.text,assessed:!!v.assessment}])),
  speaking:Object.fromEntries(Object.entries(productive.speaking).map(([k,v])=>[k,{assessed:!!v.assessment}])),
  assessmentsLeft:Object.fromEntries(paperItems(paper).filter(x=>x.item.kind==='writing'||x.item.kind==='speaking').map(x=>[x.item.id,Math.max(0,ASSESSMENTS_PER_TASK-(counts[x.item.id]||0))]))};
}

async function save(db:LearnerDatabase,learnerId:string,input:Record<string,unknown>){
 const{row,paper}=await attempt(db,learnerId,String(input.attemptId||''));
 if(!open(row))throw new ExamError('Time is up for this exam. Your saved answers were kept.',409);
 const known=new Map(paperItems(paper).map(x=>[x.item.id,x.item.kind]));
 const incoming=input.answers&&typeof input.answers==='object'&&!Array.isArray(input.answers)?input.answers as Record<string,unknown>:{};
 const answers=parse<Record<string,string>>(row.answers_json,{}),productive=loadProductive(row.productive_json);
 for(const[k,v]of Object.entries(incoming)){
  const kind=known.get(k);if(!kind||typeof v!=='string')continue;
  if(kind==='choice'||kind==='gap')answers[k]=v.slice(0,80);
  else if(kind==='writing'){const prev=productive.writing[k];const text=v.slice(0,3000);
   // Changing the text after an assessment drops that assessment, so the score always matches the saved text.
   productive.writing[k]=prev&&prev.text===text?prev:{text};}
 }
 await db.prepare("UPDATE cloud_exam_attempts SET answers_json=?,productive_json=? WHERE id=? AND status='in_progress'").bind(JSON.stringify(answers),JSON.stringify(productive),row.id).run();
 return{ok:true,savedAt:now()};
}

function taskOf(paper:ExamPaper,taskId:string){
 const found=paperItems(paper).find(x=>x.item.id===taskId);
 return found&&(found.item.kind==='writing'||found.item.kind==='speaking')?{item:found.item as WritingTask|SpeakingTask,part:found.part}:null;
}
async function spendAssessment(db:LearnerDatabase,row:AttemptRow,taskId:string){
 const productive=loadProductive(row.productive_json);
 const counts=productive.counts||{};if((counts[taskId]||0)>=ASSESSMENTS_PER_TASK)throw new ExamError('This task has already been assessed twice in this exam.',429);
 counts[taskId]=(counts[taskId]||0)+1;productive.counts=counts;return productive;
}

async function assessWriting(db:LearnerDatabase,learnerId:string,input:Record<string,unknown>){
 const{row,paper}=await attempt(db,learnerId,String(input.attemptId||''));
 if(!open(row))throw new ExamError('Time is up for this exam.',409);
 if(input.consent!==WRITING_CONSENT_VERSION)throw new ExamError('Approve sending your text for assessment first.',403);
 const taskId=String(input.taskId||''),task=taskOf(paper,taskId),text=typeof input.text==='string'?input.text.slice(0,3000):'';
 if(!task||task.item.kind!=='writing')throw new ExamError('Choose a writing task.');
 await rate(db,'exam-assess:'+learnerId,3600,20);
 const productive=await spendAssessment(db,row,taskId);
 const item=task.item as WritingTask;
 const assessment=await assessPlacementWriting(taskId,text,fetch,undefined,{id:taskId,level:paper.level,title:`${paper.title} — ${task.part.title}`,prompt:[item.prompt,...task.part.texts?.map(t=>t.body)||[],'Include: '+item.points.join(' ')].join('\n'),minWords:item.minWords,maxWords:item.maxWords||item.minWords*3,minutes:paper.sections.find(s=>s.id==='writing')!.minutes});
 productive.writing[taskId]={text,assessment:assessment as unknown as Productive['writing'][string]['assessment']};
 await db.prepare("UPDATE cloud_exam_attempts SET productive_json=?,assess_count=assess_count+1 WHERE id=? AND status='in_progress'").bind(JSON.stringify(productive),row.id).run();
 return{assessed:true,taskId};
}

async function assessSpeaking(request:Request,db:LearnerDatabase,learnerId:string){
 const size=Number(request.headers.get('content-length')||0);
 if(!size||size>MAX_ASSESSMENT_BYTES+8192)throw new ExamError('This recording is too large.',413);
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data'))throw new ExamError('An audio upload is required.',415);
 let form:FormData;try{form=await request.formData();}catch{throw new ExamError('An audio upload is required.');}
 const{row,paper}=await attempt(db,learnerId,String(form.get('attemptId')||''));
 if(!open(row))throw new ExamError('Time is up for this exam.',409);
 if(form.get('consent')!==SPEAKING_CONSENT_VERSION)throw new ExamError('Approve sending this recording for assessment first.',403);
 const taskId=String(form.get('taskId')||''),task=taskOf(paper,taskId),audio=form.get('audio');
 if(!task||task.item.kind!=='speaking'||!audio||typeof audio==='string'||audio.type!=='audio/wav')throw new ExamError('Choose a speaking task and a WAV recording.');
 await rate(db,'exam-assess:'+learnerId,3600,20);
 const productive=await spendAssessment(db,row,taskId),item=task.item as SpeakingTask;
 const assessment=await assessSpeakingAudio(taskId,new Uint8Array(await audio.arrayBuffer()),fetch,request.signal,{id:taskId,title:`${paper.title} — ${task.part.title}`,prompt:[item.prompt,...task.part.texts?.map(t=>t.body)||[]].join('\n'),targets:item.questions,seconds:item.speakSeconds});
 productive.speaking[taskId]={assessment:assessment as unknown as Productive['speaking'][string]['assessment']};
 await db.prepare("UPDATE cloud_exam_attempts SET productive_json=?,assess_count=assess_count+1 WHERE id=? AND status='in_progress'").bind(JSON.stringify(productive),row.id).run();
 return{assessed:true,taskId};
}

async function submit(db:LearnerDatabase,learnerId:string,input:Record<string,unknown>){
 const{row,paper}=await attempt(db,learnerId,String(input.attemptId||''));
 if(row.status!=='in_progress')return{ok:true,status:row.status};
 const score=scoreAttempt(paper,parse(row.answers_json,{}),loadProductive(row.productive_json),await examSettings(db));
 await db.prepare("UPDATE cloud_exam_attempts SET status='submitted',submitted_at=?,score_json=?,passed=? WHERE id=? AND status='in_progress'").bind(now(),JSON.stringify(score),score.passed?1:0,row.id).run();
 return{ok:true,status:'submitted'};
}

/** After submission: every answer with the key, the explanation and the listening scripts. */
export async function attemptReview(db:LearnerDatabase,learnerId:string|null,id:string){
 const{row,paper}=await attempt(db,learnerId,id);
 if(learnerId&&row.status==='in_progress')throw new ExamError('Submit the exam to see your results.',409);
 const answers=parse<Record<string,string>>(row.answers_json,{}),productive=loadProductive(row.productive_json),score=parse<ExamScore|null>(row.score_json,null);
 return{attemptId:row.id,level:row.level,title:paper.title,modelledOn:paper.modelledOn,status:row.status,startedAt:row.started_at,submittedAt:row.submitted_at,confirmedAt:row.confirmed_at,
  provisional:row.status!=='confirmed',passed:row.passed===1,certificateId:row.certificate_id,score,note:row.review_note,paper,answers,
  writing:Object.fromEntries(Object.entries(productive.writing).map(([k,v])=>[k,{text:v.text,assessment:v.assessment||null}])),
  speaking:Object.fromEntries(Object.entries(productive.speaking).map(([k,v])=>[k,{assessment:v.assessment}]))};
}

/**
 * Listening audio, made on the server from the script with Microsoft neural voices (the same Azure service as
 * /api/speech) and cached, so the script never reaches the browser before submission. Labelled as a computer voice.
 */
const MALE=/^(Man|Ben|Brother|Presenter|Omar|Samir|Tom|Hugo)$/,VOICES={male:['en-GB-RyanNeural','en-GB-ThomasNeural'],female:['en-GB-SoniaNeural','en-GB-LibbyNeural']};
const RATE:Record<Level,string>={A1:'-15%',A2:'-8%',B1:'-3%',B2:'0%',C1:'0%',C2:'0%'};
const xml=(t:string)=>t.replace(/[<>&'"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]!));
export function recordingSsml(level:Level,turns:{speaker:string;text:string}[]){
 const voice=new Map<string,string>(),used={male:0,female:0};
 for(const t of turns)if(!voice.has(t.speaker)){const g=MALE.test(t.speaker)?'male':'female';voice.set(t.speaker,VOICES[g][used[g]++%2]);}
 return `<speak version="1.0" xml:lang="en-GB">${turns.map(t=>`<voice name="${voice.get(t.speaker)}"><prosody rate="${RATE[level]}">${xml(t.text)}</prosody><break time="600ms"/></voice>`).join('')}</speak>`;
}
let ttsWindow=0,ttsUsed=0;
async function audio(request:Request,db:LearnerDatabase,learnerId:string,env:LearnerEnv&{AZURE_SPEECH_KEY?:string;AZURE_SPEECH_REGION?:string}){
 const url=new URL(request.url),{paper}=await attempt(db,learnerId,url.searchParams.get('attempt')||''),recId=url.searchParams.get('rec')||'';
 const rec=paper.sections.flatMap(s=>s.parts.flatMap(p=>p.recordings||[])).find(r=>r.id===recId);if(!rec)throw new ExamError('Recording not found.',404);
 const ssml=recordingSsml(paper.level as Level,rec.turns),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ssml))),b=>b.toString(16).padStart(2,'0')).join('').slice(0,16);
 const cache=typeof caches!=='undefined'?(caches as unknown as {default?:Cache}).default:undefined,key=new Request(`https://exam-audio.englishcamp.internal/${paper.id}/${paper.version}/${rec.id}-${hash}.mp3`);
 const headers={'Content-Type':'audio/mpeg','Cache-Control':'private, max-age=86400','X-Content-Type-Options':'nosniff'};
 const hit=await cache?.match(key);if(hit)return new Response(hit.body,{headers});
 if(!env.AZURE_SPEECH_KEY?.trim()||!/^[a-z0-9-]{2,40}$/.test(env.AZURE_SPEECH_REGION||''))throw new ExamError('Listening audio is not configured on this server.',503);
 if(Date.now()-ttsWindow>60_000){ttsWindow=Date.now();ttsUsed=0;}
 if(ttsUsed>=15)throw new ExamError('The audio is being prepared. Try again in a minute.',429);ttsUsed++;
 await rate(db,'exam-audio:'+learnerId,3600,120);
 const response=await fetch(`https://${env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:'POST',headers:{'Ocp-Apim-Subscription-Key':env.AZURE_SPEECH_KEY,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'EnglishCamp'},body:ssml,signal:AbortSignal.timeout(60_000)});
 if(!response.ok){await response.body?.cancel();throw new ExamError('The audio could not be prepared. Try again shortly.',503);}
 const bytes=await response.arrayBuffer();if(bytes.byteLength>8_000_000)throw new ExamError('The audio could not be prepared.',503);
 await cache?.put(key,new Response(bytes,{headers:{'Content-Type':'audio/mpeg','Cache-Control':'public, max-age=31536000'}}));
 return new Response(bytes,{headers});
}

async function transfer(request:Request,db:LearnerDatabase,learnerId:string){
 const url=new URL(request.url),level=url.searchParams.get('level');
 if(!isLevel(level))throw new ExamError('Choose an exam level.');
 await requireApproved(db,level);
 if(await paidUnlock(db,learnerId,level))throw new ExamError('This exam is already paid.',409);
 if(await retakeOf(db,learnerId,level))throw new ExamError('Your payment includes a second attempt. Start it from this page.',409);
 if(await awaitingReview(db,learnerId,level))throw new ExamError('Your result is being checked. If it is not a pass, your second attempt is included.',409);
 const settings=await examSettings(db);if(!(settings.priceMad>0))throw new ExamError('Bank transfer is not offered for the exam.',503);
 return submitTransfer(request,db,learnerId,{purpose:'exam-'+level,amountMad:settings.priceMad,months:0});
}

export async function finalExamResponse(request:Request,env:LearnerEnv){
 const url=new URL(request.url),action=url.pathname.slice('/api/exam/'.length),db=env.LEARNERS_DB;
 if(!db)return accessJson({error:'Exam storage is temporarily unavailable.'},503);
 try{
  if(request.method==='POST'&&request.headers.get('origin')!==url.origin)return accessJson({error:'Use EnglishCamp to take the exam.'},403);
  const learnerId=await approvedLearner(request,db);if(!learnerId)return accessJson({error:'Restore your profile to take the exam.',code:'invitation_required'},401);
  if(request.method==='GET'){
   if(action==='status')return accessJson(await examStatus(db,learnerId,env));
   if(action==='rule')return accessJson({certificate:await learnerRule(db,learnerId,await examSettings(db)),sessionsDone:await serverSessionsDone(db,learnerId)});
   if(action==='paper')return accessJson(await paperView(db,learnerId,url.searchParams.get('attempt')||''));
   if(action==='result')return accessJson(await attemptReview(db,learnerId,url.searchParams.get('attempt')||''));
   if(action==='audio')return await audio(request,db,learnerId,env);
   return accessJson({error:'Not found.'},404);
  }
  if(request.method!=='POST')return accessJson({error:'Method not allowed.'},405);
  if(action==='transfer')return accessJson(await transfer(request,db,learnerId),201);
  if(action==='assess-speaking')return accessJson(await assessSpeaking(request,db,learnerId));
  if(!request.headers.get('content-type')?.startsWith('application/json'))return accessJson({error:'Use a valid request.'},415);
  const input=await body(request);
  if(action==='checkout')return accessJson(await checkout(db,learnerId,env,input,url.origin));
  if(action==='capture')return accessJson(await capture(db,learnerId,env,input));
  if(action==='start')return accessJson(await start(db,learnerId,input),201);
  if(action==='save')return accessJson(await save(db,learnerId,input));
  if(action==='assess-writing')return accessJson(await assessWriting(db,learnerId,input));
  if(action==='submit')return accessJson(await submit(db,learnerId,input));
  if(action==='progress')return accessJson(await progress(db,learnerId));
  return accessJson({error:'Not found.'},404);
 }catch(e){
  if(e instanceof ExamError||e instanceof TransferError||e instanceof AssessmentError)return accessJson({error:e.message},e.status);
  if(e instanceof BillingError)return accessJson({error:e.message},e.status);
  return accessJson({error:'The exam service is temporarily unavailable. Your saved answers are kept.'},503);
 }
}

// ---- Owner ----

async function issueCertificate(db:LearnerDatabase,row:AttemptRow,paper:ExamPaper,score:{sections:Record<string,number>},settings:ExamSettings,at:number,sessions:number){
 const learner=await db.prepare('SELECT l.name,p.starting_level FROM cloud_learners l LEFT JOIN cloud_study_plans p ON p.learner_id=l.id AND p.archived_at IS NULL AND p.kind<>\'exam\' WHERE l.id=?').bind(row.learner_id).first<{name:string;starting_level:string|null}>();
 if(!learner)throw new ExamError('This profile no longer exists.',409);
 const id=certificateId();
 const skills=Object.fromEntries((['reading','listening','writing','speaking'] as const).map(k=>[k,{level:score.sections[k]>=settings.passSection?paper.level:null}]));
 return{id,writes:[
  db.prepare("INSERT INTO cloud_certificates(id,learner_id,kind,result_id,name_on_certificate,level,skills_json,test_version,start_level,sessions_done,hours,issued_at) VALUES(?,?,'achievement',?,?,?,?,?,?,?,?,?)")
   .bind(id,row.learner_id,row.id,learner.name,paper.level,JSON.stringify(skills),paperKey(paper),learner.starting_level,sessions,sessionHours(sessions),at),
  db.prepare('UPDATE cloud_exam_attempts SET certificate_id=?,sessions_done=? WHERE id=? AND certificate_id IS NULL').bind(id,sessions,row.id),
 ]};
}

/**
 * Checks the certificate rule with the sessions counted on the server (see planSessions.ts). Attempts without a
 * certificate keep the latest count; a confirmed pass that now meets the rule gets its certificate.
 */
async function progress(db:LearnerDatabase,learnerId:string){
 await rate(db,'exam-progress:'+learnerId,600,30);
 const sessions=await serverSessionsDone(db,learnerId);
 await db.prepare('UPDATE cloud_exam_attempts SET sessions_done=? WHERE learner_id=? AND certificate_id IS NULL').bind(sessions,learnerId).run();
 const settings=await examSettings(db),rule=await learnerRule(db,learnerId,settings),issued:string[]=[];
 if(rule&&sessions<rule.required)return{issued,rule,sessionsDone:sessions,sessionsLeft:rule.required-sessions};
 const waiting=JSON.parse((await db.prepare("SELECT json_group_array(id) payload FROM cloud_exam_attempts WHERE learner_id=? AND status='confirmed' AND passed=1 AND certificate_id IS NULL").bind(learnerId).first<{payload:string}>())?.payload||'[]') as string[];
 for(const id of waiting){
  const{row,paper}=await attempt(db,learnerId,id),score=parse<{sections:Record<string,number>}|null>(row.score_json,null);if(!score)continue;
  const at=now(),cert=await issueCertificate(db,row,paper,score,settings,at,sessions);
  await db.batch([...cert.writes,db.prepare("INSERT INTO cloud_admin_audit(at,action,learner_id,detail) VALUES(?,'final-exam',?,?)").bind(at,learnerId,`${paper.level} certificate issued after ${sessions} sessions`)]);
  issued.push(cert.id);
 }
 return{issued,rule,sessionsDone:sessions,sessionsLeft:0};
}

async function confirm(db:LearnerDatabase,input:Record<string,unknown>){
 const{row,paper}=await attempt(db,null,String(input.attemptId||''));
 if(row.status==='in_progress')throw new ExamError('This attempt has not been submitted yet.',409);
 const adj=(v:unknown)=>v===undefined||v===null||v===''?undefined:Number.isInteger(Number(v))&&Number(v)>=0&&Number(v)<=100?Number(v):(()=>{throw new ExamError('Scores are whole numbers from 0 to 100.');})();
 const adjusted={writing:adj(input.writing),speaking:adj(input.speaking)},note=typeof input.note==='string'?input.note.trim().slice(0,400):'';
 const settings=await examSettings(db),score=scoreAttempt(paper,parse(row.answers_json,{}),loadProductive(row.productive_json),settings,adjusted.writing!==undefined||adjusted.speaking!==undefined?adjusted:undefined);
 let certificate=row.certificate_id;
 const at=now(),writes=[db.prepare("UPDATE cloud_exam_attempts SET status='confirmed',confirmed_at=?,score_json=?,passed=?,review_note=? WHERE id=?").bind(at,JSON.stringify(score),score.passed?1:0,note||null,row.id)];
 // A pass issues the certificate once the learner has done the required share of the plan's sessions.
 const rule=await learnerRule(db,row.learner_id,settings),done=await serverSessionsDone(db,row.learner_id),sessionsLeft=rule?Math.max(0,rule.required-done):0;
 if(score.passed&&!certificate&&!sessionsLeft){
  const issued=await issueCertificate(db,row,paper,score,settings,at,done);
  certificate=issued.id;writes.push(...issued.writes);
 }
 writes.push(db.prepare("INSERT INTO cloud_admin_audit(at,action,learner_id,detail) SELECT ?,'final-exam',learner_id,? FROM cloud_exam_attempts WHERE id=?").bind(at,`${paper.level} exam confirmed: ${score.overall}% ${score.passed?'pass':'not passed'}`,row.id));
 await db.batch(writes);
 return{ok:true,score,certificateId:score.passed?certificate:null,sessionsLeft:score.passed&&!certificate?sessionsLeft:0};
}

export async function examAdmin(action:string,request:Request,db:LearnerDatabase,input?:Record<string,unknown>){
 try{
  const url=new URL(request.url);
  if(action==='exams'&&request.method==='GET'){
   const approved=await db.prepare("SELECT json_group_array(json_object('paperId',paper_id,'version',version,'status',status,'decidedAt',decided_at,'note',note)) payload FROM cloud_exam_papers").first<{payload:string}>();
   const attempts=await db.prepare("SELECT json_group_array(json_object('id',a.id,'level',a.level,'status',a.status,'startedAt',a.started_at,'submittedAt',a.submitted_at,'passed',a.passed,'overall',json_extract(a.score_json,'$.overall'),'certificateId',a.certificate_id,'sessionsDone',a.sessions_done,'name',l.name,'number',l.number)) payload FROM (SELECT * FROM cloud_exam_attempts ORDER BY CASE status WHEN 'submitted' THEN 0 ELSE 1 END,started_at DESC LIMIT 50) a LEFT JOIN cloud_learners l ON l.id=a.learner_id").first<{payload:string}>();
   const unlocks=await db.prepare("SELECT COALESCE(SUM(status IN ('paid','used') AND NOT retake),0) paid,COALESCE(SUM(status='used'),0) used,COALESCE(SUM(status='used' AND retake),0) retakes,COALESCE(SUM(method='paypal' AND status IN ('paid','used') AND NOT retake),0) paypal,COALESCE(SUM(method='transfer' AND status IN ('paid','used') AND NOT retake),0) transfer FROM (SELECT *,COALESCE(reference LIKE 'retake:%',0) retake FROM cloud_exam_unlocks)").first();
   const approvedSet=await approvedPapers(db);
   return accessJson({papers:ALL_PAPERS.map(p=>({id:p.id,version:p.version,level:p.level,form:formLabel(p),title:p.title,modelledOn:p.modelledOn,questions:paperItems(p).length,inUse:approvedEarlier(p,approvedSet)?.version??null})),upcoming:UPCOMING_LEVELS,
    decisions:JSON.parse(approved?.payload||'[]'),attempts:JSON.parse(attempts?.payload||'[]'),unlocks,settings:await examSettings(db),price:EXAM_PRICE});
  }
  if(action==='exam-paper'&&request.method==='GET'){const p=findPaper(url.searchParams.get('id')||'');if(!p)throw new ExamError('Paper not found.',404);return accessJson({paper:p});}
  if(action==='exam-attempt'&&request.method==='GET')return accessJson(await attemptReview(db,null,url.searchParams.get('id')||''));
  if(request.method!=='POST'||!input)return accessJson({error:'Not found.'},404);
  if(action==='exam-paper-decide'){
   const p=typeof input.paperId==='string'&&typeof input.version==='number'?findPaper(input.paperId,input.version):undefined;if(!p)throw new ExamError('Paper not found.',404);
   if(!['approve','withdraw'].includes(input.action as string))throw new ExamError('Approve or withdraw the paper.');
   const status=input.action==='approve'?'approved':'withdrawn',at=now();
   await db.batch([db.prepare('INSERT INTO cloud_exam_papers(paper_id,version,status,decided_at,note) VALUES(?,?,?,?,?) ON CONFLICT(paper_id,version) DO UPDATE SET status=excluded.status,decided_at=excluded.decided_at,note=excluded.note').bind(p.id,p.version,status,at,typeof input.note==='string'?input.note.slice(0,300):null),
    db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'final-exam',?)").bind(at,`${p.level} paper v${p.version} ${status}`)]);
   return accessJson({ok:true,status});
  }
  if(action==='exam-settings'){
   const price=Number(input.priceMad),overall=Number(input.passOverall),section=Number(input.passSection),share=input.certificateShare===undefined?(await examSettings(db)).certificateShare:Number(input.certificateShare);
   if(![price,overall,section,share].every(Number.isInteger)||price<0||price>10000||overall<1||overall>100||section<0||section>100)throw new ExamError('Use whole numbers: price 0–10,000 MAD, pass marks 0–100.');
   if(share<50||share>100)throw new ExamError('The certificate share is a whole number from 50 to 100%.');
   const at=now();
   await db.batch([db.prepare('INSERT INTO cloud_exam_settings(id,price_mad,pass_overall,pass_section,certificate_share,updated_at) VALUES(1,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET price_mad=excluded.price_mad,pass_overall=excluded.pass_overall,pass_section=excluded.pass_section,certificate_share=excluded.certificate_share,updated_at=excluded.updated_at').bind(price,overall,section,share,at),
    db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'final-exam',?)").bind(at,`Exam settings: ${price} MAD, pass ${overall}% overall, ${section}% per section, certificate after ${share}% of sessions`)]);
   return accessJson({ok:true,settings:await examSettings(db)});
  }
  if(action==='exam-grant'){
   if(!isLevel(input.level))throw new ExamError('Choose an exam level.');
   const learner=await db.prepare('SELECT id FROM cloud_learners WHERE number=?').bind(String(input.number||'')).first<{id:string}>();if(!learner)throw new ExamError('No learner has this number.',404);
   const at=now();
   await db.batch([db.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,created_at,paid_at) VALUES(?,?,?,'admin','paid',?,?)").bind(crypto.randomUUID(),learner.id,input.level,at,at),
    db.prepare("INSERT INTO cloud_admin_audit(at,action,learner_id,detail) VALUES(?,'final-exam',?,?)").bind(at,learner.id,`${input.level} exam granted by the owner`)]);
   return accessJson({ok:true});
  }
  if(action==='exam-confirm')return accessJson(await confirm(db,input));
  return accessJson({error:'Not found.'},404);
 }catch(e){
  if(e instanceof ExamError)return accessJson({error:e.message},e.status);
  return accessJson({error:'The exam admin is temporarily unavailable. Nothing was changed.'},503);
 }
}
