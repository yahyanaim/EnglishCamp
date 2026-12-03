import type { ChallengeWord } from "@/data/challenge-words";
export type PartnerChallenge={id:string;creator:string;words:ChallengeWord[];createdAt:string};
/** XOR with the challenge id so the Arabic meanings are not plain text in the link. A spoiler guard, not security. */
const hide=(text:string,salt:string)=>{const b=new TextEncoder().encode(text),k=new TextEncoder().encode(salt||'x');return Array.from(b,(v,i)=>(v^k[i%k.length]).toString(16).padStart(2,'0')).join('');};
const reveal=(hex:string,salt:string)=>{if(!/^(?:[0-9a-f]{2})+$/.test(hex))throw new Error('bad');const k=new TextEncoder().encode(salt||'x'),out=new Uint8Array(hex.length/2);for(let i=0;i<out.length;i++)out[i]=parseInt(hex.slice(i*2,i*2+2),16)^k[i%k.length];return new TextDecoder('utf-8',{fatal:true}).decode(out);};
const toLink=(json:string)=>btoa(Array.from(new TextEncoder().encode(json),byte=>String.fromCharCode(byte)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/** Version 2 links carry each English word in clear and its meanings scrambled; older links still open. */
export function encodeChallenge(challenge:PartnerChallenge){return toLink(JSON.stringify({v:2,id:challenge.id,creator:challenge.creator,createdAt:challenge.createdAt,w:challenge.words.map(w=>[w.de,hide(JSON.stringify([w.en,...(w.alternatives||[])]),challenge.id)])}));}
export function decodeChallenge(value:string):PartnerChallenge|null{try{
 if(!value||value.length>12000)return null;const binary=atob(value.replace(/-/g,'+').replace(/_/g,'/'));let json:string;try{json=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(binary,char=>char.charCodeAt(0)));}catch{json=binary;}
 let input=JSON.parse(json);
 if(input&&input.v===2){if(typeof input.id!=='string'||!Array.isArray(input.w)||input.w.length>20)return null;input={id:input.id,creator:input.creator,createdAt:input.createdAt,words:input.w.map((pair:unknown)=>{if(!Array.isArray(pair)||typeof pair[0]!=='string'||typeof pair[1]!=='string'||pair[1].length>2400)throw new Error('bad');const m=JSON.parse(reveal(pair[1],input.id));if(!Array.isArray(m)||!m.length||!m.every(x=>typeof x==='string'))throw new Error('bad');return m.length>1?{de:pair[0],en:m[0],alternatives:m.slice(1)}:{de:pair[0],en:m[0]};})};}
 if(!input||typeof input.id!=='string'||input.id.length>80||typeof input.creator!=='string'||input.creator.length>80||typeof input.createdAt!=='string'||!Array.isArray(input.words)||input.words.length<1||input.words.length>20)return null;
 if(!input.words.every((w:ChallengeWord)=>w&&typeof w.de==='string'&&w.de.length>0&&w.de.length<150&&typeof w.en==='string'&&w.en.length>0&&w.en.length<150&&!/^(der|die|das)\s/i.test(w.de)&&(!w.alternatives||(Array.isArray(w.alternatives)&&w.alternatives.length<=5&&w.alternatives.every(a=>typeof a==='string'&&a.length<150)))))return null;
 return input as PartnerChallenge;
 }catch{return null;}}
const normal=(text:string)=>text.normalize('NFKC').trim().toLowerCase().replace(/[\u064b-\u065f\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/\s+/g,' ').replace(/^ال/,'');
export function matchesChallengeMeaning(word:ChallengeWord,answer:string){return [word.en,...word.alternatives||[]].some(value=>normal(value)===normal(answer));}
