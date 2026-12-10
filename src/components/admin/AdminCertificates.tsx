"use client";
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {AdminHeading} from './AdminPresentation';
import {AdminCopy,AdminFeedback,AdminPagination,AdminRefresh,AdminStatus,adminRequest,useAdminResource} from './AdminControls';
import {AdminMetricStrip,adminNumber} from './AdminInsights';
import {AdminIcon} from './AdminIcon';
import {Button} from '@/components/ui/shadcn/button';
import {Input} from '@/components/ui/shadcn/input';
import {Dialog,DialogContent,DialogDescription,DialogTitle} from '@/components/ui/shadcn/dialog';
import {PageLoading} from '@/components/ui/PageLoading';
import './membership.css';

type Item={id:string;kind:'placement'|'achievement';name:string;level:string;levelName:string;issuedAt:number;revokedAt:number|null;revokedReason:string|null;learnerId:string;number:number|null;public:boolean;shares?:number};
const PLATFORM:Record<string,string>={'linkedin-profile':'LinkedIn profile',linkedin:'LinkedIn post',x:'X',facebook:'Facebook',whatsapp:'WhatsApp',copy:'Copied link',image:'Image download',native:'Phone share'};
const KINDS=[{key:'all',label:'All'},{key:'placement',label:'Level test'},{key:'achievement',label:'6-month programme'}] as const;
const STATUSES=[{key:'all',label:'Any status'},{key:'valid',label:'Valid'},{key:'revoked',label:'Revoked'}] as const;
const day=(s:number)=>new Date(s*1000).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const spaced=(id:string)=>id.replace(/(.{4})(?=.)/g,'$1 ');
const idLabel=(n:number|null)=>n?'EC-'+String(n).padStart(4,'0'):'—';

/** Admin › Certificates: every issued certificate, searchable by ID or name, with Revoke (confirmed, audited). */
export function AdminCertificates(){
 const[kind,setKind]=useState<typeof KINDS[number]['key']>('all'),[status,setStatus]=useState<typeof STATUSES[number]['key']>('all'),[query,setQuery]=useState(''),[q,setQ]=useState(''),[page,setPage]=useState(1);
 const[revoke,setRevoke]=useState<Item|null>(null),[reason,setReason]=useState(''),[saving,setSaving]=useState(false),[saveError,setSaveError]=useState(''),[notice,setNotice]=useState('');
 useEffect(()=>{const t=setTimeout(()=>{setPage(1);setQ(query.trim());},300);return()=>clearTimeout(t);},[query]);
 const{data,error,busy,reload}=useAdminResource('certificates?'+new URLSearchParams({kind,status,page:String(page),...(q?{q}:{})}));
 const counts=data?.counts||{};
 async function confirm(){if(!revoke||saving)return;setSaving(true);setSaveError('');try{await adminRequest('certificate-revoke',{body:{id:revoke.id,reason}});setNotice(`Certificate ${spaced(revoke.id)} is revoked. Its check page now says so.`);setRevoke(null);setReason('');reload();}catch(e){setSaveError((e as Error).message);}finally{setSaving(false);}}
 return <div className="admin-stack admin-insights admin-membership"><AdminHeading section="certificates"><AdminRefresh busy={busy} onClick={reload}/></AdminHeading><AdminFeedback error={error}/>
  {notice&&<p role="status" className="admin-membership-notice"><AdminIcon name="info" size={14}/>{notice}<button type="button" aria-label="Dismiss" onClick={()=>setNotice('')}><AdminIcon name="close" size={12}/></button></p>}
  {!data?<PageLoading admin label={error?'Certificates are unavailable. Use Refresh to retry.':'Loading certificates'}/>:<>
   <AdminMetricStrip label="Certificates" items={[
    {label:'Issued',value:adminNumber(counts.total||0),detail:adminNumber(counts.month||0)+' in the last 30 days',icon:'review'},
        {label:'6-month programme',value:adminNumber(counts.achievement||0),detail:'After the final test',icon:'users'},
    {label:'Valid',value:adminNumber((counts.total||0)-(counts.revoked||0)),detail:'Confirmed to anyone who checks',icon:'book'},
    {label:'Revoked',value:adminNumber(counts.revoked||0),detail:'Shown as revoked to anyone who checks',icon:'shield'},
   ]}/>
   {!!data.shares?.length&&<section className="admin-data-card admin-cert-shares" aria-label="Shares by platform"><header className="admin-data-header"><div><h2>Shares by platform</h2><p>How often learners and visitors shared a certificate. Numbers only: no one is identified.</p></div></header>
    <dl>{(data.shares as {platform:string;count:number}[]).map(s=><div key={s.platform}><dt>{PLATFORM[s.platform]||s.platform}</dt><dd>{adminNumber(s.count)}</dd></div>)}</dl></section>}
   <section className="admin-data-card" aria-label="Certificates" aria-busy={busy}>
    <header className="admin-data-header"><div><h2>All certificates</h2><p>Search by certificate ID or by the name printed on it.</p></div>
     <div className="admin-filters admin-cert-filters"><Input aria-label="Search by certificate ID or name" placeholder="ID or name" value={query} onChange={e=>setQuery(e.target.value)}/>
      <div className="admin-filter-pills" aria-label="Certificate kind">{KINDS.map(k=><button key={k.key} type="button" aria-pressed={kind===k.key} onClick={()=>{setPage(1);setKind(k.key);}}>{k.label}</button>)}</div>
      <div className="admin-filter-pills" aria-label="Certificate status">{STATUSES.map(k=><button key={k.key} type="button" aria-pressed={status===k.key} onClick={()=>{setPage(1);setStatus(k.key);}}>{k.label}</button>)}</div>
     </div></header>
    <div className="admin-data-scroll"><table className="admin-data-table admin-membership-table"><thead><tr><th>Certificate</th><th>Name on certificate</th><th>Kind</th><th>Level</th><th>Issued</th><th>Shares</th><th>Status</th><th className="align-right">Actions</th></tr></thead><tbody>
     {data.items.length?data.items.map((c:Item)=><tr key={c.id}>
      <td><div className="admin-payment-cell"><code>{spaced(c.id)}</code><AdminCopy value={c.id} label="Copy certificate ID"/></div></td>
      <td><Link className="admin-membership-name" href={'/admin/learners?profile='+encodeURIComponent(c.learnerId)}>{c.name}</Link><small className="admin-cert-number">{idLabel(c.number)}</small></td>
      <td>{c.kind==='achievement'?'6-month programme':'Level test'}</td>
      <td><strong>{c.level}</strong> <small>{c.levelName}</small></td>
      <td>{day(c.issuedAt)}</td>
      <td>{adminNumber(c.shares||0)}</td>
      <td><div className="admin-payment-cell"><AdminStatus tone={c.revokedAt?'warning':'good'}>{c.revokedAt?'Revoked':'Valid'}</AdminStatus>{c.revokedAt&&<small title={c.revokedReason||''}>{day(c.revokedAt)}</small>}{!c.public&&<small>Private</small>}</div></td>
      <td><div className="admin-row-actions admin-membership-actions"><a className="admin-membership-link" href={'/certificate/'+c.id} target="_blank" rel="noopener noreferrer">Check page<AdminIcon name="arrow" size={12}/></a>{!c.revokedAt&&<Button size="sm" variant="outline" aria-label={`Revoke certificate ${c.id} for ${c.name}`} onClick={()=>{setSaveError('');setReason('');setRevoke(c);}}>Revoke</Button>}</div></td>
     </tr>):<tr><td colSpan={7} className="admin-data-empty">{q?'No certificate matches this ID or name.':'No certificates yet. Learners get one when they finish the final test of their 6-month programme.'}</td></tr>}
    </tbody></table></div>
    <AdminPagination page={data.page} total={data.total} pageSize={data.pageSize} onChange={setPage} busy={busy} label="Certificate pages"/>
   </section>
  </>}
  <Dialog open={!!revoke} onOpenChange={v=>{if(!v&&!saving)setRevoke(null);}}><DialogContent className="admin-confirm-dialog">
   {revoke&&<>
    <DialogTitle>Revoke this certificate?</DialogTitle>
    <DialogDescription>{revoke.name} · Level {revoke.level} · {spaced(revoke.id)}. Anyone who checks it will see “Revoked”. This cannot be undone; the learner can take the test again for a new certificate.</DialogDescription>
    <div className="admin-transfer-field"><label htmlFor="cert-revoke-reason">Reason (kept in Recent changes)</label><textarea id="cert-revoke-reason" className="admin-transfer-textarea" rows={2} maxLength={200} value={reason} onChange={e=>setReason(e.target.value)} placeholder="e.g. Issued for a test taken by someone else."/></div>
    <AdminFeedback error={saveError}/>
    <div className="admin-dialog-actions"><Button variant="outline" disabled={saving} onClick={()=>setRevoke(null)}>Keep it</Button><Button disabled={saving||!reason.trim()} onClick={()=>void confirm()}>{saving?'Revoking…':'Revoke certificate'}</Button></div>
   </>}
  </DialogContent></Dialog>
 </div>;
}
