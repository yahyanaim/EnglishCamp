"use client";
import {useEffect,useMemo,useState} from 'react';
import {AdminHeading} from './AdminPresentation';
import {AdminFeedback,AdminPagination,AdminRefresh,AdminStatus,adminRequest,useAdminResource} from './AdminControls';
import {AdminMetricStrip,adminNumber} from './AdminInsights';
import {AdminIcon} from './AdminIcon';
import {Button} from '@/components/ui/shadcn/button';
import {PageLoading} from '@/components/ui/PageLoading';
import {buildSixMonthRoute} from '@/lib/sixMonthRoute';
import {FIXED_PLAN_FORMAT,studyDaysWithout} from '@/lib/placement';
import {PLAN_CATALOGUE,TRAINER_POOLS,type PlanBlock} from '@/lib/planLinks';
import type {PlacementLevel} from '@/data/placement/questions';
import './membership.css';

/** One plan per starting level, built exactly as a learner's 26 × 6 × 90 plan (rest day Sunday). */
const STARTS:PlacementLevel[]=['A1','A2','B1','B2','C1'];
const DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const FILTERS=[{key:'all',label:'All links'},{key:'gap',label:'Not linked yet'},{key:'review',label:'Waiting for review'},{key:'broken',label:'Broken'},{key:'paused',label:'Paused'}] as const;
type Row={week:number;day:string;session:string;block:PlanBlock;status:'ok'|'broken';reason:string;waiting:boolean};
const PAGE_SIZE=40;
/** Pages a plan block may open without an item ID. */
const SECTION_PAGES=new Set(['/text-analyzer','/review','/flashcards','/daily-challenge','/weak-areas','/vocabulary','/my-notes','/english-coach','/pronunciation','/useful-phrases','/picture-description','/conversation','/writing','/letter-writing','/essay-templates','/reading','/listening','/listening-lab','/shadowing-english','/practice','/grammar','/mock-exam']);

function check(href:string,hidden:Set<string>):{status:'ok'|'broken';reason:string}{
 const has=(kind:keyof typeof PLAN_CATALOGUE,id:string)=>PLAN_CATALOGUE[kind].some(i=>i.id===id);
 const m=href.match(/^\/([a-z-]+)(?:\?(?:lesson|scenario|task|trainer|topic)=([a-z0-9-]+)|#([a-z0-9-]+))?$/);
 if(href.startsWith('/study-plan/lesson/')||href.startsWith('/levels/'))return{status:'ok',reason:''};
 if(!m)return{status:'broken',reason:'Unknown address'};
 const[,page,id,anchor]=m;
 if(!id&&!anchor)return SECTION_PAGES.has('/'+page)?{status:'ok',reason:''}:{status:'broken',reason:'Unknown page'};
 const key=id||anchor;
 const kind=({reading:'reading',listening:'listening',grammar:'grammar',conversation:'conversation','shadowing-english':'shadowing',writing:'writing','topic-vocabulary':'vocabulary'} as const)[page as 'reading'];
 if(page==='practice')return Object.values(TRAINER_POOLS).flat().some(t=>t.id===key)?{status:'ok',reason:''}:{status:'broken',reason:'Trainer not found'};
 if(!kind||!has(kind,key))return{status:'broken',reason:'Item not found'};
 if(hidden.has(key))return{status:'broken',reason:'Hidden in Content'};
 return{status:'ok',reason:''};
}

/** Admin › Plan links: every session block of each 6-month plan, the page it opens, gaps, broken links and pauses. */
export function AdminPlanLinks(){
 const[start,setStart]=useState<PlacementLevel>('A2'),[filter,setFilter]=useState<typeof FILTERS[number]['key']>('all'),[week,setWeek]=useState(0),[page,setPage]=useState(1);
 const[saving,setSaving]=useState(''),[saveError,setSaveError]=useState(''),[notice,setNotice]=useState('');
 const{data,error,busy,reload}=useAdminResource('plan-links');
 const content=useAdminResource<{library:{id:string;status:string;defaultStatus:string}[];reviews?:{id:string;status:string}[]}>('content');
 /** Lessons still waiting for the owner's review: the plan shows their published stand-in until approved. */
 const waiting=useMemo(()=>new Set([...(content.data?.library||[]).filter(i=>i.defaultStatus==='review'&&i.status!=='published').map(i=>i.id),...(content.data?.reviews||[]).filter(r=>r.status!=='published').map(r=>r.id)]),[content.data]);
 const hidden=useMemo(()=>new Set((content.data?.library||[]).filter(i=>i.status==='hidden'&&i.defaultStatus!=='review').map(i=>i.id)),[content.data]);
 const paused=useMemo(()=>new Map<string,{pausedAt:number;note:string}>((data?.paused||[]).map((p:{href:string;pausedAt:number;note:string})=>[p.href,p])),[data]);
 const route=useMemo(()=>buildSixMonthRoute({id:'admin-plan-'+start,updatedAt:'2026-01-01T00:00:00Z',startDate:'2027-01-04',time:'18:00',goal:'everyday',startingLevel:start,weeks:26,minutes:90,format:FIXED_PLAN_FORMAT,restDay:0,days:studyDaysWithout(0)}),[start]);
 const rows:Row[]=useMemo(()=>route.sessions.flatMap(s=>(s.parts||[]).flatMap(b=>[b,...(b.steps||[]).slice(b.steps&&b.steps[0].href===b.href?1:0).map((x):PlanBlock=>({...x,key:b.key,label:'Practice activity'}))]).map(block=>({week:s.week,day:DAY[(s.start.getDay()+6)%7],session:s.title,block,waiting:!!block.reviewId&&waiting.has(block.reviewId),...check(block.href,hidden)}))),[route,hidden,waiting]);
 const gaps=rows.filter(r=>r.block.gap),broken=rows.filter(r=>r.status==='broken'),pausedRows=rows.filter(r=>paused.has(r.block.href));
 const shown=rows.filter(r=>(!week||r.week===week)&&(filter==='all'||(filter==='gap'?!!r.block.gap:filter==='review'?r.waiting:filter==='broken'?r.status==='broken':paused.has(r.block.href))));
 const report=useMemo(()=>{const m=new Map<string,number>();for(const r of gaps)m.set(r.block.gap!,(m.get(r.block.gap!)||0)+1);return Array.from(m.entries()).sort((a,b)=>b[1]-a[1]);},[gaps]);
 useEffect(()=>setPage(1),[start,filter,week]);
 async function toggle(href:string,pause:boolean){if(saving)return;setSaving(href);setSaveError('');try{await adminRequest('plan-links-pause',{body:{href,paused:pause}});setNotice(`${pause?'Paused':'Resumed'} ${href}. ${pause?'Learners now get the section page instead.':'Learners open the exact page again.'}`);reload();}catch(e){setSaveError((e as Error).message);}finally{setSaving('');}}
 const pageRows=shown.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
 return <div className="admin-stack admin-insights admin-membership admin-plan-links"><AdminHeading section="plan-links"><AdminRefresh busy={busy||content.busy} onClick={()=>{reload();content.reload();}}/></AdminHeading><AdminFeedback error={error||saveError}/>
  {notice&&<p role="status" className="admin-membership-notice"><AdminIcon name="info" size={14}/>{notice}<button type="button" aria-label="Dismiss" onClick={()=>setNotice('')}><AdminIcon name="close" size={12}/></button></p>}
  {!data?<PageLoading admin label={error?'Plan links are unavailable. Use Refresh to retry.':'Loading plan links'}/>:<>
   <div className="admin-filter-pills" aria-label="Plan">{STARTS.map(l=><button key={l} type="button" aria-pressed={start===l} onClick={()=>setStart(l)}>{l} → {route.start===l?route.target:({A1:'A2',A2:'B1',B1:'B2',B2:'C1',C1:'C2'} as Record<string,string>)[l]}</button>)}</div>
   <AdminMetricStrip label="Plan links" items={[
    {label:'Links',value:adminNumber(rows.length),detail:`${route.sessions.filter(s=>s.kind==='study').length} study sessions × 4 steps`,icon:'book'},
    {label:'Not linked yet',value:adminNumber(gaps.length),detail:'Use the nearest level or the section page',icon:'review'},
    {label:'Broken',value:adminNumber(broken.length),detail:'Missing or hidden page',icon:'shield'},
    {label:'Waiting for review',value:adminNumber(rows.filter(r=>r.waiting).length),detail:'Approve them in Content',icon:'eye'},
    {label:'Paused',value:adminNumber(pausedRows.length),detail:`${paused.size} paused across all plans`,icon:'settings'},
   ]}/>
   {report.length>0&&<section className="admin-data-card" aria-label="Not linked yet">
    <header className="admin-data-header"><div><h2>Not linked yet</h2><p>Slots with no page at the plan’s level. New lessons (M7) fill these.</p></div></header>
    <div className="admin-data-scroll"><table className="admin-data-table"><thead><tr><th>What is missing</th><th className="align-right">Steps</th></tr></thead><tbody>{report.map(([gap,n])=><tr key={gap}><td>{gap}</td><td className="align-right">{n}</td></tr>)}</tbody></table></div>
   </section>}
   <section className="admin-data-card" aria-label="Session links" aria-busy={busy}>
    <header className="admin-data-header"><div><h2>Session links · {route.start} → {route.target}</h2><p>Every step of every study session, the page it opens and its state. Pausing a lesson link sends learners to its section page until you resume it.</p></div>
     <div className="admin-filters">
      <div className="admin-filter-pills" aria-label="Link state">{FILTERS.map(f=><button key={f.key} type="button" aria-pressed={filter===f.key} onClick={()=>setFilter(f.key)}>{f.label}</button>)}</div>
      <label className="admin-plan-week">Week <select value={week} onChange={e=>setWeek(Number(e.target.value))}><option value={0}>All weeks</option>{Array.from({length:26},(_,i)=><option key={i+1} value={i+1}>Week {i+1}</option>)}</select></label>
     </div></header>
    <div className="admin-data-scroll"><table className="admin-data-table admin-membership-table"><thead><tr><th>When</th><th>Session</th><th>Step</th><th>Opens</th><th>State</th><th className="align-right">Action</th></tr></thead><tbody>
     {pageRows.length?pageRows.map((r,i)=>{const p=paused.get(r.block.href);return <tr key={i}>
      <td>W{r.week} · {r.day}</td><td>{r.session}</td><td>{r.block.label}</td>
      <td><a className="admin-membership-link" href={r.block.href} target="_blank" rel="noopener noreferrer">{r.block.title}</a><code className="admin-plan-href">{r.block.href}</code></td>
      <td><div className="admin-payment-cell">{r.status==='broken'?<AdminStatus tone="warning">Broken · {r.reason}</AdminStatus>:p?<AdminStatus tone="warning">Paused</AdminStatus>:r.waiting?<AdminStatus tone="quiet">Waiting for review</AdminStatus>:r.block.gap?<AdminStatus tone="quiet">Nearest level</AdminStatus>:<AdminStatus tone="good">Linked</AdminStatus>}{r.block.gap&&<small>{r.block.gap}</small>}{r.waiting&&r.block.alt&&<small>Until approved, learners get: {r.block.alt.title}</small>}</div></td>
      <td className="align-right">{/[?#]/.test(r.block.href)?<Button size="sm" variant="outline" disabled={saving===r.block.href} onClick={()=>toggle(r.block.href,!p)} aria-label={`${p?'Resume':'Pause'} link ${r.block.href}`}>{p?'Resume':'Pause'}</Button>:<span className="admin-plan-section">Section page</span>}</td>
     </tr>;}):<tr><td colSpan={6} className="admin-data-empty">No link matches these filters.</td></tr>}
    </tbody></table></div>
    <AdminPagination page={page} total={shown.length} pageSize={PAGE_SIZE} onChange={setPage} label="Plan link pages"/>
   </section>
  </>}
 </div>;
}
