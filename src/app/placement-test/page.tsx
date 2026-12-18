"use client";
import { levelLabel } from '@/data/levelTitles';
import { useEffect,useRef,useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { stableOrder } from '@/lib/choiceOrder';
import Link from 'next/link';
import { PageWrapper } from '@/components/layout/PageWrapper';
import { HubContinue, HubHero } from '@/components/learn/HubHero';
import './placement-hub.css';
import { Button, buttonVariants } from '@/components/ui/shadcn/button';
import { LearningArt } from '@/components/brand/LearningArt';
import { CEFR_TEST_VERSION,CEFR_QUESTIONS,CEFR_LANGUAGE,CEFR_LISTENING,CEFR_LEVELS,CEFR_SOURCE } from '@/data/placement/cefr';
import { emptyCefrRecord,readCefrRecord,cefrQuestionsComplete,cefrListeningComplete,cefrFinished,cefrTaskLevel,cefrSpeakingTasks,cefrWritingTasks,cefrProfile,type CefrRecord,type CefrResult } from '@/lib/cefrPlacement';
import { createPlacementCertificate } from '@/lib/placementCertificate';
import { downloadLocalFile } from '@/lib/localDownload';
import { CertificatePreview } from '@/components/placement/CertificatePreview';
import { PlacementListening } from '@/components/placement/PlacementListening';
import { PlacementSpeaking } from '@/components/placement/PlacementSpeaking';
import { PlacementWriting } from '@/components/placement/PlacementWriting';
import { usePlacementRecord } from '@/components/placement/usePlacementRecord';
import { readSessionProfile } from '@/lib/sessionProfile';
import { PlanCheckpointCard } from '@/components/placement/PlanCheckpointCard';
import { planCheckpoint } from '@/lib/studyProgress';
const CORE=CEFR_QUESTIONS.length,AUDIO=CEFR_LISTENING.length,PRODUCTIVE=CORE+AUDIO,TOTAL=PRODUCTIVE+4;
/** The four parts of the test, with the step range each one covers. */
const SECTIONS=[
 {n:1,phase:'core',label:'Language & reading',unit:'Question',at:0,end:CORE},
 {n:2,phase:'listening',label:'Listening',unit:'Question',at:CORE,end:PRODUCTIVE},
 {n:3,phase:'writing',label:'Writing',unit:'Task',at:PRODUCTIVE,end:PRODUCTIVE+2},
 {n:4,phase:'speaking',label:'Speaking',unit:'Task',at:PRODUCTIVE+2,end:TOTAL},
] as const;
export default function PlacementPage(){
 const {profile,record,ready,error,update}=usePlacementRecord(),c=record.cefr||emptyCefrRecord(),active=c.status==='in-progress';
 const [index,setIndex]=useState(0),[skipAsk,setSkipAsk]=useState(''),[busy,setBusy]=useState(false),[working,setWorking]=useState(false),[notice,setNotice]=useState('');
 const heading=useRef<HTMLHeadingElement>(null),latest=c.results.at(-1),report=latest?cefrProfile(latest):null,legacy=record.results.at(-1);
 const checkpoint=ready?planCheckpoint(record):null;
 const level=c.taskLevel||cefrTaskLevel(c.answers,c.listening),speakingTasks=cefrSpeakingTasks(level),writingTasks=cefrWritingTasks(level);
 const phase=index<CORE?'core':index<PRODUCTIVE?'listening':index<PRODUCTIVE+2?'writing':'speaking';
 const section=SECTIONS.find(sec=>sec.phase===phase)!;
 const question=phase==='core'?CEFR_QUESTIONS[index]:phase==='listening'?CEFR_LISTENING[index-CORE]:null;
 const writing=phase==='writing'?writingTasks[index-PRODUCTIVE]:null,speaking=phase==='speaking'?speakingTasks[index-PRODUCTIVE-2]:null;
 const baseComplete=cefrQuestionsComplete(c.answers)&&cefrListeningComplete(c.listening);
 function mutate(change:(value:CefrRecord)=>CefrRecord){return update(r=>({...r,cefr:change(r.cefr||emptyCefrRecord())}));}
 function done(i:number){if(i<CORE)return Object.hasOwn(c.answers,CEFR_QUESTIONS[i].id);if(i<PRODUCTIVE)return Object.hasOwn(c.listening,CEFR_LISTENING[i-CORE].id);return i<PRODUCTIVE+2?['assessed','skipped'].includes(c.writing[writingTasks[i-PRODUCTIVE].id]?.status):['assessed','skipped'].includes(c.speaking[speakingTasks[i-PRODUCTIVE-2].id]?.status);}
 const completed=Array.from({length:TOTAL},(_,i)=>i).filter(done).length;
 useEffect(()=>{heading.current?.focus();},[index,active]);
 useEffect(()=>{if(ready&&active){setIndex(Array.from({length:TOTAL},(_,i)=>i).find(i=>!done(i))??TOTAL-1);}},[ready,active,profile?.number,c.attemptId]);
 useEffect(()=>{if(ready&&active&&baseComplete&&!c.taskLevel)mutate(v=>({...v,taskLevel:cefrTaskLevel(v.answers,v.listening)}));},[ready,active,baseComplete,c.taskLevel]);
 function start(){if(update(r=>({...r,status:'in-progress',cefr:{...emptyCefrRecord(),status:'in-progress',attemptId:crypto.randomUUID(),results:r.cefr?.results||[]}}))){setIndex(0);setNotice('');}}
 function move(at:number){if(at>=PRODUCTIVE&&!baseComplete)return;if(at>=PRODUCTIVE&&!c.taskLevel)mutate(v=>({...v,taskLevel:cefrTaskLevel(v.answers,v.listening)}));setIndex(at);}
 function answer(n:number){if(!question)return;mutate(v=>phase==='core'?{...v,answers:{...v.answers,[question.id]:n}}:{...v,listening:{...v.listening,[question.id]:n}});}
 function skipRemaining(section:'listening'|'writing'|'speaking'){
  if(mutate(v=>{const selected=v.taskLevel||cefrTaskLevel(v.answers,v.listening);if(section==='listening')return {...v,listening:{...Object.fromEntries(CEFR_LISTENING.map(q=>[q.id,-2])),...v.listening}};if(section==='writing')return {...v,taskLevel:selected,writing:{...v.writing,...Object.fromEntries(cefrWritingTasks(selected).filter(t=>v.writing[t.id]?.status!=='assessed').map(t=>[t.id,{status:'skipped' as const,text:v.writing[t.id]?.text||''}]))}};return {...v,taskLevel:selected,speaking:{...v.speaking,...Object.fromEntries(cefrSpeakingTasks(selected).filter(t=>v.speaking[t.id]?.status!=='assessed').map(t=>[t.id,{status:'skipped' as const}]))}};}))setIndex(section==='listening'?PRODUCTIVE:section==='writing'?PRODUCTIVE+2:TOTAL-1);
 }
 function finish(){if(!cefrFinished(c))return;update(r=>{const value=readCefrRecord(r.cefr);if(!cefrFinished(value))throw new Error('Finish each item or explicitly leave it unassessed.');const result:CefrResult={id:crypto.randomUUID(),version:CEFR_TEST_VERSION,completedAt:new Date().toISOString(),answers:{...value.answers},listening:{...value.listening},taskLevel:value.taskLevel!,speaking:{...value.speaking},writing:{...value.writing}};return {...r,status:'complete',cefr:{...value,status:'complete',results:[...value.results,result]},schedule:r.schedule};});setNotice('');}
 async function certificate(){if(!latest||!profile)return;setWorking(true);setNotice('');try{const blob=await createPlacementCertificate(profile.name,latest);if(readSessionProfile(sessionStorage)?.number!==profile.number)return;downloadLocalFile(blob,`englishcamp-cefr-${profile.number}.pdf`);setNotice('Your certificate has been downloaded. The QR contains the printed result summary.');}catch(problem){setNotice(problem instanceof Error?problem.message:'The certificate could not be prepared.');}finally{setWorking(false);}}
 if(!ready)return <PageWrapper><p role="status">Loading your placement check…</p></PageWrapper>;
 const leave=<Link className="camp-placement-skip" href="/dashboard">Save and leave · go to the platform →</Link>;
 const assessed=report?Object.values(report.skills).filter(s=>s.level!==null).length:0;
 const partLabel=phase==='core'?'Language & reading':phase[0].toUpperCase()+phase.slice(1);
 const toCertificate=()=>document.querySelector('.camp-certificate-modern')?.scrollIntoView({behavior:'smooth',block:'start'});
 const hero=active&&profile
  ?<HubHero eyebrow="CEFR English test" title="Your CEFR English test" art="Target" description="Answer at your own pace. Everything saves as you go."
    stats={[{label:'Part',value:partLabel},{label:'Time',value:'60–90 min'}]}/>
  :latest&&report&&profile
  ?<HubHero eyebrow="CEFR English test" title={`Your result, ${profile.name}`} art="Trophy" description={report.complete?'Your CEFR study estimate from all four skills.':'A partial skill profile: some parts were left unassessed.'}
    stats={[{label:'Level',value:levelLabel(report.level)},{label:'Skills assessed',value:`${assessed}/4`},{label:'Taken',value:new Date(latest.completedAt).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})},{label:'Study level',value:report.studyLevel}]}
    action={<HubContinue art="Trophy" kicker="Your certificate" title="Download my CEFR certificate" meta="Named PDF with your four skill results" onClick={toCertificate}/>}/>
  :<HubHero eyebrow="CEFR English test" title="Your CEFR English test" art="Target" description="Reading, listening, writing and speaking · A1–C2 study targets. Allow 60–90 minutes; you can save and return any time."
    stats={[{label:'Parts',value:4},{label:'Questions',value:CORE+AUDIO},{label:'Tasks',value:4},{label:'Time',value:'60–90 min'}]}
    action={profile?<HubContinue art="Target" kicker="Start here" title="Start the CEFR English test" meta="Language & reading · Listening · Writing · Speaking" onClick={start}/>:undefined}/>;
 return <PageWrapper className="camp-placement-page"><div className="camp-hub-v2 camp-placement-hub space-y-6">{hero}
 {!profile?<section className="camp-placement-card"><h2>Start with your name</h2><p>Use Sign in at the top to keep your result, certificate and study plan in this tab.</p>{leave}</section>:active?<section className="camp-placement-card camp-placement-question" aria-label="Placement test">
 <nav className="camp-placement-stages" aria-label="Test sections">{SECTIONS.map(sec=>{const count=sec.end-sec.at,finished=Array.from({length:count},(_,i)=>sec.at+i).filter(done).length,current=phase===sec.phase;
  return <button type="button" key={sec.at} className="camp-placement-stage" disabled={busy||(sec.at>=PRODUCTIVE&&!baseComplete)} aria-current={current?'step':undefined} data-done={finished===count} onClick={()=>move(sec.at)}>
   <span className="camp-placement-stage-mark" aria-hidden="true">{finished===count?<Check size={14}/>:sec.n}</span>
   <span className="camp-placement-stage-text"><strong>{sec.label}</strong><small>{finished===count?'Done':`${finished} of ${count}`}</small></span>
   <span className="sr-only">{finished===count?', finished':current?', current section':''}</span></button>;})}</nav>
 <div className="camp-placement-question-meta"><span>{section.label} · {section.unit} {index-section.at+1} of {section.end-section.at}{phase==='core'&&question&&'domain' in question?` · ${question.domain==='reading'?'Reading':'Language use'}`:''}</span><span>{Math.round(completed/TOTAL*100)}% of the test</span></div><progress aria-label={`${completed} of ${TOTAL} test steps finished`} value={completed} max={TOTAL}/>
 {question?<>{phase==='listening'?<><PlacementListening key={question.id} question={CEFR_LISTENING[index-CORE]} heard={c.heard.includes(question.id)} onHeard={()=>mutate(v=>({...v,heard:Array.from(new Set([...v.heard,...CEFR_LISTENING.filter(q=>q.clips[0].src===CEFR_LISTENING[index-CORE].clips[0].src).map(q=>q.id)]))}))}/>
  <div className="camp-placement-audio-help">{c.listening[question.id]===-2?<p role="status">This question is skipped and stays unassessed. Choose an answer if the audio works now.</p>
   :skipAsk==='audio:'+question.id?<p role="alertdialog" aria-label="Skip this question">Skip this question? It stays unassessed. <button type="button" onClick={()=>{answer(-2);setSkipAsk('');}}>Skip it</button><button type="button" onClick={()=>setSkipAsk('')}>Cancel</button></p>
   :<button type="button" className="camp-placement-textlink" onClick={()=>setSkipAsk('audio:'+question.id)}>Audio not working?</button>}</div></>:('passage' in question&&question.passage?<blockquote className="camp-placement-passage">{question.passage}</blockquote>:null)}
 <h2 ref={heading} tabIndex={-1} id="placement-question-title">{question.prompt}</h2><fieldset className="camp-placement-choices" aria-labelledby="placement-question-title" disabled={phase==='listening'&&!c.heard.includes(question.id)}><legend className="sr-only">Choose one answer</legend>{[...stableOrder(question.options.map((_,i)=>i),c.attemptId+':'+question.id),-1].map(value=>{const o=value===-1?'I’m not sure':question.options[value],answers=phase==='core'?c.answers:c.listening;return <label key={question.id+value} className={answers[question.id]===value?'is-selected':''}><input type="radio" name={question.id} checked={answers[question.id]===value} onChange={()=>answer(value)}/><span>{o}</span></label>;})}</fieldset></>:writing?<><h2 ref={heading} tabIndex={-1}>{writing.title}</h2><blockquote className="camp-placement-passage">{writing.prompt}</blockquote><PlacementWriting key={profile.number+c.attemptId+writing.id} task={writing} response={c.writing[writing.id]} onBusy={setBusy} onChange={response=>mutate(v=>({...v,taskLevel:level,writing:{...v.writing,[writing.id]:response}}))}/><TaskSkip id={'task:'+writing.id} ask={skipAsk} setAsk={setSkipAsk} busy={busy} skipped={c.writing[writing.id]?.status==='skipped'} onSkip={()=>mutate(v=>({...v,taskLevel:level,writing:{...v.writing,[writing.id]:{status:'skipped',text:v.writing[writing.id]?.text||''}}}))}/></>:speaking?<><h2 ref={heading} tabIndex={-1}>{speaking.title}</h2><blockquote className="camp-placement-passage">{speaking.prompt}</blockquote><PlacementSpeaking key={profile.number+c.attemptId+speaking.id} task={speaking} attemptId={c.attemptId} review={c.speaking[speaking.id]} onBusy={setBusy} onReview={review=>mutate(v=>({...v,taskLevel:level,speaking:{...v.speaking,[speaking.id]:review}}))}/><TaskSkip id={'task:'+speaking.id} ask={skipAsk} setAsk={setSkipAsk} busy={busy} skipped={c.speaking[speaking.id]?.status==='skipped'} onSkip={()=>mutate(v=>({...v,taskLevel:level,speaking:{...v.speaking,[speaking.id]:{status:'skipped'}}}))}/></>:null}
 <div className="camp-placement-nav">
  <Button variant="outline" disabled={index===0||busy} onClick={()=>move(index-1)}><ChevronLeft size={16} aria-hidden="true"/>Previous</Button>
  {!done(index)&&!busy&&<p className="camp-placement-nav-hint" id="placement-next-hint">{phase==='core'||phase==='listening'?'Choose an answer to continue.':'Finish or skip this task to continue.'}</p>}
  {index<TOTAL-1?<Button disabled={!done(index)||busy} aria-describedby={!done(index)?'placement-next-hint':undefined} onClick={()=>move(index+1)}>{index===CORE-1?'Continue to listening':index===PRODUCTIVE-1?'Continue to writing':index===PRODUCTIVE+1?'Continue to speaking':'Next'}<ChevronRight size={16} aria-hidden="true"/></Button>
   :<Button disabled={!cefrFinished(c)||busy} onClick={finish}>Finish and see my result</Button>}
 </div>
 {skipAsk==='section'&&phase!=='core'&&<div className="camp-placement-confirm" role="alertdialog" aria-labelledby="placement-skip-title">
  <p id="placement-skip-title"><strong>Skip the rest of {phase}?</strong> The {phase==='listening'?'questions':'tasks'} you have not finished stay unassessed, so your {phase} result will be less precise.</p>
  <div><Button variant="outline" onClick={()=>setSkipAsk('')}>Keep going</Button><Button onClick={()=>{skipRemaining(phase);setSkipAsk('');}}>Skip the rest</Button></div></div>}
 <div className="camp-placement-more">
  {phase!=='core'&&<button type="button" className="camp-placement-textlink" disabled={busy} onClick={()=>setSkipAsk('section')}>Skip the rest of {phase}</button>}
  <details className="camp-placement-jump"><summary>All steps</summary><div>{Array.from({length:TOTAL},(_,i)=><button type="button" key={i} disabled={busy||(i>=PRODUCTIVE&&!baseComplete)} aria-label={`Step ${i+1}, ${done(i)?'completed':'unfinished'}`} aria-current={i===index?'step':undefined} className={done(i)?'is-answered':''} onClick={()=>move(i)}>{i+1}</button>)}</div></details>
  {!busy&&<Link className="camp-placement-textlink" href="/dashboard">Save and leave</Link>}
 </div>
 </section>:latest&&report?<section className="camp-placement-results">{checkpoint&&<PlanCheckpointCard record={record} checkpoint={checkpoint} update={update}/>}<section className="camp-placement-card"><h2 ref={heading} tabIndex={-1}><LearningArt name="Trophy" size={24}/>Your skill profile</h2><p className="camp-placement-summary">{report.complete?'Your CEFR study estimate':'Your partial skill profile'} · {report.index!==null?`EnglishCamp diagnostic index: ${report.index} / 100`:`${report.objectiveCorrect} / ${report.objectiveTotal} receptive answers correct · Productive assessment incomplete`}</p>
 <ul className="camp-placement-skill-grid">{Object.entries(report.skills).map(([skill,s])=><li key={skill} data-assessed={!!s.level}><span className="camp-placement-skill-name">{skill[0].toUpperCase()+skill.slice(1)}</span><strong>{s.level||'Unassessed'}</strong><span className="camp-level-rail-bar" aria-hidden="true"><span style={{width:`${Math.max(0,Math.min(100,s.percent??0))}%`}}/></span><small>{'correct' in s?`${s.correct} / ${s.assessed} correct · ${s.skipped} skipped`:`${s.assessed} / 2 responses assessed`}</small></li>)}
  <li className="camp-placement-skill-language"><span className="camp-placement-skill-name">Language use</span><strong>{report.languageCorrect}/{report.languageTotal}</strong><span className="camp-level-rail-bar" aria-hidden="true"><span style={{width:`${report.languageTotal?report.languageCorrect/report.languageTotal*100:0}%`}}/></span><small>Supports grammar practice</small></li></ul>
 <details className="camp-placement-howscored"><summary>How this result is worked out</summary><p>The language-use questions support grammar practice; they are not a substitute for the four communication skills.</p><p className="camp-placement-fine">The study starting point supports the lowest assessed skill, while stronger skills receive material at their own level. {report.complete?'The 0–100 index averages the four skill results and has no official CEFR cut-score conversion.':'Complete both writing and both speaking assessments, and sufficient listening, for a four-skill recommendation.'} This independently authored check is mapped to CEFR descriptors; its item difficulties and thresholds have not been validated against a reference population.</p></details><div className="camp-placement-actions"><Link className={buttonVariants()} href="/study-plan">{record.schedule?'Open my study plan':'Build my study plan'}</Link><Button variant="outline" onClick={toCertificate}>See my CEFR certificate</Button><Button variant="ghost" onClick={start}>Retake the test</Button></div></section><CertificatePreview name={profile.name} result={latest} working={working} onDownload={certificate}/>
 <section className="camp-placement-card camp-placement-guidance" aria-labelledby="placement-guidance"><h2 id="placement-guidance">Official guidance on CEFR levels</h2><p>To compare your result with official exams and level descriptions:</p><ul>
  <li><a href="https://www.cambridgeenglish.org/exams-and-tests/cefr/" target="_blank" rel="noreferrer">Cambridge English · CEFR levels and exams<span className="sr-only"> (opens in a new tab)</span></a></li>
  <li><a href="https://www.britishcouncil.org/english/levels" target="_blank" rel="noreferrer">British Council · English levels explained<span className="sr-only"> (opens in a new tab)</span></a></li>
  <li><a href={CEFR_SOURCE} target="_blank" rel="noreferrer">Council of Europe · CEFR descriptors (Companion volume)<span className="sr-only"> (opens in a new tab)</span></a></li>
 </ul></section>
 <details className="camp-placement-card camp-placement-review"><summary>Review answers, transcripts and feedback</summary>{[...CEFR_QUESTIONS,...CEFR_LISTENING].map(q=><div key={q.id}><strong>{q.prompt}</strong><p>Answer: {q.options[q.answer]}</p><p>{q.explanation}</p>{'clips' in q&&<blockquote>{q.clips[0].transcript}</blockquote>}</div>)}{cefrSpeakingTasks(latest.taskLevel).map(t=>{const r=latest.speaking[t.id];return r?.status==='assessed'?<div key={t.id}><h3>{t.title}</h3><p>{r.assessment.strengths.join(' ')}</p><p>Practise next: {r.assessment.nextSteps.join(' ')}</p></div>:null;})}{cefrWritingTasks(latest.taskLevel).map(t=>{const r=latest.writing[t.id];return r?.status==='assessed'?<div key={t.id}><h3>{t.title}</h3><p>{r.assessment.strengths.join(' ')}</p><p>Practise next: {r.assessment.nextSteps.join(' ')}</p></div>:null;})}</details></section>:<section className="camp-placement-card camp-placement-intro" aria-labelledby="placement-intro"><h2 id="placement-intro">What the test covers</h2>
  <ol className="camp-placement-parts">
   {[{n:1,title:'Language & reading',detail:'18 language-use and 18 reading questions',time:'25–35 min'},{n:2,title:'Listening',detail:'18 questions on short recordings',time:'15–20 min'},{n:3,title:'Writing',detail:'2 written responses at your level',time:'15–25 min'},{n:4,title:'Speaking',detail:'2 short recorded answers',time:'5–10 min'}].map(part=><li key={part.n}><span aria-hidden="true">{part.n}</span><div><strong>{part.title}</strong><small>{part.detail}</small></div><em>{part.time}</em></li>)}
  </ol>
  <ul className="camp-placement-notes">
   <li>Reading and listening target A1–C2. Writing and speaking use two tasks at the difficulty your first answers suggest.</li>
   <li>You can skip an audio or a writing or speaking task; it then stays unassessed. Everything saves, so you can stop and come back.</li>
   <li>Your writing and speaking tasks match your level from the first two parts. Answers and explanations appear after you finish.</li>
   <li>Automatic writing and speaking feedback asks your approval before each response is sent to OpenAI, and needs the site’s assessment service.</li>
  </ul>
  <div className="camp-placement-actions camp-placement-start-actions"><Button onClick={start}>Start the CEFR English test</Button>{leave}</div></section>}
 <details className="camp-placement-card"><summary>What CEFR alignment means</summary><p>Our original tasks target reception and production descriptors in the <a href={CEFR_SOURCE} target="_blank" rel="noreferrer">Council of Europe CEFR Companion volume (2020)</a>. Skill bands run from Pre-A1 evidence to C2 targets. Tasks sample selected situations; they do not test every domain, accent, interaction or mediation skill.</p><p>CEFR is a framework, not a single examination. This is an independent diagnostic study check, not an EF SET test, an examination-board certificate or a Council of Europe qualification. Formal linking requires specification, standard setting and validation; see the <a href="https://www.coe.int/en/web/common-european-framework-reference-languages/relating-examinations-to-the-cefr" target="_blank" rel="noreferrer">official linking guidance</a>.</p><p>The QR on your certificate contains the printed name and result summary. It works without an online learner database and is not an authenticity-verification service.</p></details>
 {legacy&&<details className="camp-placement-card"><summary>Your earlier placement result · original test version</summary><p>Your earlier result is retained and has not been regraded using the rebuilt test.</p><CertificatePreview name={profile?.name||'Learner'} result={legacy} working={false} onDownload={async()=>{if(profile)downloadLocalFile(await createPlacementCertificate(profile.name,legacy),'englishcamp-earlier-placement.pdf');}}/></details>}
 {error&&<p role="alert" className="camp-placement-error">{error}</p>}{notice&&<p role="status">{notice}</p>}</div></PageWrapper>;
}

/** A quiet "skip this task" link that asks once before the task is left unassessed. */
function TaskSkip({id,ask,setAsk,busy,skipped,onSkip}:{id:string;ask:string;setAsk:(v:string)=>void;busy:boolean;skipped:boolean;onSkip:()=>void}){
 if(skipped)return <p className="camp-placement-audio-help" role="status">This task is skipped and stays unassessed.</p>;
 return <div className="camp-placement-audio-help">{ask===id
  ?<p role="alertdialog" aria-label="Skip this task">Skip this task? It stays unassessed. <button type="button" onClick={()=>{onSkip();setAsk('');}}>Skip it</button><button type="button" onClick={()=>setAsk('')}>Cancel</button></p>
  :<button type="button" className="camp-placement-textlink" disabled={busy} onClick={()=>setAsk(id)}>Skip this task</button>}</div>;
}
