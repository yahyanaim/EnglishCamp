require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const {EXAM_PAPERS,EXAM_FORMS,ALL_PAPERS,UPCOMING_LEVELS,publicPaper,scoreObjective,itemCorrect,paperItems,formLabel}=require('../cloudflare/exams/index.ts');

// Published formats the papers follow (parts and number of marked questions per section).
const FORMAT={
 A1:{listening:[7,7,6,6],reading:[6,5,7,8],writing:2,speaking:4},
 A2:{reading:[6,7,5,6,6],listening:[5,5,5,5,5],writing:2,speaking:2},
 B1:{reading:[5,5,5,5,6,6],listening:[7,6,6,6],writing:3,speaking:4},
 B2:{reading:[8,8,8,6,6,6,10],listening:[8,10,5,7],writing:4,speaking:4},
 C1:{reading:[8,8,8,6,6,4,6,10],listening:[6,8,6,5,5],writing:4,speaking:4},
 C2:{reading:[8,8,8,6,6,7,10],listening:[6,9,5,5,5],writing:4,speaking:3},
};

test('each paper follows the published format of its model exam',()=>{
 for(const paper of ALL_PAPERS){
  const level=paper.level,f=FORMAT[level];assert.equal(paper.level,level);
  for(const s of ['listening','reading']){const sec=paper.sections.find(x=>x.id===s);assert.deepEqual(sec.parts.map(p=>p.items.length),f[s],level+' '+s);}
  assert.equal(paper.sections.find(x=>x.id==='writing').parts.flatMap(p=>p.items).length,f.writing,level+' writing');
  assert.equal(paper.sections.find(x=>x.id==='speaking').parts.flatMap(p=>p.items).length,f.speaking,level+' speaking');
  assert.equal(paper.sections.reduce((n,s)=>n+s.weight,0),100,level+' weights');
  assert.match(paper.modelledOn.formatSource,/^https:\/\//);
 }
 assert.deepEqual([...UPCOMING_LEVELS],[]);
});

test('every question has a valid key and an explanation, and ids are unique',()=>{
 const ids=new Set();
 for(const paper of ALL_PAPERS)for(const {item,part} of paperItems(paper)){
  assert.ok(!ids.has(item.id),'duplicate '+item.id);ids.add(item.id);
  if(item.kind==='choice'){
   const options=item.choices||part.options;assert.ok(options&&options.length>=3,item.id+' options');
   assert.ok(options.some(o=>o.id===item.answer),item.id+' key');assert.equal(new Set(options.map(o=>o.text)).size,options.length,item.id+' duplicate option');
   assert.ok(item.explanation.length>8,item.id);
  }else if(item.kind==='gap'){assert.ok(item.answers.length>0&&item.explanation.length>8,item.id);}
  else if(item.kind==='writing'){assert.ok(item.minWords>0&&item.points.length>0,item.id);}
  else{assert.ok(item.speakSeconds>0&&item.questions.length>0,item.id);}
 }
});

test('listening parts have recordings and every text gap is asked about',()=>{
 for(const paper of ALL_PAPERS)for(const section of paper.sections)for(const part of section.parts){
  if(section.id==='listening'){assert.ok(part.recordings?.length,part.id);assert.equal(part.plays,2,part.id);
   if(part.recordings.length>1)assert.equal(part.recordings.length,part.items.length,part.id+' one recording per question');}
  for(const text of part.texts||[]){const gaps=[...text.body.matchAll(/\((\d)\)/g)].map(m=>m[1]);
   if(gaps.length&&section.id!=='writing')assert.equal(gaps.length,part.items.length,part.id+' gaps');}
 }
});

test('matching parts leave extra options, as in the official tasks',()=>{
 for(const paper of ALL_PAPERS)for(const section of paper.sections)for(const part of section.parts){
  if(!part.options||section.id==='speaking')continue;
  const used=new Set(part.items.map(i=>i.answer));
  if(part.options.length>part.items.length)assert.ok(used.size<part.options.length,part.id);
  if(/^(a1b?-r4|b1b?-r2|b1b?-r4|a2b?-l5|a1b?-r2)$/.test(part.id))assert.equal(used.size,part.items.length,part.id+' each option used once');
 }
});

test('the public paper hides keys, explanations and listening scripts',()=>{
 for(const paper of ALL_PAPERS){
  const json=JSON.stringify(publicPaper(paper));
  assert.ok(!/"answer"|"answers"|"explanation"|"turns"/.test(json),paper.id);
  for(const {item} of paperItems(paper))if(item.kind==='gap')for(const a of item.answers)if(a.length>5)assert.ok(!json.includes('"'+a+'"'),paper.id+' leaks '+a);
 }
});

test('objective scoring counts each skill and accepts gap spellings',()=>{
 const paper=EXAM_PAPERS.A2;const answers={};
 for(const {item} of paperItems(paper)){if(item.kind==='choice')answers[item.id]=item.answer;if(item.kind==='gap')answers[item.id]=' '+item.answers[0].toUpperCase()+'. ';}
 const all=scoreObjective(paper,answers);
 assert.deepEqual(all.sections.reading,{correct:30,total:30});assert.deepEqual(all.sections.listening,{correct:25,total:25});
 assert.equal(all.skills.grammar.total,6);assert.equal(all.skills.vocabulary.total,6);
 const none=scoreObjective(paper,{});assert.equal(none.sections.reading.correct,0);
 const gap=paperItems(paper).find(x=>x.item.id==='a2-l2-2').item;
 for(const v of ['7:45','quarter to eight','A quarter to eight'])assert.ok(itemCorrect(gap,v),v);
 assert.ok(!itemCorrect(gap,'8:00'));assert.ok(!itemCorrect(gap,undefined));
});

test('papers live only in the Worker bundle, never under src/',()=>{
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
 for(const file of walk(path.join(__dirname,'..','src')).filter(f=>/\.(ts|tsx)$/.test(f)))
  assert.ok(!/cloudflare\/exams/.test(fs.readFileSync(file,'utf8')),file+' imports exam papers');
});

test('writing tasks match the length and type of each level’s official task',()=>{
 const tasks=l=>EXAM_PAPERS[l].sections.find(s=>s.id==='writing').parts.flatMap(p=>p.items);
 // A1 (LanguageCert): four sentences of about 30 words, then a 20–30 word message.
 for(const t of tasks('A1')){assert.ok(t.minWords>=20&&t.maxWords<=40,t.id);}
 // A2 (Key): an email of 25+ words and a picture story of 35+ words.
 assert.deepEqual(tasks('A2').map(t=>t.minWords),[25,35]);
 assert.match(EXAM_PAPERS.A2.sections.find(s=>s.id==='writing').parts[1].texts[0].body,/^Picture 1:/);
 // B1 (Preliminary): a ~100-word email answering notes, then an article or a story.
 for(const t of tasks('B1'))assert.ok(t.minWords>=90&&t.maxWords<=140,t.id);
 const email=EXAM_PAPERS.B1.sections.find(s=>s.id==='writing').parts[0];
 assert.equal((email.texts[0].body.match(/\[note: /g)||[]).length,email.items[0].points.length);
});

test('gapped texts number every gap once, and listening recordings give enough to listen for',()=>{
 for(const paper of ALL_PAPERS)for(const s of paper.sections)for(const p of s.parts){
  const body=(p.texts||[]).map(t=>t.body).join('\n'),gaps=[...body.matchAll(/\((\d+)\)/g)].map(m=>+m[1]);
  if(gaps.length&&p.items.every(i=>/^Gap \(\d+\)$/.test(i.prompt)))assert.deepEqual(gaps,p.items.map((_,n)=>n+1),p.id);
  // Short-reply items (A1 Part 2) are single sentences by design.
  if(s.id==='listening')for(const i of p.items)if(i.kind==='choice'&&i.choices&&i.prompt!=='Choose the best reply.'){
   const rec=(p.recordings.length>1?p.recordings[p.items.indexOf(i)]:p.recordings[0]).turns.map(t=>t.text).join(' ');
   assert.ok(rec.split(/\s+/).length>=8,i.id+' recording too short to test listening');
  }
 }
});

test('Form B has the same format and timing as Form A, with different content',()=>{
 for(const [level,forms] of Object.entries(EXAM_FORMS)){
  assert.equal(forms[0],EXAM_PAPERS[level],level+' Form A first');assert.equal(formLabel(forms[0]),'Form A');
  for(const form of forms.slice(1)){
   const a=forms[0];assert.equal(formLabel(form),'Form B');assert.notEqual(form.id,a.id);assert.equal(form.level,level);
   assert.deepEqual(form.sections.map(s=>[s.id,s.minutes,s.weight,s.parts.length,s.parts.map(p=>[p.items.length,p.items.map(i=>i.kind).join(),p.options?.length??0,p.recordings?.length??0,!!p.chooseOne])]),
    a.sections.map(s=>[s.id,s.minutes,s.weight,s.parts.length,s.parts.map(p=>[p.items.length,p.items.map(i=>i.kind).join(),p.options?.length??0,p.recordings?.length??0,!!p.chooseOne])]),form.id+' mirrors '+a.id);
   assert.deepEqual(paperItems(form).filter(x=>x.item.kind==='writing').map(x=>[x.item.minWords,x.item.maxWords,x.item.marks]),paperItems(a).filter(x=>x.item.kind==='writing').map(x=>[x.item.minWords,x.item.maxWords,x.item.marks]));
   const texts=p=>new Set([...p.sections.flatMap(s=>s.parts.flatMap(x=>[...(x.texts||[]).map(t=>t.body),...(x.recordings||[]).flatMap(r=>r.turns.map(t=>t.text))])),...paperItems(p).filter(x=>x.item.kind==='choice'&&x.item.prompt.length>25).map(x=>x.item.prompt)]);
   const shared=[...texts(form)].filter(t=>texts(a).has(t));assert.deepEqual(shared,[],form.id+' repeats Form A');
  }
 }
 assert.deepEqual(Object.entries(EXAM_FORMS).filter(([,f])=>f.length>1).map(([l])=>l),['A1','A2','B1','B2','C1','C2']);
});


test('no part gives the same letter for every answer; C1 and C2 v2 only reorder v1 choices',()=>{
 const {RETIRED_PAPERS}=require('../cloudflare/exams/index.ts');
 for(const paper of ALL_PAPERS)for(const s of paper.sections)for(const p of s.parts){
  const letters=p.items.filter(i=>i.kind==='choice'&&i.choices).map(i=>i.answer);
  if(letters.length>=4)assert.ok(new Set(letters).size>1,paper.id+' '+p.id+' answers are all '+letters[0]);
 }
 for(const old of RETIRED_PAPERS){
  const cur=ALL_PAPERS.find(p=>p.id===old.id);assert.ok(cur.version>old.version,old.id);
  const strip=p=>JSON.parse(JSON.stringify(p,(k,v)=>k==='version'?undefined:k==='choices'?v.map(c=>c.text).sort():k==='answer'?undefined:v));
  assert.deepEqual(strip(cur),strip(old),old.id+' changes only the order of choices');
  const key=p=>Object.fromEntries(paperItems(p).filter(x=>x.item.choices).map(x=>[x.item.id,x.item.choices.find(c=>c.id===x.item.answer).text]));
  assert.deepEqual(key(cur),key(old),old.id+' keeps the same correct answers');
 }
});
