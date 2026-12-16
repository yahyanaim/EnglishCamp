"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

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

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.sentence, options: x.options, answer: x.correct, why: x.explanation });

/** Discourse markers: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function ModalParticlesTrainer() {
  return <ChoicePractice title="Discourse markers" instruction="Choose the marker that fits" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `modalpart-${i}`} error={{ question: x => `Discourse marker: "${x.text}"`, source: "discourse", sourceId: i => `discourse-${i}` }} />;
}
