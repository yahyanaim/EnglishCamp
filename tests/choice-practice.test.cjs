require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');

// Trainers on the shared liquid-glass practice screen, with the progress key each one has always used.
const PORTED={
 CollocationTrainer:'colloc-${i}',CompoundNounTrainer:'compound-${i}',DoubleInfinitiveTrainer:'doubleinf-${i}',FalseFriendsTrainer:'falsefriend-${i}',
 'FragewörterTrainer':'frage-${i}',FutureTenseTrainer:'future-${i}',GenitiveTrainer:'genitive-${i}',IdiomsTrainer:'idiom-${i}',InfinitivMitZuTrainer:'infinitiv-${i}',
 KonjunktivIITrainer:'konjunktiv2-${i}',ModalParticlesTrainer:'modalpart-${i}',PrepositionalContractionsTrainer:'prepcontr-${i}',RelativeClausesTrainer:'relative-${i}',
 SpellingTrainer:'spelling-${i}',SynonymTrainer:'synonym-${i}',WeakNounsTrainer:'weak-${x.key}-${i}',WordFormationTrainer:'wordform-${i}',WordOrderTrainer:'wo-${i}',
 NarrativePastTrainer:'narrative-past-${x.key}',
 SeparableVerbsTrainer:'phrasal-${x.key}',NounGenderTrainer:'gender-${x.key}',TwoWayPrepositionsTrainer:'twoway-${i}',ReflexiveVerbsTrainer:'reflexive-${x.key}',
 CoordinatingConjunctionsTrainer:'conj-${i}',DaCompoundsTrainer:'da-${i}',PrefixVerbsTrainer:'prefix-${x.key}',AdjectiveEndingsTrainer:'adjective:${x.key}',
 CaseTrainer:'case-${i}',NegationTrainer:'neg-${i}',DialogueCompletionTrainer:'dialogue-${i}',ImperativeTrainer:'imperative-${x.key}-${i}',PossessivesTrainer:'poss-${x.key}',
 PassiveVoiceTrainer:'passive-${i}',PrepositionsTrainer:'prep-${x.key}',TensesQuiz:'tenses-${x.key}',QuestionFormationTrainer:'questions-${x.key}',SubordinateClausesTrainer:'sub-clauses-${x.key}',
};

test('practice trainers share the lesson practice screen and keep their progress keys and mistake log',()=>{
 for(const [file,key] of Object.entries(PORTED)){
  const s=fs.readFileSync(`src/components/learn/${file}.tsx`,'utf8');
  assert.match(s,/import \{ ChoicePractice \} from "@\/components\/learn\/ChoicePractice";/,file);
  assert.ok(s.includes('`'+key+'`'),file+' keeps '+key);
  assert.match(s,/error=\{\{ question:/,file+' still logs mistakes');
  assert.doesNotMatch(s,/PracticeCard|PracticeButton/,file+' has no old screen left');
 }
 const c=fs.readFileSync('src/components/learn/ChoicePractice.tsx','utf8');
 assert.match(c,/className="camp-lesson-exercise camp-choice-practice"/,'the same glass surfaces as the lesson practice');
 assert.match(c,/shuffled\(items\)/,'new order every round');assert.match(c,/stableOrder\(base\.options/,'mixed answers');
 assert.match(c,/role="img" aria-label="blank"><span className="camp-choice-gap-mark" aria-hidden="true">___<\/span>/,'the gap keeps ___ in the text');
 assert.match(c,/camp-lesson-exercise-feedback" role="status"/);
});

test('typing trainers share the same glass practice card and keep their progress keys and mistake log',()=>{
 const {sameAnswer}=require('../src/components/learn/TypingPractice.tsx');
 assert.ok(sameAnswer('  They’re  ',"they're"));assert.ok(!sameAnswer('there',"they're"));
 const TYPED={PluralTrainer:'plural-${x.key}',NumbersTrainer:'num-${x.key}',ComparativeTrainer:'comp-${x.key}',Dictation:'dictation-${i}'};
 for(const [file,key] of Object.entries(TYPED)){
  const s=fs.readFileSync(`src/components/learn/${file}.tsx`,'utf8');
  assert.match(s,/import \{ TypingPractice \} from "@\/components\/learn\/TypingPractice";/,file);
  assert.ok(s.includes('`'+key+'`'),file+' keeps '+key);assert.match(s,/error=\{\{ question:/,file);assert.doesNotMatch(s,/PracticeCard|PracticeButton/,file);
 }
 const conj=fs.readFileSync('src/components/learn/ConjugationTrainer.tsx','utf8');
 assert.match(conj,/<TypingPractice /);assert.match(conj,/check=\{\(input,x\)=>matchesConjugation\(input,x\.answer\)\}/,'accepted contractions still count');
 assert.match(conj,/`conj-\$\{item\.verb\.infinitive\}-\$\{pronoun\}`/,'present-tense keys unchanged');
 const t=fs.readFileSync('src/components/learn/TypingPractice.tsx','utf8');
 assert.match(t,/className="camp-lesson-exercise camp-choice-practice camp-typing-practice"/);assert.match(t,/<span className="camp-lesson-exercise-eyebrow">Practice<\/span>/);
 const page=fs.readFileSync('src/app/practice/page.tsx','utf8');
 for(const id of ['memory-match','crossword','sprint','speed-match'])assert.ok(new RegExp(`"${id}": "`).test(page),id+' has the Practice heading');
});
