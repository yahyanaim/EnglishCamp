import {accessJson} from './access';
import {cleanVocabulary} from '../src/lib/cloudVocabulary';
import {cleanLearningRecords} from '../src/lib/learningRecords';
import {ROUTE_LESSONS} from '../src/data/route-lessons';
import type {LearnerEnv} from './learners';

/** Owner-only learning reports: word-bank analytics (read-only, aggregated) and the route-lesson review queue. */
class LearningAdminError extends Error{constructor(message:string,readonly status=400){super(message);}}
const DAY=86400000,MIN_LEARNERS_PER_WORD=2,REVIEW_STATES=['unreviewed','approved','needs-fix'] as const;

/** Aggregates only. A word is listed only when at least two learners saved it; notes and examples are never read out. */
async function vocabularyReport(env:LearnerEnv){
 const db=env.LEARNERS_DB!,now=Date.now();
 const rows=JSON.parse((await db.prepare("SELECT json_group_array(vocabulary_json) payload FROM (SELECT vocabulary_json FROM cloud_vocabulary ORDER BY updated_at DESC LIMIT 2000)").first<{payload:string}>())?.payload||'[]') as string[];
 const totalProfiles=(await db.prepare('SELECT COUNT(*) total FROM cloud_learners').first<{total:number}>())?.total||0;
 const mastery=[0,0,0,0],categories=new Map<string,number>(),words=new Map<string,{spellings:Map<string,number>;learners:number}>();
 let learners=0,total=0,added7=0,added30=0,reviewed7=0,activeReviewers=0,largest=0;
 for(const raw of rows){
  let bank;try{bank=cleanVocabulary(JSON.parse(raw));}catch{continue;}
  const entries=Object.values(bank.words);if(!entries.length)continue;
  learners++;total+=entries.length;largest=Math.max(largest,entries.length);
  const seen=new Set<string>();let reviewedRecently=false;
  for(const w of entries){
   mastery[w.mastery]++;categories.set(w.category,(categories.get(w.category)||0)+1);
   const added=Date.parse(w.addedAt);if(now-added<=7*DAY)added7++;if(now-added<=30*DAY)added30++;
   if(w.lastReview&&now-Date.parse(w.lastReview)<=7*DAY){reviewed7++;reviewedRecently=true;}
   const key=w.de.trim().toLowerCase().replace(/\s+/g,' ').slice(0,60);
   if(key&&!seen.has(key)){seen.add(key);const item=words.get(key)||{spellings:new Map<string,number>(),learners:0},spelling=w.de.trim().replace(/\s+/g,' ').slice(0,60);item.learners++;item.spellings.set(spelling,(item.spellings.get(spelling)||0)+1);words.set(key,item);}
  }
  if(reviewedRecently)activeReviewers++;
 }
 // Show the most common spelling; ties resolve the same way whatever order the rows come back in.
 const top=Array.from(words.values()).map(w=>({word:Array.from(w.spellings).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0))[0][0],learners:w.learners})).filter(w=>w.learners>=MIN_LEARNERS_PER_WORD).sort((a,b)=>b.learners-a.learners||a.word.localeCompare(b.word)).slice(0,15);
 return{checkedAt:new Date(now).toISOString(),totals:{profiles:totalProfiles,learners,words:total,average:learners?Math.round(total/learners*10)/10:0,largest,added7,added30,reviewed7,activeReviewers},
  mastery:mastery.map((value,level)=>({level,value})),categories:Array.from(categories).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value).slice(0,8),
  topWords:top,privacy:{minLearnersPerWord:MIN_LEARNERS_PER_WORD,sampled:rows.length}};
}

async function routeReviews(env:LearnerEnv){
 const db=env.LEARNERS_DB!;
 const saved=JSON.parse((await db.prepare("SELECT json_group_array(json_object('id',lesson_id,'status',status,'note',note,'updatedAt',updated_at)) payload FROM learning_route_reviews").first<{payload:string}>())?.payload||'[]') as {id:string;status:string;note:string;updatedAt:number}[];
 const byId=new Map(saved.map(r=>[r.id,r]));
 const lessons=ROUTE_LESSONS.map(l=>{const r=byId.get(l.id);return{id:l.id,title:l.title,target:l.target,level:l.level,phase:l.phase,component:l.component,minutes:l.minutes,status:r?.status||'unreviewed',note:r?.note||'',updatedAt:r?.updatedAt||0};});
 const count=(s:string)=>lessons.filter(l=>l.status===s).length;
 return{lessons,counts:{total:lessons.length,unreviewed:count('unreviewed'),approved:count('approved'),needsFix:count('needs-fix')}};
}

async function saveReview(env:LearnerEnv,body:Record<string,unknown>){
 const db=env.LEARNERS_DB!,id=typeof body.id==='string'?body.id:'',status=body.status as typeof REVIEW_STATES[number];
 const note=typeof body.note==='string'?body.note.normalize('NFKC').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim():'';
 if(!ROUTE_LESSONS.some(l=>l.id===id))throw new LearningAdminError('Choose a route lesson.',404);
 if(!REVIEW_STATES.includes(status))throw new LearningAdminError('Choose Not reviewed, Approved or Needs fix.');
 if(note.length>1000)throw new LearningAdminError('Keep the note under 1,000 characters.');
 if(status==='needs-fix'&&!note)throw new LearningAdminError('Add a short note saying what needs fixing.');
 const at=Math.floor(Date.now()/1000);
 await db.batch([
  status==='unreviewed'&&!note?db.prepare('DELETE FROM learning_route_reviews WHERE lesson_id=?').bind(id)
   :db.prepare('INSERT INTO learning_route_reviews(lesson_id,status,note,updated_at) VALUES(?,?,?,?) ON CONFLICT(lesson_id) DO UPDATE SET status=excluded.status,note=excluded.note,updated_at=excluded.updated_at').bind(id,status,note,at),
  db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'route-review',?)").bind(at,`${id}: ${status}`),
 ]);
 return{ok:true,status,note,updatedAt:at};
}

/** Read-only: what a learner chose to share. Nothing is returned without their consent row. */
async function learnerRecords(url:URL,env:LearnerEnv){
 const id=url.searchParams.get('id')||'';if(!id||id.length>64)throw new LearningAdminError('Choose a learner.');
 const row=await env.LEARNERS_DB!.prepare('SELECT records_json,updated_at FROM cloud_learning_records WHERE learner_id=?').bind(id).first<{records_json:string;updated_at:string}>();
 return row?{consent:true,updatedAt:row.updated_at,records:cleanLearningRecords(JSON.parse(row.records_json))}:{consent:false,updatedAt:null,records:null};
}

/** Approve several lessons at once. Notes are kept; "Needs fix" always goes one by one because it needs a note. */
async function bulkApprove(env:LearnerEnv,body:Record<string,unknown>){
 const db=env.LEARNERS_DB!,ids=Array.isArray(body.ids)?body.ids:[];
 if(!ids.length||ids.length>ROUTE_LESSONS.length||new Set(ids).size!==ids.length||!ids.every(id=>typeof id==='string'&&ROUTE_LESSONS.some(l=>l.id===id)))throw new LearningAdminError('Choose route lessons to approve.');
 const at=Math.floor(Date.now()/1000);
 await db.batch((ids as string[]).flatMap(id=>[
  db.prepare("INSERT INTO learning_route_reviews(lesson_id,status,note,updated_at) VALUES(?,'approved','',?) ON CONFLICT(lesson_id) DO UPDATE SET status='approved',updated_at=excluded.updated_at").bind(id,at),
  db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'route-review',?)").bind(at,`${id}: approved`),
 ]));
 return{ok:true,approved:ids.length,updatedAt:at};
}

/** Public: IDs of route lessons paused for learners because the owner marked them "Needs fix". No notes. */
export async function routeStatusResponse(request:Request,env:LearnerEnv){
 if(request.method!=='GET')return accessJson({error:'Method not allowed.'},405);
 const headers={'Cache-Control':'private, max-age=60','X-Content-Type-Options':'nosniff'};
 if(!env.LEARNERS_DB)return Response.json({paused:[]},{headers});
 try{
  const row=await env.LEARNERS_DB.prepare("SELECT json_group_array(lesson_id) payload FROM learning_route_reviews WHERE status='needs-fix'").first<{payload:string}>();
  const known=new Set(ROUTE_LESSONS.map(l=>l.id));
  return Response.json({paused:(JSON.parse(row?.payload||'[]') as string[]).filter(id=>known.has(id))},{headers});
 }catch{return Response.json({paused:[]},{headers:{...headers,'Cache-Control':'no-store'}});}
}

export async function learningAdmin(action:string,request:Request,env:LearnerEnv,body?:Record<string,unknown>){
 try{
  if(action==='vocabulary-report'&&request.method==='GET')return accessJson(await vocabularyReport(env));
  if(action==='learner-records'&&request.method==='GET')return accessJson(await learnerRecords(new URL(request.url),env));
  if(action==='route-reviews'&&request.method==='GET')return accessJson(await routeReviews(env));
  if(action==='route-review-bulk'&&request.method==='POST')return accessJson(await bulkApprove(env,body||{}));
  if(action==='route-review'&&request.method==='POST')return accessJson(await saveReview(env,body||{}));
  return accessJson({error:'Not found.'},404);
 }catch(e){
  if(e instanceof LearningAdminError)return accessJson({error:e.message},e.status);
  return accessJson({error:'Learning reports are temporarily unavailable. Nothing was changed.'},503);
 }
}
