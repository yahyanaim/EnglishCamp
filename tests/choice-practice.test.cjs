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
  assert.match(s,/import \{ TypingPractice(?:, sameAnswer)? \} from "@\/components\/learn\/TypingPractice";/,file);
  assert.ok(s.includes('`'+key+'`'),file+' keeps '+key);assert.match(s,/error=\{\{ question:/,file);assert.doesNotMatch(s,/PracticeCard|PracticeButton/,file);
 }
 const conj=fs.readFileSync('src/components/learn/ConjugationTrainer.tsx','utf8');
 assert.match(conj,/<TypingPractice /);assert.match(conj,/check=\{\(input,x\)=>matchesConjugation\(input,x\.answer\)\}/,'accepted contractions still count');
 assert.match(conj,/`conj-\$\{item\.verb\.infinitive\}-\$\{pronoun\}`/,'present-tense keys unchanged');
 const t=fs.readFileSync('src/components/learn/TypingPractice.tsx','utf8');
 assert.match(t,/className="camp-lesson-exercise camp-choice-practice camp-typing-practice"/);assert.match(t,/<span className="camp-lesson-exercise-eyebrow">Practice<\/span>/);
 const page=fs.readFileSync('src/app/practice/page.tsx','utf8');
 for(const id of ['memory-match','crossword','speed-match','hangman','word-search','verb-puzzle','idiom-match','flashcard-race'])assert.ok(new RegExp(`"${id}": "`).test(page),id+' has the Practice heading');
});

test('answers that were accepted before the new screen are still accepted',()=>{
 const {relativeAnswers,questionWordAnswers,phrasalParticles}=require('../src/lib/practiceQuestions.ts');
 assert.deepEqual(relativeAnswers({blank:'which',sentence:'The city ___ I visited.',options:['which','that','who','whose']}),['which','that']);
 assert.deepEqual(questionWordAnswers({correct:'Who',question:'___ did you see?'}),['Who','Whom']);
 assert.deepEqual(phrasalParticles({verb:'fill in',particle:'in'}),['in','out']);
 for(const [file,fn] of [['RelativeClausesTrainer','relativeAnswers'],['FragewörterTrainer','questionWordAnswers'],['SeparableVerbsTrainer','phrasalParticles']])
  assert.match(fs.readFileSync(`src/components/learn/${file}.tsx`,'utf8'),new RegExp(`accept: ${fn}\\(x\\)`),file);
 const c=fs.readFileSync('src/components/learn/ChoicePractice.tsx','utf8');
 assert.match(c,/const ok = item \? \(item\.accept\?\.length \? item\.accept : \[item\.answer\]\) : \[\];/);assert.match(c,/if \(ok\.includes\(option\)\)/);
 assert.match(fs.readFileSync('src/components/learn/CaseTrainer.tsx','utf8'),/listen: x\.sentence\.replace\("___", x\.word\)/,'Case: hear the completed sentence');
});

test('audit fixes: older lessons get their practice link, dark tints win, superlatives accept "the"',()=>{
 const ref=fs.readFileSync('src/components/learn/GrammarReference.tsx','utf8');
 assert.match(ref,/content:<>\{section\.content\}<GrammarPracticeLink lessonId=\{section\.id\}\/><\/>/,'older built-in lessons show Practise it');
 assert.doesNotMatch(ref.slice(ref.indexOf('const LEGACY_SECTIONS'),ref.indexOf('export const SECTIONS')),/<h4/,'no h1 → h4 jump in older lessons');
 const link=fs.readFileSync('src/components/learn/GrammarPracticeLink.tsx','utf8');assert.match(link,/set && approved\(set\)/);assert.match(link,/GRAMMAR_PRACTICE\[lessonId\]/);
 const glass=fs.readFileSync('src/components/layout/liquid-glass.css','utf8');
 assert.match(glass,/\.dark \.camp-frame main\.camp-content :is\(\n  \.camp-soft-callout, \.camp-grammar-note, \.camp-grammar-formation, \.camp-cheat-examples/,'dark tint uses the same selector as the light tint');
 assert.match(fs.readFileSync('src/components/learn/ComparativeTrainer.tsx','utf8'),/sameAnswer\(input\.replace\(\/\^\\s\*the\\s\+\/i, ""\), x\.answer\)/);
});

test('the 26 older practice screens use the shared liquid-glass practice card',()=>{
 const SHARED=/from "(@\/components\/learn\/|\.\/)(ChoicePractice|TypingPractice|PracticeShell|TranslationPractice)"/;
 const FILES=['VerbExplorer','SentenceBuilder','ModalVerbsTrainer','ClozeTextTrainer','ReadingComprehension','ErrorReview','BriefeSchreiben','Korrekturlesen','LandeskundeQuiz','RedemittelPraxis','ArtikelMeister','SatzUebersetzer','ThemenVokabeln','RewendungenUebersetzer','KollokationenUebersetzer','DialogeUebersetzer','ModalpartikelUebersetzer','NVVUebersetzer','VerbPrepUebersetzer','DaKompositaUebersetzer','SatzmusterUebersetzer','WortpaareQuiz','VergleicheUebersetzer','FalseFriendsUebersetzer','FragenUebersetzer','PraeteritumUebersetzer','TranslationPractice'];
 for(const f of FILES){const s=fs.readFileSync(`src/components/learn/${f}.tsx`,'utf8');assert.match(s,SHARED,f);assert.doesNotMatch(s,/PracticeCard|framer-motion/,f+' still uses the old card');}
 // Progress keys kept where earlier rounds saved XP.
 assert.match(fs.readFileSync('src/components/learn/ModalVerbsTrainer.tsx','utf8'),/progressId=\{i => `modal-\$\{i\}`\}/);
 assert.match(fs.readFileSync('src/components/learn/Korrekturlesen.tsx','utf8'),/`korrektur-\$\{item\.key\}`/);
 assert.match(fs.readFileSync('src/components/learn/ReadingComprehension.tsx','utf8'),/`reading-\$\{index\}-\$\{qIndex\}`/);
 assert.match(fs.readFileSync('src/components/learn/ClozeTextTrainer.tsx','utf8'),/`cloze-\$\{index\}`/);
 // Arabic prompts and answers read right to left.
 assert.match(fs.readFileSync('src/components/learn/ChoicePractice.tsx','utf8'),/lang: "ar", dir: "rtl"/);
});

test('games sit inside the same glass practice card; quiz-like games use the question card',()=>{
 const page=fs.readFileSync('src/app/practice/page.tsx','utf8');
 assert.match(page,/<section className="camp-lesson-exercise camp-game-practice"/,'the game is inside the practice card');
 assert.match(page,/<div className="camp-game-body"><Component \/><\/div>/);
 for(const id of ['sprint','buchstabensalat','konjunktionen','timed-challenge'])assert.doesNotMatch(page,new RegExp(`"${id}": "`),id+' is a question card, not a game');
 for(const f of ['Sprint','TimedChallenge'])assert.match(fs.readFileSync(`src/components/learn/${f}.tsx`,'utf8'),/<ChoicePractice[^>]*timeLimit=\{DURATION\}/,f+' keeps its 60-second clock');
 assert.match(fs.readFileSync('src/components/learn/KonjunktionenChallenge.tsx','utf8'),/<ChoicePractice /);
 assert.match(fs.readFileSync('src/components/learn/Buchstabensalat.tsx','utf8'),/<TypingPractice /);
 assert.match(fs.readFileSync('src/components/learn/TimedChallenge.tsx','utf8'),/progressId=\{i => `timed-\$\{i\}`\}/,'earlier progress keys kept');
});
