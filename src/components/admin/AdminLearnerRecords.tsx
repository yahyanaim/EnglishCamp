"use client";
import {useAdminResource,AdminFeedback,AdminPagination,AdminStatus,useClientPage} from './AdminControls';
const date=(v:string)=>new Date(v).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
const pct=(s:{earned:number;possible:number})=>s.possible?Math.round(s.earned/s.possible*100)+'%':'—';
const EXAM:Record<string,string>={'ielts-academic':'IELTS Academic','ielts-general':'IELTS General','toefl-ibt':'TOEFL iBT','b2-first':'B2 First'};
const GOAL:Record<string,string>={everyday:'Everyday English',ielts:'IELTS',toefl:'TOEFL','b2-first':'B2 First'};
/** Read-only view of what the learner chose to share. Shown only with their consent. */
export function AdminLearnerRecords({id}:{id:string}){
 const{data,error,busy}=useAdminResource('learner-records?id='+encodeURIComponent(id));
 const exams=useClientPage<any>(data?.records?.exams||[],10,id);
 if(busy&&!data)return <p className="admin-panel-loading" role="status">Loading shared records…</p>;
 if(error)return <AdminFeedback error={error}/>;
 if(!data?.consent)return <section className="admin-learner-section"><h3>Placement, study plan and mock exams</h3><p className="admin-learner-empty">This learner has not chosen to share these records. They stay on their device; the learner can turn sharing on from the Examination track page.</p></section>;
 const{placement:p,studyPlan:s,examPlan:x}=data.records;
 return <>
  <section className="admin-learner-section"><h3>Placement <span>{p?date(p.completedAt):'Not taken'}</span></h3>{p?<dl className="admin-learner-facts"><div><dt>Study level</dt><dd><AdminStatus tone="good">{p.level}</AdminStatus></dd></div><div><dt>Language and reading</dt><dd>{p.language} · {p.correct}/{p.total}</dd></div><div><dt>Listening</dt><dd>{p.listening||'Not checked'}</dd></div><div><dt>Speaking</dt><dd>{p.speaking||'Not checked'}</dd></div><div><dt>Grammar · vocabulary · reading</dt><dd>{pct(p.domains.grammar)} · {pct(p.domains.vocabulary)} · {pct(p.domains.reading)}</dd></div></dl>:<p className="admin-learner-empty">No completed placement check shared.</p>}</section>
  <section className="admin-learner-section"><h3>Study plan</h3>{s?<dl className="admin-learner-facts"><div><dt>Goal</dt><dd>{GOAL[s.goal]||s.goal}</dd></div><div><dt>Starting level</dt><dd>{s.startingLevel}</dd></div><div><dt>Schedule</dt><dd>{s.daysPerWeek} days a week · {s.minutes} min{s.weeks?` · ${s.weeks} weeks`:''}</dd></div><div><dt>Started</dt><dd>{s.startDate}</dd></div><div><dt>Route lessons done</dt><dd>{s.lessonsDone}</dd></div></dl>:<p className="admin-learner-empty">No study plan shared.</p>}</section>
  <section className="admin-learner-section"><h3>Exam calendar</h3>{x?<dl className="admin-learner-facts"><div><dt>Exam</dt><dd>{EXAM[x.exam]||x.exam}</dd></div><div><dt>Exam date</dt><dd>{x.examDate}</dd></div><div><dt>Calendar</dt><dd>{x.weeks} weeks from {x.startDate}</dd></div><div><dt>Progress</dt><dd>{x.done} of {x.total} sessions done</dd></div></dl>:<p className="admin-learner-empty">No exam calendar shared.</p>}</section>
  <section className="admin-learner-section"><h3>Mock exams <span>{exams.total} shared</span></h3>{exams.total?<><ul className="admin-learner-exams">{exams.items.map((e:any)=><li key={e.certification+e.finishedAt}><strong>{EXAM[e.certification]||e.certification}</strong><small>{date(e.finishedAt)}</small><span>Listening {pct(e.listening)} · Reading {pct(e.reading)}{e.useOfEnglish.possible?` · Use of English ${pct(e.useOfEnglish)}`:''}</span><span>{e.writingTasks} writing tasks · {e.speakingRecorded} speaking recordings (kept on the device)</span></li>)}</ul><AdminPagination page={exams.page} total={exams.total} pageSize={exams.pageSize} onChange={exams.setPage} label="Mock exam pages"/></>:<p className="admin-learner-empty">No finished mock exam shared.</p>}</section>
  <p className="admin-learner-sync">Shared by the learner on {date(data.updatedAt)}. Summaries only: answers, written texts and recordings are never shared.</p>
 </>;
}
