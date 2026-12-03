"use client";
import {useEffect,useState} from 'react';
import {AdminHeading,MetricScope} from './AdminPresentation';
import {AdminConfirm,AdminFeedback,AdminPagination,AdminRefresh,AdminStatus,adminRequest,useAdminResource,useAdminUrlState,useClientPage} from './AdminControls';
import {AdminMetricStrip,adminNumber} from './AdminInsights';
import {AdminIcon} from './AdminIcon';
import {Button} from '@/components/ui/shadcn/button';
import {PageLoading} from '@/components/ui/PageLoading';
import {routeLesson} from '@/data/route-lessons';
import './membership.css';
import './learning-admin.css';

type Row={id:string;title:string;target:string;level:string;phase:number;component:string;minutes:number;status:'unreviewed'|'approved'|'needs-fix';note:string;updatedAt:number};
const STATUS={unreviewed:{label:'Not reviewed',tone:'quiet'},approved:{label:'Approved',tone:'good'},'needs-fix':{label:'Needs fix',tone:'warning'}} as const;
const FILTERS=[{key:'all',label:'All',count:'total'},{key:'unreviewed',label:'Not reviewed',count:'unreviewed'},{key:'needs-fix',label:'Needs fix',count:'needsFix'},{key:'approved',label:'Approved',count:'approved'}];

function Preview({id}:{id:string}){
 const l=routeLesson(id);if(!l)return null;
 return <div className="admin-review-preview">
  <p className="admin-review-cando"><strong>Can-do:</strong> {l.canDo}</p>
  <h2>Explanation</h2><ul>{l.learn.map((x,i)=><li key={i}>{x}</li>)}</ul>
  <h2>Examples</h2><ul>{l.examples.map((x,i)=><li key={i}>{x.text}{x.note&&<em> — {x.note}</em>}</li>)}</ul>
  <h2>Practice ({l.practice.length})</h2><ol>{l.practice.map((q,i)=><li key={i}><span>{q.prompt}</span><span className="admin-review-options">{q.options.map((o,j)=><b key={j} data-answer={j===q.answer||undefined}>{o}</b>)}</span><small>{q.why}</small></li>)}</ol>
  <h2>Task</h2><p>{l.task.prompt}</p><ul>{l.task.checklist.map((x,i)=><li key={i}>{x}</li>)}</ul>
  {l.exam&&<><h2>Exam note</h2><p>{l.exam}</p></>}
 </div>;
}

function ReviewRow({row,onSaved,selected,onSelect}:{row:Row;onSaved:(r:Row)=>void;selected:boolean;onSelect:(v:boolean)=>void}){
 const[open,setOpen]=useState(false),[status,setStatus]=useState(row.status),[note,setNote]=useState(row.note),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{setStatus(row.status);setNote(row.note);},[row.status,row.note]);
 const dirty=status!==row.status||note.trim()!==row.note;
 async function save(){if(busy)return;setBusy(true);setError('');try{const r=await adminRequest('route-review',{body:{id:row.id,status,note}});onSaved({...row,status:r.status,note:r.note,updatedAt:r.updatedAt});}catch(e){setError((e as Error).message);}finally{setBusy(false);}}
 const s=STATUS[row.status];
 return <li className="admin-review-item" data-open={open||undefined} data-selected={selected||undefined}>
  <div className="admin-review-row"><input type="checkbox" className="admin-review-check" checked={selected} onChange={e=>onSelect(e.target.checked)} aria-label={'Select '+row.title}/>
  <button type="button" className="admin-review-head" aria-expanded={open} aria-controls={'review-'+row.id} onClick={()=>setOpen(v=>!v)}>
   <span className="admin-review-tags"><b>{row.target}</b><span>From {row.level} · phase {row.phase} · {row.component} · {row.minutes} min</span></span>
   <strong>{row.title}</strong>
   <AdminStatus tone={s.tone}>{s.label}</AdminStatus>
   <AdminIcon name={open?'chevron-left':'chevron-right'} size={12} className="admin-review-chevron"/>
  </button></div>
  {row.note&&!open&&<p className="admin-review-note-line">{row.note}</p>}
  {open&&<div id={'review-'+row.id} className="admin-review-body"><Preview id={row.id}/>
   <div className="admin-review-form">
    <div className="admin-review-choice" role="radiogroup" aria-label={'Review status for '+row.title}>{(Object.keys(STATUS) as Row['status'][]).map(k=><button key={k} type="button" role="radio" aria-checked={status===k} onClick={()=>setStatus(k)}>{STATUS[k].label}</button>)}</div>
    <label htmlFor={'note-'+row.id}>Note {status==='needs-fix'&&<em>(required)</em>}</label>
    <textarea id={'note-'+row.id} maxLength={1000} rows={3} value={note} placeholder={status==='needs-fix'?'What needs fixing? e.g. practice item 3 has two correct answers.':'Optional note for yourself.'} onChange={e=>setNote(e.target.value)}/>
    <AdminFeedback error={error}/>
    <div className="admin-review-actions"><a href={'/study-plan/lesson/'+row.id} target="_blank" rel="noopener noreferrer">Open as a learner<AdminIcon name="arrow" size={11}/></a><Button disabled={busy||!dirty||(status==='needs-fix'&&!note.trim())} onClick={()=>void save()}>{busy?'Saving…':'Save review'}</Button></div>
   </div>
  </div>}
 </li>;
}

export function AdminRouteReview(){
 const{data,error,busy,reload}=useAdminResource('route-reviews');
 const[rows,setRows]=useState<Row[]>([]),[filter,setFilter]=useAdminUrlState('status','all',FILTERS.map(f=>f.key));
 useEffect(()=>{if(data)setRows(data.lessons);},[data]);
 const counts={total:rows.length,unreviewed:rows.filter(r=>r.status==='unreviewed').length,approved:rows.filter(r=>r.status==='approved').length,needsFix:rows.filter(r=>r.status==='needs-fix').length} as Record<string,number>;
 const visible=rows.filter(r=>filter==='all'||r.status===filter),paged=useClientPage(visible,10,filter);
 const[selected,setSelected]=useState<Set<string>>(new Set()),[confirmBulk,setConfirmBulk]=useState(false),[bulkBusy,setBulkBusy]=useState(false),[bulkError,setBulkError]=useState(''),[notice,setNotice]=useState('');
 const pageIds=paged.items.map(r=>r.id),allOnPage=pageIds.length>0&&pageIds.every(id=>selected.has(id));
 const toggle=(id:string,on:boolean)=>setSelected(prev=>{const next=new Set(prev);if(on)next.add(id);else next.delete(id);return next;});
 const togglePage=(on:boolean)=>setSelected(prev=>{const next=new Set(prev);for(const id of pageIds){if(on)next.add(id);else next.delete(id);}return next;});
 async function approveSelected(){if(bulkBusy)return;setBulkBusy(true);setBulkError('');try{const ids=Array.from(selected),r=await adminRequest('route-review-bulk',{body:{ids}});setRows(list=>list.map(x=>selected.has(x.id)?{...x,status:'approved',updatedAt:r.updatedAt}:x));setNotice(`${ids.length} lesson${ids.length===1?'':'s'} approved.`);setSelected(new Set());setConfirmBulk(false);}catch(e){setBulkError((e as Error).message);}finally{setBulkBusy(false);}}
 return <div className="admin-stack admin-insights admin-learning"><AdminHeading section="review"><AdminRefresh busy={busy} onClick={reload}/></AdminHeading><AdminFeedback error={error}/>
  {!data?<PageLoading admin label={error?'The review queue is unavailable. Use Refresh to retry.':'Loading route lessons'}/>:<>
  <AdminMetricStrip label="Review progress" items={[
   {label:'Route lessons',value:adminNumber(counts.total),detail:'A2 Key and B1 Preliminary routes',icon:'book'},
   {label:'Not reviewed',value:adminNumber(counts.unreviewed),detail:'Drafted with AI, not yet checked',icon:'info'},
   {label:'Needs fix',value:adminNumber(counts.needsFix),detail:'Has a note with the problem',icon:'bell'},
   {label:'Approved',value:<>{adminNumber(counts.approved)}<em>/ {counts.total}</em></>,detail:'Checked by the owner',icon:'shield'}]}/>
  <div className="admin-review-progress" role="progressbar" aria-label="Lessons approved" aria-valuemin={0} aria-valuemax={counts.total} aria-valuenow={counts.approved}><i style={{width:counts.approved/Math.max(1,counts.total)*100+'%'}}/><i data-kind="fix" style={{width:counts.needsFix/Math.max(1,counts.total)*100+'%'}}/></div>
  <div className="admin-filter-row"><div className="admin-filter-pills" aria-label="Review filters">{FILTERS.map(f=><button key={f.key} aria-pressed={filter===f.key} onClick={()=>setFilter(f.key)}>{f.label}<span>({counts[f.count]??0})</span></button>)}</div></div>
  {notice&&<p role="status" className="admin-membership-notice"><AdminIcon name="info" size={14}/>{notice}<button type="button" aria-label="Dismiss" onClick={()=>setNotice('')}><AdminIcon name="close" size={12}/></button></p>}
  <div className="admin-review-bulk" data-active={selected.size>0||undefined}>
   <label><input type="checkbox" checked={allOnPage} onChange={e=>togglePage(e.target.checked)} disabled={!pageIds.length}/>Select this page</label>
   <span aria-live="polite">{selected.size?`${selected.size} selected`:'Select lessons to approve several at once.'}</span>
   {selected.size>0&&<><Button size="sm" variant="outline" onClick={()=>setSelected(new Set())}>Clear selection</Button><Button size="sm" onClick={()=>{setBulkError('');setConfirmBulk(true);}}>Approve {selected.size}</Button></>}
  </div>
  <ul className="admin-review-list">{paged.items.map(r=><ReviewRow key={r.id} row={r} selected={selected.has(r.id)} onSelect={v=>toggle(r.id,v)} onSaved={next=>setRows(list=>list.map(x=>x.id===next.id?next:x))}/>)}{!visible.length&&<li className="admin-learn-empty">No lessons in this list.</li>}</ul>
  <AdminPagination page={paged.page} total={paged.total} pageSize={paged.pageSize} onChange={paged.setPage} label="Lesson pages"/>
  <MetricScope><p>Open a lesson to read its explanation, examples, practice answers and task, then mark it Approved or Needs fix with a note. Each review is recorded in the admin audit log.</p><p>Lessons marked Needs fix are paused for learners: the lesson page explains it is being updated and hides its practice until you approve it again. Approved and not-reviewed lessons stay available.</p></MetricScope>
 </>}
  <AdminConfirm open={confirmBulk} onClose={()=>setConfirmBulk(false)} onConfirm={()=>void approveSelected()} busy={bulkBusy} error={bulkError} title={`Approve ${selected.size} lesson${selected.size===1?'':'s'}?`} description="Marks the selected lessons as checked. Notes are kept. Learners see no change; only lessons marked Needs fix are paused for them." confirmLabel="Approve"/>
 </div>;
}
