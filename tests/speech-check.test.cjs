require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {speechCheck}=require('../cloudflare/adminSpeechCheck.ts');

test('Admin › Infrastructure: Test Microsoft voice reports what Microsoft answered, without showing the key',async()=>{
 const env={AZURE_SPEECH_KEY:'secret-key',AZURE_SPEECH_REGION:'westeurope'};
 const calls=[];
 const ok=await (await speechCheck(env,async(url,init)=>{calls.push([url,init]);return new Response(new Uint8Array(4000),{status:200});})).json();
 assert.deepEqual([ok.ok,ok.providerStatus],[true,200]);assert.match(calls[0][0],/^https:\/\/westeurope\.tts\.speech\.microsoft\.com\/cognitiveservices\/v1$/);
 assert.match(calls[0][1].body,/en-GB-SoniaNeural/);
 for(const [status,text] of [[401,/speech key/],[403,/quota/],[404,/region/],[429,/20 per minute/]]){
  const r=await (await speechCheck(env,async()=>new Response('no',{status}))).json();
  assert.equal(r.ok,false);assert.equal(r.providerStatus,status);assert.match(r.message,text);assert.doesNotMatch(JSON.stringify(r),/secret-key/);
 }
 const empty=await (await speechCheck(env,async()=>new Response(new Uint8Array(10),{status:200}))).json();assert.equal(empty.ok,false);
 const down=await (await speechCheck(env,async()=>{throw new Error('x');})).json();assert.match(down.message,/could not be reached/);
 const unset=await (await speechCheck({},async()=>{throw new Error('not called');})).json();assert.equal(unset.configured,false);
 const admin=fs.readFileSync('cloudflare/invitationAdmin.ts','utf8');
 assert.ok(admin.indexOf("action==='speech-check'")>admin.indexOf("if (!session) return"),'only for a signed-in owner');
 assert.match(fs.readFileSync('src/components/admin/AdminInfrastructure.tsx','utf8'),/Test Microsoft voice/);
});

test('shadowing voice: the learner sees the real reason, and a busy Microsoft gets one retry',()=>{
 const speech=fs.readFileSync('src/lib/naturalSpeech.ts','utf8'),voice=fs.readFileSync('src/components/shadowing/ShadowVoice.tsx','utf8');
 assert.match(speech,/export class SpeechError/);assert.match(speech,/throw new SpeechError\(reason\|\|/);
 assert.match(voice,/status !== 429 && status !== 503/);assert.match(voice,/\{problem \|\| "The Microsoft audio could not load/);
 assert.ok(!/speechSynthesis|SpeechSynthesisUtterance/.test(voice),'no device voice: Microsoft only');
});

test('shadowing voice: Play all is not cancelled when the player moves to the next line',()=>{
 const page=fs.readFileSync('src/app/shadowing-english/page.tsx','utf8');
 assert.match(page,/const voiceLesson = lesson\.kind === "voice";/);
 assert.match(page,/useEffect\(\(\) => \(\) => \{ if \(!voiceLesson\) stopNaturalSpeech\(\); \}, \[lessonId, active, voiceLesson\]\);/);
 assert.match(page,/useEffect\(\(\) => \(\) => stopNaturalSpeech\(\), \[lessonId\]\);/);
 assert.doesNotMatch(page,/useEffect\(\(\) => \(\) => stopNaturalSpeech\(\), \[lessonId, active\]\);/);
});
