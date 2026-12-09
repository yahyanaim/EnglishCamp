const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('Progress page reads every store defensively, so one bad synced record never blanks it',()=>{
 const s=fs.readFileSync('src/app/stats/page.tsx','utf8');
 assert.match(s,/exercisesDone = progress\.exercisesDone \?\? \{\}/);
 assert.match(s,/useVocabulary\(state => state\.words\) \?\? \{\}/);
 assert.match(s,/filter\(\(\[, v\]\) => v && typeof v === "object"\)/);
 assert.match(s,/Array\.isArray\(state\.errors\)/);
 assert.match(s,/Object\.keys\(s\.unlocked \?\? \{\}\)/);
 assert.match(s,/Array\.isArray\(r\) \? r\.filter\(Boolean\)/);
 assert.doesNotMatch(s,/Object\.values\(quizResults\)\.flat\(\)\.map\(\(r\) => r\.score\)/);
});
