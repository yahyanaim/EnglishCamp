"use client";
import {useMemo} from 'react';
import {AdminPagination,useClientPage} from './AdminControls';

/** Learner panel › Activity: practice scores and lesson evidence, newest first, ten per page. */
export function AdminLearnerActivity({quizzes,evidence,courses,date}:{quizzes:any[];evidence:any[];courses:any[];date:(v:any)=>string}){
 const sorted=useMemo(()=>quizzes.slice().sort((a,b)=>String(b.takenAt).localeCompare(String(a.takenAt))),[quizzes]);
 const results=useClientPage(sorted,10),lessons=useClientPage(evidence,10);
 return <>
  <section className="admin-learner-section"><h3>Practice results <span>{quizzes.length} saved</span></h3>{quizzes.length?<>{results.items.map((q:any,i:number)=><div key={q.takenAt+':'+i} className="admin-learner-result"><span><strong>{courses.find((c:any)=>c.id===q.course)?.title||q.course}</strong><small>{date(q.takenAt)}</small></span><b>{q.score}%</b></div>)}<AdminPagination page={results.page} total={results.total} pageSize={results.pageSize} onChange={results.setPage} label="Practice result pages"/></>:<p className="admin-learner-empty">No saved practice scores.</p>}</section>
  <section className="admin-learner-section"><h3>Lesson activity <span>{evidence.length}</span></h3>{evidence.length?<>{lessons.items.map((e:any)=><div className="admin-learner-evidence" key={e.id}><strong>{e.title}</strong><small>{e.course}</small><p>{e.completed?'Lesson completed':'Learning in progress'} · {e.stages.length} recorded stages</p></div>)}<AdminPagination page={lessons.page} total={lessons.total} pageSize={lessons.pageSize} onChange={lessons.setPage} label="Lesson activity pages"/></>:<p className="admin-learner-empty">No lesson activity recorded yet.</p>}</section>
 </>;
}
