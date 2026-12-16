require('./register.cjs');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');

// Trainers on the shared liquid-glass practice screen, with the progress key each one has always used.
const PORTED={
 CollocationTrainer:'colloc-${i}',CompoundNounTrainer:'compound-${i}',DoubleInfinitiveTrainer:'doubleinf-${i}',FalseFriendsTrainer:'falsefriend-${i}',
 'FragewörterTrainer':'frage-${i}',FutureTenseTrainer:'future-${i}',GenitiveTrainer:'genitive-${i}',IdiomsTrainer:'idiom-${i}',InfinitivMitZuTrainer:'infinitiv-${i}',
 KonjunktivIITrainer:'konjunktiv2-${i}',ModalParticlesTrainer:'modalpart-${i}',PrepositionalContractionsTrainer:'prepcontr-${i}',RelativeClausesTrainer:'relative-${i}',
 SpellingTrainer:'spelling-${i}',SynonymTrainer:'synonym-${i}',WeakNounsTrainer:'weak-${x.key}-${i}',WordFormationTrainer:'wordform-${i}',WordOrderTrainer:'wo-${i}',
 NarrativePastTrainer:'narrative-past-${x.key}',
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
