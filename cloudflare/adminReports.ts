import {examSettings} from './finalExam';
import {BURST_LIMITS} from './usageLimits';
import {withUsageOverrides} from './usageSettings';
import {learnerDailyLimit} from './aiShared';
import {MEMBERSHIP_OFFER} from './paypal';
import {emailConfigured,invitationProvider} from './invitationDelivery';
import {billingConfigured,billingEnabled,membership,trialDays} from './membership';
import {getLevelInfo} from '../src/lib/xp';
import {adminPeriod} from '../src/lib/adminPeriod';
import {infrastructureReport} from './adminInfrastructure';
import type {LearnerDatabase,LearnerEnv} from './learners';
import {cleanProgress,cleanBadges} from '../src/lib/cloudProgress';
import {courseCatalogue} from '../src/data/course-catalogue';
import {courseSnapshot,cycleComplete} from '../src/lib/courseProgress';
import ACHIEVEMENTS from './achievementCoverage.json';
import coverage from './contentCoverage.json';
import mocks from './mockCoverage.json';
import assets from './assetCoverage.json';
const safe=(text:string)=>{try{return text.length<=1500000?JSON.parse(text):{};}catch{return {};}};
export function summarize(progress:string,badges:string,xp:number){
 const p=cleanProgress(safe(progress)),b=cleanBadges(safe(badges));
 const courses=courseCatalogue.map(c=>{const ids=c.lessons.map(l=>l.id),s=courseSnapshot(ids,p.modules,p.lessons);return{id:c.id,title:c.title,...s,currentCycles:ids.filter(id=>cycleComplete(p.modules[id])).length,recordedStages:[0,1,2].map(stage=>ids.filter(id=>{const m=p.modules[id];return !!m?.stages[stage]&&(!m.expectedSignatures||m.expectedSignatures[stage]===m.stages[stage].signature);}).length)};});
 const quizzes=Object.entries(p.quizResults).flatMap(([course,rows])=>rows.map(q=>({course,score:q.score,takenAt:q.takenAt})));
 const dates=[...p.events.map(e=>e.at),...Object.values(p.modules).flatMap(m=>[m.lastActiveAt,...Object.values(m.stages).map(s=>s.finishedAt)]),p.lastActiveDate].filter((x):x is string=>!!x).sort();
 return{xp,streak:p.streak,courses,lessons: Object.values(p.lessons).filter(l=>l.completed).length,stages:courses.reduce((n,c)=>n+c.recordedStages.reduce((a,b)=>a+b,0),0),quizzes,badges:Object.entries(b).map(([id,v])=>({id,at:v.unlockedAt})),lastActivity:dates.at(-1)||null};
}
async function rows(db:LearnerDatabase,sql:string,args:unknown[]=[]){const row=await db.prepare(`SELECT json_group_array(json(x.row)) payload FROM (${sql}) x`).bind(...args).first<{payload:string}>();return JSON.parse(row?.payload||'[]');}
export async function refreshSummaries(db:LearnerDatabase){
 const pending=await rows(db,`SELECT json_object('id',p.learner_id,'revision',p.revision,'progress',p.progress_json,'badges',p.badges_json,'xp',p.baseline_xp+p.awarded_xp) row FROM cloud_progress p LEFT JOIN cloud_admin_summaries s ON s.learner_id=p.learner_id WHERE s.revision IS NULL OR s.revision<>p.revision LIMIT 5`);
 if(pending.length)await db.batch(pending.map((p:any)=>db.prepare('INSERT INTO cloud_admin_summaries(learner_id,revision,summary_json,refreshed_at) VALUES(?,?,?,?) ON CONFLICT(learner_id) DO UPDATE SET revision=excluded.revision,summary_json=excluded.summary_json,refreshed_at=excluded.refreshed_at WHERE excluded.revision>=cloud_admin_summaries.revision').bind(p.id,p.revision,JSON.stringify(summarize(p.progress,p.badges,p.xp)),new Date().toISOString())));
 return await db.prepare('SELECT COUNT(*) pending FROM cloud_progress p LEFT JOIN cloud_admin_summaries s ON s.learner_id=p.learner_id WHERE s.revision IS NULL OR s.revision<>p.revision').first<{pending:number}>();
}
/** Practice limits as learners get them now: owner-saved caps over Worker variables over built-in defaults. */
async function invitationSettings(db:LearnerDatabase,env?:LearnerEnv){
 const limitEnv=await withUsageOverrides(db,env as Record<string,string|undefined>|undefined);
 const counts=await db.prepare(`SELECT COUNT(*) total,
  COALESCE(SUM(redeemed_at IS NULL AND revoked_at IS NULL AND expires_at>unixepoch()),0) ready,
  COALESCE(SUM(redeemed_at IS NOT NULL),0) used,
  COALESCE(SUM(redeemed_at IS NULL AND revoked_at IS NOT NULL),0) revoked,
  COALESCE(SUM(redeemed_at IS NULL AND revoked_at IS NULL AND expires_at<=unixepoch()),0) expired FROM cloud_invitations`).first();
 return{accepting:(await db.prepare('SELECT accepting FROM cloud_invitation_settings WHERE id=1').first<{accepting:number}>())?.accepting===1,counts,
  limits:{batch:20,readyCodes:100,expiryDays:[1,7,14,30],pronunciationDaily:learnerDailyLimit('pronunciation',limitEnv),pronunciationMonthlyTotal:500,coachDaily:learnerDailyLimit('coach',limitEnv),coachPerMinute:BURST_LIMITS.coach[0].limit,speechPerMinute:BURST_LIMITS.speech[0].limit,placementDaily:BURST_LIMITS['placement-writing'][1].limit,sessionHours:8}};
}
export async function adminReport(action:string,url:URL,env:LearnerEnv){
 const db=env.LEARNERS_DB!;
 if(action==='catalogue')return{courses:coverage,mocks,assets,achievements:ACHIEVEMENTS.map(({id,title,description,category})=>({id,title,description,category}))};
 if(action==='infrastructure')return infrastructureReport(env);
 if(action==='settings')return{...await invitationSettings(db,env),transfersPending:await db.prepare("SELECT COUNT(*) total FROM cloud_transfer_requests WHERE status='pending'").first<{total:number}>().then(r=>r?.total||0,()=>0),environment:(env as LearnerEnv&{ENGLISHCAMP_ENVIRONMENT?:string}).ENGLISHCAMP_ENVIRONMENT==='staging'?'staging':'production',invitationRequired:env.INVITATION_REQUIRED==='true',emailConfigured:emailConfigured(env),emailProvider:invitationProvider(env),billing:{configured:billingConfigured(env),enabled:billingEnabled(env),sandbox:env.PAYPAL_ENV==='sandbox',trialDays:trialDays(env),priceUSD:MEMBERSHIP_OFFER.price,periodMonths:MEMBERSHIP_OFFER.months,currency:'USD'},invitationRequests:await db.prepare("SELECT COUNT(*) pending FROM cloud_invitation_requests WHERE status IN ('pending','processing')").first(),profile:await db.prepare('SELECT display_name displayName,role_title roleTitle FROM cloud_admin_profile WHERE id=1').first()};
 if(action==='directory'||action==='invitation-directory'){
  const page=Number(url.searchParams.get('page')||1),q=(url.searchParams.get('q')||'').trim(),status=url.searchParams.get('status')||'all';if(!Number.isInteger(page)||page<1||page>10000||q.length>80)throw new TypeError('Invalid pagination');
  const invitation=action==='invitation-directory',allowed=invitation?['all','pending','used','revoked','expired']:['all','approved','suspended','active','inactive'];if(!allowed.includes(status))throw new TypeError('Invalid filter');
  if(invitation){
   const condition=status==='pending'?'redeemed_at IS NULL AND revoked_at IS NULL AND expires_at>unixepoch()':status==='used'?'redeemed_at IS NOT NULL':status==='revoked'?'redeemed_at IS NULL AND revoked_at IS NOT NULL':status==='expired'?'redeemed_at IS NULL AND revoked_at IS NULL AND expires_at<=unixepoch()':'1=1';
   const pattern='%'+q.replace(/[~%_]/g,'~$&')+'%',where=`(label LIKE ? ESCAPE '~' OR recipient_name LIKE ? ESCAPE '~' OR recipient_email LIKE ? ESCAPE '~') AND (${condition})`,args=[pattern,pattern,pattern];
   const total=(await db.prepare('SELECT COUNT(*) total FROM cloud_invitations WHERE '+where).bind(...args).first<{total:number}>())?.total||0;
   const currentPage=Math.min(page,Math.max(1,Math.ceil(total/25)));
   return{...await invitationSettings(db,env),total,page:currentPage,items:await rows(db,`SELECT json_object('id',id,'label',label,'recipientName',recipient_name,'recipientEmail',recipient_email,'deliveryState',delivery_state,'code',display_code,'created',created_at,'expires',expires_at,'used',redeemed_at,'revoked',revoked_at) row FROM cloud_invitations WHERE ${where} ORDER BY created_at DESC,id LIMIT 25 OFFSET ?`,[...args,(currentPage-1)*25])};
  }
  const pending=await refreshSummaries(db),period=url.searchParams.get('registered')||'all';if(!['all','7','30','90','365'].includes(period))throw new TypeError('Invalid registration period');
  const activity=url.searchParams.get('activity')||(status==='active'||status==='inactive'?status:'all'),access=status==='active'||status==='inactive'?'all':status;
  const sort=url.searchParams.get('sort')||'created',direction=url.searchParams.get('direction')||'desc';
  if(!['all','active','inactive'].includes(activity)||!['name','created','xp'].includes(sort)||!['asc','desc'].includes(direction))throw new TypeError('Invalid directory sort');
  const registeredSince=period==='all'?'':new Date(Date.now()-Number(period)*86400000).toISOString(),pattern='%'+q.replace(/[~%_]/g,'~$&')+'%',profileNumber=/^EC-0*\d+$/i.test(q)?Number(q.slice(3)):-1;
  const base=`l.created_at>=? AND (l.name LIKE ? ESCAPE '~' OR CAST(l.number AS TEXT) LIKE ? ESCAPE '~' OR l.id LIKE ? ESCAPE '~' OR l.number=? OR EXISTS(SELECT 1 FROM cloud_invitations i WHERE i.redeemed_by=l.id AND i.recipient_email LIKE ? ESCAPE '~')) AND (?='all' OR (?='active' AND julianday(json_extract(s.summary_json,'$.lastActivity'))>=julianday('now','-7 days')) OR (?='inactive' AND COALESCE(julianday(json_extract(s.summary_json,'$.lastActivity')),0)<julianday('now','-7 days')))`;
  const args=[registeredSince,pattern,pattern,pattern,profileNumber,pattern,activity,activity,activity],from=' FROM cloud_learners l JOIN cloud_access a ON a.learner_id=l.id LEFT JOIN cloud_admin_summaries s ON s.learner_id=l.id';
  const counts=await db.prepare("SELECT COUNT(*) total,COALESCE(SUM(a.status='approved'),0) approved,COALESCE(SUM(a.status='suspended'),0) suspended"+from+' WHERE '+base).bind(...args).first();
  const where=base+" AND (?='all' OR a.status=?)",filterArgs=[...args,access,access];
  const total=(await db.prepare('SELECT COUNT(*) total'+from+' WHERE '+where).bind(...filterArgs).first<{total:number}>())?.total||0,currentPage=Math.min(page,Math.max(1,Math.ceil(total/25)));
  const order={name:'l.name COLLATE NOCASE',created:'l.created_at',xp:"COALESCE(json_extract(s.summary_json,'$.xp'),0)"}[sort as 'name'|'created'|'xp'];
  const overview=await db.prepare("SELECT COUNT(*) total,COALESCE(SUM(a.status='approved'),0) approved,COALESCE(SUM(a.status='suspended'),0) paused FROM cloud_learners l JOIN cloud_access a ON a.learner_id=l.id").first();
  const visibleOrder={name:'v.name COLLATE NOCASE',created:'v.created_at',xp:"COALESCE(json_extract(v.summary_json,'$.xp'),0)"}[sort as 'name'|'created'|'xp'];
  const items=await rows(db,`WITH visible AS (
    SELECT l.id,l.name,l.number,l.fruit,l.created_at,a.status,a.source,s.summary_json
    ${from} WHERE ${where} ORDER BY ${order} ${direction.toUpperCase()},l.number DESC LIMIT 25 OFFSET ?
  )
  SELECT json_object('id',v.id,'name',v.name,'number',v.number,'fruit',v.fruit,
   'email',(SELECT recipient_email FROM cloud_invitations WHERE redeemed_by=v.id AND recipient_email IS NOT NULL LIMIT 1),
   'created',v.created_at,'status',v.status,'source',v.source,'summary',json(v.summary_json),
   'plan',json((SELECT json_object('total',p.weeks*p.days_per_week,'done',(SELECT COUNT(*) FROM cloud_plan_sessions ps WHERE ps.learner_id=v.id AND ps.plan_id=p.id)) FROM cloud_study_plans p WHERE p.learner_id=v.id AND p.archived_at IS NULL AND p.kind<>'exam')),
   'certificate',(SELECT id FROM cloud_certificates c WHERE c.learner_id=v.id AND c.kind='achievement' AND c.revoked_at IS NULL ORDER BY c.issued_at DESC LIMIT 1),
   'payment',json_object(
    'mode',COALESCE(m.mode,'legacy'),
    'trialUntil',COALESCE(m.trial_until,0),
    'subscriptionStatus',(SELECT status FROM cloud_subscriptions WHERE learner_id=v.id ORDER BY created_at DESC,id DESC LIMIT 1),
    'paidUntil',(SELECT COALESCE(MAX(p.paid_until),0) FROM cloud_subscriptions sub
      JOIN cloud_subscription_payments p ON p.subscription_id=sub.id
      WHERE sub.learner_id=v.id AND p.state='paid'
        AND NOT EXISTS(SELECT 1 FROM cloud_billing_reversals r WHERE r.sale_id=p.id)),
    'lastPaidAt',(SELECT COALESCE(MAX(p.paid_at),0) FROM cloud_subscriptions sub
      JOIN cloud_subscription_payments p ON p.subscription_id=sub.id
      WHERE sub.learner_id=v.id AND p.state='paid'
        AND NOT EXISTS(SELECT 1 FROM cloud_billing_reversals r WHERE r.sale_id=p.id)))) row
   FROM visible v LEFT JOIN cloud_memberships m ON m.learner_id=v.id
   ORDER BY ${visibleOrder} ${direction.toUpperCase()},v.number DESC`,
   [...filterArgs,(currentPage-1)*25]);
  return{total,page:currentPage,counts,overview,pending:pending?.pending,items,certificateShare:(await examSettings(db)).certificateShare,
   billing:{enabled:billingEnabled(env),sandbox:env.PAYPAL_ENV==='sandbox',asOf:Math.floor(Date.now()/1000)}};
 }
 const pending=await refreshSummaries(db);
 if(action==='detail'){
  const id=url.searchParams.get('id')||'';if(!id||id.length>64)throw new TypeError('Invalid learner');
  const record=await db.prepare(`SELECT l.id,l.name,l.number,l.fruit,l.created_at,a.status,a.source,p.revision,p.updated_at,p.progress_json,p.badges_json,COALESCE(p.baseline_xp+p.awarded_xp,0) xp,
   (SELECT recipient_email FROM cloud_invitations WHERE redeemed_by=l.id AND recipient_email IS NOT NULL LIMIT 1) email
   FROM cloud_learners l JOIN cloud_access a ON a.learner_id=l.id LEFT JOIN cloud_progress p ON p.learner_id=l.id WHERE l.id=?`).bind(id).first<any>();
  if(!record)return{learner:null};
  const {progress_json,badges_json,...account}=record,progress=cleanProgress(safe(progress_json)),summary=summarize(progress_json,badges_json,record.xp),level=getLevelInfo(record.xp);
  return{emailConfigured:emailConfigured(env),learner:{...account,summary,learningLevel:{level:level.level,title:level.title,nextXP:Number.isFinite(level.nextXP)?level.nextXP:null},
   membership:await membership(db,id,env),
   studyPlan:await db.prepare("SELECT id,kind,starting_level startingLevel,weeks,start_date startDate,days_per_week daysPerWeek,minutes,tested,created_at createdAt FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NULL AND kind<>'exam'").bind(id).first(),
   examPlan:await db.prepare("SELECT id,exam,exam_date examDate,starting_level startingLevel,weeks,start_date startDate,created_at createdAt FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NULL AND kind='exam'").bind(id).first().catch(()=>null),
   certificates:JSON.parse((await db.prepare("SELECT json_group_array(json_object('id',id,'kind',kind,'level',level,'issuedAt',issued_at,'revokedAt',revoked_at)) payload FROM (SELECT * FROM cloud_certificates WHERE learner_id=? ORDER BY issued_at DESC LIMIT 20)").bind(id).first<{payload:string}>().catch(()=>null))?.payload||'[]'),
   archivedPlans:(await db.prepare('SELECT COUNT(*) total FROM cloud_study_plans WHERE learner_id=? AND archived_at IS NOT NULL').bind(id).first<{total:number}>())?.total||0,
   notesCount:(await db.prepare("SELECT COUNT(*) total FROM cloud_notes WHERE learner_id=? AND body<>''").bind(id).first<{total:number}>())?.total||0,
   mail:await db.prepare("SELECT COALESCE(SUM(status='accepted'),0) accepted,MAX(CASE WHEN status='accepted' THEN created_at END) lastSent FROM cloud_admin_mail WHERE learner_id=?").bind(id).first(),
   badgeDetails:summary.badges.map(b=>({...b,title:ACHIEVEMENTS.find(a=>a.id===b.id)?.title||b.id})),
   evidence:courseCatalogue.flatMap(c=>c.lessons.filter(l=>progress.lessons[l.id]?.completed||progress.modules[l.id]).map(l=>({id:l.id,course:c.title,title:l.title,completed:!!progress.lessons[l.id]?.completed,stages:Object.entries(progress.modules[l.id]?.stages||{}).map(([stage,s])=>({stage,finishedAt:s.finishedAt,outcome:s.outcome}))})))},sync:'Last synchronized learning records only.'};
 }
 const {since,until}=adminPeriod(url);
 const totals=await db.prepare(`SELECT (SELECT COALESCE(SUM(baseline_xp+awarded_xp),0) FROM cloud_progress) totalXp,COUNT(*) learners,SUM(a.status='approved') approved,SUM(a.status='suspended') suspended,SUM(a.source='invitation') invited,SUM(l.created_at>=? AND l.created_at<?) registrations FROM cloud_learners l JOIN cloud_access a ON a.learner_id=l.id`).bind(since,until).first();
 // M3: which path each learner is on. Tested = a level-test certificate or a plan built from a test result;
 // CEFR plan = an active study plan to the next level; exam plan = an active exam calendar (kind 'exam', step M6).
 const paths=await db.prepare(`SELECT COALESCE(SUM(tested),0) tested,COALESCE(SUM(cefr),0) cefrPlan,COALESCE(SUM(exam),0) examPlan,COALESCE(SUM(NOT tested AND NOT cefr AND NOT exam),0) neither FROM (
   SELECT EXISTS(SELECT 1 FROM cloud_certificates c WHERE c.learner_id=l.id AND c.kind='placement' AND c.revoked_at IS NULL) OR EXISTS(SELECT 1 FROM cloud_study_plans p WHERE p.learner_id=l.id AND p.tested=1) tested,
    EXISTS(SELECT 1 FROM cloud_study_plans p WHERE p.learner_id=l.id AND p.archived_at IS NULL AND p.kind<>'exam') cefr,
    EXISTS(SELECT 1 FROM cloud_study_plans p WHERE p.learner_id=l.id AND p.archived_at IS NULL AND p.kind='exam') exam
   FROM cloud_learners l)`).first().catch(()=>null);
 // M4: average sessions done per week on 6-month plans, from the summaries learners chose to share (#94).
 const pace=await db.prepare(`SELECT COUNT(*) plans,AVG(done/MAX(1.0,MIN(26.0,(julianday(date('now'))-julianday(start))/7.0))) perWeek FROM (
   SELECT CAST(json_extract(records_json,'$.studyPlan.lessonsDone') AS REAL) done,json_extract(records_json,'$.studyPlan.startDate') start
   FROM cloud_learning_records WHERE json_extract(records_json,'$.studyPlan.weeks')=26) WHERE julianday(start)<=julianday('now')`).first<{plans:number;perWeek:number|null}>().catch(()=>null);
 // M6: active exam calendars by exam.
 const byExam=await rows(db,"SELECT json_object('exam',exam,'count',COUNT(*)) row FROM cloud_study_plans WHERE archived_at IS NULL AND kind='exam' GROUP BY exam ORDER BY exam").catch(()=>[]);
 if(paths)(paths as Record<string,unknown>).examPlans=byExam;
 if(paths)(paths as Record<string,unknown>).pace={plans:pace?.plans||0,perWeek:pace?.perWeek==null?null:Math.round(pace.perWeek*10)/10};
 const invitations=await db.prepare(`SELECT COUNT(*) total,COALESCE(SUM(redeemed_at IS NOT NULL),0) used,COALESCE(SUM(redeemed_at IS NULL AND revoked_at IS NULL AND expires_at>unixepoch()),0) pending,COALESCE(SUM(redeemed_at IS NULL AND revoked_at IS NOT NULL),0) revoked,COALESCE(SUM(redeemed_at IS NULL AND revoked_at IS NULL AND expires_at<=unixepoch()),0) expired FROM cloud_invitations`).first();
 const cached=await rows(db,`SELECT summary_json row FROM cloud_admin_summaries ORDER BY learner_id LIMIT 201`),quizzes=cached.flatMap((s:any)=>s.quizzes).filter((q:any)=>Date.parse(q.takenAt)>=Date.parse(since)&&Date.parse(q.takenAt)<Date.parse(until)),allBadges=cached.flatMap((s:any)=>s.badges);
 const awardDays=new Map<string,number>();for(const badge of allBadges){if(Date.parse(badge.at)>=Date.parse(since)&&Date.parse(badge.at)<Date.parse(until)){const day=badge.at.slice(0,10);awardDays.set(day,(awardDays.get(day)||0)+1);}}
 return{period:{since,until},awardsTimeline:Array.from(awardDays,([label,value])=>({label,value})).sort((a,b)=>a.label.localeCompare(b.label)),quiz:{count:quizzes.length,average:quizzes.length?Math.round(quizzes.reduce((n:number,q:any)=>n+q.score,0)/quizzes.length*10)/10:null,bins:[0,25,50,75].map(n=>({label:`${n}–${n===75?100:n+24}%`,value:quizzes.filter((q:any)=>q.score>=n&&(n===75||q.score<n+25)).length}))},awards:ACHIEVEMENTS.map(a=>({id:a.id,category:a.category,title:a.title,count:allBadges.filter((b:any)=>b.id===a.id).length,period:allBadges.filter((b:any)=>b.id===a.id&&Date.parse(b.at)>=Date.parse(since)&&Date.parse(b.at)<Date.parse(until)).length})),totals,paths,invitations,accepting:(await db.prepare('SELECT accepting FROM cloud_invitation_settings WHERE id=1').first<any>())?.accepting===1,pending:pending?.pending,xpByActivity:await rows(db,`SELECT json_object('kind',kind,'value',SUM(xp),'count',COUNT(*)) row FROM cloud_events WHERE at>=? AND at<? GROUP BY kind ORDER BY SUM(xp) DESC`,[since,until]),scope:'Cumulative learning totals from synchronized online profiles only. Date range applies to timestamped registrations, redemptions, events and quiz attempts. Imported/guest histories may be incomplete; device-only guests are unknown.',summaries:cached.map(({quizzes,badges,...s}:any)=>({...s,badgeCount:badges.length})),registrations:await rows(db,`SELECT json_object('day',substr(created_at,1,10),'value',COUNT(*)) row FROM cloud_learners WHERE created_at>=? AND created_at<? GROUP BY substr(created_at,1,10) ORDER BY created_at`,[since,until]),redemptions:await rows(db,`SELECT json_object('day',date(redeemed_at,'unixepoch'),'value',COUNT(*)) row FROM cloud_invitations WHERE redeemed_at>=? AND redeemed_at<? GROUP BY date(redeemed_at,'unixepoch') ORDER BY redeemed_at`,[Math.floor(Date.parse(since)/1000),Math.floor(Date.parse(until)/1000)]),activity:await rows(db,`SELECT json_object('day',substr(at,1,10),'value',COUNT(*),'xp',SUM(xp)) row FROM cloud_events WHERE at>=? AND at<? GROUP BY substr(at,1,10) ORDER BY at`,[since,until])};
}
