import {accessJson} from './access';
import type {LearnerEnv} from './learners';

/** Owner-only, read-only audit log of changes made from the admin workspace, newest first, 25 per page. */
const PAGE=25,ACTIONS=['all','membership-extend','membership-refresh','membership-settings','membership-transfer','certificate-revoke','usage-limit','usage-reset','learner-profile'] as const;
export async function auditAdmin(request:Request,env:LearnerEnv){
 if(request.method!=='GET')return accessJson({error:'Not found.'},404);
 const url=new URL(request.url),page=Number(url.searchParams.get('page')||1),action=(url.searchParams.get('action')||'all') as typeof ACTIONS[number];
 if(!Number.isInteger(page)||page<1||page>10000||!ACTIONS.includes(action))return accessJson({error:'Choose valid filters and pagination.'},400);
 const db=env.LEARNERS_DB!,where=action==='all'?'1=1':'a.action=?1';
 try{
  const total=(await db.prepare(`SELECT COUNT(*) total FROM cloud_admin_audit a WHERE ${where}`).bind(...(action==='all'?[]:[action])).first<{total:number}>())?.total||0;
  const current=Math.min(page,Math.max(1,Math.ceil(total/PAGE)));
  const row=await db.prepare(`SELECT json_group_array(json(r)) payload FROM (SELECT json_object('id',a.id,'at',a.at,'action',a.action,'detail',a.detail,'learner',l.name,'number',l.number,'learnerId',a.learner_id) r FROM cloud_admin_audit a LEFT JOIN cloud_learners l ON l.id=a.learner_id WHERE ${where} ORDER BY a.at DESC,a.id DESC LIMIT ${PAGE} OFFSET ?2)`)
   .bind(action==='all'?null:action,(current-1)*PAGE).first<{payload:string}>();
  return accessJson({page:current,total,pageSize:PAGE,actions:ACTIONS,items:JSON.parse(row?.payload||'[]')});
 }catch{return accessJson({error:'The audit log is temporarily unavailable.'},503);}
}
