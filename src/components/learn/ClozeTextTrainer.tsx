"use client";
import { stableOrder } from "@/lib/choiceOrder";
import { SelectField } from "@/components/ui/shadcn/select-field";
import { useState } from "react";
import { useProgress } from "@/store/useProgress";
import { useErrors } from "@/store/useErrors";
import { playCorrect, playWrong } from "@/lib/audio";
import { CLOZE_PASSAGES as ITEMS, type ClozeItem } from "@/data/cloze-passages";
import { PracticeShell } from "@/components/learn/PracticeShell";

function getClozeTip(blank: ClozeItem["blanks"][0]): { tip: string; suggest: string } {
  const a = blank.answer.toLowerCase();
  if (a.includes("have") || a.includes("has")) return { tip: "Present Perfect = have/has + past participle. Regular: add -ed. Irregular: change form (go → gone, eat → eaten).", suggest: "Practice with the Present Perfect tense lesson." };
  if (a.includes("was") || a.includes("were")) return { tip: "Simple Past of 'to be': I/he/she/it was, you/we/they were. Used for past states and descriptions.", suggest: "Review the Simple Past of 'to be' in the conjugation trainer." };
  if (a.includes("went") || a.includes("ate") || a.includes("saw") || a.includes("took")) return { tip: "Irregular past tense verbs don't follow the -ed pattern. Memorize common irregulars: go→went, eat→ate, see→saw, take→took.", suggest: "Practice irregular verbs with the Past Tense trainer in Practice Hub." };
  if (a.includes("ing")) return { tip: "Present Continuous = am/is/are + verb-ing. Use for actions happening now or temporary situations.", suggest: "Review the Present Continuous tense lesson." };
  if (a.includes("will")) return { tip: "Future with 'will': use for spontaneous decisions, promises, and predictions. Structure: will + base verb.", suggest: "Practice Future tense in the Tenses lesson." };
  if (a.includes("to ")) return { tip: "Infinitives with 'to': use after certain verbs (want, need, hope, plan) and adjectives (easy, difficult, important).", suggest: "Review the Infinitive usage lesson." };
  if (a.endsWith("s") && !a.endsWith("ing")) return { tip: "Simple Present: he/she/it takes -s. I/you/we/they take the base form. Use for habits, facts, and routines.", suggest: "Review Simple Present conjugation." };
  return { tip: `"${blank.answer}" fits here based on the context. Pay attention to subject-verb agreement and tense.`, suggest: "Try more Cloze Text exercises and review the grammar lesson for this topic." };
}


const ROUND = 5;
const newPool = () => [...ITEMS].sort(() => Math.random() - 0.5).slice(0, ROUND);

/** Cloze texts: a short passage with several gaps, in the shared liquid-glass practice card. */
export function ClozeTextTrainer() {
  const { completeExercise } = useProgress();
  const { addError } = useErrors();
  const [pool, setPool] = useState(newPool);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [roundScore, setRoundScore] = useState(0);
  const [done, setDone] = useState(false);
  const current = pool[index];
  if (!current && !done) return null;
  const totalGaps = pool.reduce((n, item) => n + item.blanks.length, 0);

  function handleSelect(blankIndex: number, value: string) {
    if (showResults) return;
    setAnswers((a) => ({ ...a, [blankIndex]: value }));
  }
  function handleCheck() {
    let correct = 0;
    for (const b of current.blanks) {
      if (answers[b.index] === b.answer) correct++;
      else addError({ question: `Cloze: "${current.title}" word ${b.index + 1}`, userAnswer: answers[b.index] || "", correctAnswer: b.answer, explanation: `The correct word was "${b.answer}"`, source: "cloze", sourceId: `cloze-${index}-${b.index}` });
    }
    setRoundScore(correct); setScore(s => s + correct);
    if (correct === current.blanks.length) { playCorrect(); completeExercise(`cloze-${index}`, 10 * correct); } else playWrong();
    setShowResults(true);
  }
  function handleNext() {
    if (index + 1 >= pool.length) { setDone(true); return; }
    setIndex(i => i + 1); setAnswers({}); setShowResults(false);
  }
  function handleRestart() { setPool(newPool()); setIndex(0); setAnswers({}); setShowResults(false); setScore(0); setDone(false); }

  if (done) return <PracticeShell title="Cloze texts" heading="Fill the gaps in the text" result={{ score: `${score} / ${totalGaps}`, message: score === totalGaps ? "All gaps correct. Well done!" : "Read the tips again, then try new texts.", again: handleRestart, againLabel: "Try new texts" }} />;

  const allFilled = current.blanks.every(b => answers[b.index]);
  const wrong = showResults ? current.blanks.filter(b => answers[b.index] !== b.answer) : [];
  return <PracticeShell title="Cloze texts" heading="Fill the gaps in the text" progress={{ at: index, total: pool.length }}>
    <p className="camp-cloze-title"><strong>{current.title}</strong> <span>{current.en}</span></p>
    <div className="camp-lesson-exercise-sentence camp-cloze-text">
      {current.text.map((word, i) => {
        const blank = current.blanks.find(b => b.index === i);
        if (!blank) return word ? <span key={i}>{word} </span> : null;
        const gapNumber = current.blanks.indexOf(blank) + 1;
        return <span key={i} className="camp-cloze-gap" data-state={showResults ? (answers[blank.index] === blank.answer ? "right" : "wrong") : undefined}>
          <SelectField aria-label={`Gap ${gapNumber}`} value={answers[blank.index] || ""} onValueChange={value => handleSelect(blank.index, value)}>
                      <option value="" disabled>___</option>
                      {stableOrder(blank.options, `${current.title}:${blank.index}`).map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
          </SelectField>{" "}
        </span>;
      })}
    </div>
    <div className="camp-lesson-exercise-feedback" role="status">{showResults && <>
      <strong>{roundScore === current.blanks.length ? "Correct." : `${roundScore} / ${current.blanks.length} correct.`}</strong>
      {wrong.map(b => <span key={b.index} className="camp-cloze-fix"> Gap {current.blanks.indexOf(b) + 1}: “{b.answer}”. {getClozeTip(b).tip}</span>)}
    </>}</div>
    {showResults
      ? <button type="button" className="camp-lesson-exercise-next" onClick={handleNext}>{index + 1 >= pool.length ? "See my score" : "Next text"}</button>
      : <button type="button" className="camp-lesson-exercise-next" onClick={handleCheck} disabled={!allFilled}>Check</button>}
  </PracticeShell>;
}
