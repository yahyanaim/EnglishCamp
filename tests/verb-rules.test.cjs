require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict');
const {tenseRule}=require('../src/lib/verbTenses.ts');
const list=Object.values(require('../src/data/conjugaise.ts')).find(Array.isArray);
const verb=v=>list.find(x=>x.infinitive===v);

test('verb tables: be and have show their own present simple rule',()=>{
 assert.match(tenseRule(verb('be'),'present').rule,/I am; he, she and it is; you, we and they are/);
 assert.doesNotMatch(tenseRule(verb('be'),'present').rule,/-s\/-es/);
 assert.match(tenseRule(verb('have'),'present').rule,/has for he, she and it/);
 assert.match(tenseRule(verb('go'),'present').rule,/add -s\/-es/);
 assert.equal(tenseRule(verb('be'),'past').rule,'Past form; be changes to was/were.');
});
