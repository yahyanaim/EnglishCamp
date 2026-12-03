"use client";
import {AdminHeading,MetricScope} from './AdminPresentation';
import {AdminFeedback,AdminRefresh,useAdminResource} from './AdminControls';
import {AdminMetricStrip,AdminSectionTitle,adminNumber} from './AdminInsights';
import {PageLoading} from '@/components/ui/PageLoading';
import './learning-admin.css';

const MASTERY=['New','Learning','Familiar','Mastered'];
function Bars({rows,label}:{rows:{name:string;value:number}[];label:string}){
 const max=Math.max(1,...rows.map(r=>r.value));
 return <ul className="admin-learn-bars" aria-label={label}>{rows.map(r=><li key={r.name}><span>{r.name}</span><i aria-hidden="true"><b style={{width:r.value/max*100+'%'}}/></i><strong>{adminNumber(r.value)}</strong></li>)}</ul>;
}
export function AdminVocabulary(){
 const{data,error,busy,reload}=useAdminResource('vocabulary-report');
 const t=data?.totals;
 return <div className="admin-stack admin-insights admin-learning"><AdminHeading section="vocabulary"><AdminRefresh busy={busy} onClick={reload}/></AdminHeading><AdminFeedback error={error}/>
  {!data?<PageLoading admin label={error?'Word-bank analytics are unavailable. Use Refresh to retry.':'Reading word banks'}/>:<>
  <AdminMetricStrip label="Word bank" items={[
   {label:'Learners with a word bank',value:<>{adminNumber(t.learners)}<em>/ {adminNumber(t.profiles)}</em></>,detail:'Synced online profiles',icon:'users'},
   {label:'Saved words',value:adminNumber(t.words),detail:`${t.average} per learner · largest ${adminNumber(t.largest)}`,icon:'book'},
   {label:'Added in 7 days',value:adminNumber(t.added7),detail:`${adminNumber(t.added30)} in the last 30 days`,icon:'calendar'},
   {label:'Reviewed in 7 days',value:adminNumber(t.reviewed7),detail:`${t.activeReviewers} learners practised their words`,icon:'refresh'}]}/>
  <div className="admin-insight-columns">
   <section className="admin-insight-panel"><AdminSectionTitle title="Mastery" description="How sure learners say they are of each saved word."/>
    <div className="admin-learn-stack" role="img" aria-label={data.mastery.map((m:any)=>`${MASTERY[m.level]} ${m.value}`).join(', ')}>{data.mastery.map((m:any)=><i key={m.level} data-level={m.level} style={{flexGrow:m.value||0}}/>)}</div>
    <Bars label="Words by mastery" rows={data.mastery.map((m:any)=>({name:MASTERY[m.level],value:m.value}))}/>
   </section>
   <section className="admin-insight-panel"><AdminSectionTitle title="Categories" description="Where saved words come from."/>{data.categories.length?<Bars label="Words by category" rows={data.categories.map((c:any)=>({name:c.name.replaceAll('-',' '),value:c.value}))}/>:<p className="admin-learn-empty">No saved words yet.</p>}</section>
  </div>
  <section className="admin-insight-panel"><AdminSectionTitle title="Most saved words" description={`Words saved by at least ${data.privacy.minLearnersPerWord} learners. Useful for spotting vocabulary worth a lesson.`}/>
   {data.topWords.length?<ol className="admin-learn-words">{data.topWords.map((w:any,i:number)=><li key={w.word}><span>{i+1}</span><strong dir="auto">{w.word}</strong><small>{w.learners} learners</small></li>)}</ol>:<p className="admin-learn-empty">No word has been saved by {data.privacy.minLearnersPerWord} or more learners yet.</p>}
  </section>
  <MetricScope><p>Read from synced word banks only; words kept on a device without an online profile are not included. Learners’ notes, examples and definitions are never shown.</p><p>A word appears in the list only when at least {data.privacy.minLearnersPerWord} learners saved it, so no single learner’s list can be read here. This page changes nothing.</p></MetricScope>
 </>}</div>;
}
