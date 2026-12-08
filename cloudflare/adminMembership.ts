import {accessJson} from './access';
import {reconcile} from './billing';
import {billingConfigured,billingEnabled,trialDays} from './membership';
import {BillingError,MEMBERSHIP_OFFER,paypal} from './paypal';
import type {LearnerDatabase,LearnerEnv} from './learners';
import {LEARNING_SETTINGS,learningSettings,saveLearningSettings} from './learningSettings';
import {transferAdmin} from './transfers';

/** Owner-only membership operations. Every change is bounded, confirmed in the UI and written to cloud_admin_audit. */
export class MembershipAdminError extends Error{constructor(message:string,readonly status=400){super(message);}}
const now=()=>Math.floor(Date.now()/1000);
const DAY=86400,EXTEND_OPTIONS=[7,14,30],MAX_AHEAD=90*DAY,PAGE=25;
const FILTERS=['all','paid','trial','ended','renewing','cancelled','attention'] as const;
const maskPlan=(id?:string)=>id&&/^P-[A-Z0-9]+$/.test(id)?'P-…'+id.slice(-4):null;
const subscriptionId=(id:unknown)=>typeof id==='string'&&/^I-[A-Z0-9]{1,40}$/.test(id)?id:'';
const requestId=(id:unknown)=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)?id:'';

async function list(db:LearnerDatabase,sql:string,args:unknown[]){
 const row=await db.prepare(`SELECT json_group_array(json(row)) payload FROM (${sql})`).bind(...args).first<{payload:string}>();
 return JSON.parse(row?.payload||'[]');
}
// One row per learner who is on a trial or has ever opened a PayPal checkout. Grandfathered profiles never pay and are only counted.
// Paid time: verified PayPal payments and approved bank transfers.
const MEMBERS=`WITH paid AS (
  SELECT learner_id,MAX(paid_until) paid_until,MAX(paid_at) paid_at,MAX(transfer) transfer FROM (
   SELECT s.learner_id,p.paid_until,p.paid_at,0 transfer FROM cloud_subscription_payments p JOIN cloud_subscriptions s ON s.id=p.subscription_id
   WHERE p.state='paid' AND NOT EXISTS(SELECT 1 FROM cloud_billing_reversals r WHERE r.sale_id=p.id)
   UNION ALL SELECT learner_id,paid_until,decided_at,1 FROM cloud_transfer_requests WHERE status='approved' AND learner_id IS NOT NULL
  ) GROUP BY learner_id
 ),issues AS (
  SELECT s.learner_id,COUNT(*) total FROM cloud_subscription_payments p JOIN cloud_subscriptions s ON s.id=p.subscription_id WHERE p.state IN ('refunded','reversed') GROUP BY s.learner_id
 ),m AS (
  SELECT l.id,l.name,l.number,COALESCE(mm.mode,'legacy') mode,COALESCE(mm.trial_until,0) trial_until,COALESCE(paid.paid_until,0) paid_until,COALESCE(paid.paid_at,0) paid_at,COALESCE(paid.transfer,0) transfer,COALESCE(issues.total,0) issues,
   s.id sub_id,s.status sub_status,s.plan_id,COALESCE(s.verified_at,0) verified_at
  FROM cloud_learners l LEFT JOIN cloud_memberships mm ON mm.learner_id=l.id LEFT JOIN paid ON paid.learner_id=l.id LEFT JOIN issues ON issues.learner_id=l.id
  LEFT JOIN cloud_subscriptions s ON s.id=(SELECT id FROM cloud_subscriptions WHERE learner_id=l.id ORDER BY created_at DESC,id DESC LIMIT 1)
 ),members AS (
  SELECT *,CASE WHEN paid_until>?1 THEN 'paid' WHEN mode='trial' AND trial_until>?1 THEN 'trial' WHEN mode='trial' THEN 'ended' ELSE 'grandfathered' END state FROM m WHERE mode='trial' OR sub_id IS NOT NULL
 )`;
const FILTER_SQL:Record<typeof FILTERS[number],string>={
 all:'1=1',paid:"state='paid'",trial:"state='trial'",ended:"state='ended'",
 renewing:"sub_status='ACTIVE' AND paid_until>?1 AND paid_until<=?1+30*86400",
 cancelled:"sub_status IN ('CANCELLED','EXPIRED')",
 attention:"(sub_status IN ('SUSPENDED','APPROVAL_PENDING','APPROVED') OR issues>0)",
};

export async function membershipReport(url:URL,env:LearnerEnv){
 const db=env.LEARNERS_DB!,at=now(),page=Number(url.searchParams.get('page')||1),q=(url.searchParams.get('q')||'').trim(),filter=(url.searchParams.get('status')||'all') as typeof FILTERS[number];
 if(!Number.isInteger(page)||page<1||page>10000||q.length>80||!FILTERS.includes(filter))throw new TypeError('Invalid membership filter');
 const counts=await db.prepare(`${MEMBERS} SELECT COUNT(*) total,
   COALESCE(SUM(state='paid'),0) paid,COALESCE(SUM(state='trial'),0) trial,COALESCE(SUM(state='ended'),0) ended,
   COALESCE(SUM(${FILTER_SQL.renewing}),0) renewing,COALESCE(SUM(${FILTER_SQL.cancelled}),0) cancelled,COALESCE(SUM(${FILTER_SQL.attention}),0) attention,
   COALESCE(SUM(sub_status='APPROVAL_PENDING' OR sub_status='APPROVED'),0) pending,COALESCE(SUM(sub_status='SUSPENDED'),0) suspended,COALESCE(SUM(issues),0) reversals
   FROM members`).bind(at).first<Record<string,number>>();
 const grandfathered=(await db.prepare("SELECT COUNT(*) total FROM cloud_learners l LEFT JOIN cloud_memberships m ON m.learner_id=l.id WHERE COALESCE(m.mode,'legacy')='legacy'").first<{total:number}>())?.total||0;
 const pattern='%'+q.replace(/[~%_]/g,'~$&')+'%',profileNumber=/^EC-0*\d+$/i.test(q)?Number(q.slice(3)):-1;
 const where=`${FILTER_SQL[filter]} AND (name LIKE ?2 ESCAPE '~' OR id LIKE ?2 ESCAPE '~' OR COALESCE(sub_id,'') LIKE ?2 ESCAPE '~' OR number=?3)`;
 const total=(await db.prepare(`${MEMBERS} SELECT COUNT(*) total FROM members WHERE ${where}`).bind(at,pattern,profileNumber).first<{total:number}>())?.total||0;
 const currentPage=Math.min(page,Math.max(1,Math.ceil(total/PAGE)));
 const items=await list(db,`${MEMBERS} SELECT json_object('id',id,'name',name,'number',number,'mode',mode,'state',state,'trialUntil',trial_until,'paidUntil',paid_until,'lastPaidAt',paid_at,'issues',issues,'transfer',transfer=1,
   'subscriptionId',sub_id,'subscriptionStatus',sub_status,'verifiedAt',verified_at,'plan',CASE WHEN sub_id IS NULL THEN NULL WHEN plan_id=?4 THEN 'current' WHEN plan_id=?5 THEN 'legacy' ELSE 'other' END) row
   FROM members WHERE ${where} ORDER BY CASE state WHEN 'ended' THEN 0 ELSE 1 END,MAX(paid_until,trial_until) ASC,number DESC LIMIT ${PAGE} OFFSET ?6`,
  [at,pattern,profileNumber,env.PAYPAL_PLAN_ID||'',env.PAYPAL_LEGACY_PLAN_ID||'',(currentPage-1)*PAGE]);
 const audit=await list(db,`SELECT json_object('at',a.at,'action',a.action,'detail',a.detail,'learner',l.name,'number',l.number) row FROM cloud_admin_audit a LEFT JOIN cloud_learners l ON l.id=a.learner_id WHERE (a.action LIKE 'membership-%') ORDER BY a.at DESC,a.id DESC LIMIT 8`,[]);
 const environment=env.PAYPAL_ENV==='live'||env.PAYPAL_ENV==='sandbox'?env.PAYPAL_ENV:null;
 const settings=await learningSettings(db),funnel=await planFunnel(db,at);
 return{asOf:at,page:currentPage,total,items,audit,counts:{...counts,grandfathered},funnel,
  settings:{planPreviewLock:{value:settings.planPreviewLock===1,label:LEARNING_SETTINGS.planPreviewLock.label}},
  offer:{price:MEMBERSHIP_OFFER.price,months:MEMBERSHIP_OFFER.months,currency:MEMBERSHIP_OFFER.currency,trialDays:trialDays(env),environment,configured:billingConfigured(env),enabled:billingEnabled(env),
   plan:maskPlan(env.PAYPAL_PLAN_ID),legacyPlan:maskPlan(env.PAYPAL_LEGACY_PLAN_ID),
   dashboard:environment==='sandbox'?'https://www.sandbox.paypal.com/billing/subscriptions':environment==='live'?'https://www.paypal.com/billing/subscriptions':null},
  extendOptions:EXTEND_OPTIONS,maxAheadDays:MAX_AHEAD/DAY};
}

const FUNNEL_WINDOWS=[7,30,90];
/**
 * Plan-to-payment funnel per window, counted on profiles created in that window that are on the trial model:
 * signed up → built a plan → subscribed (PayPal approved, even if not charged yet) → paid.
 * "During trial" is the share of subscriptions approved before the trial ended.
 */
async function planFunnel(db:LearnerDatabase,at:number){
 const out=[];
 for(const days of FUNNEL_WINDOWS){
  // cloud_learners.created_at is an ISO timestamp.
  const since=new Date((at-days*DAY)*1000).toISOString();
  const row=await db.prepare(`WITH cohort AS (
    SELECT l.id,m.trial_until FROM cloud_learners l JOIN cloud_memberships m ON m.learner_id=l.id WHERE m.mode='trial' AND l.created_at>=?
   ),sub AS (
    -- Counted only while PayPal holds an agreement, or once it has charged: a checkout cancelled before payment is not a subscriber.
    SELECT s.learner_id,MIN(s.created_at) first_at FROM cloud_subscriptions s WHERE s.learner_id IS NOT NULL AND (s.status IN ('APPROVED','ACTIVE','SUSPENDED') OR EXISTS(SELECT 1 FROM cloud_subscription_payments p WHERE p.subscription_id=s.id)) GROUP BY s.learner_id
   )
   SELECT COUNT(*) signedUp,
    COALESCE(SUM(EXISTS(SELECT 1 FROM cloud_study_plans p WHERE p.learner_id=c.id)),0) planned,
    COALESCE(SUM(sub.learner_id IS NOT NULL),0) subscribed,
    COALESCE(SUM(sub.first_at<c.trial_until),0) duringTrial,
    COALESCE(SUM(EXISTS(SELECT 1 FROM cloud_subscription_payments pp JOIN cloud_subscriptions ss ON ss.id=pp.subscription_id WHERE ss.learner_id=c.id AND pp.state='paid') OR EXISTS(SELECT 1 FROM cloud_transfer_requests t WHERE t.learner_id=c.id AND t.status='approved')),0) paid
   FROM cohort c LEFT JOIN sub ON sub.learner_id=c.id`).bind(since).first<Record<string,number>>();
  out.push({days,signedUp:row?.signedUp||0,planned:row?.planned||0,subscribed:row?.subscribed||0,duringTrial:row?.duringTrial||0,paid:row?.paid||0});
 }
 return out;
}

/** Owner switch: whether a tested learner on the trial must pay to unlock weeks 2–26 of the plan. */
async function saveSettings(env:LearnerEnv,body:Record<string,unknown>){
 const value=body.planPreviewLock;
 if(typeof value!=='boolean')throw new MembershipAdminError('Choose on or off.');
 const result=await saveLearningSettings(env.LEARNERS_DB!,{planPreviewLock:value?1:0});
 if('error' in result)throw new MembershipAdminError(result.error||'Nothing was saved.');
 return{ok:true,changed:result.changed,planPreviewLock:value};
}

async function pruneAudit(db:LearnerDatabase){if(Math.random()<.05)await db.prepare('DELETE FROM cloud_admin_audit WHERE at<?').bind(now()-365*DAY).run();}

/** Re-read one subscription from PayPal with the same checks as the webhook. Never grants access by itself. */
async function refresh(env:LearnerEnv,body:Record<string,unknown>){
 const db=env.LEARNERS_DB!,id=subscriptionId(body.id);if(!id)throw new MembershipAdminError('Choose a PayPal subscription.');
 const stored=await db.prepare('SELECT learner_id,status FROM cloud_subscriptions WHERE id=?').bind(id).first<{learner_id:string|null;status:string}>();
 if(!stored)throw new MembershipAdminError('Subscription not found.',404);
 if(!billingConfigured(env))throw new MembershipAdminError('PayPal is not configured for this environment.',503);
 try{await reconcile(env,id,await paypal(env),true);}
 catch(e){if(e instanceof BillingError)throw e;throw new MembershipAdminError('PayPal could not be reached. Nothing was changed.',503);}
 const after=await db.prepare('SELECT status,paid_until FROM cloud_subscriptions WHERE id=?').bind(id).first<{status:string;paid_until:number}>();
 await db.prepare('INSERT INTO cloud_admin_audit(at,action,learner_id,detail) VALUES(?,?,?,?)').bind(now(),'membership-refresh',stored.learner_id,`${stored.status} → ${after?.status||stored.status}`).run();
 await pruneAudit(db);
 return{ok:true,status:after?.status||stored.status,paidUntil:after?.paid_until||0};
}

/** Adds free days to a trial profile. Bounded to 7/14/30 days and at most 90 days ahead; idempotent per request ID. */
async function extend(env:LearnerEnv,body:Record<string,unknown>){
 const db=env.LEARNERS_DB!,learner=typeof body.id==='string'&&body.id.length<=64?body.id:'',days=Number(body.days),request=requestId(body.requestId);
 if(!learner||!EXTEND_OPTIONS.includes(days)||!request)throw new MembershipAdminError('Choose a learner and 7, 14 or 30 days.');
 const done=await db.prepare("SELECT detail FROM cloud_admin_audit WHERE request_id=? AND action='membership-extend' AND learner_id=?").bind(request,learner).first();
 if(done){const row=await db.prepare('SELECT trial_until FROM cloud_memberships WHERE learner_id=?').bind(learner).first<{trial_until:number}>();return{ok:true,trialUntil:row?.trial_until||0,repeated:true};}
 const row=await db.prepare('SELECT mode,trial_until FROM cloud_memberships WHERE learner_id=?').bind(learner).first<{mode:string;trial_until:number|null}>();
 // A grandfathered profile (legacy mode, or no membership row from before billing) has free access with no end date.
 // Only an explicit fromLegacy request moves it to a dated free trial; its progress is not touched.
 if(!row||row.mode==='legacy'){
  if(body.fromLegacy!==true)throw new MembershipAdminError(row?'This profile already has free access. Nothing was changed.':'Learner not found.',row?409:404);
  return startTrial(db,learner,days,request,!!row);
 }
 if(row.mode!=='trial')throw new MembershipAdminError('This profile already has free access. Nothing was changed.',409);
 const at=now(),previous=row.trial_until||0,until=Math.max(previous,at)+days*DAY;
 if(until>at+MAX_AHEAD)throw new MembershipAdminError('Free access can be extended up to 90 days ahead. Nothing was changed.',409);
 // The audit row is written only when the guarded update applied, in the same transaction.
 const[updated]=await db.batch([
  db.prepare("UPDATE cloud_memberships SET trial_until=? WHERE learner_id=? AND mode='trial' AND COALESCE(trial_until,0)=?").bind(until,learner,previous),
  db.prepare("INSERT INTO cloud_admin_audit(request_id,at,action,learner_id,detail) SELECT ?,?,'membership-extend',?,? WHERE (SELECT trial_until FROM cloud_memberships WHERE learner_id=?)=?").bind(request,at,learner,`+${days} days`,learner,until),
 ]);
 if(!updated?.meta?.changes)throw new MembershipAdminError('This profile changed while you were editing. Refresh and try again.',409);
 await pruneAudit(db);
 return{ok:true,trialUntil:until};
}

/** Moves a grandfathered profile to a free trial ending in `days` days. Guarded so a double click applies once. */
async function startTrial(db:LearnerDatabase,learner:string,days:number,request:string,hasRow:boolean){
 const at=now(),until=at+days*DAY;
 const exists=await db.prepare('SELECT 1 FROM cloud_learners WHERE id=?').bind(learner).first();
 if(!exists)throw new MembershipAdminError('Learner not found.',404);
 const[updated]=await db.batch([
  hasRow?db.prepare("UPDATE cloud_memberships SET mode='trial',trial_until=? WHERE learner_id=? AND mode='legacy'").bind(until,learner)
   :db.prepare("INSERT INTO cloud_memberships(learner_id,mode,trial_until,created_at) SELECT ?,'trial',?,? WHERE NOT EXISTS(SELECT 1 FROM cloud_memberships WHERE learner_id=?)").bind(learner,until,at,learner),
  db.prepare("INSERT INTO cloud_admin_audit(request_id,at,action,learner_id,detail) SELECT ?,?,'membership-extend',?,? WHERE (SELECT trial_until FROM cloud_memberships WHERE learner_id=? AND mode='trial')=?").bind(request,at,learner,`grandfathered → trial, ${days} days`,learner,until),
 ]);
 if(!updated?.meta?.changes)throw new MembershipAdminError('This profile changed while you were editing. Refresh and try again.',409);
 await pruneAudit(db);
 return{ok:true,trialUntil:until,fromLegacy:true};
}

export async function membershipAdmin(action:string,request:Request,env:LearnerEnv,body?:Record<string,unknown>){
 if(action.startsWith('membership-transfer'))return transferAdmin(action,request,env,body);
 try{
  if(action==='membership'&&request.method==='GET')return accessJson(await membershipReport(new URL(request.url),env));
  if(action==='membership-refresh'&&request.method==='POST')return accessJson(await refresh(env,body||{}));
  if(action==='membership-extend'&&request.method==='POST')return accessJson(await extend(env,body||{}));
  if(action==='membership-settings'&&request.method==='POST')return accessJson(await saveSettings(env,body||{}));
  return accessJson({error:'Not found.'},404);
 }catch(e){
  if(e instanceof TypeError)return accessJson({error:'Choose valid filters and pagination.'},400);
  if(e instanceof MembershipAdminError)return accessJson({error:e.message},e.status);
  if(e instanceof BillingError)return accessJson({error:e.message},e.status>=400&&e.status<600?e.status:503);
  return accessJson({error:'Membership records are temporarily unavailable. No learner records were changed.'},503);
 }
}
