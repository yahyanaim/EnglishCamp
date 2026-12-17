"use client";
import {Fragment,useMemo,useState} from 'react';
import {Button} from '@/components/ui/shadcn/button';
import {SelectField} from '@/components/ui/shadcn/select-field';
import {AdminPagination,AdminStatus,useClientPage} from './AdminControls';
import './membership.css';

export type ReviewRow={id:string;kind:'writing'|'conversation'|'shadowing'|'grammar'|'vocabulary';level:string;title:string;source?:string;preview:string;status:'waiting'|'published'|'hidden'};
const KIND_LABEL:Record<ReviewRow['kind'],string>={writing:'Writing task',conversation:'Conversation',shadowing:'Shadowing',grammar:'Grammar lesson',vocabulary:'Vocabulary topic'};
const STATE:Record<ReviewRow['status'],{label:string;tone:'good'|'quiet'|'warning'}>={waiting:{label:'Waiting for review',tone:'warning'},published:{label:'Approved · visible',tone:'good'},hidden:{label:'Kept hidden',tone:'quiet'}};

/**
 * New writing, conversation, shadowing and grammar lessons stay hidden from learners until the owner reads and
 * approves each one here. There is deliberately no "approve all": every lesson is read before it goes live.
 */
export function AdminReviewQueue({rows,working,onDecide}:{rows:ReviewRow[];working:string;onDecide:(row:ReviewRow,status:'published'|'hidden')=>void}){
 const[kind,setKind]=useState<'all'|ReviewRow['kind']>('all'),[state,setState]=useState<'all'|ReviewRow['status']>('waiting'),[open,setOpen]=useState('');
 const shown=useMemo(()=>rows.filter(r=>(kind==='all'||r.kind===kind)&&(state==='all'||r.status===state)),[rows,kind,state]);
 const page=useClientPage(shown,15,kind+'|'+state);
 const waiting=rows.filter(r=>r.status==='waiting').length;
 if(!rows.length)return null;
 return <section className="admin-panel admin-review-queue" aria-labelledby="review-queue">
  <div className="admin-panel-heading"><div><h2 id="review-queue">New lessons waiting for your review</h2><p>{waiting} of {rows.length} still waiting. Learners see a lesson only after you approve it; until then the study plan uses a published lesson in its place.</p></div></div>
  <div className="admin-filters">
   <SelectField aria-label="Lesson kind" value={kind} onValueChange={v=>setKind(v as typeof kind)}><option value="all">All kinds</option>{Object.entries(KIND_LABEL).map(([k,l])=><option key={k} value={k}>{l}</option>)}</SelectField>
   <SelectField aria-label="Review state" value={state} onValueChange={v=>setState(v as typeof state)}><option value="waiting">Waiting for review</option><option value="published">Approved</option><option value="hidden">Kept hidden</option><option value="all">All states</option></SelectField>
  </div>
  <div className="admin-data-scroll"><table className="admin-data-table"><thead><tr><th>Lesson</th><th>Kind</th><th>Level</th><th>State</th><th className="align-right">Decision</th></tr></thead><tbody>
   {page.items.length?page.items.map(r=><Fragment key={r.id}>
    <tr>
     <td><button type="button" className="admin-review-title" aria-expanded={open===r.id} aria-controls={`review-${r.id}`} onClick={()=>setOpen(open===r.id?'':r.id)}>{r.title}</button><small className="admin-review-id">{r.id}</small></td>
     <td>{KIND_LABEL[r.kind]}</td><td>{r.level}</td>
     <td><AdminStatus tone={STATE[r.status].tone}>{STATE[r.status].label}</AdminStatus></td>
     <td className="align-right"><div className="admin-review-actions">
      <Button size="sm" variant="outline" onClick={()=>setOpen(open===r.id?'':r.id)}>{open===r.id?'Close':'Read'}</Button>
      {r.status!=='published'&&<Button size="sm" disabled={!!working||open!==r.id} title={open!==r.id?'Read the lesson first':undefined} onClick={()=>onDecide(r,'published')} aria-label={`Approve ${r.title}`}>Approve</Button>}
      {r.status!=='hidden'&&<Button size="sm" variant="outline" disabled={!!working} onClick={()=>onDecide(r,'hidden')} aria-label={`Keep ${r.title} hidden`}>{r.status==='published'?'Hide':'Keep hidden'}</Button>}
     </div></td>
    </tr>
    {open===r.id&&<tr id={`review-${r.id}`}><td colSpan={5}><div className="admin-review-preview">{r.source&&<p>Source: <a href={r.source} target="_blank" rel="noopener noreferrer">{r.source}</a></p>}<pre>{r.preview}</pre></div></td></tr>}
   </Fragment>):<tr><td colSpan={5} className="admin-data-empty">No lesson matches these filters.</td></tr>}
  </tbody></table></div>
  <AdminPagination page={page.page} total={shown.length} pageSize={15} onChange={page.setPage} label="Review queue pages"/>
 </section>;
}
