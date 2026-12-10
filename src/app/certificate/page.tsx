"use client";
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Check,Copy,Printer,ShieldAlert,ShieldCheck} from 'lucide-react';
import {EntryHeader} from '@/components/session/EntryHeader';
import {CertificateSheet as Sheet,type CertificateData} from '@/components/certificate/CertificateSheet';
import {Button} from '@/components/ui/shadcn/button';
import {CertificateShare} from '@/components/certificate/CertificateShare';
import {PageLoading} from '@/components/ui/PageLoading';
import {useSessionProfile} from '@/components/session/SessionProvider';
import './certificate.css';

type Full=CertificateData;
type Public={id:string;status:'valid'|'revoked';private?:boolean;name?:string;level?:string;levelName?:string;issuedAt?:number;kind?:string};
const day=(s:number)=>new Date(s*1000).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const idFromPath=()=>{const m=location.pathname.match(/^\/certificate\/([A-Za-z0-9]{1,40})\/?$/);return(m?.[1]||new URLSearchParams(location.search).get('id')||'').toUpperCase();};
const spaced=(id:string)=>id.replace(/(.{4})(?=.)/g,'$1 ');

export default function CertificatePage(){
 const{profile}=useSessionProfile(),[id,setId]=useState(''),[pub,setPub]=useState<Public|null>(null),[full,setFull]=useState<Full|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[copied,setCopied]=useState(false);
 useEffect(()=>{setId(idFromPath());},[]);
 useEffect(()=>{
  if(!id){if(id==='')setLoading(false);return;}
  let alive=true;setLoading(true);
  (async()=>{
   try{const r=await fetch('/api/certificates/'+encodeURIComponent(id),{cache:'no-store'}),d=await r.json();if(!alive)return;if(!r.ok){setError(d.error||'No certificate has this ID.');return;}setPub(d);}
   catch{if(alive)setError('We could not check this certificate. Check your connection and try again.');}
   finally{if(alive)setLoading(false);}
  })();
  return()=>{alive=false;};
 },[id]);
 // The owner sees the full certificate with print and share actions.
 useEffect(()=>{
  if(!id||!profile?.cloudId)return;
  let alive=true;
  fetch('/api/learners/certificate',{cache:'no-store',credentials:'same-origin',headers:{'X-EnglishCamp-Learner':profile.cloudId}}).then(r=>r.ok?r.json():null).then(d=>{if(alive)setFull((d?.certificates as Full[]|undefined)?.find(c=>c.id===id)||null);}).catch(()=>{});
  return()=>{alive=false;};
 },[id,profile?.cloudId]);
 const url=typeof location==='undefined'?'':`${location.origin}/certificate/${id}`;
 // M10: the learner can hide the verify page (no name) and show it again.
 async function setPublic(next:boolean){if(!full||!profile?.cloudId)return;const r=await fetch('/api/learners/certificate',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json','X-EnglishCamp-Learner':profile.cloudId},body:JSON.stringify({id:full.id,public:next})});if(!r.ok)throw new Error('not saved');setFull({...full,public:next});}
 async function copy(){try{await navigator.clipboard.writeText(url);setCopied(true);setTimeout(()=>setCopied(false),1800);}catch{/* the address stays visible */}}

 if(loading)return <PageLoading full label="Checking the certificate"/>;
 return <div className="camp-cert-page">
  <EntryHeader/>
  <div className="camp-cert-wrap">
   {!id||error?<section className="camp-cert-check" data-status="missing"><ShieldAlert size={28} aria-hidden="true"/><h1>Certificate not found</h1><p>{error||'Add the certificate ID to the address, for example /certificate/ABCD2345EFGH6789.'}</p><Link href="/">Go to EnglishCamp</Link></section>
   :full?<>
    <div className="camp-cert-actions">
     <p className="camp-cert-status" data-status={pub?.status||'valid'}>{pub?.status==='revoked'?<><ShieldAlert size={16} aria-hidden="true"/>Revoked</>:<><ShieldCheck size={16} aria-hidden="true"/>Valid certificate</>}</p>
     <Button variant="outline" onClick={()=>void copy()}>{copied?<Check size={16} aria-hidden="true"/>:<Copy size={16} aria-hidden="true"/>}{copied?'Link copied':'Copy link'}</Button>
     <Button onClick={()=>window.print()}><Printer size={16} aria-hidden="true"/>Print or save as PDF</Button>
    </div>
    <Sheet c={full} url={url}/>
    {!full.revokedAt&&<CertificateShare c={full} url={url} owner isPublic={full.public!==false} onPublicChange={setPublic}/>}
    <p className="camp-cert-help">To save a PDF, choose “Save as PDF” in the print window. The page prints on one A4 landscape sheet. <Link href="/study-plan">Back to my study plan</Link></p>
   </>
   :pub?.private?<section className="camp-cert-check"><ShieldCheck size={28} aria-hidden="true"/><h1>This certificate is not public</h1><p>The certificate {spaced(pub.id)} exists, but its owner has made it private.</p></section>
   :pub?<section className="camp-cert-check" data-status={pub.status} aria-labelledby="cert-check">
     {pub.status==='valid'?<ShieldCheck size={30} aria-hidden="true"/>:<ShieldAlert size={30} aria-hidden="true"/>}
     <p className="camp-cert-status" data-status={pub.status}>{pub.status==='valid'?'Valid certificate':'Revoked certificate'}</p>
     <h1 id="cert-check">{pub.name}</h1>
     <dl>
      <div><dt>Level</dt><dd>Level {pub.level} · {pub.levelName}</dd></div>
      <div><dt>Issued</dt><dd>{pub.issuedAt?day(pub.issuedAt):'—'}</dd></div>
      <div><dt>Certificate</dt><dd>{pub.kind==='achievement'?'6-month programme':'EnglishCamp level test'}</dd></div>
      <div><dt>ID</dt><dd><code>{spaced(pub.id)}</code></dd></div>
     </dl>
     {pub.status==='valid'&&pub.level&&pub.issuedAt&&<CertificateShare c={{id:pub.id,kind:pub.kind||'achievement',name:pub.name,level:pub.level,levelName:pub.levelName||'',issuedAt:pub.issuedAt}} url={url} owner={false} isPublic/>}
     <p className="camp-cert-disclaimer">{pub.status==='revoked'?'EnglishCamp has withdrawn this certificate. It no longer confirms this level.':'Issued by EnglishCamp from an online test. Not an official Cambridge English or British Council certificate.'}</p>
   </section>:null}
  </div>
 </div>;
}
