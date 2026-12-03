"use client";
import {useEffect,useId,useState} from 'react';
import Link from 'next/link';
import {AdminFeedback,AdminPagination,AdminStatus,adminRequest,useAdminResource} from './AdminControls';
import {AdminSectionTitle,adminNumber} from './AdminInsights';
import {AdminIcon} from './AdminIcon';
import {Button} from '@/components/ui/shadcn/button';
import {Input} from '@/components/ui/shadcn/input';
import {Dialog,DialogContent,DialogDescription,DialogTitle} from '@/components/ui/shadcn/dialog';

type Transfer={id:string;learnerId:string|null;name:string|null;number:number|null;status:'pending'|'approved'|'rejected';amountMad:number;months:number;reference:string|null;receipt:boolean;receiptMime:string|null;receiptSize:number;createdAt:number;decidedAt:number|null;note:string|null;paidFrom:number|null;paidUntil:number|null};
type Settings={priceMad:number;holder:string;bank:string;rib:string;instructions:string;updatedAt:number};
const FILTERS=[{key:'pending',label:'To check'},{key:'approved',label:'Approved'},{key:'rejected',label:'Rejected'},{key:'all',label:'All'}] as const;
const STATE={pending:{label:'To check',tone:'warning'},approved:{label:'Approved',tone:'good'},rejected:{label:'Rejected',tone:'quiet'}} as const;
const idLabel=(n:number|null)=>n?'EC-'+String(n).padStart(4,'0'):'Deleted profile';
const day=(s:number|null)=>s?new Date(s*1000).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'—';
const stamp=(s:number)=>new Date(s*1000).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const receiptUrl=(id:string)=>'/api/invitations/admin/membership-transfer-receipt?id='+encodeURIComponent(id);

function SettingsForm({settings,onSaved}:{settings:Settings;onSaved:()=>void}){
 const ids=useId(),[form,setForm]=useState({priceMad:String(settings.priceMad||''),holder:settings.holder,bank:settings.bank,rib:settings.rib,instructions:settings.instructions});
 const[busy,setBusy]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(false);
 useEffect(()=>{setForm({priceMad:String(settings.priceMad||''),holder:settings.holder,bank:settings.bank,rib:settings.rib,instructions:settings.instructions});},[settings]);
 const set=(k:keyof typeof form)=>(e:{target:{value:string}})=>{setSaved(false);setForm(f=>({...f,[k]:e.target.value}));};
 async function save(){if(busy)return;setBusy(true);setError('');try{await adminRequest('membership-transfer-settings',{body:{...form,priceMad:Number(form.priceMad||0)}});setSaved(true);onSaved();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 const live=Number(form.priceMad)>0&&!!form.holder&&!!form.rib;
 return <section className="admin-insight-panel"><AdminSectionTitle title="Bank transfer settings" description="What learners see when they choose bank transfer. A price of 0 hides the option."><AdminStatus tone={settings.priceMad>0?'good':'quiet'}>{settings.priceMad>0?'Shown to learners':'Hidden'}</AdminStatus></AdminSectionTitle>
  <form className="admin-transfer-form" onSubmit={e=>{e.preventDefault();void save();}}>
   <div className="admin-transfer-field"><label htmlFor={ids+'p'}>Price for 6 months (MAD)</label><Input id={ids+'p'} inputMode="numeric" value={form.priceMad} onChange={set('priceMad')} placeholder="0 = hidden"/></div>
   <div className="admin-transfer-field"><label htmlFor={ids+'h'}>Account holder</label><Input id={ids+'h'} value={form.holder} onChange={set('holder')} maxLength={80}/></div>
   <div className="admin-transfer-field"><label htmlFor={ids+'b'}>Bank</label><Input id={ids+'b'} value={form.bank} onChange={set('bank')} maxLength={60} placeholder="e.g. CIH Bank"/></div>
   <div className="admin-transfer-field"><label htmlFor={ids+'r'}>RIB (24 digits)</label><Input id={ids+'r'} inputMode="numeric" dir="ltr" value={form.rib} onChange={set('rib')} maxLength={40}/></div>
   <div className="admin-transfer-field admin-transfer-wide"><label htmlFor={ids+'i'}>Note for learners <small>(optional)</small></label><textarea id={ids+'i'} className="admin-transfer-textarea" value={form.instructions} onChange={set('instructions')} maxLength={400} rows={2} placeholder="e.g. Put your EnglishCamp name in the transfer reason."/></div>
   <AdminFeedback error={error}/>
   <div className="admin-transfer-actions">{saved&&<span role="status">Saved. {live?'Learners now see bank transfer.':'Bank transfer is hidden.'}</span>}<Button type="submit" disabled={busy}>{busy?'Saving…':'Save settings'}</Button></div>
  </form>
 </section>;
}

function ReviewDialog({item,onClose,onDone}:{item:Transfer|null;onClose:()=>void;onDone:(text:string)=>void}){
 const[step,setStep]=useState<'view'|'approve'|'reject'>('view'),[note,setNote]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{setStep('view');setNote('');setError('');},[item?.id]);
 async function decide(action:'approve'|'reject'){if(!item||busy)return;setBusy(true);setError('');
  try{const r=await adminRequest('membership-transfer-decide',{body:{id:item.id,action,note}});onDone(action==='approve'?`${item.name}: ${item.months} months open until ${day(r.paidUntil)}.`:`${item.name}: receipt rejected.`);}
  catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 const pdf=item?.receiptMime==='application/pdf';
 return <Dialog open={!!item} onOpenChange={v=>{if(!v&&!busy)onClose();}}><DialogContent className="admin-confirm-dialog admin-transfer-dialog">
  {item&&<>
   <DialogTitle>{item.status==='pending'?'Check this transfer':'Bank transfer'}</DialogTitle>
   <DialogDescription>{item.name||'Deleted profile'} ({idLabel(item.number)}) sent {item.amountMad} MAD on {stamp(item.createdAt)}{item.reference?<> · reference “{item.reference}”</>:null}.</DialogDescription>
   <div className="admin-transfer-receipt">{!item.receipt?<p>The receipt is no longer stored (receipts are deleted 90 days after the decision).</p>
    :pdf?<a className="admin-membership-link" href={receiptUrl(item.id)} target="_blank" rel="noopener noreferrer">Open the PDF receipt<AdminIcon name="arrow" size={12}/></a>
    :<a href={receiptUrl(item.id)} target="_blank" rel="noopener noreferrer" aria-label="Open the receipt full size"><img src={receiptUrl(item.id)} alt={`Receipt sent by ${item.name}`}/></a>}</div>
   {item.status!=='pending'?<dl className="admin-extend-summary"><div><dt>Decision</dt><dd>{STATE[item.status].label} · {day(item.decidedAt)}</dd></div><div><dt>{item.status==='approved'?'Access':'Reason'}</dt><dd>{item.status==='approved'?`${day(item.paidFrom)} → ${day(item.paidUntil)}`:item.note||'—'}</dd></div></dl>
   :step==='view'?<p className="admin-extend-note">Check the amount ({item.amountMad} MAD) and the account in your bank app before approving. Approving opens {item.months} months, starting when the learner’s current free or paid time ends.</p>
   :<div className="admin-transfer-field"><label htmlFor="transfer-note">{step==='reject'?'Reason the learner will see':'Note (optional, the learner sees it)'}</label><textarea id="transfer-note" className="admin-transfer-textarea" rows={2} maxLength={300} value={note} onChange={e=>setNote(e.target.value)} placeholder={step==='reject'?'e.g. The amount received was 150 MAD, not 200 MAD.':''}/></div>}
   <AdminFeedback error={error}/>
   <div className="admin-dialog-actions">
    {item.status!=='pending'?<Button variant="outline" onClick={onClose}>Close</Button>
    :step==='view'?<><Button variant="outline" onClick={()=>setStep('reject')}>Reject</Button><Button onClick={()=>setStep('approve')}>Approve</Button></>
    :<><Button variant="outline" disabled={busy} onClick={()=>{setStep('view');setError('');}}>Back</Button><Button disabled={busy||(step==='reject'&&!note.trim())} onClick={()=>void decide(step)}>{busy?'Saving…':step==='approve'?`Approve and open ${item.months} months`:'Reject receipt'}</Button></>}
   </div>
  </>}
 </DialogContent></Dialog>;
}

/** Admin › Membership › Bank transfers: receipts to check, decisions, and the settings learners see. */
export function AdminTransfers({onNotice}:{onNotice:(text:string)=>void}){
 const[status,setStatus]=useState<typeof FILTERS[number]['key']>('pending'),[page,setPage]=useState(1),[open,setOpen]=useState<Transfer|null>(null);
 const{data,error,busy,reload}=useAdminResource('membership-transfers?'+new URLSearchParams({transfers:status,transferPage:String(page)}));
 const counts=data?.counts||{};
 return <>
  <section className="admin-data-card" aria-label="Bank transfers" aria-busy={busy}>
   <header className="admin-data-header"><div><h2>Bank transfers {counts.pending?<span className="admin-transfer-badge">{counts.pending} to check</span>:null}</h2><p>Receipts learners sent after a bank transfer. Approving opens 6 months, like a PayPal payment.</p></div>
    <div className="admin-filter-pills" aria-label="Transfer filters">{FILTERS.map(f=><button key={f.key} type="button" aria-pressed={status===f.key} onClick={()=>{setPage(1);setStatus(f.key);}}>{f.label}<span>({f.key==='all'?counts.total??0:counts[f.key]??0})</span></button>)}</div></header>
   <AdminFeedback error={error}/>
   <div className="admin-data-scroll"><table className="admin-data-table admin-membership-table"><thead><tr><th>ID</th><th>Learner</th><th>Amount</th><th>Sent</th><th>Status</th><th className="align-right">Receipt</th></tr></thead><tbody>
    {!data?<tr><td colSpan={6} className="admin-data-empty">Loading transfers…</td></tr>:data.items.length?data.items.map((t:Transfer)=><tr key={t.id}>
     <td><code>{idLabel(t.number)}</code></td>
     <td>{t.learnerId?<Link className="admin-membership-name" href={'/admin/learners?profile='+encodeURIComponent(t.learnerId)}>{t.name}</Link>:<small>Deleted profile</small>}{t.reference&&<small className="admin-transfer-ref">{t.reference}</small>}</td>
     <td>{adminNumber(t.amountMad)} MAD</td>
     <td>{stamp(t.createdAt)}</td>
     <td><div className="admin-payment-cell"><AdminStatus tone={STATE[t.status].tone}>{STATE[t.status].label}</AdminStatus>{t.status==='approved'&&<small>Until {day(t.paidUntil)}</small>}</div></td>
     <td><div className="admin-row-actions admin-membership-actions"><Button size="sm" variant={t.status==='pending'?'default':'outline'} aria-label={(t.status==='pending'?'Check the transfer from ':'View the transfer from ')+(t.name||'a deleted profile')} onClick={()=>setOpen(t)}>{t.status==='pending'?'Check':'View'}</Button></div></td>
    </tr>):<tr><td colSpan={6} className="admin-data-empty">{status==='pending'?'No receipts to check.':'No transfers here yet.'}</td></tr>}
   </tbody></table></div>
   <AdminPagination page={data?.page||page} total={data?.total||0} pageSize={data?.pageSize||20} onChange={setPage} busy={busy} label="Transfer pages"/>
  </section>
  {data?.settings&&<SettingsForm settings={data.settings} onSaved={reload}/>}
  <ReviewDialog item={open} onClose={()=>setOpen(null)} onDone={text=>{setOpen(null);onNotice(text);reload();}}/>
 </>;
}
