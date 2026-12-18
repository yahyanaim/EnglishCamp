require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {analyseTask,DRAFTS_KEY}=require('../src/lib/taskFeedback.ts');
const {WRITING_TASK_CHECKS}=require('../src/data/writing-task-checks.ts');
const {WRITING_PROMPTS}=require('../src/data/writing.ts');
const task=id=>{const p=WRITING_PROMPTS.find(x=>x.id===id);return {level:p.cefr,wordCount:p.wordCount,checks:WRITING_TASK_CHECKS[id]};};

test('2: every A1–B1 writing task has its points (from its instructions) and the language it practises',()=>{
 const tasks=WRITING_PROMPTS.filter(p=>['A1','A2','B1'].includes(p.cefr));
 assert.equal(tasks.length,64);
 for(const p of tasks){const c=WRITING_TASK_CHECKS[p.id];assert.ok(c,'checks for '+p.id);assert.ok(c.points.length>=3&&c.focus.length>=1,p.id);
  for(const pt of c.points)assert.ok(pt.label&&pt.cues.length,p.id+' '+pt.label);}
 for(const id of Object.keys(WRITING_TASK_CHECKS))assert.ok(tasks.some(p=>p.id===id),'checks only for existing tasks: '+id);
});

test('2: each model answer meets its own task: all points, the language, the length, no frequent mistakes',()=>{
 for(const id of Object.keys(WRITING_TASK_CHECKS)){
  const p=WRITING_PROMPTS.find(x=>x.id===id),f=analyseTask(p.correction.en,task(id));
  assert.equal(f.words.status,'good',id+' length');
  assert.deepEqual(f.points.filter(x=>!x.found).map(x=>x.label),[],id+' points');
  assert.deepEqual(f.focus.filter(x=>!x.found.length).map(x=>x.key),[],id+' language');
  assert.deepEqual(f.mistakes.map(m=>m.found),[],id+' mistakes');
  assert.ok(f.level.fits,id+' level: '+f.level.note);
 }
});

test('2: three different tasks give feedback tied to the task',()=>{
 // A1 invitation: no time, too short, lower-case i.
 let f=analyseTask('hi Sara. are you free on Saturday? i want to go to the café near the park.',task('a1-invite-friend'));
 assert.equal(f.words.status,'short');
 assert.deepEqual(f.points.map(p=>[p.label,p.found]),[['The day',true],['The time',false],['The place',true]]);
 assert.ok(f.mistakes.some(m=>m.id==='lower-i'&&m.fix==='I'));
 assert.ok(f.mistakes.some(m=>m.id==='sentence-capital'&&m.fix==='. Are'));
 // A2 weekend email in the present: the past simple is missing, and a did + past mistake.
 f=analyseTask('Hi Emma, last weekend I go to the beach with my sister. We swim and we eat fish. I didn\'t went to the market because it was hot. I like the beach most because the water is clean. And you, what you do at the weekend? Love, Aya',task('a2-email-weekend'));
 assert.equal(f.words.status,'good');
 assert.ok(f.points.find(p=>p.label==='Who you were with').found);
 assert.ok(f.mistakes.some(m=>m.id==='did-past'&&m.fix==="didn't go"));
 assert.deepEqual(f.linking.tryNext.slice(0,2),['first','then'],'A2 linking words to try');
 // B1 complaint without a formal opening or what the writer wants.
 f=analyseTask('Hello. I bought trainers on your website but you sent the wrong size and colour. I am very angry because i need them for a race. Please answer me soon.',task('b1-email-wrong-order'));
 assert.deepEqual(f.focus.find(x=>x.key==='formal-email').found,[]);
 assert.equal(f.points.find(p=>p.label==='What you want them to do').found,false);
});

test('2: frequent-mistake rules find the mistake and leave correct English alone',()=>{
 const level={level:'A2',wordCount:{min:1,max:500}};
 const wrong={'I am agree with you.':'I agree','He have a car.':'He has','She like music.':'She likes','People is friendly.':'People are','I have 22 years old.':'I am 22 years old','It is more better.':'better',
  'I can to swim.':'can swim','Please explain me the rule.':'explain to me','I ate a apple.':'an apple','I need some informations.':'information','I go there in monday.':'on monday','I have lived here since three years.':'for three years'};
 for(const [text,fix] of Object.entries(wrong)){
  const m=analyseTask(text,level).mistakes;
  assert.ok(m.some(x=>x.fix.includes(fix)),`${text} → ${fix}: ${JSON.stringify(m)}`);
 }
 const right=['Does he have a car?','She doesn\'t like tea.','I agree with you.','He can swim and she likes music.','I have lived here for three years and since 2020 in this flat.','A university, a uniform and an hour.','We met on Monday at 7 a.m. and went home.','I think it is better than the old one.','My sister Nora is a student.'];
 for(const text of right)assert.deepEqual(analyseTask(text,level).mistakes.map(x=>x.found),[],text);
});

test('2: the text stays on the device: the address carries the task only, drafts are not synced',()=>{
 const writing=fs.readFileSync('src/app/writing/page.tsx','utf8'),panel=fs.readFileSync('src/components/learn/TaskFeedbackPanel.tsx','utf8'),drafts=fs.readFileSync('src/lib/writingDrafts.ts','utf8');
 assert.match(writing,/router\.push\(`\/text-analyzer\?task=\$\{selectedPrompt\.id\}`\)/);
 for(const src of [writing,panel])assert.doesNotMatch(src,/[?&](text|draft)=/,'no text in an address');
 assert.match(drafts,/learnerStorage/);assert.equal(DRAFTS_KEY,'englishcamp-writing-drafts');
 for(const f of fs.readdirSync('src/components/session'))assert.doesNotMatch(fs.readFileSync('src/components/session/'+f,'utf8'),/writing-drafts/,f+' does not sync drafts');
 assert.match(fs.readFileSync('src/app/text-analyzer/page.tsx','utf8'),/get\("task"\)/,'the Text Analyzer opens a task from the address');
});

test('3: the A2 writing batch follows the A2 Key style, with a model and why it works',()=>{
 const {WRITING_A2_BATCH}=require('../src/data/writing-levels-a2.ts');
 assert.equal(WRITING_A2_BATCH.length,8);
 for(const p of WRITING_A2_BATCH){
  assert.equal(p.cefr,'A2');assert.equal(p.review,true,p.id+' waits for approval');assert.ok(WRITING_PROMPTS.includes(p));
  assert.ok(p.titleAr&&p.instructionsAr&&p.hintsAr.length===p.hints.length,p.id+' Arabic');
  assert.ok(p.modelWhy&&p.modelWhy.length>=3,p.id+' model notes');
  assert.equal(WRITING_TASK_CHECKS[p.id].points.length,3,p.id+' three points');
  if(p.type==='email')assert.deepEqual([p.wordCount.min,p.wordCount.max],[25,40],p.id+' A2 Key length');
 }
 // The opening words of a task never tick the point that asks for a reason.
 let f=analyseTask('The person I admire is my mum. She is nice and helpful.',task('a2-describe-person'));
 assert.deepEqual(f.points.map(p=>p.found),[true,true,false]);
 f=analyseTask('Dear Mr Haddad, could I borrow your drill because I am going to fix a shelf? Thank you, Karim',task('a2-email-borrow'));
 assert.equal(f.points[2].found,false,'going to in the reason is not a return date');
 const reviews=require('../src/data/plan/reviews.json');
 for(const p of WRITING_A2_BATCH)assert.ok(reviews.some(r=>r.id===p.id&&/Why it works:/.test(r.preview)),p.id+' in Admin reviews');
});

test('3: picture stories: 24 tasks from A1 to B1, three real photos each, in order, described and credited, with a model that tells the story',()=>{
 const {WRITING_A2_STORIES}=require('../src/data/writing-levels-a2.ts');
 const {WRITING_PICTURE_STORIES}=require('../src/data/writing-picture-stories.ts');
 const {STORY_PHOTO_CREDITS}=require('../src/data/story-photo-credits.ts');
 const stories=[...WRITING_A2_STORIES,...WRITING_PICTURE_STORIES];
 assert.equal(stories.length,24);
 const RANGE={A1:[25,40],A2:[35,55],B1:[90,120]},count={A1:0,A2:0,B1:0};
 for(const p of stories){
  count[p.cefr]++;
  assert.equal(p.review,true,p.id);assert.ok(WRITING_PROMPTS.includes(p));assert.equal(p.pictures.length,3);
  p.pictures.forEach((pic,i)=>{
   const base=`/images/writing-stories/photos/${p.id}-${i+1}`;
   assert.equal(pic.src,base+'-960.webp');assert.equal(pic.srcSet,`${base}-480.webp 480w, ${base}-960.webp 960w`);
   for(const [w,max] of [[480,80000],[960,240000]]){const b=fs.readFileSync(`public${base}-${w}.webp`);assert.equal(b.subarray(8,12).toString(),'WEBP',base+' is WebP');assert.ok(b.length<max,`${base}-${w} stays small`);}
   assert.ok(pic.alt.length>15,pic.src+' has a description');
   assert.deepEqual(pic.credit,STORY_PHOTO_CREDITS[`${p.id}-${i+1}`]);assert.match(pic.credit.url,/^https:\/\/unsplash\.com\/photos\//);assert.ok(pic.credit.name);
  });
  assert.deepEqual([p.wordCount.min,p.wordCount.max],RANGE[p.cefr],p.id);
  const f=analyseTask(p.correction.en,task(p.id));assert.deepEqual(f.points.map(x=>x.found),[true,true,true],p.id);
  assert.equal(f.words.status,'good',p.id+' model length');assert.ok(f.focus.every(x=>x.found.length),p.id+' model uses the language it practises');
  assert.ok(require('../src/data/plan/reviews.json').some(r=>r.id===p.id&&/Pictures: 1\. /.test(r.preview)),p.id+' in Admin reviews with its pictures');
 }
 assert.deepEqual(count,{A1:8,A2:8,B1:8});
 assert.equal(Object.keys(STORY_PHOTO_CREDITS).length,72);
 assert.equal(fs.readdirSync('public/images/writing-stories').filter(f=>f.endsWith('.svg')).length,0,'the old drawings are gone');
 assert.equal(fs.readdirSync('public/images/writing-stories/photos').filter(f=>f.endsWith('.jpg')).length,0,'only WebP photos');
});

test('3: picture-story photos are shown with their photographers on the writing page and in the analyzer',()=>{
 const comp=fs.readFileSync('src/components/learn/StoryPictures.tsx','utf8');
 assert.match(comp,/on Unsplash/);assert.match(comp,/rel="noopener noreferrer"/);assert.match(comp,/srcSet=\{pic\.srcSet\}/);assert.match(comp,/sizes=/);
 for(const f of ['src/app/writing/page.tsx','src/components/learn/TaskFeedbackPanel.tsx'])assert.match(fs.readFileSync(f,'utf8'),/<StoryPictures pictures=/,f);
});

test('3: the B1 writing batch follows the B1 Preliminary style: emails, articles and stories of about 100 words',()=>{
 const {WRITING_B1_BATCH}=require('../src/data/writing-levels-b1.ts');
 assert.equal(WRITING_B1_BATCH.length,14);
 const types={email:0,essay:0,description:0};
 for(const p of WRITING_B1_BATCH){
  assert.equal(p.cefr,'B1');assert.equal(p.review,true,p.id+' waits for approval');assert.ok(WRITING_PROMPTS.includes(p));
  assert.ok(p.titleAr&&p.instructionsAr&&p.hintsAr.length===p.hints.length,p.id+' Arabic');
  assert.ok(p.modelWhy&&p.modelWhy.length>=3,p.id+' model notes');
  assert.ok(WRITING_TASK_CHECKS[p.id].points.length>=3,p.id+' a point for each part of the task');
  assert.deepEqual([p.wordCount.min,p.wordCount.max],[90,120],p.id+' B1 Preliminary length');
  types[p.type]++;
  // A story starts with the given sentence, and its first point checks exactly that sentence.
  const given=p.instructions.match(/must begin with this sentence: “(.+)”$/);
  if(given){assert.ok(p.correction.en.startsWith(given[1]),p.id+' begins with the given sentence');assert.equal(WRITING_TASK_CHECKS[p.id].points[0].label,'Begin with the given sentence');}
 }
 assert.deepEqual(types,{email:6,essay:4,description:4});
 // A story that does not start with the given sentence does not tick that point.
 const f=analyseTask('The train left and I was on it. I had made a mistake.',task('b1-story-wrong-train'));
 assert.equal(f.points[0].found,false);
 const reviews=require('../src/data/plan/reviews.json');
 for(const p of WRITING_B1_BATCH)assert.ok(reviews.some(r=>r.id===p.id&&/Why it works:/.test(r.preview)),p.id+' in Admin reviews');
});
