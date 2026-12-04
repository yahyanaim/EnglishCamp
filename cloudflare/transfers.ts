import {accessHash,accessJson} from './access';
import {paidThrough} from './paypal';
import type {LearnerDatabase,LearnerEnv} from './learners';

/**
 * Bank transfer with a receipt, the same flow as AIHubTools' CV credits: the learner transfers the dirham price,
 * uploads the receipt, and the owner approves or rejects it. Approval grants the same 6 months as a PayPal payment,
 * starting when the learner's current free or paid time ends, so no day is lost.
 */
export const TRANSFER_MONTHS=6,RECEIPT_MAX_BYTES=1_500_000,RECEIPT_KEEP_DAYS=90;
const now=()=>Math.floor(Date.now()/1000);
const clean=(v:unknown,max:number)=>typeof v==='string'?v.normalize('NFKC').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,'').trim().slice(0,max):'';
export class TransferError extends Error{constructor(message:string,readonly status=400){super(message);}}

export type TransferSettings={priceMad:number;holder:string;bank:string;rib:string;instructions:string;updatedAt:number};
export async function transferSettings(db:LearnerDatabase):Promise<TransferSettings>{
 try{
  const r=await db.prepare('SELECT price_mad,holder,bank,rib,instructions,updated_at FROM cloud_transfer_settings WHERE id=1').first<{price_mad:number;holder:string;bank:string;rib:string;instructions:string;updated_at:number}>();
  return{priceMad:r?.price_mad||0,holder:r?.holder||'',bank:r?.bank||'',rib:r?.rib||'',instructions:r?.instructions||'',updatedAt:r?.updated_at||0};
 }catch{return{priceMad:0,holder:'',bank:'',rib:'',instructions:'',updatedAt:0};}
}
/** The option is offered only with a price and the details a learner needs to send the money. */
export const transferReady=(s:TransferSettings)=>s.priceMad>0&&!!s.holder&&!!s.rib;

/** What the membership page needs: the offer (when ready) and this learner's latest request. */
export async function learnerTransfer(db:LearnerDatabase,learnerId:string){
 const s=await transferSettings(db);
 let latest=null;
 try{latest=await db.prepare('SELECT id,status,amount_mad amountMad,created_at createdAt,decided_at decidedAt,decision_note note,paid_until paidUntil FROM cloud_transfer_requests WHERE learner_id=? AND purpose=\'membership\' ORDER BY created_at DESC,id DESC LIMIT 1').bind(learnerId).first();}catch{/* table not migrated yet */}
 return{ready:transferReady(s),priceMad:s.priceMad,months:TRANSFER_MONTHS,holder:s.holder,bank:s.bank,rib:s.rib,instructions:s.instructions,latest};
}

/** PNG, JPEG, WEBP or PDF, checked from the file's own bytes, never from its name or the browser's type. */
export function receiptType(b:Uint8Array){
 if(b.length<12)return null;
 if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47&&b[4]===0x0d&&b[5]===0x0a&&b[6]===0x1a&&b[7]===0x0a)return'image/png';
 if(b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)return'image/jpeg';
 const ascii=(from:number,to:number)=>Array.from(b.subarray(from,to),c=>String.fromCharCode(c)).join('');
 if(ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP')return'image/webp';
 if(ascii(0,5)==='%PDF-')return'application/pdf';
 return null;
}

async function rate(db:LearnerDatabase,key:string,period:number,max:number){
 const end=(Math.floor(now()/period)+1)*period;
 const r=await db.prepare('INSERT INTO cloud_auth_limits(bucket,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts<? RETURNING attempts').bind(await accessHash(key+':'+end),end,max).first();
 if(!r)throw new TransferError('Too many receipts sent. Please wait an hour and try again.',429);
}

/** Learner: POST /api/billing/transfer as multipart form data with `receipt` (file) and optional `reference`. */
/** What a receipt pays for: membership (default) or one end-of-programme exam (`exam-<level>`, months 0). */
export type TransferOffer={purpose:string;amountMad:number;months:number};
export async function submitTransfer(request:Request,db:LearnerDatabase,learnerId:string,offer?:TransferOffer){
 const s=await transferSettings(db),purpose=offer?.purpose||'membership',amount=offer?offer.amountMad:s.priceMad,months=offer?offer.months:TRANSFER_MONTHS;
 if(!s.holder||!s.rib||!(amount>0)||(!offer&&!transferReady(s)))throw new TransferError('Bank transfer is not available right now.',503);
 const size=Number(request.headers.get('content-length')||0);
 if(!size||size>RECEIPT_MAX_BYTES+64_000)throw new TransferError('The receipt must be a file of at most 1.5 MB.',413);
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data'))throw new TransferError('Attach your payment receipt.');
 await rate(db,'transfer:'+learnerId,3600,5);
 if(await db.prepare("SELECT id FROM cloud_transfer_requests WHERE learner_id=? AND purpose=? AND status='pending'").bind(learnerId,purpose).first())throw new TransferError('Your previous receipt is still being checked. You will see the result here.',409);
 let form:FormData;try{form=await request.formData();}catch{throw new TransferError('Attach your payment receipt.');}
 const file=form.get('receipt');
 if(!file||typeof file==='string'||!file.size)throw new TransferError('Attach your payment receipt (PNG, JPG, WEBP or PDF).');
 if(file.size>RECEIPT_MAX_BYTES)throw new TransferError('The receipt must be a file of at most 1.5 MB.',413);
 const bytes=new Uint8Array(await file.arrayBuffer()),mime=receiptType(bytes);
 if(!mime)throw new TransferError('Use a PNG, JPG, WEBP or PDF receipt.',415);
 const reference=clean(form.get('reference'),120)||null,id=crypto.randomUUID(),at=now();
 try{
  await db.prepare("INSERT INTO cloud_transfer_requests(id,learner_id,status,amount_mad,months,reference,receipt,receipt_mime,receipt_size,created_at,purpose) VALUES(?,?,'pending',?,?,?,?,?,?,?,?)")
   .bind(id,learnerId,amount,months,reference,bytes,mime,bytes.length,at,purpose).run();
 }catch{throw new TransferError('Your previous receipt is still being checked. You will see the result here.',409);}
 return{id,status:'pending',amountMad:amount,createdAt:at,purpose};
}

// ---- Owner ----

const PAGE=20,FILTERS=['pending','approved','rejected','all'] as const;
export async function transferReport(url:URL,db:LearnerDatabase){
 const status=(url.searchParams.get('transfers')||'pending') as typeof FILTERS[number],page=Number(url.searchParams.get('transferPage')||1);
 if(!FILTERS.includes(status)||!Number.isInteger(page)||page<1||page>10000)throw new TypeError('Invalid transfer filter');
 const where=status==='all'?'1=1':'t.status=?1';
 const counts=await db.prepare("SELECT COALESCE(SUM(status='pending'),0) pending,COALESCE(SUM(status='approved'),0) approved,COALESCE(SUM(status='rejected'),0) rejected,COUNT(*) total,COALESCE(SUM(CASE WHEN status='approved' THEN amount_mad END),0) approvedMad FROM cloud_transfer_requests").first<Record<string,number>>();
 const total=status==='all'?counts?.total||0:counts?.[status]||0,current=Math.min(page,Math.max(1,Math.ceil(total/PAGE)));
 const row=await db.prepare(`SELECT json_group_array(json_object('id',id,'learnerId',learner_id,'name',name,'number',number,'status',status,'amountMad',amount_mad,'months',months,'reference',reference,
   'receipt',has_receipt,'receiptMime',receipt_mime,'receiptSize',receipt_size,'createdAt',created_at,'decidedAt',decided_at,'note',decision_note,'paidFrom',paid_from,'paidUntil',paid_until,'purpose',purpose)) payload FROM (
   SELECT t.id,t.learner_id,l.name,l.number,t.status,t.amount_mad,t.months,t.reference,t.receipt IS NOT NULL has_receipt,t.receipt_mime,t.receipt_size,t.created_at,t.decided_at,t.decision_note,t.paid_from,t.paid_until,t.purpose
   FROM cloud_transfer_requests t LEFT JOIN cloud_learners l ON l.id=t.learner_id WHERE ${where}
   ORDER BY CASE t.status WHEN 'pending' THEN 0 ELSE 1 END,CASE t.status WHEN 'pending' THEN t.created_at ELSE -COALESCE(t.decided_at,t.created_at) END LIMIT ${PAGE} OFFSET ?2)`)
  .bind(status==='all'?'':status,(current-1)*PAGE).first<{payload:string}>();
 const items=(JSON.parse(row?.payload||'[]') as Record<string,unknown>[]).map(x=>({...x,receipt:x.receipt===1}));
 return{status,page:current,total,pageSize:PAGE,counts:counts||{},items,settings:await transferSettings(db),months:TRANSFER_MONTHS,receiptKeepDays:RECEIPT_KEEP_DAYS};
}

/** The receipt, for the owner only. Served as an inert download-safe file: sandboxed, no sniffing, never cached. */
export async function transferReceipt(url:URL,db:LearnerDatabase){
 const id=url.searchParams.get('id')||'';
 if(!/^[0-9a-f-]{36}$/.test(id))return accessJson({error:'Choose a receipt.'},400);
 const r=await db.prepare('SELECT receipt,receipt_mime FROM cloud_transfer_requests WHERE id=? AND receipt IS NOT NULL').bind(id).first<{receipt:ArrayBuffer|Uint8Array|number[];receipt_mime:string}>();
 if(!r)return accessJson({error:'This receipt is no longer stored.'},404);
 // D1 returns a BLOB as an array of byte values; the local SQLite driver returns a Uint8Array.
 const bytes=r.receipt instanceof Uint8Array?r.receipt:new Uint8Array(r.receipt as ArrayLike<number>),body=bytes.slice().buffer as ArrayBuffer;
 return new Response(body,{headers:{'Content-Type':r.receipt_mime,'Content-Disposition':`inline; filename="receipt-${id.slice(0,8)}.${r.receipt_mime.split('/')[1].replace('jpeg','jpg')}"`,
  'Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",'X-Content-Type-Options':'nosniff','Cache-Control':'no-store, private','Cross-Origin-Resource-Policy':'same-origin'}});
}

/**
 * Approve or reject one pending receipt. Approval adds 6 calendar months starting at the later of now,
 * the end of the free trial and the end of any paid time, exactly once (the row must still be pending).
 */
export async function decideTransfer(db:LearnerDatabase,body:Record<string,unknown>){
 const id=typeof body.id==='string'&&/^[0-9a-f-]{36}$/.test(body.id)?body.id:'',action=body.action,note=clean(body.note,300);
 if(!id||!['approve','reject'].includes(action as string))throw new TransferError('Choose a receipt and approve or reject it.');
 if(action==='reject'&&!note)throw new TransferError('Add a short reason. The learner sees it.');
 const t=await db.prepare('SELECT learner_id,status,months,purpose,amount_mad FROM cloud_transfer_requests WHERE id=?').bind(id).first<{learner_id:string|null;status:string;months:number;purpose:string;amount_mad:number}>();
 if(!t)throw new TransferError('Receipt not found.',404);
 if(t.status!=='pending')throw new TransferError('This receipt was already decided. Refresh to see it.',409);
 if(!t.learner_id)throw new TransferError('This profile was deleted. Nothing was changed.',409);
 const at=now();
 if(action==='reject'){
  const[r]=await db.batch([
   db.prepare("UPDATE cloud_transfer_requests SET status='rejected',decided_at=?,decision_note=? WHERE id=? AND status='pending'").bind(at,note,id),
   db.prepare("INSERT INTO cloud_admin_audit(at,action,learner_id,detail) SELECT ?,'membership-transfer',?,? WHERE changes()>0").bind(at,t.learner_id,'Bank transfer rejected'),
  ]);
  if(!r?.meta?.changes)throw new TransferError('This receipt was already decided. Refresh to see it.',409);
  return{ok:true,status:'rejected'};
 }
 // An exam receipt unlocks one exam at that level instead of adding paid months.
 const exam=/^exam-(A1|A2|B1|B2|C1|C2)$/.exec(t.purpose||'');
 if(exam){
  const[r]=await db.batch([
   db.prepare("UPDATE cloud_transfer_requests SET status='approved',decided_at=?,decision_note=? WHERE id=? AND status='pending'").bind(at,note||null,id),
   db.prepare("INSERT INTO cloud_exam_unlocks(id,learner_id,level,method,status,reference,amount,created_at,paid_at) SELECT ?,?,?,'transfer','paid',?,?,?,? WHERE changes()>0").bind(crypto.randomUUID(),t.learner_id,exam[1],id,t.amount_mad+' MAD',at,at),
   db.prepare("INSERT INTO cloud_admin_audit(at,action,learner_id,detail) SELECT ?,'membership-transfer',?,? WHERE changes()>0").bind(at,t.learner_id,`Bank transfer approved: ${exam[1]} end-of-programme exam`),
  ]);
  if(!r?.meta?.changes)throw new TransferError('This receipt was already decided. Refresh to see it.',409);
  return{ok:true,status:'approved',exam:exam[1]};
 }
 const m=await db.prepare("SELECT COALESCE((SELECT trial_until FROM cloud_memberships WHERE learner_id=?1),0) trial,MAX((SELECT COALESCE(MAX(p.paid_until),0) FROM cloud_subscription_payments p JOIN cloud_subscriptions s ON s.id=p.subscription_id WHERE s.learner_id=?1 AND p.state='paid' AND NOT EXISTS(SELECT 1 FROM cloud_billing_reversals r WHERE r.sale_id=p.id)),(SELECT COALESCE(MAX(paid_until),0) FROM cloud_transfer_requests WHERE learner_id=?1 AND status='approved')) paid").bind(t.learner_id).first<{trial:number;paid:number}>();
 const from=Math.max(at,m?.trial||0,m?.paid||0),until=paidThrough(new Date(from*1000).toISOString(),t.months||TRANSFER_MONTHS);
 const[r]=await db.batch([
  db.prepare("UPDATE cloud_transfer_requests SET status='approved',decided_at=?,decision_note=?,paid_from=?,paid_until=? WHERE id=? AND status='pending'").bind(at,note||null,from,until,id),
  db.prepare("INSERT INTO cloud_admin_audit(at,action,learner_id,detail) SELECT ?,'membership-transfer',?,? WHERE changes()>0").bind(at,t.learner_id,`Bank transfer approved: ${new Date(from*1000).toISOString().slice(0,10)} → ${new Date(until*1000).toISOString().slice(0,10)}`),
 ]);
 if(!r?.meta?.changes)throw new TransferError('This receipt was already decided. Refresh to see it.',409);
 return{ok:true,status:'approved',paidFrom:from,paidUntil:until};
}

const RIB=/^\d{24}$/;
export async function saveTransferSettings(db:LearnerDatabase,body:Record<string,unknown>){
 const price=Number(body.priceMad),holder=clean(body.holder,80),bank=clean(body.bank,60),rib=clean(body.rib,40).replace(/[\s-]/g,''),instructions=clean(body.instructions,400);
 if(!Number.isInteger(price)||price<0||price>10000)throw new TransferError('Enter a whole dirham price from 0 to 10,000. 0 hides bank transfer.');
 if(price>0&&(!holder||!rib))throw new TransferError('Add the account holder and RIB, or set the price to 0 to hide bank transfer.');
 if(rib&&!RIB.test(rib))throw new TransferError('The RIB must be 24 digits.');
 const before=await transferSettings(db),at=now();
 await db.batch([
  db.prepare('INSERT INTO cloud_transfer_settings(id,price_mad,holder,bank,rib,instructions,updated_at) VALUES(1,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET price_mad=excluded.price_mad,holder=excluded.holder,bank=excluded.bank,rib=excluded.rib,instructions=excluded.instructions,updated_at=excluded.updated_at').bind(price,holder,bank,rib,instructions,at),
  db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'membership-transfer',?)").bind(at,`Bank transfer settings: ${before.priceMad} → ${price} MAD${before.rib!==rib?', account changed':''}`),
 ]);
 return{ok:true,settings:await transferSettings(db)};
}

/** Receipts are personal data: removed 90 days after the decision. The decision itself is kept. */
export async function pruneReceipts(db:LearnerDatabase){
 await db.prepare("UPDATE cloud_transfer_requests SET receipt=NULL WHERE receipt IS NOT NULL AND status<>'pending' AND decided_at<?").bind(now()-RECEIPT_KEEP_DAYS*86400).run();
}

export async function transferAdmin(action:string,request:Request,env:LearnerEnv,body?:Record<string,unknown>){
 const db=env.LEARNERS_DB!;
 try{
  if(action==='membership-transfers'&&request.method==='GET'){if(Math.random()<.1)await pruneReceipts(db);return accessJson(await transferReport(new URL(request.url),db));}
  if(action==='membership-transfer-receipt'&&request.method==='GET')return await transferReceipt(new URL(request.url),db);
  if(action==='membership-transfer-decide'&&request.method==='POST')return accessJson(await decideTransfer(db,body||{}));
  if(action==='membership-transfer-settings'&&request.method==='POST')return accessJson(await saveTransferSettings(db,body||{}));
  return accessJson({error:'Not found.'},404);
 }catch(e){
  if(e instanceof TypeError)return accessJson({error:'Choose valid filters and pagination.'},400);
  if(e instanceof TransferError)return accessJson({error:e.message},e.status);
  return accessJson({error:'Bank transfers are temporarily unavailable. Nothing was changed.'},503);
 }
}
