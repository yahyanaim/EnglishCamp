"use client";

import { useMemo } from "react";
import { shuffled } from "@/lib/choiceOrder";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

interface ChallengeQ {
  type: "article" | "past" | "plural" | "preposition";
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

function generateQuestions(): ChallengeQ[] {
  const pool: ChallengeQ[] = [
    { type: "article", question: "___ apple", options: ["an", "a", "the a", "some"], correct: 0, explanation: "\"an\" before vowel sounds: an apple" },
    { type: "article", question: "___ book", options: ["a", "an", "the a", "some"], correct: 0, explanation: "\"a\" before consonant sounds: a book" },
    { type: "article", question: "___ honest person", options: ["an", "a", "the an", "some"], correct: 0, explanation: "\"an\" before silent h: an honest person" },
    { type: "article", question: "___ university", options: ["a", "an", "the a", "some"], correct: 0, explanation: "\"a\" before /juː/ sound: a university" },
    { type: "article", question: "___ hour", options: ["an", "a", "the an", "some"], correct: 0, explanation: "\"an\" before silent h: an hour" },
    { type: "article", question: "___ elephant", options: ["an", "a", "the an", "some"], correct: 0, explanation: "\"an\" before vowel sounds: an elephant" },
    { type: "past", question: "Yesterday I ___ to school. (go)", options: ["went", "goed", "gone", "goes"], correct: 0, explanation: "go → went (irregular past tense)" },
    { type: "past", question: "She ___ the book yesterday.", options: ["read", "readed", "reads", "reading"], correct: 0, explanation: "read → read (same spelling, different pronunciation)" },
    { type: "past", question: "They ___ at home. (be - past)", options: ["were", "was", "are", "been"], correct: 0, explanation: "are → were (plural past of be)" },
    { type: "past", question: "He ___ breakfast. (eat)", options: ["ate", "eated", "eats", "eating"], correct: 0, explanation: "eat → ate (irregular past)" },
    { type: "plural", question: "one cat → two ___", options: ["cats", "caties", "cates", "cat"], correct: 0, explanation: "Regular plural: add -s: cat → cats" },
    { type: "plural", question: "one child → two ___", options: ["children", "childs", "childes", "childrens"], correct: 0, explanation: "Irregular plural: child → children" },
    { type: "plural", question: "one woman → two ___", options: ["women", "womans", "womens", "woman"], correct: 0, explanation: "Irregular plural: woman → women" },
    { type: "plural", question: "one tooth → two ___", options: ["teeth", "tooths", "teeths", "toothen"], correct: 0, explanation: "Irregular plural: tooth → teeth" },
    { type: "plural", question: "one foot → two ___", options: ["feet", "foots", "feets", "footes"], correct: 0, explanation: "Irregular plural: foot → feet" },
    { type: "preposition", question: "I'm interested ___ art.", options: ["in", "on", "at", "for"], correct: 0, explanation: "interested in + noun/gerund" },
    { type: "preposition", question: "She's good ___ math.", options: ["at", "in", "on", "with"], correct: 0, explanation: "good at + skill/subject" },
    { type: "preposition", question: "He's afraid ___ spiders.", options: ["of", "from", "about", "with"], correct: 0, explanation: "afraid of + noun" },
    { type: "preposition", question: "I'll see you ___ Monday.", options: ["on", "in", "at", "for"], correct: 0, explanation: "on + day of the week" },
    { type: "preposition", question: "The meeting is ___ 3 pm.", options: ["at", "in", "on", "by"], correct: 0, explanation: "at + specific time" },
  ];
  return shuffled(pool).map((q) => { const options = shuffled(q.options); return { ...q, options, correct: options.indexOf(q.options[q.correct]) }; });
}

const DURATION = 60;

/** Timed challenge: the shared liquid-glass practice card with a 60-second clock. */
export function TimedChallenge() {
  const items = useMemo(() => generateQuestions(), []);
  return <ChoicePractice title="Timed challenge" heading="Answer before the time runs out" items={items} count={items.length} xp={5} timeLimit={DURATION}
    toChoice={q => ({ text: q.question, options: q.options, answer: q.options[q.correct], why: q.explanation, key: q.question })}
    progressId={i => `timed-${i}`}
    error={{ question: item => item.text, source: "exercise", sourceId: i => `timed-${i}` }} />;
}
