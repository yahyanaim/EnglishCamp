import {MEMBERSHIP_OFFER} from './paypal';
import {learningSettings} from './learningSettings';
import {learnerTransfer} from './transfers';
import type {LearnerDatabase,LearnerEnv} from './learners';
export type BillingEnv={TRIAL_DAYS?:string;PAYPAL_ENV?:string;PAYPAL_CLIENT_ID?:string;PAYPAL_CLIENT_SECRET?:string;PAYPAL_PLAN_ID?:string;PAYPAL_WEBHOOK_ID?:string;PAYPAL_LEGACY_PLAN_ID?:string;BILLING_ENABLED?:string};
export const billingConfigured=(env:BillingEnv)=>['live','sandbox'].includes(env.PAYPAL_ENV||'')&&!!env.PAYPAL_CLIENT_ID&&!!env.PAYPAL_CLIENT_SECRET&&/^P-[A-Z0-9]+$/.test(env.PAYPAL_PLAN_ID||'')&&!!env.PAYPAL_WEBHOOK_ID;
/** Free days a new profile gets while billing is on (default 7, bounded 0–30). Staging sets 0 so checkout can be tested at once. */
export const trialDays=(env:BillingEnv)=>{const raw=Number(env.TRIAL_DAYS);return env.TRIAL_DAYS!==undefined&&env.TRIAL_DAYS!==''&&Number.isInteger(raw)&&raw>=0&&raw<=30?raw:7;};
/** PayPal may take hours to collect a deferred first payment; access continues for up to 3 days after the trial while it does. */
export const FIRST_CHARGE_GRACE=3*86400;
export const billingEnabled=(env:BillingEnv)=>env.BILLING_ENABLED==='true'&&billingConfigured(env);
export async function membership(db:LearnerDatabase,id:string,env:BillingEnv){
 const account=await db.prepare('SELECT mode,trial_until FROM cloud_memberships WHERE learner_id=?').bind(id).first<{mode:string;trial_until:number|null}>();
 // Paid time comes from verified PayPal payments and from bank transfers the owner approved.
 const paid=await db.prepare("SELECT MAX((SELECT COALESCE(MAX(p.paid_until),0) FROM cloud_subscription_payments p JOIN cloud_subscriptions s ON s.id=p.subscription_id WHERE s.learner_id=?1 AND p.state='paid' AND NOT EXISTS(SELECT 1 FROM cloud_billing_reversals r WHERE r.sale_id=p.id)),(SELECT COALESCE(MAX(t.paid_until),0) FROM cloud_transfer_requests t WHERE t.learner_id=?1 AND t.status='approved')) until").bind(id).first<{until:number}>();
 const row=await db.prepare("SELECT id,status,verified_at,created_at FROM cloud_subscriptions WHERE learner_id=? ORDER BY created_at DESC LIMIT 1").bind(id).first<{id:string;status:string;verified_at:number;created_at:number}>();
 const subscription=row?{id:row.id,status:row.status,verified_at:row.verified_at}:null;
 const now=Math.floor(Date.now()/1000),legacy=!account||account.mode==='legacy',trialUntil=account?.trial_until||0,paidUntil=paid?.until||0,enabled=billingEnabled(env);
 // Subscribed = PayPal approved a recurring agreement that has not been cancelled. It is not payment:
 // a subscription opened during the trial is first charged on the trial's last day.
 const subscribed=!!row&&['APPROVED','ACTIVE'].includes(row.status),deferred=subscribed&&row!.created_at<trialUntil;
 const firstChargeAt=subscribed&&!paidUntil?Math.max(trialUntil,row!.created_at):null;
 const graced=deferred&&now<trialUntil+FIRST_CHARGE_GRACE;
 const planLock=enabled&&!legacy&&(await learningSettings(db)).planPreviewLock===1;
 const transfer=enabled&&!legacy?await learnerTransfer(db,id):null;
 return{mode:legacy?'legacy':'trial',trialUntil,paidUntil,transfer,allowed:legacy||!enabled||trialUntil>now||paidUntil>now||graced,subscription,subscribed,firstChargeAt,planLock,enabled:billingEnabled(env),sandbox:env.PAYPAL_ENV==='sandbox',price:MEMBERSHIP_OFFER.price,periodMonths:MEMBERSHIP_OFFER.months,currency:MEMBERSHIP_OFFER.currency,trialDays:trialDays(env)};
}
/** Access check for every gated request: one indexed query, or none while billing is off. Same rules as membership().allowed. */
export async function membershipAllowed(db:LearnerDatabase,id:string,env:BillingEnv){
 if(!billingEnabled(env))return true;
 const row=await db.prepare("SELECT m.mode,m.trial_until,MAX((SELECT COALESCE(MAX(p.paid_until),0) FROM cloud_subscription_payments p JOIN cloud_subscriptions s ON s.id=p.subscription_id WHERE s.learner_id=x.id AND p.state='paid' AND NOT EXISTS(SELECT 1 FROM cloud_billing_reversals r WHERE r.sale_id=p.id)),(SELECT COALESCE(MAX(t.paid_until),0) FROM cloud_transfer_requests t WHERE t.learner_id=x.id AND t.status='approved')) paid_until,EXISTS(SELECT 1 FROM cloud_subscriptions s WHERE s.learner_id=x.id AND s.status IN ('APPROVED','ACTIVE') AND s.created_at<m.trial_until) deferred FROM (SELECT ? id) x LEFT JOIN cloud_memberships m ON m.learner_id=x.id").bind(id).first<{mode:string|null;trial_until:number|null;paid_until:number|null;deferred:number|null}>();
 const now=Math.floor(Date.now()/1000);
 return !row?.mode||row.mode==='legacy'||(row.trial_until||0)>now||(row.paid_until||0)>now||(!!row.deferred&&now<(row.trial_until||0)+FIRST_CHARGE_GRACE);
}
/** A profile must not be erased while an approval or renewal could still charge its owner. */
export async function hasRenewal(db:LearnerDatabase,id:string){
 return !!(await db.prepare("SELECT id FROM cloud_subscriptions WHERE learner_id=? AND status NOT IN ('CANCELLED','EXPIRED') LIMIT 1").bind(id).first()||await db.prepare('SELECT learner_id FROM cloud_checkout_locks WHERE learner_id=? LIMIT 1').bind(id).first());
}
