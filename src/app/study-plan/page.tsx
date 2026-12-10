"use client";
import { levelLabel } from '@/data/levelTitles';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { HubContinue, HubHero } from '@/components/learn/HubHero';
import { StudyTimetable } from '@/components/placement/StudyTimetable';
import { ExamCalendar } from '@/components/placement/ExamCalendar';
import { buildExamRoute, EXAM_INFO } from '@/lib/examRoute';
import { usePlacementRecord } from '@/components/placement/usePlacementRecord';
import { LearningArt } from '@/components/brand/LearningArt';
import { useProgress } from '@/store/useProgress';
import { useGoals } from '@/store/useGoals';
import { useVocabulary } from '@/store/useVocabulary';
import { levels } from '@/data/content';
import { planDoneCount, planSessionCount } from '@/lib/studyProgress';
import { localDateKey } from '@/lib/studyPlanner';
import './study-plan.css';

export default function StudyPlanPage(){
 const router=useRouter(),{record,update}=usePlacementRecord(),schedule=record.schedule,examSchedule=record.examSchedule;
 const {lessons,getLevel}=useProgress(),{weeklyXpGoal,xpThisWeek,weeklyLessonGoal,lessonsThisWeek,getProgress}=useGoals(),{getAll}=useVocabulary();
 const {level}=getLevel(),{xpPct,lessonPct}=getProgress(),words=getAll();
 const completed=Object.values(lessons).filter(l=>l.completed).length,total=levels.reduce((sum,l)=>sum+l.lessons.length,0);
 const tested=!!record.cefr?.results.length,weeks=schedule?.weeks||4;
 const sessions=schedule?planSessionCount(schedule):0,done=schedule?planDoneCount(record,schedule):0;
 const week=schedule?Math.min(weeks,Math.max(1,Math.floor((Date.parse(localDateKey(new Date()))-Date.parse(schedule.startDate))/(7*86400000))+1)):0;
 const examRoute=(()=>{try{return examSchedule?buildExamRoute(examSchedule):null;}catch{return null;}})(),examDoneIds=new Set(record.studyDone??[]);
 const examDone=examRoute?examRoute.sessions.filter(x=>examDoneIds.has(x.id)).length:0;
 const toCalendar=()=>document.querySelector('.camp-cal')?.scrollIntoView({behavior:'smooth',block:'start'});
 const toForm=()=>document.querySelector('.camp-timetable')?.scrollIntoView({behavior:'smooth',block:'start'});
 const action=schedule
  ?<HubContinue art="calendar" kicker="This week" title={`Week ${week} of ${weeks}`} meta={sessions?`${done} of ${sessions} sessions done · open the calendar`:'Open the calendar'} onClick={toCalendar}/>
  :tested
  ?<HubContinue art="calendar" kicker="Next step" title="Build your study plan" meta="Choose your days, time and session length" onClick={toForm}/>
  :<HubContinue art="Target" kicker="Start here" title="Take the level test" meta="Your plan starts from your measured level" onClick={()=>router.push('/placement-test')}/>;
 return <PageWrapper>
  <div className="camp-hub-v2 camp-study-plan-hub space-y-6">
   <HubHero eyebrow="Progress" title="My Study Plan" art="calendar" description="A starting point, a timetable and your next lessons."
    stats={[{label:'Starting level',value:schedule?levelLabel(schedule.startingLevel):'—'},{label:'Sessions done',value:schedule?`${done}/${sessions}`:'—'},{label:'Week',value:schedule?`${week}/${weeks}`:'—'},{label:'XP level',value:level}]}
    progress={schedule&&sessions?{value:done,total:sessions,label:'Plan sessions done'}:undefined}
    action={action}/>
   {examSchedule&&examRoute&&<section className="camp-plan-goals-v2 camp-plan-both" aria-label="Your plans">
    {[...(schedule&&sessions?[{key:'cefr',title:'CEFR plan',value:done,total:sessions,text:`${done} of ${sessions} sessions · week ${week} of ${weeks}`,href:''}]:[]),
      {key:'exam',title:`${EXAM_INFO[examSchedule.exam].name} calendar`,value:examDone,total:examRoute.sessions.length,text:`${examDone} of ${examRoute.sessions.length} sessions · exam ${new Date(examSchedule.examDate+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}`,href:''}].map(p=>{const pct=Math.round(p.value/Math.max(1,p.total)*100);return(
     p.key==='exam'?<a className="camp-plan-goal" key={p.key} href="#exam-calendar">
      <span className="camp-plan-goal-head"><strong>{p.title}</strong><span>{pct}%</span></span>
      <span className="camp-level-rail-bar" role="progressbar" aria-label={`${p.title} sessions done`} aria-valuemin={0} aria-valuemax={p.total} aria-valuenow={p.value}><span style={{width:`${pct}%`}}/></span>
      <small>{p.text}</small>
     </a>:<button type="button" className="camp-plan-goal" key={p.key} onClick={toCalendar}>
      <span className="camp-plan-goal-head"><strong>{p.title}</strong><span>{pct}%</span></span>
      <span className="camp-level-rail-bar" role="progressbar" aria-label={`${p.title} sessions done`} aria-valuemin={0} aria-valuemax={p.total} aria-valuenow={p.value}><span style={{width:`${pct}%`}}/></span>
      <small>{p.text}</small>
     </button>);})}
   </section>}
   <StudyTimetable/>
   {examSchedule&&examRoute&&<ExamCalendar record={record} update={update}/>}
   <section className="camp-plan-activity-v2" aria-labelledby="plan-activity">
    <div className="camp-hub-group-head"><h2 id="plan-activity">Your learning activity</h2></div>
    <p className="camp-plan-activity-note">XP tracks practice activity. Your English starting level comes from the level test.</p>
    <dl className="camp-hub-stats camp-plan-activity-stats">
     {[['XP learning level',String(level)],['Lessons completed',`${completed} / ${total}`],['Vocabulary collected',`${words.length} words`]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <div className="camp-plan-goals-v2">
     {[{title:'Weekly XP goal',pct:xpPct,text:`${xpThisWeek} / ${weeklyXpGoal} XP this week`},{title:'Weekly lesson goal',pct:lessonPct,text:`${lessonsThisWeek} / ${weeklyLessonGoal} lessons this week`}].map(goal=>(
      <div className="camp-plan-goal" key={goal.title}>
       <span className="camp-plan-goal-head"><strong>{goal.title}</strong><span>{Math.round(goal.pct)}%</span></span>
       <span className="camp-level-rail-bar" role="progressbar" aria-label={goal.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(goal.pct)}><span style={{width:`${Math.min(100,goal.pct)}%`}}/></span>
       <small>{goal.text}</small>
      </div>))}
    </div>
    <div className="camp-hub-today">
     <Link href="/weak-areas" className="camp-hub-today-tile"><span className="camp-hub-today-icon"><LearningArt name="Target" size={22}/></span><span><small>Review my mistakes</small><strong>Weak areas</strong></span><ChevronRight size={18} aria-hidden="true"/></Link>
     <Link href="/stats" className="camp-hub-today-tile"><span className="camp-hub-today-icon"><LearningArt name="BarChart3" size={22}/></span><span><small>View all my progress</small><strong>Statistics</strong></span><ChevronRight size={18} aria-hidden="true"/></Link>
    </div>
   </section>
  </div>
 </PageWrapper>;
}
