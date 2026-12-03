"use client";
import Link from 'next/link';
import {useEffect,useMemo,useState} from 'react';
import {AdminHeading,MetricScope} from './AdminPresentation';
import {AdminConfirm,AdminFeedback,AdminPagination,AdminRefresh,AdminStatus,adminRequest,useAdminResource} from './AdminControls';
import {AdminMetricStrip,AdminSectionTitle,adminNumber} from './AdminInsights';
import {AdminIcon} from './AdminIcon';
import {Button} from '@/components/ui/shadcn/button';
import {Input} from '@/components/ui/shadcn/input';
import {PageLoading} from '@/components/ui/PageLoading';
import './membership.css';
import './usage.css';

type Limit={key:string;label:string;unit:string;min:number;max:number;value:number;workerValue:number;source:'saved'|'worker'|'default'};
const idLabel=(n:number)=>'EC-'+String(n).padStart(4,'0');
const time=(s:string)=>new Date(s).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const SOURCE={saved:'Saved here',worker:'Worker variable',default:'Built-in default'};

function Meter({used,limit,label}:{used:number;limit:number;label:string}){
 const share=limit>0?Math.min(1,used/limit):0;
 return <div className="admin-usage-meter" aria-label={`${label}: ${adminNumber(used)} of ${adminNumber(limit)}`}><span><i style={{width:share*100+'%'}} data-level={share>=1?'full':share>=.8?'high':'ok'}/></span><small>{adminNumber(used)}<em>/ {adminNumber(limit)}</em></small></div>;
}

export function AdminUsage(){
 const[draft,setDraft]=useState(''),[query,setQuery]=useState(''),[page,setPage]=useState(1);
 useEffect(()=>{const timer=setTimeout(()=>{setPage(1);setQuery(draft.trim());},250);return()=>clearTimeout(timer);},[draft]);
 const request='usage?'+new URLSearchParams({page:String(page),q:query});
 const{data,error,busy,reload,loadedAction}=useAdminResource(request);
 useEffect(()=>{if(data&&loadedAction===request&&data.page!==page)setPage(data.page);},[data,page,loadedAction,request]);
 const limits:Limit[]=useMemo(()=>data?.limits||[],[data]),byKey=Object.fromEntries(limits.map(l=>[l.key,l]));
 const[form,setForm]=useState<Record<string,string>>({}),[defaults,setDefaults]=useState<Record<string,boolean>>({});
 useEffect(()=>{setForm(Object.fromEntries(limits.map(l=>[l.key,String(l.value)])));setDefaults({});},[limits]);
 const changes=limits.flatMap(l=>{if(defaults[l.key])return l.source==='saved'?[{key:l.key,label:l.label,from:l.value,to:null as number|null,next:l.workerValue}]:[];const n=Number(form[l.key]);return form[l.key]!==undefined&&form[l.key]!==''&&n!==l.value?[{key:l.key,label:l.label,from:l.value,to:n,next:n}]:[];});
 const invalid=limits.filter(l=>!defaults[l.key]&&(!/^\d+$/.test(form[l.key]||'')||Number(form[l.key])<l.min||Number(form[l.key])>l.max));
 const[confirm,setConfirm]=useState(false),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState(''),[notice,setNotice]=useState('');
 async function save(){if(saving)return;setSaving(true);setSaveError('');try{await adminRequest('usage-limits',{body:{values:Object.fromEntries(changes.map(c=>[c.key,c.to]))}});setConfirm(false);setNotice(`${changes.length} limit${changes.length===1?'':'s'} saved. Learners get the new values within 30 seconds.`);reload();}catch(e){setSaveError((e as Error).message);}finally{setSaving(false);}}
 const[reset,setReset]=useState<any>(null),[resetting,setResetting]=useState(false),[resetError,setResetError]=useState('');
 async function runReset(){if(!reset||resetting)return;setResetting(true);setResetError('');try{await adminRequest('usage-reset',{body:{id:reset.id}});setNotice(`${reset.name}: today’s allowances were reset.`);setReset(null);reload();}catch(e){setResetError((e as Error).message);}finally{setResetting(false);}}
 const site=data?.site;
 return <div className="admin-stack admin-insights admin-usage"><AdminHeading section="usage"><AdminRefresh busy={busy} onClick={reload}/></AdminHeading><AdminFeedback error={error}/>
  {notice&&<p role="status" className="admin-membership-notice admin-usage-notice"><AdminIcon name="info" size={14}/>{notice}<button type="button" aria-label="Dismiss" onClick={()=>setNotice('')}><AdminIcon name="close" size={12}/></button></p>}
  {!data?<PageLoading admin label={error?'Usage is unavailable. Use Refresh to retry.':'Loading today’s usage'}/>:<>
  <AdminMetricStrip label="Today’s usage" items={[
   {label:'Coach messages',value:<>{adminNumber(site.coach)}<em>/ {adminNumber(byKey.coachDailyGlobal?.value||0)}</em></>,detail:'Whole site today',icon:'coach'},
   {label:'Pronunciation checks',value:<>{adminNumber(site.pronunciation)}<em>/ {adminNumber(byKey.pronunciationDailyGlobal?.value||0)}</em></>,detail:`${adminNumber(site.pronunciationMonth)} of ${adminNumber(data.fixed.pronunciationMonthly)} this month`,icon:'audio'},
   {label:'Natural audio',value:<>{adminNumber(site.speechChars)}<em>chars</em></>,detail:`${site.activeLearners} learners used a paid service today`,icon:'users'},
   {label:'Placement assessments',value:<>{adminNumber(site.placementSpeaking+site.placementWriting)}</>,detail:`Speaking ${site.placementSpeaking} · writing ${site.placementWriting} · cap ${adminNumber(byKey.placementDailyGlobal?.value||0)} each`,icon:'analytics'}]}/>
  <section className="admin-insight-panel"><AdminSectionTitle title="Daily caps" description={`Counters reset at ${time(data.resetsAt)}. A saved value overrides the Worker variable; “Use default” removes it.`}><Button disabled={!changes.length||invalid.length>0} onClick={()=>{setSaveError('');setConfirm(true);}}>Save changes{changes.length?` (${changes.length})`:''}</Button></AdminSectionTitle>
   <div className="admin-usage-limits">{limits.map(l=>{const bad=invalid.some(i=>i.key===l.key),usingDefault=defaults[l.key];return <div key={l.key} className="admin-usage-limit">
    <div className="admin-usage-limit-copy"><label htmlFor={'limit-'+l.key}>{l.label}</label><small>{l.unit} per day · allowed {adminNumber(l.min)}–{adminNumber(l.max)}</small></div>
    <div className="admin-usage-limit-field"><Input id={'limit-'+l.key} inputMode="numeric" aria-invalid={bad||undefined} aria-describedby={'limit-'+l.key+'-source'} disabled={usingDefault} value={usingDefault?String(l.workerValue):form[l.key]??''} onChange={e=>setForm(v=>({...v,[l.key]:e.target.value.replace(/[^\d]/g,'').slice(0,7)}))}/>
     <span id={'limit-'+l.key+'-source'}><AdminStatus tone={l.source==='saved'?'good':'quiet'}>{usingDefault?'Will use default':SOURCE[l.source]}</AdminStatus>{l.source==='saved'&&!usingDefault&&<button type="button" className="admin-usage-default" onClick={()=>setDefaults(v=>({...v,[l.key]:true}))}>Use default ({adminNumber(l.workerValue)})</button>}{usingDefault&&<button type="button" className="admin-usage-default" onClick={()=>setDefaults(v=>({...v,[l.key]:false}))}>Undo</button>}</span>
    </div>{bad&&<p className="admin-usage-error" role="alert">Enter a whole number from {adminNumber(l.min)} to {adminNumber(l.max)}.</p>}
   </div>;})}</div>
   <p className="admin-usage-fixed">Fixed safeguards, not editable here: {adminNumber(data.fixed.pronunciationMonthly)} pronunciation checks a month for the whole site, {data.fixed.coachDailyPerIp} coach and {data.fixed.pronunciationDailyPerIp} pronunciation requests a day per network, and short burst limits per minute and hour.</p>
  </section>
  <section className="admin-data-card" aria-label="Learner usage today" aria-busy={busy}><header className="admin-data-header"><div><h2>Learners today</h2><p>Only learners who used a paid service today. Highest share of their caps first.</p></div><div className="admin-data-tools"><label className="admin-search"><AdminIcon name="search" size={15}/><Input type="search" aria-label="Search learners" placeholder="Search name or ID…" maxLength={80} value={draft} onChange={e=>setDraft(e.target.value)}/></label></div></header>
   <div className="admin-data-scroll"><table className="admin-data-table admin-usage-table"><thead><tr><th>ID</th><th>Learner</th><th>Coach</th><th>Pronunciation</th><th>Natural audio</th><th>Placement</th><th className="align-right">Action</th></tr></thead><tbody>{data.items.length?data.items.map((l:any)=><tr key={l.id}>
    <td><code>{idLabel(l.number)}</code></td><td><Link className="admin-membership-name" href={'/admin/learners?profile='+encodeURIComponent(l.id)}>{l.name}</Link></td>
    <td><Meter used={l.usage.coach} limit={byKey.coachDailyPerLearner?.value||0} label="Coach"/></td>
    <td><Meter used={l.usage.pronunciation} limit={byKey.pronunciationDailyPerLearner?.value||0} label="Pronunciation"/></td>
    <td><Meter used={l.usage.speech} limit={byKey.speechDailyChars?.value||0} label="Natural audio characters"/></td>
    <td>{l.usage.placement||<small>—</small>}</td>
    <td><div className="admin-row-actions admin-membership-actions"><Button size="sm" variant="outline" onClick={()=>{setResetError('');setReset(l);}}><AdminIcon name="refresh" size={13}/>Reset today</Button></div></td>
   </tr>):<tr><td colSpan={7} className="admin-data-empty">{query?'No learners match this search.':'No learner has used a paid service today.'}</td></tr>}</tbody></table></div>
   <AdminPagination page={data.page||page} total={data.total||0} onChange={setPage} busy={busy}/>
  </section>
  <MetricScope><p>Counters are read from D1 and never consume an allowance. They count requests, not provider charges or tokens. Natural audio counts characters of synthesised speech.</p><p>Saved caps apply within {data.cacheSeconds} seconds on every server. Each change is recorded in the admin audit log.</p></MetricScope>
 </>}
  <AdminConfirm open={confirm} onClose={()=>setConfirm(false)} onConfirm={()=>void save()} busy={saving} error={saveError} title="Save daily caps?" description={changes.map(c=>`${c.label}: ${adminNumber(c.from)} → ${c.to===null?`default (${adminNumber(c.next)})`:adminNumber(c.next)}`).join(' · ')} confirmLabel="Save caps"/>
  <AdminConfirm open={!!reset} onClose={()=>setReset(null)} onConfirm={()=>void runReset()} busy={resetting} error={resetError} title="Reset today’s allowances?" description={reset?`${reset.name} gets today’s coach, pronunciation, natural-audio and placement allowances back. Site-wide caps and short burst limits still apply.`:''} confirmLabel="Reset today"/>
 </div>;
}
