/**
 * A stable fingerprint of a writing or speaking assessment's scores. The assessment endpoint records it for the
 * learner; a certificate counts a productive skill only if the same fingerprint was recorded, so scores edited in
 * the browser are not accepted. Built from fields the browser keeps unchanged after validation.
 */
type Scored={version:string;taskId:string;assessedAt:string;taskAchievement:number;dimensions:Record<string,{score:number}>;textHash?:string;audioHash?:string};
export async function assessmentFingerprint(a:Scored){
 const scores=Object.keys(a.dimensions||{}).sort().map(k=>k+':'+a.dimensions[k]?.score).join(',');
 const value=[a.version,a.taskId,a.assessedAt,a.textHash||a.audioHash||'',a.taskAchievement,scores].join('|');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
