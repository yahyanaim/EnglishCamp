"use client";
import {useEffect,useState} from 'react';
import {AdminHeading,MetricScope} from './AdminPresentation';
import {AdminConfirm,AdminCopy,AdminFeedback,AdminPagination,AdminRefresh,AdminStatus,adminRequest,useAdminResource,useAdminUrlState} from './AdminControls';
import {AdminMetricStrip,AdminSectionTitle,adminNumber} from './AdminInsights';
import {AdminIcon} from './AdminIcon';
import Link from 'next/link';
import {Button} from '@/components/ui/shadcn/button';
import {Input} from '@/components/ui/shadcn/input';
import {Dialog,DialogContent,DialogDescription,DialogTitle} from '@/components/ui/shadcn/dialog';
import {PageLoading} from '@/components/ui/PageLoading';
import {AdminTransfers} from './AdminTransfers';
import './membership.css';

type Member={id:string;name:string;number:number;mode:'trial'|'legacy';state:'paid'|'trial'|'ended'|'grandfathered';trialUntil:number;paidUntil:number;lastPaidAt:number;issues:number;subscriptionId:string|null;subscriptionStatus:string|null;verifiedAt:number;transfer?:boolean|number;plan:'current'|'legacy'|'other'|null};
const idLabel=(n:number)=>'EC-'+String(n).padStart(4,'0');
const day=(s:number)=>s?new Date(s*1000).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'—';
const stamp=(s:number)=>new Date(s*1000).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const STATE:Record<Member['state'],{label:string;tone:'good'|'quiet'|'warning'}>={paid:{label:'Paid',tone:'good'},trial:{label:'Free trial',tone:'quiet'},ended:{label:'Trial ended',tone:'warning'},grandfathered:{label:'Grandfathered',tone:'quiet'}};
const FILTERS=[{key:'all',label:'All',count:'total'},{key:'paid',label:'Paid',count:'paid'},{key:'trial',label:'Free trial',count:'trial'},{key:'ended',label:'Trial ended',count:'ended'},{key:'renewing',label:'Renewing in 30 days',count:'renewing'},{key:'cancelled',label:'Cancelled',count:'cancelled'},{key:'attention',label:'Needs attention',count:'attention'}];
const paypalStatus=(s:string|null)=>s?s.toLowerCase().replaceAll('_',' '):'No checkout';

/** Also used from the Learners table, so it needs only the fields shown here. */
export type ExtendTarget=Pick<Member,'id'|'name'|'number'|'trialUntil'>&{legacy?:boolean};
export function ExtendDialog({member,options,asOf,onClose,onDone}:{member:ExtendTarget|null;options:number[];asOf:number;onClose:()=>void;onDone:()=>void}){
 const[days,setDays]=useState(14),[busy,setBusy]=useState(false),[error,setError]=useState(''),[requestId,setRequestId]=useState('');
 useEffect(()=>{if(member){setDays(14);setError('');setRequestId(crypto.randomUUID());}},[member]);
 const legacy=!!member?.legacy,until=member?(legacy?asOf:Math.max(member.trialUntil,asOf))+days*86400:0;
 async function save(){if(!member||busy)return;setBusy(true);setError('');try{await adminRequest('membership-extend',{body:{id:member.id,days,requestId,...(legacy?{fromLegacy:true}:{})}});onDone();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 return <Dialog open={!!member} onOpenChange={v=>{if(!v&&!busy)onClose();}}><DialogContent className="admin-confirm-dialog admin-extend-dialog">
  <DialogTitle>{legacy?'Start a dated free trial':'Extend free access'}</DialogTitle>
  <DialogDescription>{member?legacy?<><strong>{member.name}</strong> ({idLabel(member.number)}) has free access with no end date. After this change it becomes a free trial that ends on the date below; then the learner needs to pay to keep full access. Their progress stays saved.</>:<>Give <strong>{member.name}</strong> ({idLabel(member.number)}) more free days. Their progress and any PayPal subscription stay unchanged.</>:null}</DialogDescription>
  <div className="admin-extend-options" role="group" aria-label="Free days to add">{options.map(n=><button key={n} type="button" aria-pressed={days===n} disabled={busy} onClick={()=>setDays(n)}><strong>{n}</strong><span>days</span></button>)}</div>
  {member&&<dl className="admin-extend-summary"><div><dt>Free access now ends</dt><dd>{legacy?'No end date':member.trialUntil>asOf?day(member.trialUntil):'Ended'}</dd></div><div><dt>After this change</dt><dd>{day(until)}</dd></div></dl>}
  <p className="admin-extend-note">Free access can reach at most 90 days ahead. This change is recorded in Recent changes.</p>
  <AdminFeedback error={error}/>
  <div className="admin-dialog-actions"><Button variant="outline" disabled={busy} onClick={onClose}>Cancel</Button><Button disabled={busy||!requestId} onClick={()=>void save()}>{busy?'Saving…':legacy?`Start ${days}-day trial`:`Add ${days} days`}</Button></div>
 </DialogContent></Dialog>;
}

type FunnelRow={days:number;signedUp:number;planned:number;subscribed:number;duringTrial:number;paid:number};
const pct=(n:number,d:number)=>d?Math.round(n/d*100):0;
function PlanFunnel({rows}:{rows:FunnelRow[]}){
 const[days,setDays]=useState(30),row=rows.find(r=>r.days===days)||rows[0];
 if(!row)return null;
 const steps=[{label:'Signed up',value:row.signedUp},{label:'Built a plan',value:row.planned},{label:'Subscribed',value:row.subscribed},{label:'Paid',value:row.paid}];
 return <section className="admin-insight-panel"><AdminSectionTitle title="Plan to payment" description="New trial profiles in the period, by how far they got.">
   <div className="admin-filter-pills admin-funnel-window" role="group" aria-label="Period">{rows.map(r=><button key={r.days} type="button" aria-pressed={days===r.days} onClick={()=>setDays(r.days)}>{r.days} days</button>)}</div></AdminSectionTitle>
  <ol className="admin-plan-funnel">{steps.map((s,i)=><li key={s.label}><span className="admin-plan-funnel-label">{s.label}</span><span className="admin-plan-funnel-bar" aria-hidden="true"><i style={{width:pct(s.value,row.signedUp)+'%'}}/></span><strong>{adminNumber(s.value)}</strong><small>{i===0?'100%':pct(s.value,row.signedUp)+'%'}</small></li>)}</ol>
  <dl className="admin-insight-definitions"><div><dt>Subscribed during the free trial</dt><dd>{adminNumber(row.duringTrial)}{row.subscribed?<small> · {pct(row.duringTrial,row.subscribed)}% of subscribers</small>:null}</dd></div></dl>
 </section>;
}

function PlanLockSetting({value,onSaved}:{value:boolean;onSaved:(on:boolean)=>void}){
 const[confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function save(){if(busy)return;setBusy(true);setError('');try{await adminRequest('membership-settings',{body:{planPreviewLock:!value}});setConfirm(false);onSaved(!value);}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 return <section className="admin-insight-panel"><AdminSectionTitle title="Plan payment" description="What a tested learner on the free trial sees after building the six-month plan."/>
  <div className="admin-plan-lock">
   <div><strong id="plan-lock-label">Require payment to unlock the full plan</strong><p id="plan-lock-help">{value?'On: week 1 is fully open; weeks 2–26 show titles only until the learner subscribes. Subscribing during the trial keeps the remaining free days.':'Off: the whole plan is open during the free trial, as before.'}</p></div>
   <button type="button" role="switch" aria-checked={value} aria-labelledby="plan-lock-label" aria-describedby="plan-lock-help" className="admin-switch" onClick={()=>{setError('');setConfirm(true);}}><span/></button>
  </div>
  <p className="admin-plan-lock-note">Applies only while PayPal checkout is open. Grandfathered profiles, learners without a finished test and paid members are never affected.</p>
  <AdminConfirm open={confirm} onClose={()=>setConfirm(false)} onConfirm={()=>void save()} busy={busy} error={error} title={value?'Open the full plan during the trial?':'Require payment for weeks 2–26?'} description={value?'Learners on the free trial will see all 26 weeks without subscribing. The change is recorded in Recent changes.':'Learners on the free trial keep week 1 and see the rest as titles until they subscribe. Nobody loses progress. The change is recorded in Recent changes.'} confirmLabel={value?'Turn off':'Turn on'}/>
 </section>;
}

export function AdminMembership(){
 const[draft,setDraft]=useState(''),[query,setQuery]=useState(''),[status,setStatus]=useAdminUrlState('status','all',FILTERS.map(f=>f.key)),[page,setPage]=useState(1);
 const[extend,setExtend]=useState<Member|null>(null),[refresh,setRefresh]=useState<Member|null>(null),[refreshing,setRefreshing]=useState(false),[refreshError,setRefreshError]=useState(''),[notice,setNotice]=useState('');
 useEffect(()=>{const timer=setTimeout(()=>{setPage(1);setQuery(draft.trim());},250);return()=>clearTimeout(timer);},[draft]);
 const request='membership?'+new URLSearchParams({page:String(page),q:query,status});
 const{data,error,busy,reload,loadedAction}=useAdminResource(request);
 useEffect(()=>{if(data&&loadedAction===request&&data.page!==page)setPage(data.page);},[data,page,loadedAction,request]);
 async function runRefresh(){if(!refresh?.subscriptionId||refreshing)return;setRefreshing(true);setRefreshError('');try{const r=await adminRequest('membership-refresh',{body:{id:refresh.subscriptionId}});setNotice(`${refresh.name}: PayPal reports ${paypalStatus(r.status)}.`);setRefresh(null);reload();}catch(e){setRefreshError((e as Error).message);}finally{setRefreshing(false);}}
 const offer=data?.offer,counts=data?.counts||{};
 return <div className="admin-stack admin-insights admin-membership"><AdminHeading section="membership"><AdminRefresh busy={busy} onClick={reload}/></AdminHeading><AdminFeedback error={error}/>
  {notice&&<p role="status" className="admin-membership-notice"><AdminIcon name="info" size={14}/>{notice}<button type="button" aria-label="Dismiss" onClick={()=>setNotice('')}><AdminIcon name="close" size={12}/></button></p>}
  {!data?<PageLoading admin label={error?'Membership is unavailable. Use Refresh to retry.':'Loading membership'}/>:<>
  <AdminMetricStrip label="Membership snapshot" items={[
   {label:'Paid members',value:adminNumber(counts.paid||0),detail:'A confirmed payment covers today',icon:'card'},
   {label:'Free trials',value:adminNumber(counts.trial||0),detail:(counts.ended||0)+' trials ended without payment',icon:'calendar'},
   {label:'Renewals in 30 days',value:adminNumber(counts.renewing||0),detail:'Active PayPal renewals due soon',icon:'refresh'},
   {label:'Needs attention',value:adminNumber(counts.attention||0),detail:'Pending, suspended or refunded',icon:'bell'}]}/>
  <div className="admin-insight-columns">
   <section className="admin-insight-panel"><AdminSectionTitle title="Current offer" description="What new learners see on the membership page.">{offer.dashboard&&<a className="admin-membership-link" href={offer.dashboard} target="_blank" rel="noopener noreferrer">PayPal subscriptions<AdminIcon name="arrow" size={12}/></a>}</AdminSectionTitle>
    <div className="admin-offer-price"><strong>${Number(offer.price).toFixed(0)}</strong><span>{offer.currency} · every {offer.months} months</span></div>
    <dl className="admin-insight-definitions">
     <div><dt>Free trial for new profiles</dt><dd>{offer.enabled?`${offer.trialDays} days`:'Not used while billing is off'}</dd></div>
     <div><dt>PayPal</dt><dd><AdminStatus tone={offer.environment==='live'?'good':offer.environment?'warning':'quiet'}>{offer.environment==='live'?'Live':offer.environment==='sandbox'?'Sandbox · test payments':'Not configured'}</AdminStatus></dd></div>
     <div><dt>Checkout</dt><dd>{offer.enabled?'Open':offer.configured?'Configured, not open':'Closed · no payment required'}</dd></div>
     <div><dt>Plan</dt><dd>{offer.plan?<code>{offer.plan}</code>:'—'}{offer.legacyPlan&&<small> · earlier $2 plan <code>{offer.legacyPlan}</code></small>}</dd></div>
    </dl>
   </section>
   <section className="admin-insight-panel"><AdminSectionTitle title="Accounts" description="Every online profile, by how it has access."/>
    <div className="admin-membership-split">{[{label:'Paid',value:counts.paid||0},{label:'Free trial',value:counts.trial||0},{label:'Trial ended',value:counts.ended||0},{label:'Grandfathered',value:counts.grandfathered||0}].map(v=><div key={v.label}><strong>{adminNumber(v.value)}</strong><span>{v.label}</span></div>)}</div>
    <dl className="admin-insight-definitions"><div><dt>Cancelled renewals</dt><dd>{adminNumber(counts.cancelled||0)}</dd></div><div><dt>Awaiting PayPal approval</dt><dd>{adminNumber(counts.pending||0)}</dd></div><div><dt>Suspended by PayPal</dt><dd>{adminNumber(counts.suspended||0)}</dd></div><div><dt>Refunded or reversed payments</dt><dd>{adminNumber(counts.reversals||0)}</dd></div></dl>
   </section>
  </div>
  <div className="admin-insight-columns">{data.funnel?.length?<PlanFunnel rows={data.funnel}/>:null}{data.settings&&<PlanLockSetting value={!!data.settings.planPreviewLock?.value} onSaved={on=>{setNotice(on?'Weeks 2–26 now need a subscription during the trial.':'The full plan is open during the trial.');reload();}}/>}</div>
  <div className="admin-filter-row"><div className="admin-filter-pills" aria-label="Membership filters">{FILTERS.map(t=><button key={t.key} aria-pressed={status===t.key} onClick={()=>{setPage(1);setStatus(t.key);}}>{t.label}<span>({counts[t.count]??0})</span></button>)}</div></div>
  <section className="admin-data-card" aria-label="Members" aria-busy={busy}><header className="admin-data-header"><div><h2>Members</h2><p>Profiles on a free trial or with a PayPal checkout. Grandfathered profiles never pay and are not listed.</p></div><div className="admin-data-tools"><label className="admin-search"><AdminIcon name="search" size={15}/><Input type="search" aria-label="Search members" placeholder="Search name, ID or PayPal ID…" maxLength={80} value={draft} onChange={e=>setDraft(e.target.value)}/></label></div></header>
   <div className="admin-data-scroll"><table className="admin-data-table admin-membership-table"><thead><tr><th>ID</th><th>Learner</th><th>Access</th><th>PayPal</th><th>Last payment</th><th className="align-right">Actions</th></tr></thead><tbody>{busy&&!data.items.length?<tr><td colSpan={6} className="admin-data-empty">Loading members…</td></tr>:data.items.length?data.items.map((m:Member)=>{const s=STATE[m.state],until=m.paidUntil>data.asOf?m.paidUntil:m.trialUntil;return <tr key={m.id}>
    <td><code>{idLabel(m.number)}</code></td>
    <td><Link className="admin-membership-name" href={'/admin/learners?profile='+encodeURIComponent(m.id)} aria-label={'Open profile '+m.name}>{m.name}</Link></td>
    <td><div className="admin-payment-cell"><AdminStatus tone={s.tone}>{s.label}</AdminStatus>{until>0&&<small>{until>data.asOf?'Until ':'Ended '}{day(until)}</small>}</div></td>
    <td><div className="admin-payment-cell">{m.subscriptionId?<><span className="admin-membership-paypal">{paypalStatus(m.subscriptionStatus)}{m.plan==='legacy'&&<em>$2 plan</em>}</span><small className="admin-membership-sub"><code>{m.subscriptionId}</code><AdminCopy value={m.subscriptionId} label={'Copy PayPal ID for '+m.name}/></small>{m.verifiedAt>0&&<small>Checked {stamp(m.verifiedAt)}</small>}</>:<small>{m.transfer?'Paid by bank transfer':'No checkout'}</small>}{m.issues>0&&<small className="admin-membership-issue">{m.issues} refunded or reversed</small>}</div></td>
    <td>{m.lastPaidAt?day(m.lastPaidAt):<small>—</small>}</td>
    <td><div className="admin-row-actions admin-membership-actions">{m.subscriptionId&&<Button size="sm" variant="outline" disabled={!offer.configured} title={offer.configured?undefined:'PayPal is not configured here'} onClick={()=>{setRefreshError('');setRefresh(m);}}><AdminIcon name="refresh" size={13}/>Refresh</Button>}{m.mode==='trial'&&m.state!=='paid'&&<Button size="sm" variant="outline" onClick={()=>setExtend(m)}><AdminIcon name="plus" size={13}/>Extend</Button>}</div></td>
   </tr>;}):<tr><td colSpan={6} className="admin-data-empty">{query||status!=='all'?'No members match these filters.':'No trials or PayPal checkouts yet.'}</td></tr>}</tbody></table></div>
   <AdminPagination page={data.page||page} total={data.total||0} onChange={setPage} busy={busy}/>
  </section>
  <AdminTransfers onNotice={text=>{setNotice(text);reload();}}/>
  <section className="admin-insight-panel"><AdminSectionTitle title="Recent changes" description="Membership actions taken from this workspace."/>{data.audit.length?<ol className="admin-membership-audit">{data.audit.map((a:any,i:number)=><li key={i}><span className="admin-membership-audit-kind">{a.action==='membership-extend'?'Free access extended':a.action==='membership-settings'?'Plan payment setting':a.action==='membership-transfer'?'Bank transfer':'Refreshed from PayPal'}</span><span>{a.learner?<>{a.learner} <code>{idLabel(a.number)}</code></>:'Deleted profile'}</span><span>{a.detail}</span><time dateTime={new Date(a.at*1000).toISOString()}>{stamp(a.at)}</time></li>)}</ol>:<p className="admin-membership-empty">No membership changes yet.</p>}</section>
  <MetricScope><p>Paid access comes only from payments PayPal confirmed and EnglishCamp verified; an ACTIVE status alone grants nothing. Refresh re-reads one subscription from PayPal with the same checks as the webhook.</p><p>Extending free access changes only the trial end date of that profile. It never charges, refunds or cancels anything in PayPal. Refunds and cancellations are made in PayPal.</p></MetricScope>
 </>}
  <ExtendDialog member={extend} options={data?.extendOptions||[7,14,30]} asOf={data?.asOf||Math.floor(Date.now()/1000)} onClose={()=>setExtend(null)} onDone={()=>{setNotice(`${extend?.name}: free access extended.`);setExtend(null);reload();}}/>
  <AdminConfirm open={!!refresh} onClose={()=>setRefresh(null)} onConfirm={()=>void runRefresh()} busy={refreshing} error={refreshError} title="Refresh from PayPal?" description={refresh?`Re-read ${refresh.name}’s subscription and payments from PayPal. Access changes only if PayPal confirms a payment, refund or cancellation.`:''} confirmLabel="Refresh from PayPal"/>
 </div>;
}
