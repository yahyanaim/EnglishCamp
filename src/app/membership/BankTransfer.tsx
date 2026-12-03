"use client";
import {useEffect,useId,useState} from 'react';
import {AdminIcon} from '@/components/admin/AdminIcon';
import {Button} from '@/components/ui/shadcn/button';

export type TransferInfo={ready:boolean;priceMad:number;months:number;holder:string;bank:string;rib:string;instructions:string;
 latest:{id:string;status:'pending'|'approved'|'rejected';amountMad:number;createdAt:number;decidedAt:number|null;note:string|null;paidUntil:number|null}|null};

const date=(n:number)=>new Date(n*1000).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
const ribGroups=(rib:string)=>rib.replace(/(\d{3})(\d{3})(\d{16})(\d{2})/,'$1 $2 $3 $4');
const TYPES=['image/png','image/jpeg','image/webp','application/pdf'],MAX=1_500_000;

/**
 * Pay by bank transfer, then send the receipt: the owner checks it and opens 6 months, the same as a PayPal payment.
 * Shown only when the owner set a dirham price and the account details.
 */
export function BankTransfer({info,trialUntil,paidUntil,allowNew,onSent}:{info:TransferInfo;trialUntil:number;paidUntil:number;allowNew:boolean;onSent:(data:unknown)=>void}){
 const ids=useId(),[file,setFile]=useState<File|null>(null),[preview,setPreview]=useState(''),[reference,setReference]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[copied,setCopied]=useState(false);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 const latest=info.latest,now=Date.now()/1000,pending=latest?.status==='pending';
 const startsLater=Math.max(trialUntil,paidUntil)>now;
 function choose(f:File|null){
  setError('');if(preview)URL.revokeObjectURL(preview);setPreview('');setFile(null);
  if(!f)return;
  if(!TYPES.includes(f.type)){setError('Use a PNG, JPG, WEBP or PDF receipt.');return;}
  if(f.size>MAX){setError('The receipt must be at most 1.5 MB. Take a screenshot instead of a photo, or crop it.');return;}
  setFile(f);if(f.type.startsWith('image/'))setPreview(URL.createObjectURL(f));
 }
 async function send(){
  if(!file||busy)return;setBusy(true);setError('');
  try{
   const form=new FormData();form.append('receipt',file);if(reference.trim())form.append('reference',reference.trim());
   const r=await fetch('/api/billing/transfer',{method:'POST',body:form,credentials:'same-origin',signal:AbortSignal.timeout(30000)}),d=await r.json();
   if(!r.ok)throw new Error(d.error||'The receipt could not be sent. Please try again.');
   choose(null);setReference('');onSent(d);
  }catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }
 async function copy(){try{await navigator.clipboard.writeText(info.rib);setCopied(true);setTimeout(()=>setCopied(false),1800);}catch{/* clipboard blocked: the RIB stays visible */}}

 const status=latest&&(latest.status==='pending'
  ?{tone:'info',title:'Receipt received · being checked',text:`Sent ${date(latest.createdAt)}. The owner checks transfers by hand, usually within a day. Your access opens as soon as it is approved.`}
  :latest.status==='approved'
  ?{tone:'success',title:'Bank transfer confirmed',text:latest.paidUntil?`Your ${info.months} months are open until ${date(latest.paidUntil)}.`:'Your membership is active.'}
  :{tone:'warning',title:'Receipt not accepted',text:latest.note||'The transfer could not be matched. Check the amount and send the receipt again.'});
 // A rejected receipt can be sent again; an approved one can be renewed later with a new transfer.
 const showForm=!pending&&info.ready&&allowNew;

 return <section id="transfer" className="camp-transfer" aria-labelledby={ids+'-title'}>
  <div className="camp-transfer-head">
   <h3 id={ids+'-title'}>{allowNew?'Or pay by bank transfer':'Bank transfer'}</h3>
   {showForm&&<p className="camp-transfer-price"><strong>{info.priceMad} MAD</strong><span>{info.months} months · one payment</span></p>}
  </div>
  {status&&<div className="camp-transfer-status" data-tone={status.tone} role="status"><strong>{status.title}</strong><p>{status.text}</p></div>}
  {showForm&&<>
   <ol className="camp-transfer-steps">
    <li><span>1</span><div><b>Transfer exactly {info.priceMad} MAD</b>
     <dl className="camp-transfer-account">
      <div><dt>Account holder</dt><dd>{info.holder}</dd></div>
      {info.bank&&<div><dt>Bank</dt><dd>{info.bank}</dd></div>}
      <div className="camp-transfer-rib"><dt>RIB</dt><dd><code dir="ltr">{ribGroups(info.rib)}</code><button type="button" className="camp-transfer-copy" onClick={()=>void copy()} aria-label="Copy the RIB">{copied?'Copied':'Copy'}</button></dd></div>
     </dl>
     {info.instructions&&<p className="camp-transfer-note">{info.instructions}</p>}
    </div></li>
    <li><span>2</span><div><b>Send the receipt</b>
     <label className="camp-transfer-drop" htmlFor={ids+'-file'} data-has-file={!!file||undefined}>
      {preview?<img src={preview} alt="Your receipt"/>:<AdminIcon name="plus" size={18}/>}
      <span><b>{file?file.name:'Choose a screenshot or PDF of the receipt'}</b><small>PNG, JPG, WEBP or PDF · up to 1.5 MB</small></span>
     </label>
     <input id={ids+'-file'} className="sr-only" type="file" accept={TYPES.join(',')} disabled={busy} onChange={e=>choose(e.target.files?.[0]??null)}/>
     <label className="camp-transfer-ref" htmlFor={ids+'-ref'}>Sender name or reference <small>(optional)</small></label>
     <input id={ids+'-ref'} className="flex min-h-10 w-full rounded-[var(--radius-md)] border border-input bg-background px-3 py-2 text-sm text-foreground" maxLength={120} value={reference} onChange={e=>setReference(e.target.value)} placeholder="e.g. Sara El Amrani · ref 4821" disabled={busy}/>
    </div></li>
   </ol>
   {error&&<p role="alert" className="camp-auth-error">{error}</p>}
   <Button className="camp-membership-paypal camp-transfer-send" disabled={!file||busy} onClick={()=>void send()}>{busy?'Sending…':'Send my receipt'}</Button>
   <small className="camp-membership-secure camp-transfer-privacy"><AdminIcon name="lock" size={13}/><span>{startsLater?`The ${info.months} months start when your current access ends, so no day is lost.`:`Once approved, your ${info.months} months start that day.`} Only the owner sees your receipt; it is deleted 90 days after the check.</span></small>
  </>}
 </section>;
}
