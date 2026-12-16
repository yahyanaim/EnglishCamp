"use client";
import {useEffect,useMemo,useState} from 'react';
import {VERBS} from '@/data/conjugaise';
import {VERB_TENSES,tenseRule,conjugatedForm,matchesConjugation,isContinuous,continuousPracticeAllowed,type VerbTense} from '@/lib/verbTenses';
import {SelectField} from '@/components/ui/shadcn/select-field';
import {TypingPractice} from '@/components/learn/TypingPractice';
const subjects=['I','you','he/she/it','we','they'] as const;
/** Eight questions. With a focus verb (a lesson's "Practise it", e.g. ?verb=be) every subject comes up at least once. */
const round=(tense:VerbTense='present',focus?:string)=>{
 const allowed=VERBS.filter(verb=>!isContinuous(tense)||continuousPracticeAllowed(verb)),only=focus?allowed.filter(verb=>verb.infinitive===focus):[];
 if(only.length){const order=[0,1,2,3,4].sort(()=>Math.random()-.5);while(order.length<8)order.push(Math.floor(Math.random()*5));return order.map(subject=>({verb:only[0],subject}));}
 return [...allowed].sort(()=>Math.random()-.5).slice(0,8).map(verb=>({verb,subject:Math.floor(Math.random()*5)}));
};
/** A lesson link can open the trainer on one verb and one tense: /practice?trainer=conjugation&verb=be&tense=past. */
function linkFocus():{tense:VerbTense;verb?:string}{
 if(typeof window==='undefined')return {tense:'present'};
 const q=new URLSearchParams(window.location.search),t=q.get('tense'),v=q.get('verb');
 const tense=(VERB_TENSES.some(x=>x.id===t)?t:'present') as VerbTense;
 return {tense,verb:v&&VERBS.some(x=>x.infinitive===v)?v:undefined};
}
type Question=ReturnType<typeof round>[number];
/** Conjugation: the shared liquid-glass practice screen (typing). A tense picker above; a lesson link can fix the verb and tense. */
export function ConjugationTrainer(){
 const [tense,setTense]=useState<VerbTense>('present'),[focus,setFocus]=useState<string|undefined>(),[ready,setReady]=useState(false);
 useEffect(()=>{const f=linkFocus();setTense(f.tense);setFocus(f.verb);setReady(true);},[]);
 const items=useMemo(()=>ready?round(tense,focus):[],[ready,tense,focus]);
 const label=VERB_TENSES.find(t=>t.id===tense)!.label;
 const toTyping=(item:Question)=>{const pronoun=subjects[item.subject];return {text:`${pronoun} ___ (${item.verb.infinitive})`,answer:conjugatedForm(item.verb,tense,item.subject),why:tenseRule(item.verb,tense).rule,listen:item.verb.infinitive,key:tense==='present'?`conj-${item.verb.infinitive}-${pronoun}`:`conj-${tense}-${item.verb.infinitive}-${pronoun}`};};
 const above=<div className="camp-typing-controls"><label htmlFor="practice-tense">Practise a tense</label><SelectField id="practice-tense" value={tense} onValueChange={value=>setTense(value as VerbTense)}>{VERB_TENSES.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}</SelectField>
  {focus&&<p className="camp-practice-focus">Practising the verb <strong>{focus}</strong> <button type="button" onClick={()=>setFocus(undefined)}>Practise all verbs</button></p>}</div>;
 if(!items.length)return null;
 return <TypingPractice key={`${tense}-${focus??'all'}`} title="Conjugation" heading={`${label}: write the full verb form`} items={items} toTyping={toTyping} xp={5} above={above} label="Your verb form"
  check={(input,x)=>matchesConjugation(input,x.answer)} progressId={(_,x)=>x.key!} error={{question:x=>`${label}: ${x.text}`,source:'conjugation',sourceId:(_,x)=>x.key!}}/>;
}
