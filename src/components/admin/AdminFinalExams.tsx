"use client";
import {useState} from 'react';
import {AdminHeading} from './AdminPresentation';
import {AdminFeedback,AdminRefresh,AdminStatus,adminRequest,useAdminResource} from './AdminControls';
import {AdminMetricStrip,adminNumber} from './AdminInsights';
import {Button} from '@/components/ui/shadcn/button';
import {Input} from '@/components/ui/shadcn/input';
import {Dialog,DialogContent,DialogDescription,DialogTitle} from '@/components/ui/shadcn/dialog';
import {PageLoading} from '@/components/ui/PageLoading';
import {ExamResult} from '@/components/final-exam/ExamResult';
import type {ExamReview} from '@/components/final-exam/types';
import '@/app/final-exam/final-exam.css';
import './membership.css';

type Paper={form?:string;id:string;version:number;level:string;title:string;modelledOn:{exam:string;formatSource:string};questions:number;inUse?:number|null};
type Decision={paperId:string;version:number;status:'approved'|'withdrawn';decidedAt:number;note:string|null};
type Attempt={id:string;level:string;status:'in_progress'|'submitted'|'confirmed';startedAt:number;submittedAt:number|null;passed:number|null;overall:number|null;certificateId:string|null;sessionsDone:number|null;name:string|null;number:number|null};
type FullItem={id:string;kind:string;prompt:string;choices?:{id:string;text:string}[];answer?:string;answers?:string[];explanation?:string;points?:string[];questions?:string[]};
type FullPaper={title:string;sections:{id:string;title:string;minutes:number;parts:{id:string;title:string;instructions:string;texts?:{id:string;label?:string;body:string}[];options?:{id:string;text:string}[];recordings?:{id:string;turns:{speaker:string;text:string}[]}[];items:FullItem[]}[]}[]};
const day=(s:number|null)=>s?new Date(s*1000).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'—';
const idLabel=(n:number|null)=>n?'EC-'+String(n).padStart(4,'0'):'—';

/** Admin › Final exam: approve papers, set the price and pass rule, grant an exam, and confirm attempts. */
export function AdminFinalExams(){
 const{data,error,busy,reload}=useAdminResource('exams');
 const[notice,setNotice]=useState(''),[problem,setProblem]=useState(''),[saving,setSaving]=useState('');
 const[preview,setPreview]=useState<FullPaper|null>(null),[review,setReview]=useState<ExamReview|null>(null);
 const[settings,setSettings]=useState<{priceMad:string;passOverall:string;passSection:string;certificateShare:string}|null>(null);
 const[grant,setGrant]=useState({number:'',level:'B1'}),[confirm,setConfirm]=useState({writing:'',speaking:'',note:''});
 const s=settings||(data?{priceMad:String(data.settings.priceMad),passOverall:String(data.settings.passOverall),passSection:String(data.settings.passSection),certificateShare:String(data.settings.certificateShare??75)}:null);
 async function act(key:string,action:string,body:object,done:string){setSaving(key);setProblem('');try{const r=await adminRequest(action,{body});setNotice(done);reload();return r;}catch(e){setProblem(e instanceof Error?e.message:'Nothing was changed.');}finally{setSaving('');}}
 const status=(p:Paper)=>(data?.decisions as Decision[]|undefined)?.find(d=>d.paperId===p.id&&d.version===p.version)?.status;
 async function openReview(id:string){setProblem('');try{const r=await adminRequest<ExamReview>('exam-attempt?id='+id);setReview(r);setConfirm({writing:r.score?String(r.score.sections.writing):'',speaking:r.score?String(r.score.sections.speaking):'',note:r.note||''});}catch(e){setProblem(e instanceof Error?e.message:'This attempt could not be opened.');}}

 return <div className="admin-stack admin-insights admin-membership"><AdminHeading section="final-exam"><AdminRefresh busy={busy} onClick={reload}/></AdminHeading><AdminFeedback error={error||problem}/>
  {notice&&<p role="status" className="admin-membership-notice">{notice}<button type="button" aria-label="Dismiss" onClick={()=>setNotice('')}>×</button></p>}
  {!data?<PageLoading admin label={error?'The final exam is unavailable. Use Refresh to retry.':'Loading the final exam'}/>:<>
   <AdminMetricStrip label="Final exam" items={[
    {label:'Paid exams',value:adminNumber(data.unlocks?.paid||0),detail:`${adminNumber(data.unlocks?.paypal||0)} PayPal · ${adminNumber(data.unlocks?.transfer||0)} transfer`,icon:'card'},
    {label:'Taken',value:adminNumber(data.unlocks?.used||0),detail:`${adminNumber(Math.max(0,(data.unlocks?.used||0)-(data.unlocks?.retakes||0)))} first attempts · ${adminNumber(data.unlocks?.retakes||0)} free retakes`,icon:'review'},
    {label:'To confirm',value:adminNumber((data.attempts as Attempt[]).filter(a=>a.status==='submitted').length),detail:'Submitted, waiting for you',icon:'users'},
    {label:'Price',value:`$${data.price.value}`,detail:data.settings.priceMad?`${data.settings.priceMad} MAD by transfer`:'Bank transfer off',icon:'card'},
   ]}/>

   <section className="admin-data-card" aria-label="Papers"><header className="admin-data-header"><div><h2>Papers</h2><p>Learners see a paper only after you approve it. Read it first: questions, answers, explanations and recording scripts.</p></div></header>
    <ul className="admin-fx-papers">{(data.papers as Paper[]).map(p=>{const st=status(p);return <li key={p.id}>
     <div><b>{p.level}</b> · {p.title} · {p.form} <span className="admin-fx-sub">v{p.version} · {p.questions} items · format of {p.modelledOn.exam}</span>{st!=='approved'&&p.inUse?<span className="admin-fx-sub"> · Learners still get v{p.inUse} until you approve v{p.version}</span>:null}</div>
     <AdminStatus tone={st==='approved'?'good':'warning'}>{st==='approved'?'Approved':st==='withdrawn'?'Withdrawn':'Draft'}</AdminStatus>
     <Button type="button" variant="outline" size="sm" onClick={async()=>{try{setPreview((await adminRequest<{paper:FullPaper}>('exam-paper?id='+p.id)).paper);}catch(e){setProblem(e instanceof Error?e.message:'Paper unavailable.');}}}>Read the paper</Button>
     {st==='approved'?<Button type="button" variant="outline" size="sm" disabled={!!saving} onClick={()=>act('paper','exam-paper-decide',{paperId:p.id,version:p.version,action:'withdraw'},`${p.level} paper withdrawn. Learners can no longer start it.`)}>Withdraw</Button>
      :<Button type="button" size="sm" disabled={!!saving} onClick={()=>{if(window.confirm(`Approve the ${p.level} paper? Learners who paid can then start it.`))void act('paper','exam-paper-decide',{paperId:p.id,version:p.version,action:'approve'},`${p.level} paper approved.`);}}>Approve</Button>}
    </li>;})}{(data.upcoming as string[]).map(l=><li key={l}><div><b>{l}</b> · Coming soon</div></li>)}</ul>
   </section>

   {s&&<section className="admin-data-card" aria-label="Settings"><header className="admin-data-header"><div><h2>Price and pass rule</h2><p>PayPal is always US${data.price.value}. The pass rule is provisional: change it when you have results to compare. A pass issues the certificate once the learner has done this share of the plan&rsquo;s sessions ({Math.ceil(156*Number(s.certificateShare||75)/100)} of 156 at {s.certificateShare||75}%).</p></div></header>
    <div className="admin-fx-form">
     <label>Bank transfer price (MAD, 0 = off)<Input inputMode="numeric" value={s.priceMad} onChange={e=>setSettings({...s,priceMad:e.target.value})}/></label>
     <label>Pass mark overall (%)<Input inputMode="numeric" value={s.passOverall} onChange={e=>setSettings({...s,passOverall:e.target.value})}/></label>
     <label>Minimum in every skill (%)<Input inputMode="numeric" value={s.passSection} onChange={e=>setSettings({...s,passSection:e.target.value})}/></label>
     <label>Certificate: plan sessions done (%, 50–100)<Input inputMode="numeric" value={s.certificateShare} onChange={e=>setSettings({...s,certificateShare:e.target.value})}/></label>
     <Button type="button" disabled={!!saving} onClick={()=>act('settings','exam-settings',{priceMad:Number(s.priceMad),passOverall:Number(s.passOverall),passSection:Number(s.passSection),certificateShare:Number(s.certificateShare)},'Settings saved.').then(()=>setSettings(null))}>Save</Button>
    </div></section>}

   <section className="admin-data-card" aria-label="Grant an exam"><header className="admin-data-header"><div><h2>Give an exam</h2><p>Opens one exam for a learner at once, without payment and before week 26 (for example to test it yourself).</p></div></header>
    <div className="admin-fx-form">
     <label>Learner number<Input inputMode="numeric" placeholder="e.g. 12" value={grant.number} onChange={e=>setGrant({...grant,number:e.target.value.replace(/\D/g,'')})}/></label>
     <label>Level<select className="admin-fx-select" value={grant.level} onChange={e=>setGrant({...grant,level:e.target.value})}>{Array.from(new Set((data.papers as Paper[]).map(p=>p.level))).map(l=><option key={l}>{l}</option>)}</select></label>
     <Button type="button" disabled={!grant.number||!!saving} onClick={()=>act('grant','exam-grant',grant,`${grant.level} exam opened for learner ${grant.number}.`)}>Give the exam</Button>
    </div></section>

   <section className="admin-data-card" aria-label="Attempts"><header className="admin-data-header"><div><h2>Attempts</h2><p>Check writing and speaking, adjust the automatic score if needed, then confirm. A confirmed pass issues the certificate once the learner has done enough plan sessions.</p></div></header>
    {(data.attempts as Attempt[]).length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Learner</th><th>Level</th><th>Status</th><th>Score</th><th>Sessions</th><th>Date</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
     {(data.attempts as Attempt[]).map(a=><tr key={a.id}><td>{a.name||'Deleted profile'} <span className="admin-fx-sub">{idLabel(a.number)}</span></td><td>{a.level}</td>
      <td><AdminStatus tone={a.status==='confirmed'?(a.passed?'good':'quiet'):a.status==='submitted'?'warning':'quiet'}>{a.status==='in_progress'?'In progress':a.status==='submitted'?'To confirm':a.passed?'Passed':'Not passed'}</AdminStatus></td>
      <td>{a.overall??'—'}{a.overall!==null?'%':''}</td><td>{a.sessionsDone??'—'}{a.status==='confirmed'&&a.passed&&!a.certificateId?<span className="admin-fx-sub"> · certificate waiting</span>:null}</td><td>{day(a.submittedAt||a.startedAt)}</td><td>{a.status!=='in_progress'&&<Button type="button" variant="outline" size="sm" onClick={()=>openReview(a.id)}>Review</Button>}</td></tr>)}
    </tbody></table></div>:<p className="admin-fx-sub">No attempt yet.</p>}
   </section>
  </>}

  <Dialog open={!!preview} onOpenChange={o=>!o&&setPreview(null)}><DialogContent className="admin-fx-dialog"><DialogTitle>{preview?.title}</DialogTitle><DialogDescription>Answers are marked ✓. Learners never see answers or scripts before they submit.</DialogDescription>
   {preview&&<div className="admin-fx-paper">{preview.sections.map(sec=><section key={sec.id}><h3>{sec.title} · {sec.minutes} min</h3>{sec.parts.map(part=><div key={part.id} className="admin-fx-part"><h4>{part.title}</h4><p>{part.instructions}</p>
    {part.texts?.map(t=><pre key={t.id}>{t.label?t.label+'\n':''}{t.body}</pre>)}
    {part.recordings?.map(r=><pre key={r.id} className="admin-fx-script">🔊 {r.id}{'\n'}{r.turns.map(t=>`${t.speaker}: ${t.text}`).join('\n')}</pre>)}
    {part.options&&<ul>{part.options.map(o=><li key={o.id}><b>{o.id}</b> {o.text}</li>)}</ul>}
    <ol>{part.items.map(i=><li key={i.id}><p>{i.prompt}</p>{i.choices&&<ul>{i.choices.map(c=><li key={c.id}>{c.id===i.answer?'✓ ':''}<b>{c.id}</b> {c.text}</li>)}</ul>}
     {!i.choices&&i.answer&&<p>✓ {i.answer}</p>}{i.answers&&<p>✓ {i.answers.join(' / ')}</p>}{i.points&&<ul>{i.points.map(p=><li key={p}>{p}</li>)}</ul>}{i.questions&&<ul>{i.questions.map(q=><li key={q}>{q}</li>)}</ul>}
     {i.explanation&&<p className="admin-fx-sub">{i.explanation}</p>}</li>)}</ol></div>)}</section>)}</div>}
  </DialogContent></Dialog>

  <Dialog open={!!review} onOpenChange={o=>!o&&setReview(null)}><DialogContent className="admin-fx-dialog"><DialogTitle>{review?.level} exam · review</DialogTitle><DialogDescription>Automatic writing and speaking scores are shown. Change them if your judgement differs, then confirm.</DialogDescription>
   {review&&<><div className="admin-fx-form">
    <label>Writing (%)<Input inputMode="numeric" value={confirm.writing} onChange={e=>setConfirm({...confirm,writing:e.target.value})}/></label>
    <label>Speaking (%)<Input inputMode="numeric" value={confirm.speaking} onChange={e=>setConfirm({...confirm,speaking:e.target.value})}/></label>
    <label>Note to the learner (optional)<Input value={confirm.note} maxLength={400} onChange={e=>setConfirm({...confirm,note:e.target.value})}/></label>
    <Button type="button" disabled={!!saving} onClick={async()=>{const r=await act('confirm','exam-confirm',{attemptId:review.attemptId,writing:confirm.writing,speaking:confirm.speaking,note:confirm.note},'Result confirmed.') as {certificateId?:string;sessionsLeft?:number;score?:{passed:boolean}}|undefined;if(r){setNotice(r.certificateId?`Result confirmed. Certificate ${r.certificateId} issued.`:r.score?.passed?`Result confirmed: passed. The certificate is issued when the learner has done ${r.sessionsLeft} more plan ${r.sessionsLeft===1?'session':'sessions'}.`:'Result confirmed: not passed. No certificate.');setReview(null);}}}>{review.status==='confirmed'?'Confirm again':'Confirm the result'}</Button>
   </div><ExamResult review={review}/></>}
  </DialogContent></Dialog>
 </div>;
}
