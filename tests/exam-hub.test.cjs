const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const page=fs.readFileSync('src/app/mock-exam/page.tsx','utf8'),css=fs.readFileSync('src/app/mock-exam/exam-hub.css','utf8');
test('the examination centre keeps its wording in the hub layout: one picker, one Start button, conditions and notes',()=>{
 for(const text of ['Examination practice centre','Authentic English Exam Simulations','Choose Your Examination Track','Test conditions and assessment','Previous attempts',
  'University & Medical','Immigration & Work','2026 format','Adult B2 First','90 min timed work + directions','View saved report','Resume exam','Start Exam','New attempt',
  'fixed natural recordings, hidden transcripts and exam playback limits','Leaving the page does not pause the deadline','No official endorsement or predicted certification score'])
  assert.ok(page.includes(text),text);
 assert.match(page,/className="camp-exam-track" aria-pressed=\{selected === id\}/,'tracks are toggle buttons');
 assert.equal((page.match(/camp-exam-start/g)||[]).length,1,'a single primary start action');
 assert.match(page,/sel\.notices\.map/,'the notes for the chosen track are still shown');
 assert.match(page,/replaceState\(null, "", `\/mock-exam\?exam=\$\{id\}`\)/,'the menu follows the chosen track');
 assert.match(css,/@container camp-main \(max-width: 579px\)/);assert.match(css,/prefers-reduced-motion/);
});
