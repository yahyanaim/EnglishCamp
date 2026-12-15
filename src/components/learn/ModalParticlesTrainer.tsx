"use client";
import { drawQuestions } from "@/lib/choiceOrder";
import { LearningArt } from "@/components/brand/LearningArt";
import { PracticeCard, PracticeButton } from "@/components/ui/PracticeSurface";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useProgress } from "@/store/useProgress";
import { useErrors } from "@/store/useErrors";
import { playCorrect, playWrong } from "@/lib/audio";

type Item = { sentence: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { sentence: "That's enough about my holiday. ___ , back to your question: how was your week?", correct: "Anyway", options: ["Anyway", "Honestly", "Obviously", "Basically"], explanation: "'Anyway' returns the conversation to the main topic." },
  { sentence: "A: Do you like the new design? B: ___ … I'm not sure. Can I think about it?", correct: "Well", options: ["Well", "Obviously", "Anyway", "Basically"], explanation: "'Well' gives you time to think and softens an unsure answer." },
  { sentence: "A: You're from Paris, right? B: ___ , I'm from Lyon. I just work in Paris.", correct: "Actually", options: ["Actually", "Obviously", "Anyway", "Basically"], explanation: "'Actually' politely corrects what the other person thinks." },
  { sentence: "I'm not going to lie to you. ___ , I didn't enjoy the film.", correct: "Honestly", options: ["Honestly", "Anyway", "Meanwhile", "Otherwise"], explanation: "'Honestly' shows you are giving your sincere opinion." },
  { sentence: "It's raining and we have no umbrella. ___ , shall we take a taxi?", correct: "So", options: ["So", "Honestly", "Meanwhile", "Otherwise"], explanation: "'So' introduces a suggestion that follows from the situation." },
  { sentence: "The rules are long, but ___ , you just need to arrive on time and be polite.", correct: "basically", options: ["basically", "otherwise", "meanwhile", "instead"], explanation: "'Basically' gives the simple main idea." },
  { sentence: "He has a cast on his arm, so he ___ can't play tennis this week.", correct: "obviously", options: ["obviously", "anyway", "meanwhile", "otherwise"], explanation: "'Obviously' means anyone can see this is true." },
  { sentence: "A: Sorry I'm late! B: ___ , you're here now. Let's start.", correct: "Anyway", options: ["Anyway", "Obviously", "Honestly", "Basically"], explanation: "'Anyway' means 'it doesn't matter, let's move on'." },
  { sentence: "I didn't study at all, ___ I failed the test.", correct: "so", options: ["so", "but", "although", "unless"], explanation: "'So' introduces a result." },
  { sentence: "A: Can you explain the plan in one sentence? B: ___ , we sell the old car and buy a bike.", correct: "Basically", options: ["Basically", "Honestly", "Anyway", "Meanwhile"], explanation: "'Basically' introduces a short, simple summary." },
  { sentence: "Everyone thinks he's rude, but he's ___ very kind when you know him.", correct: "actually", options: ["actually", "obviously", "anyway", "basically"], explanation: "'Actually' shows the truth is different from what people expect." },
  { sentence: "A: What do you ___ want to do tonight? Tell me the truth.", correct: "honestly", options: ["honestly", "anyway", "obviously", "meanwhile"], explanation: "'Honestly' asks for a sincere answer." },
  { sentence: "That's everything on the agenda. ___ , let's finish here and meet again on Monday.", correct: "So", options: ["So", "Honestly", "Obviously", "Meanwhile"], explanation: "'So' signals a conclusion and what happens next." },
  { sentence: "A: When are you free? B: ___ … let me think. Maybe Tuesday?", correct: "Well", options: ["Well", "Obviously", "Basically", "Anyway"], explanation: "'Well' is a pause while you think." },
  { sentence: "A: I thought you hated coffee. B: I ___ love it now. I drink three cups a day!", correct: "actually", options: ["actually", "obviously", "anyway", "basically"], explanation: "'Actually' corrects what the other person believed." },
];

export function ModalParticlesTrainer() {
  const { completeExercise } = useProgress();
  const { addError } = useErrors();
  const [pool, setPool] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => { setPool(drawQuestions(ITEMS, 12)); }, []);

  const current = pool[index];
  if (!current && !done) return null;

  function handleSelect(opt: string) {
    if (selected || !current) return;
    setSelected(opt);
    setTotal((t) => t + 1);
    if (opt === current.correct) { setScore((s) => s + 1); playCorrect(); completeExercise(`modalpart-${index}`, 10); }
    else { playWrong(); addError({ question: `Discourse marker: "${current.sentence}"`, userAnswer: opt, correctAnswer: current.correct, explanation: current.explanation, source: "discourse", sourceId: `discourse-${index}` }); }
  }

  function handleNext() {
    if (!current) return;
    if (index + 1 >= pool.length) { setDone(true); return; }
    setIndex((i) => i + 1); setSelected(null);
  }

  function handleRestart() {
    setPool(drawQuestions(ITEMS, 12));
    setIndex(0); setSelected(null); setScore(0); setTotal(0); setDone(false);
  }

  if (done) {
    const pct = total > 0 ? Math.round((score / total) * 100) : 0;
    return (
      <div data-practice-surface="result" className="practice-card text-center">
        <LearningArt name="trophy" size={30} className="camp-result-art"/>
        <h3 className="text-xl font-display font-extrabold text-[var(--color-text-primary)] mb-1">Discourse Markers Complete!</h3>
        <p className="text-lg font-display font-extrabold text-[var(--color-text-link)] mb-1">{score}/{total} correct ({pct}%)</p>
        <p className="text-sm text-[var(--color-text-secondary)] mb-6">{pct >= 80 ? "Excellent particle skills (B2 level)!" : "Keep practicing!"}</p>
        <PracticeButton onClick={handleRestart} className="text-sm font-medium bg-[var(--color-primary-subtle)] text-[var(--color-text-link)] border border-[var(--color-primary)] px-5 py-2 rounded-[var(--radius-lg)] hover:bg-[var(--color-primary)] transition-all">Play Again <LearningArt name="🔄" size={16} /></PracticeButton>
      </div>
    );
  }

  return (
    <PracticeCard data-practice-surface="question" className="bg-[var(--color-surface)] rounded-[var(--radius-lg)] border border-[var(--color-border-default)] p-6 shadow-sm" style={{ boxShadow: "0 3px 0 var(--color-border-default)" }}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-lime-600 uppercase tracking-wider">Discourse Markers</span>
        <span className="text-xs text-[var(--color-text-secondary)]">{index + 1}/{pool.length}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={index} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="text-center mb-5">
          <p className="text-sm text-[var(--color-text-secondary)] mb-2">Choose the correct discourse marker</p>
          <div className="bg-[var(--color-surface-alt)] rounded-[var(--radius-md)] p-4 border border-[var(--color-border-default)]">
            <p className="text-lg font-display font-extrabold text-[var(--color-text-primary)]">{current.sentence}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex flex-wrap justify-center gap-3 mb-4">
        {current.options.map((opt) => {
          const displayOpt = opt.charAt(0).toUpperCase() + opt.slice(1);
          let style = "bg-[var(--color-surface-alt)] border-[var(--color-border-default)] text-[var(--color-text-primary)] hover:bg-lime-50 hover:border-lime-300 hover:text-lime-700";
          if (selected) {
            if (opt === current.correct) style = "bg-[var(--color-success-bg)] text-[var(--color-text-success)] border-[var(--color-success)] ring-2 ring-[var(--color-success)]";
            else if (opt === selected) style = "bg-[var(--color-error-bg)] text-[var(--color-text-error)] border-[var(--color-error)]";
            else style = "opacity-40";
          }
          return (
            <PracticeButton key={opt} onClick={() => handleSelect(opt)} disabled={!!selected} className={`px-5 py-2.5 text-sm font-bold rounded-[var(--radius-lg)] border transition-all duration-200 ${style}`}>
              {displayOpt}
            </PracticeButton>
          );
        })}
      </div>

      {selected && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center">
          <p className={`text-sm font-medium mb-1 ${selected === current.correct ? "text-[var(--color-text-success)]" : "text-[var(--color-text-error)]"}`}>
            {selected === current.correct ? "✓ Correct! +10 XP" : `✗ Correct: ${current.correct}`}
          </p>
          <p className="text-xs text-[var(--color-text-secondary)] mb-3">{current.explanation}</p>
          <PracticeButton onClick={handleNext} className="text-sm font-medium bg-[var(--color-primary-subtle)] text-[var(--color-text-link)] border border-[var(--color-primary)] px-5 py-2 rounded-[var(--radius-lg)] hover:bg-[var(--color-primary)] transition-all">
            {index + 1 >= pool.length ? "See Results" : "Next →"}
          </PracticeButton>
        </motion.div>
      )}

      <div className="flex justify-center gap-1 mt-4">
        {pool.map((_, i) => (
          <div key={i} className={`w-2 h-2 rounded-[var(--radius-pill)] ${i < index ? "bg-lime-300" : i === index ? "bg-lime-500" : "bg-[var(--color-border-default)]"}`} />
        ))}
      </div>
    </PracticeCard>
  );
}
