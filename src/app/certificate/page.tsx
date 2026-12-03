"use client";
import {useEffect,useMemo,useState} from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import {Check,Copy,Printer,ShieldAlert,ShieldCheck} from 'lucide-react';
import {EntryHeader} from '@/components/session/EntryHeader';
import {BrandMark} from '@/components/brand/BrandMark';
import {Button} from '@/components/ui/shadcn/button';
import {PageLoading} from '@/components/ui/PageLoading';
import {useSessionProfile} from '@/components/session/SessionProvider';
import './certificate.css';

type Skill='reading'|'listening'|'writing'|'speaking';
type Full={id:string;kind:string;name:string;level:string;levelName:string;skills:Record<Skill,{level:string|null}>;testVersion:string;issuedAt:number;revokedAt:number|null};
type Public={id:string;status:'valid'|'revoked';private?:boolean;name?:string;level?:string;levelName?:string;issuedAt?:number;kind?:string};
const SKILLS:[Skill,string][]=[['reading','Reading'],['listening','Listening'],['writing','Writing'],['speaking','Speaking']];
const day=(s:number)=>new Date(s*1000).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const idFromPath=()=>{const m=location.pathname.match(/^\/certificate\/([A-Za-z0-9]{1,40})\/?$/);return(m?.[1]||new URLSearchParams(location.search).get('id')||'').toUpperCase();};
const spaced=(id:string)=>id.replace(/(.{4})(?=.)/g,'$1 ');

function Qr({value}:{value:string}){
 const path=useMemo(()=>{const q=QRCode.create(value,{errorCorrectionLevel:'M'}),n=q.modules.size;let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.modules.data[y*n+x])d+=`M${x+2} ${y+2}h1v1h-1z`;return{d,size:n+4};},[value]);
 return <svg className="camp-cert-qr" viewBox={`0 0 ${path.size} ${path.size}`} role="img" aria-label="QR code to check this certificate"><rect width={path.size} height={path.size} fill="#fff"/><path d={path.d} fill="#1f1530"/></svg>;
}

/** The printable level-test certificate. Level only: no framework wording on the certificate itself. */
function Sheet({c,url}:{c:Full;url:string}){
 return <article className="camp-cert-sheet" aria-label={`Certificate for ${c.name}`}>
  <div className="camp-cert-main">
   <header className="camp-cert-brand"><BrandMark size={40}/><strong>EnglishCamp</strong></header>
   <p className="camp-cert-kind">{c.kind==='achievement'?'EnglishCamp 6-month programme':'EnglishCamp level test'}</p>
   <p className="camp-cert-date">Issued {day(c.issuedAt)}</p>
   <h1 className="camp-cert-name">{c.name}</h1>
   <p className="camp-cert-line">{c.kind==='achievement'?'has completed the EnglishCamp 6-month programme and reached':'has completed the EnglishCamp level test and reached'}</p>
   <p className="camp-cert-level">Level {c.level} · {c.levelName}</p>
   <ul className="camp-cert-skills">{SKILLS.map(([k,label])=><li key={k} data-assessed={!!c.skills[k]?.level}><span aria-hidden="true">{c.skills[k]?.level?'✓':'·'}</span>{label}<small>{c.skills[k]?.level?'Assessed':'Not assessed'}</small></li>)}</ul>
   <footer className="camp-cert-foot">
    <Qr value={url}/>
    <div><p>Certificate ID <b>{spaced(c.id)}</b></p><p>Check it at <b>{url.replace(/^https?:\/\//,'')}</b></p><p className="camp-cert-disclaimer">An EnglishCamp study estimate from an online test. Not an official Cambridge English or British Council certificate.</p></div>
   </footer>
  </div>
  <aside className="camp-cert-band" aria-hidden="true">
   <div className="camp-cert-seal"><span>Level</span><strong>{c.level}</strong><small>{c.levelName}</small></div>
   <p>Level certificate</p>
  </aside>
  {c.revokedAt&&<div className="camp-cert-void" role="note">Revoked</div>}
 </article>;
}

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
     <p className="camp-cert-disclaimer">{pub.status==='revoked'?'EnglishCamp has withdrawn this certificate. It no longer confirms this level.':'Issued by EnglishCamp from an online test. Not an official Cambridge English or British Council certificate.'}</p>
   </section>:null}
  </div>
 </div>;
}
