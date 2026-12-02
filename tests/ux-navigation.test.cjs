require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {learningBackDestination}=require('../src/lib/learningNavigation.ts');
const read=f=>fs.readFileSync(f,'utf8');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name]);

test('U01/U02: a stage change opens the new stage at its start, and phones keep only the header and outline pinned',()=>{
 const module=read('src/components/course/ModuleExperience.tsx');
 assert.match(module,/<span id="module-start" className="camp-module-start" aria-hidden="true" \/>\s*<div id="module-tabs"/);
 assert.match(module,/const go = \(next: Tab\) => \{ setTab\(next\); requestAnimationFrame\(\(\) => document\.getElementById\("module-start"\)\?\.scrollIntoView\(\{ block: "start", behavior: "instant" \}\)\); \};/);
 const css=read('src/components/course/course-v2.css');
 assert.match(css,/\.camp-module-start \{ display: block; height: 0; scroll-margin-top: 88px; \}/);
 const phone=css.slice(css.lastIndexOf('@container camp-main (max-width: 679px)'));
 assert.match(phone,/\.camp-lesson-tabs \{ position: relative; top: auto; \}/);
 assert.match(phone,/\.camp-outline \{ top: 84px; \}/);
});

test('courses stay on the Dashboard: notes and old /courses links lead to #courses, the menu has no extra Courses entry',()=>{
 assert.match(read('src/app/dashboard/page.tsx'),/id="courses"/);
 const sidebar=read('src/components/layout/Sidebar.tsx');
 assert.doesNotMatch(sidebar,/label: "Courses"/);
 assert.doesNotMatch(sidebar,/label: "Mock Exams?"/,'mock exams live under Examination tracks');
 const hrefs=[...sidebar.matchAll(/href: "([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(hrefs.filter((h,i)=>hrefs.indexOf(h)!==i),[],'no page is listed twice in the menu');
 const labels=[...sidebar.matchAll(/label: "([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(labels.filter((l,i)=>labels.indexOf(l)!==i),[],'no label is used twice in the menu');
 assert.match(read('src/app/my-notes/page.tsx'),/href="\/dashboard#courses"/);
 assert.match(read('src/app/courses/page.tsx'),/router\.replace\("\/dashboard#courses"\)/);
 const nav=read('src/components/layout/MobileBottomNav.tsx');
 assert.doesNotMatch(nav,/href: "\/courses"/);
 assert.match(nav,/\{ href: "\/dashboard", label: "Dashboard", icon: BarChart3 \}/);
 assert.equal((nav.match(/\{ href: "\//g)||[]).length,5);
});

test('U11/U13: copy matches the content and the placement offer stays on the Dashboard',()=>{
 assert.equal(learningBackDestination('/shadowing-english'),null,'Shadowing is a top-level page, not part of Vocabulary');
 assert.ok(!walk('src').some(f=>/\.tsx?$/.test(f)&&/A1 to B2/i.test(read(f))));
 assert.match(read('src/app/dashboard/page.tsx'),/xp > 0 \? <>Keep up the great work[^<]*<\/> : "Start with one short lesson today\. Every step counts\."/);
 assert.match(read('src/components/placement/PlacementOffer.tsx'),/record\.status!=='new'\|\|pathname!=='\/dashboard'\)return null;/);
});

test('U14: the open trainer is in the URL, so reload and the Back gesture return to the Practice hub',()=>{
 const page=read('src/app/practice/page.tsx');
 assert.match(page,/window\.history\.pushState\(null, "", `\/practice\?trainer=\$\{encodeURIComponent\(trainer\.id\)\}`\)/);
 assert.match(page,/new URLSearchParams\(window\.location\.search\)\.get\("trainer"\)/);
 assert.match(page,/window\.addEventListener\("popstate", sync\)/);
 assert.match(page,/<BackButton onClick=\{close\}>Back to practice<\/BackButton>/);
});
test('Grammar and Vocab & Speaking are grouped like the Practice library',()=>{
 const sidebar=read('src/components/layout/Sidebar.tsx');
 for(const id of ['grammar','vocab-speaking']){
  const start=sidebar.indexOf(`id: "${id}"`),end=sidebar.indexOf('],',start),links=[...sidebar.slice(start,end).matchAll(/\{ href: "[^"]+"[^}]*\}/g)].map(m=>m[0]);
  assert.ok(links.length>5);assert.deepEqual(links.filter(l=>!/group: "/.test(l)),[],`${id}: every link sits under a group heading`);
 }
});
