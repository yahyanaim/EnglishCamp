import {accessHash,accessJson} from './access';
import type {LearnerDatabase} from './learners';
import {CEFR_TEST_VERSION,type CefrEstimate} from '../src/data/placement/cefr';
import {cefrFinished,cefrProfile,readCefrRecord,type CefrResult} from '../src/lib/cefrPlacement';
import {assessmentFingerprint} from '../src/lib/assessmentReceipt';

/**
 * Server-issued certificates that anyone can check at /certificate/<id>. The first CEFR test keeps its original
 * downloadable certificate made in the browser; server certificates are for the end-of-programme test (step 8).
 * The issuing core re-grades a finished test here from the answers with the same grading code the browser uses,
 * and writing or speaking counts only when the assessment endpoint recorded that exact result for this learner.
 */
export const LEVEL_NAME:Record<CefrEstimate,string>={'Pre-A1':'Foundations',A1:'Beginner',A2:'Elementary',B1:'Intermediate',B2:'Upper intermediate',C1:'Advanced',C2:'Proficient'};
const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',ID=/^[A-HJ-NP-Z2-9]{16}$/;
const now=()=>Math.floor(Date.now()/1000),ISSUING_OPEN=false;
// The database wrapper returns single rows, so lists come back as one JSON array.
const COLS=['id','learner_id','kind','result_id','name_on_certificate','level','skills_json','test_version','start_level','sessions_done','hours','public','issued_at','revoked_at','revoked_reason'];
const asJson=(prefix='')=>`json_group_array(json_object(${COLS.map(c=>`'${c}',${prefix}${c}`).join(',')}${prefix?`,'number',${prefix}number`:''}))`;
async function list(db:LearnerDatabase,sql:string,args:unknown[]){const r=await db.prepare(sql).bind(...args).first<{payload:string}>();return JSON.parse(r?.payload||'[]') as Record<string,unknown>[];}
export class CertificateError extends Error{constructor(message:string,readonly status=400){super(message);}}
/** 16 characters from a 32-symbol alphabet without look-alikes: 80 random bits. */
export function certificateId(){const b=crypto.getRandomValues(new Uint8Array(16));return Array.from(b,x=>ALPHABET[x&31]).join('');}
export const validCertificateId=(id:string)=>ID.test(id);

type Skill='reading'|'listening'|'writing'|'speaking';
export type CertificateSkills=Record<Skill,{level:CefrEstimate|null}>;

/** Productive results without a matching receipt are treated as not assessed. */
async function trusted(db:LearnerDatabase,learnerId:string,result:CefrResult):Promise<CefrResult>{
 const known=new Set(JSON.parse((await db.prepare('SELECT json_group_array(fingerprint) payload FROM cloud_assessment_receipts WHERE learner_id=?').bind(learnerId).first<{payload:string}>())?.payload||'[]') as string[]);
 const keep=async<T extends {status:string;text?:string;assessment?:Parameters<typeof assessmentFingerprint>[0]}>(items:Record<string,T>)=>Object.fromEntries(await Promise.all(Object.entries(items).map(async([id,r])=>
  [id,r.status==='assessed'&&r.assessment&&known.has(await assessmentFingerprint(r.assessment))?r:{status:'skipped',text:r.text||''}])));
 return{...result,writing:await keep(result.writing) as CefrResult['writing'],speaking:await keep(result.speaking as Record<string,{status:string}>) as CefrResult['speaking']};
}

export async function issuePlacementCertificate(db:LearnerDatabase,learnerId:string,input:unknown){
 const raw=input&&typeof input==='object'?(input as {result?:unknown}).result:null;
 if(!raw||typeof raw!=='object')throw new CertificateError('Finish the level test first.');
 const item=raw as Record<string,unknown>;
 if(item.version!==CEFR_TEST_VERSION||typeof item.id!=='string'||!/^[\w-]{6,80}$/.test(item.id)||typeof item.completedAt!=='string'||!Number.isFinite(Date.parse(item.completedAt)))
  throw new CertificateError('This result is from another test version. Take the current level test to get a certificate.');
 const existing=await db.prepare("SELECT id FROM cloud_certificates WHERE learner_id=? AND kind='placement' AND result_id=?").bind(learnerId,item.id).first<{id:string}>();
 if(existing)return{id:existing.id,existing:true};
 const parsed=readCefrRecord({...item,status:'new',attemptId:item.id,results:[]});
 if(!cefrFinished(parsed))throw new CertificateError('Finish each part of the test, or leave it unassessed, before asking for a certificate.');
 const result=await trusted(db,learnerId,{id:item.id,version:CEFR_TEST_VERSION,completedAt:item.completedAt,answers:parsed.answers,listening:parsed.listening,taskLevel:parsed.taskLevel!,speaking:parsed.speaking,writing:parsed.writing});
 const report=cefrProfile(result);
 const skills:CertificateSkills={reading:{level:report.skills.reading.level},listening:{level:report.skills.listening.level},writing:{level:report.skills.writing.level},speaking:{level:report.skills.speaking.level}};
 const learner=await db.prepare('SELECT name FROM cloud_learners WHERE id=?').bind(learnerId).first<{name:string}>();
 if(!learner)throw new CertificateError('Sign in again to get your certificate.',401);
 const recent=await db.prepare("SELECT COUNT(*) total FROM cloud_certificates WHERE learner_id=? AND issued_at>?").bind(learnerId,now()-86400).first<{total:number}>();
 if((recent?.total||0)>=5)throw new CertificateError('You have asked for several certificates today. Try again tomorrow.',429);
 const id=certificateId();
 await db.prepare("INSERT INTO cloud_certificates(id,learner_id,kind,result_id,name_on_certificate,level,skills_json,test_version,issued_at) VALUES(?,?,'placement',?,?,?,?,?,?)")
  .bind(id,learnerId,item.id,learner.name,report.level,JSON.stringify(skills),CEFR_TEST_VERSION,now()).run();
 return{id,existing:false};
}

const row=(r:Record<string,unknown>)=>({id:r.id as string,kind:r.kind as string,resultId:r.result_id as string,name:r.name_on_certificate as string,level:r.level as CefrEstimate,levelName:LEVEL_NAME[r.level as CefrEstimate]||'',
 skills:JSON.parse((r.skills_json as string)||'{}') as CertificateSkills,testVersion:r.test_version as string,issuedAt:r.issued_at as number,revokedAt:(r.revoked_at as number)||null,public:r.public===1,
 startLevel:(r.start_level as string)||null,sessionsDone:(r.sessions_done as number)??null,hours:(r.hours as number)??null});

/** The learner's own certificates, with everything printed on them. */
export async function learnerCertificates(db:LearnerDatabase,learnerId:string){
 const rows=await list(db,`SELECT ${asJson()} payload FROM (SELECT * FROM cloud_certificates WHERE learner_id=? ORDER BY issued_at DESC LIMIT 50)`,[learnerId]);
 return rows.map(row);
}

export async function learnerCertificateResponse(request:Request,db:LearnerDatabase,learnerId:string,body?:unknown){
 try{
  if(request.method==='GET')return accessJson({certificates:await learnerCertificates(db,learnerId)});
  // Issuing opens with the end-of-programme test (step 8). The first CEFR test keeps its downloadable certificate.
  if(request.method==='POST'&&!ISSUING_OPEN)return accessJson({error:'Certificates are issued after the final test of your programme.'},404);
  if(request.method!=='POST')return accessJson({error:'Method not allowed.'},405);
  const limit=(Math.floor(now()/3600)+1)*3600;
  const ok=await db.prepare('INSERT INTO cloud_auth_limits(bucket,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<10 RETURNING attempts').bind(await accessHash('certificate:'+learnerId+':'+limit),limit).first();
  if(!ok)throw new CertificateError('Too many requests. Please wait an hour.',429);
  const issued=await issuePlacementCertificate(db,learnerId,body);
  return accessJson({...issued,certificates:await learnerCertificates(db,learnerId)},issued.existing?200:201);
 }catch(e){
  if(e instanceof CertificateError)return accessJson({error:e.message},e.status);
  if(e instanceof Error&&/completed CEFR diagnostic/.test(e.message))return accessJson({error:'Finish the level test first.'},400);
  throw e;
 }
}

/**
 * Public check for /certificate/<id>: the name, level, date and status only. A private certificate
 * (achievement certificates can be hidden by the learner) shows no name.
 */
export async function publicCertificateResponse(request:Request,db:LearnerDatabase,id:string){
 if(request.method!=='GET')return accessJson({error:'Method not allowed.'},405);
 if(!validCertificateId(id))return accessJson({error:'This is not a certificate ID.'},404);
 const r=await db.prepare('SELECT id,kind,name_on_certificate,level,issued_at,revoked_at,public,start_level,sessions_done,hours FROM cloud_certificates WHERE id=?').bind(id).first<Record<string,unknown>>();
 if(!r)return accessJson({error:'No certificate has this ID.'},404);
 const status=r.revoked_at?'revoked':'valid';
 if(r.public!==1)return Response.json({id,status,private:true},{headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 return Response.json({id,kind:r.kind,status,name:r.name_on_certificate,level:r.level,levelName:LEVEL_NAME[r.level as CefrEstimate]||'',issuedAt:r.issued_at,
  ...(r.kind==='achievement'?{startLevel:r.start_level,sessionsDone:r.sessions_done,hours:r.hours}:{})},{headers:{'Cache-Control':'public, max-age=60','X-Robots-Tag':'noindex'}});
}

// ---- Owner ----

const PAGE=20;
export async function certificateReport(url:URL,db:LearnerDatabase){
 const q=(url.searchParams.get('q')||'').trim().slice(0,60),kind=url.searchParams.get('kind')||'all',status=url.searchParams.get('status')||'all',page=Number(url.searchParams.get('page')||1),learner=url.searchParams.get('learner')||'';
 if(!['all','placement','achievement'].includes(kind)||!['all','valid','revoked'].includes(status)||!Number.isInteger(page)||page<1||page>10000)throw new TypeError('Invalid filter');
 const where=['1=1'],args:unknown[]=[];
 if(kind!=='all'){where.push('c.kind=?');args.push(kind);}
 if(status!=='all')where.push(status==='valid'?'c.revoked_at IS NULL':'c.revoked_at IS NOT NULL');
 if(learner){where.push('c.learner_id=?');args.push(learner);}
 if(q){where.push("(c.id=? OR c.name_on_certificate LIKE ? ESCAPE '\\')");args.push(q.toUpperCase().replace(/[^A-Z0-9]/g,''),'%'+q.replace(/[\\%_]/g,m=>'\\'+m)+'%');}
 const filter=where.join(' AND ');
 const total=(await db.prepare(`SELECT COUNT(*) total FROM cloud_certificates c WHERE ${filter}`).bind(...args).first<{total:number}>())?.total||0;
 const current=Math.min(page,Math.max(1,Math.ceil(total/PAGE)));
 const rows=await list(db,`SELECT ${asJson('c.')} payload FROM (SELECT c.*,l.number FROM cloud_certificates c LEFT JOIN cloud_learners l ON l.id=c.learner_id WHERE ${filter} ORDER BY c.issued_at DESC,c.id LIMIT ${PAGE} OFFSET ?) c`,[...args,(current-1)*PAGE]);
 const counts=await db.prepare("SELECT COUNT(*) total,COALESCE(SUM(kind='placement'),0) placement,COALESCE(SUM(kind='achievement'),0) achievement,COALESCE(SUM(revoked_at IS NOT NULL),0) revoked,COALESCE(SUM(issued_at>?),0) month FROM cloud_certificates").bind(now()-30*86400).first<Record<string,number>>();
 return{page:current,pageSize:PAGE,total,counts:counts||{},items:rows.map(r=>({...row(r),learnerId:r.learner_id,number:r.number,revokedReason:r.revoked_reason||null}))};
}

export async function revokeCertificate(db:LearnerDatabase,body:Record<string,unknown>){
 const id=typeof body.id==='string'?body.id:'',reason=typeof body.reason==='string'?body.reason.trim().slice(0,200):'';
 if(!validCertificateId(id))throw new CertificateError('Choose a certificate.');
 if(!reason)throw new CertificateError('Add a short reason for the record.');
 const at=now(),c=await db.prepare('SELECT learner_id,revoked_at FROM cloud_certificates WHERE id=?').bind(id).first<{learner_id:string;revoked_at:number|null}>();
 if(!c)throw new CertificateError('Certificate not found.',404);
 if(c.revoked_at)throw new CertificateError('This certificate is already revoked.',409);
 await db.batch([
  db.prepare('UPDATE cloud_certificates SET revoked_at=?,revoked_reason=? WHERE id=? AND revoked_at IS NULL').bind(at,reason,id),
  db.prepare("INSERT INTO cloud_admin_audit(at,action,learner_id,detail) VALUES(?,'certificate-revoke',?,?)").bind(at,c.learner_id,`Certificate ${id} revoked: ${reason}`),
 ]);
 return{ok:true,id,revokedAt:at};
}

export async function certificateAdmin(action:string,request:Request,db:LearnerDatabase,body?:Record<string,unknown>){
 try{
  if(action==='certificates'&&request.method==='GET')return accessJson(await certificateReport(new URL(request.url),db));
  if(action==='certificate-revoke'&&request.method==='POST')return accessJson(await revokeCertificate(db,body||{}));
  return accessJson({error:'Not found.'},404);
 }catch(e){
  if(e instanceof TypeError)return accessJson({error:'Choose valid filters.'},400);
  if(e instanceof CertificateError)return accessJson({error:e.message},e.status);
  return accessJson({error:'Certificates are temporarily unavailable. Nothing was changed.'},503);
 }
}
