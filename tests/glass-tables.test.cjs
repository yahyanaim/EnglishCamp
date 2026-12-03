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
