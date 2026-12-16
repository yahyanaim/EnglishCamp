"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { prompt: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { prompt: "play a ___", correct: "role", options: ["role", "game", "part", "show"], explanation: "play a role = take on a function or character" },
  { prompt: "make a ___", correct: "decision", options: ["decision", "decide", "choice", "mind"], explanation: "make a decision = choose after consideration" },
  { prompt: "take ___", correct: "care", options: ["care", "note", "time", "part"], explanation: "take care = be careful or look after someone" },
  { prompt: "take your ___", correct: "time", options: ["time", "turn", "chance", "seat"], explanation: "take your time = do something without rushing" },
  { prompt: "pay ___", correct: "attention", options: ["attention", "money", "respect", "visit"], explanation: "pay attention = focus / listen carefully" },
  { prompt: "make a ___", correct: "mistake", options: ["mistake", "wrong", "problem", "break"], explanation: "make a mistake = do something wrong" },
  { prompt: "have a ___", correct: "good time", options: ["good time", "fun", "great", "chance"], explanation: "have a good time = enjoy yourself" },
  { prompt: "do your ___", correct: "best", options: ["best", "work", "duty", "job"], explanation: "do your best = try as hard as you can" },
  { prompt: "take a ___", correct: "break", options: ["break", "rest", "stop", "pause"], explanation: "take a break = stop to rest for a short time" },
  { prompt: "catch a ___", correct: "cold", options: ["cold", "bus", "ball", "break"], explanation: "catch a cold = become sick with a cold" },
  { prompt: "save ___", correct: "money", options: ["money", "time", "energy", "space"], explanation: "save money = keep money for the future" },
  { prompt: "keep in ___", correct: "touch", options: ["touch", "mind", "line", "sight"], explanation: "keep in touch = stay in contact" },
  { prompt: "make ___", correct: "sense", options: ["sense", "meaning", "point", "use"], explanation: "make sense = be understandable or logical" },
  { prompt: "come to a ___", correct: "conclusion", options: ["conclusion", "stop", "start", "head"], explanation: "come to a conclusion = decide after thinking" },
  { prompt: "set a ___", correct: "goal", options: ["goal", "plan", "time", "date"], explanation: "set a goal = decide what you want to achieve" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.prompt, options: x.options, answer: x.correct, why: x.explanation });

/** Collocations: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function CollocationTrainer() {
  return <ChoicePractice title="Collocations" instruction="Choose the word that goes with it" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `colloc-${i}`} error={{ question: x => `Collocation: "${x.text}"`, source: "collocation", sourceId: i => `colloc-${i}` }} />;
}
