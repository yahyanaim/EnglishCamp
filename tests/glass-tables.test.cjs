require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {syncTableScrollers}=require('../src/lib/tableScroll.ts');
function wrapper(scrollWidth,clientWidth,heading='Irregular verbs'){
 const attrs=new Map();return{scrollWidth,clientWidth,tabIndex:-1,dataset:{},
  set tabIndex(v){attrs.set('tabindex',String(v))},hasAttribute:k=>attrs.has(k),setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),getAttribute:k=>attrs.get(k),
  querySelector:()=>null,parentElement:{querySelector:()=>({textContent:heading}),previousElementSibling:null,parentElement:null},previousElementSibling:null,attrs};
}
test('only tables that overflow become focusable, labelled scroll regions, and revert when they fit',()=>{
 const wide=wrapper(900,360),fits=wrapper(300,360);
 syncTableScrollers({querySelectorAll:()=>[wide,fits]});
 assert.equal(wide.attrs.get('tabindex'),'0');assert.equal(wide.attrs.get('role'),'region');assert.equal(wide.attrs.get('aria-label'),'Irregular verbs (scrolls sideways)');
 assert.equal(fits.attrs.size,0);
 wide.scrollWidth=300;syncTableScrollers({querySelectorAll:()=>[wide]});assert.equal(wide.attrs.size,0,'reverts when it no longer overflows');
});
test('learner tables share one liquid-glass style in light and dark, with a sticky first column on phones',()=>{
 const css=fs.readFileSync('src/components/layout/glass-tables.css','utf8'),grid=fs.readFileSync('src/components/layout/GridBalance.tsx','utf8');
 assert.match(grid,/import "\.\/glass-tables\.css";/);assert.match(grid,/watchTableScrollers\(main\)/);
 assert.match(css,/\.dark \.camp-workspace \{/);assert.match(css,/position: sticky;/);assert.match(css,/prefers-reduced-motion/);
 assert.ok(!/!important/.test(css));
});

const {labelTable}=require('../src/lib/tableLabels.ts');
function cell(text,attrs={}){const a=new Map(Object.entries(attrs));return{textContent:text,getAttribute:k=>a.has(k)?a.get(k):null,setAttribute:(k,v)=>a.set(k,v),attrs:a};}
function table(head,rows,attrs={}){const a=new Map(Object.entries(attrs));return{tHead:head?{rows:[{children:head}]}:null,tBodies:[{rows:rows.map(r=>({children:r}))}],hasAttribute:k=>a.has(k),setAttribute:(k,v)=>a.set(k,v),removeAttribute:k=>a.delete(k),attrs:a};}
test('tables become labelled cards on narrow screens only when their structure allows it',()=>{
 const rows=[[cell('EC-1'),cell('Sara'),cell('')],[cell('EC-2'),cell('Omar'),cell('')]];
 const ok=table([cell('ID'),cell(' Learner\n '),cell('')],rows);
 assert.equal(labelTable(ok),true);assert.ok(ok.attrs.has('data-stack'));
 assert.deepEqual(rows[0].map(c=>c.attrs.get('data-label')),['ID','Learner',''],'header text, trimmed; unnamed action column stays empty');
 const mergedRow=table([cell('A'),cell('B')],[[cell('x',{colspan:'2'})]]);assert.equal(labelTable(mergedRow),false);assert.ok(!mergedRow.attrs.has('data-stack'));
 assert.equal(labelTable(table(null,rows)),false,'no header row');
 assert.equal(labelTable(table([cell('A'),cell('B')],rows,{'data-no-stack':''})),false,'opt-out');
 const css=fs.readFileSync('src/components/admin/admin-tables.css','utf8'),shell=fs.readFileSync('src/components/admin/AdminShell.tsx','utf8');
 assert.match(css,/@media \(max-width: 900px\)/);assert.match(css,/content: attr\(data-label\)/);assert.match(shell,/watchTableLabels\(root\)/);
 assert.match(fs.readFileSync('src/components/layout/glass-tables.css','utf8'),/table\[data-stack\]/);
});

test('the irregular verb tables cover 200 distinct verbs with every form filled in',()=>{
 const {VERB_TABLES}=require('../src/data/verb-tables.ts'),{MORE_IRREGULAR_VERBS}=require('../src/data/irregular-verbs-more.ts');
 const all=[...VERB_TABLES,...MORE_IRREGULAR_VERBS];
 assert.equal(new Set(all.map(v=>v.infinitive)).size,200);
 for(const v of MORE_IRREGULAR_VERBS)for(const k of ['infinitive','pastSimple','pastParticiple','thirdPerson','presentParticiple','meaning','arabic'])assert.ok(v[k]&&v[k].trim(),v.infinitive+' '+k);
 for(const v of MORE_IRREGULAR_VERBS)assert.ok(!(v.pastSimple===v.infinitive+'ed'&&v.pastParticiple===v.infinitive+'ed'),v.infinitive+' is regular');
});

test('everyday flashcards cover the 20 planned categories with IPA, Arabic and an example',()=>{
 const {EVERYDAY_FLASHCARDS}=require('../src/data/flashcards-everyday.ts'),{FLASHCARDS}=require('../src/data/flashcards.ts');
 const cats=new Set(EVERYDAY_FLASHCARDS.map(c=>c.cat));assert.equal(cats.size,20);assert.ok(EVERYDAY_FLASHCARDS.length>=430);
 const ids=new Set([...EVERYDAY_FLASHCARDS,...FLASHCARDS].map(c=>c.id));assert.equal(ids.size,EVERYDAY_FLASHCARDS.length+FLASHCARDS.length,'ids are unique across both decks');
 for(const c of EVERYDAY_FLASHCARDS){
  assert.match(c.phonetic,/^\/.+\/$/,c.id);assert.match(c.ar,/[؀-ۿ]/,c.id);assert.equal(c.en,c.ar,c.id);
  assert.ok(c.example.de.length>3&&/[؀-ۿ]/.test(c.example.ar),c.id+' example');assert.ok(['A1','A2','B1'].includes(c.level),c.id);
 }
});
