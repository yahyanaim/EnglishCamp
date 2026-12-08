const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const PAGES=['custom-flashcards','phonics','redemittel','redewendungen','themen-wortschatz','nomen-verb-verbindungen','verben-mit-prapositionen','pronunciation','bildbeschreibung','false-friends','kollokationen','british-vs-american'];

test('every Vocab & Speaking page uses the Practice hub shell (hero, toolbar, glass cards)',()=>{
 for(const p of PAGES){
  const s=fs.readFileSync(`src/app/${p}/page.tsx`,'utf8');
  assert.match(s,/VocabHubPage/,p);assert.ok(!s.includes('VocabularyPage'),p+' no longer uses the old banner layout');
  assert.ok(!/PageBanner/.test(s),p);
 }
 assert.match(fs.readFileSync('src/app/conversation/page.tsx','utf8'),/HubHero/,'Conversations already use the hub hero');
 const kit=fs.readFileSync('src/components/learn/VocabHub.tsx','utf8');
 for(const part of ['HubHero','camp-hub-toolbar','camp-hub-chips','camp-learning-library-card','camp-vocab-entry'])assert.ok(kit.includes(part),part);
});

test('the pages keep their data sources',()=>{
 const uses={redemittel:'@/data/redemittel',redewendungen:'@/data/redewendungen','themen-wortschatz':'@/data/themen-wortschatz','nomen-verb-verbindungen':'@/data/nomen-verb-verbindungen','verben-mit-prapositionen':'@/data/verben-mit-prapositionen',bildbeschreibung:'@/data/bildbeschreibung','false-friends':'@/data/false-friends',kollokationen:'@/data/kollokationen','british-vs-american':'@/data/british-vs-american',pronunciation:'@/data/pronunciation','custom-flashcards':'@/store/useCustomFlashcards'};
 for(const[p,src]of Object.entries(uses))assert.ok(fs.readFileSync(`src/app/${p}/page.tsx`,'utf8').includes(src),p);
});
