"use client";
import type { CheatItem } from '@/data/grammar-cheat-sheet';
import { GRAMMAR_EXTENSION_ARABIC } from '@/data/grammar-extensions-ar';
import { GrammarTranslation } from './GrammarTranslation';
import { GRAMMAR_PRACTICE, PRACTICE_PAGES } from '@/data/grammar-practice';
import { exerciseForLesson, lessonPracticeHref } from '@/data/grammar-exercises';
import { LessonExercise } from '@/components/learn/LessonExercise';
import { useApproved } from '@/lib/reviewGate';
export type GrammarLessonShape={id:string;intro:string;content:CheatItem[];source?:{title:string;href:string};practice?:{label:string;href:string}};
export function GrammarFoundationLesson({lesson,translateOnInteraction=false}:{lesson:GrammarLessonShape;translateOnInteraction?:boolean}){
 const arabic=translateOnInteraction?GRAMMAR_EXTENSION_ARABIC[lesson.id]:undefined;
 // Practise it opens the trainer for this rule; a page that only explains the topic again becomes Read more.
 const trainer=GRAMMAR_PRACTICE[lesson.id],ownIsPractice=!!lesson.practice&&PRACTICE_PAGES.has(lesson.practice.href);
 // A set waiting for approval stays hidden, and Practise it keeps the trainer until it is approved.
 const approved=useApproved(),set=exerciseForLesson(lesson.id),exercise=set&&approved(set)?set:undefined;
 const practice=exercise?{label:`${exercise.items.length} questions`,href:lessonPracticeHref(lesson.id)}:trainer?{label:trainer.label,href:`/practice?trainer=${trainer.trainer}${trainer.params?`&${trainer.params}`:''}`}:ownIsPractice?lesson.practice:undefined;
 const readMore=lesson.practice&&!ownIsPractice?lesson.practice:undefined;
 const translated=(text:string,translation?:string)=>translation?<GrammarTranslation translation={translation}>{text}</GrammarTranslation>:text;
 return <div className="camp-foundation-lesson"><p>{translated(lesson.intro,arabic?.intro)}</p>{lesson.id==='singular-and-plural'&&<figure className="camp-noun-diagram"><svg viewBox="0 0 360 100" role="img" aria-label="One book is singular; three books are plural"><g fill="var(--camp-purple-soft)" stroke="var(--camp-purple)" strokeWidth="2">{[24,194,232,270].map(x=><g key={x}><rect x={x} y="16" width="30" height="40" rx="4"/><path d={`M${x+7} 25h16m-16 8h16m-16 8h10`}/></g>)}</g><g fill="var(--color-text-primary)" fontSize="13"><text x="12" y="82">One book is here.</text><text x="178" y="82">Three books are here.</text></g><path d="M130 38h30m-6-5 6 5-6 5" fill="none" stroke="var(--camp-purple)" strokeWidth="2"/></svg><figcaption>One item → singular · More than one → plural</figcaption></figure>}
 {lesson.content.map((item,index)=><article className="camp-cheat-item" key={item.title}><h2>{translated(item.title,arabic?.content[index]?.title)}</h2><p>{translated(item.formation,arabic?.content[index]?.formation)}</p><ul className="camp-cheat-examples">{item.examples.map((e,i)=><li key={e.en}>{translated(e.en,arabic?.content[index]?.examples[i])}</li>)}</ul>{item.notes&&<ul className="camp-cheat-notes">{item.notes.map((n,i)=><li key={n}>{translated(n,arabic?.content[index]?.notes[i])}</li>)}</ul>}</article>)}
 {exercise&&<LessonExercise exercise={exercise}/>}
 {practice&&<a className="camp-grammar-practice-link" href={practice.href}>Practise it: {practice.label} →</a>}
 {readMore&&<p className="camp-grammar-read-more"><a href={readMore.href}>Read more on this topic →</a></p>}
 {lesson.source?<p className="camp-placement-fine">Further reading: <a href={lesson.source.href} target="_blank" rel="noreferrer">{lesson.source.title} ↗</a>. Explanations and examples above are original EnglishCamp teaching material.</p>:<p className="camp-placement-fine">Explanations and examples above are original EnglishCamp teaching material.</p>}</div>;
}
