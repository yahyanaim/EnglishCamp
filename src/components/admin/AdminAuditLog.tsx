"use client";
import Link from 'next/link';
import {useState} from 'react';
import {AdminFeedback,AdminPagination,useAdminResource} from './AdminControls';

const LABEL:Record<string,string>={'membership-extend':'Free access extended','membership-refresh':'Refreshed from PayPal','membership-settings':'Plan payment setting','membership-transfer':'Bank transfer','certificate-revoke':'Certificate revoked','usage-limit':'Daily cap changed','usage-reset':'Allowances reset','route-review':'Lesson reviewed','learner-profile':'Learner renamed'};
const FILTERS=['all','membership-extend','membership-refresh','membership-settings','membership-transfer','certificate-revoke','usage-limit','usage-reset','learner-profile'];
const stamp=(s:number)=>new Date(s*1000).toLocaleString(undefined,{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});

/** Security › Owner actions: every change made from this workspace, newest first. Read-only. */
export function AdminAuditLog(){
 const[page,setPage]=useState(1),[action,setAction]=useState('all');
 const{data,error,busy}=useAdminResource('audit?'+new URLSearchParams({page:String(page),action}));
 return <section className="admin-data-card admin-audit" aria-label="Owner actions" aria-busy={busy}>
  <header className="admin-data-header"><div><h2>Owner actions</h2><p>Changes made from this workspace: access, billing, caps and profiles. Kept for 12 months.</p></div></header>
  <div className="admin-filter-pills admin-audit-filters" aria-label="Action filter">{FILTERS.map(f=><button key={f} type="button" aria-pressed={action===f} onClick={()=>{setPage(1);setAction(f);}}>{f==='all'?'All':LABEL[f]}</button>)}</div>
  <AdminFeedback error={error}/>
  <div className="admin-data-scroll"><table className="admin-data-table"><thead><tr><th>When</th><th>Action</th><th>Learner</th><th>Detail</th></tr></thead><tbody>
   {data?.items?.length?data.items.map((a:any)=><tr key={a.id}><td><time dateTime={new Date(a.at*1000).toISOString()}>{stamp(a.at)}</time></td><td>{LABEL[a.action]||a.action}</td><td>{a.learnerId&&a.learner?<Link href={'/admin/learners?profile='+encodeURIComponent(a.learnerId)}>{a.learner} <code>EC-{String(a.number).padStart(4,'0')}</code></Link>:a.learnerId===null&&(a.action==='usage-limit'||a.action==='route-review')?<small>—</small>:<small>Deleted profile</small>}</td><td><code className="admin-audit-detail">{a.detail}</code></td></tr>)
   :<tr><td colSpan={4} className="admin-data-empty">{busy?'Loading…':'No owner actions recorded yet.'}</td></tr>}
  </tbody></table></div>
  <AdminPagination page={data?.page||page} total={data?.total||0} pageSize={data?.pageSize||25} onChange={setPage} busy={busy} label="Owner action pages"/>
 </section>;
}
