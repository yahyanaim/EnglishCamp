"use client";
import { useState } from "react";
import { stableOrder } from "@/lib/choiceOrder";
import { useProgress } from "@/store/useProgress";
import { useErrors } from "@/store/useErrors";
import { playCorrect, playWrong } from "@/lib/audio";
import { SpeakerButton } from "@/components/ui/SpeakerButton";
import { PracticeShell } from "@/components/learn/PracticeShell";

type TextEntry = { text: string; translation: string; ar?: string; questions: { q: string; options: string[]; correct: number }[] };

const TEXTS: TextEntry[] = [
  { text: "Hello! My name is Sara and I am from London. I am 24 years old and I study English literature at the university. In my free time I like to read books and watch movies. On weekends I often meet my friends at the park.", translation: "Sara introduces herself and talks about her studies and hobbies.", questions: [
    { q: "Where is Sara from?", options: ["Paris", "New York", "London", "Cairo"], correct: 2 },
    { q: "What does Sara study?", options: ["Medicine", "English literature", "Engineering", "History"], correct: 1 },
    { q: "What does Sara do in her free time?", options: ["Watches TV", "Reads and watches movies", "Cooks", "Plays football"], correct: 1 },
  ]},
  { text: "Yesterday the weather was very nice. The sun was shining and it was warm. I went to the park and had a picnic with my family. Many people were also in the park. Some children played football, and others walked their dogs.", translation: "A description of a nice day at the park.", questions: [
    { q: "How was the weather yesterday?", options: ["Bad", "Nice and warm", "Cold and rainy", "Windy"], correct: 1 },
    { q: "What did the family do in the park?", options: ["Played football", "Had a picnic", "Walked dogs", "Read books"], correct: 1 },
    { q: "What did the children do in the park?", options: ["Slept", "Played football", "Worked", "Swam"], correct: 1 },
  ]},
  { text: "My favorite food is pizza. I like pizza with cheese, tomatoes and mushrooms. Sometimes I also eat pasta with meat sauce. For breakfast I always drink tea and eat bread with butter. I also like to eat fruit like apples and bananas.", translation: "A person describes their favorite foods.", questions: [
    { q: "What is the person's favorite food?", options: ["Pasta", "Salad", "Pizza", "Fish"], correct: 2 },
    { q: "What does the person drink for breakfast?", options: ["Coffee", "Milk", "Tea", "Juice"], correct: 2 },
    { q: "What fruit does the person like?", options: ["Oranges", "Apples and bananas", "Grapes", "Strawberries"], correct: 1 },
  ]},
  { text: "I want to travel to England next year. I want to visit London, Manchester and Oxford. In London I want to see the Big Ben and the London Eye. I will stay for two weeks and hope to speak lots of English. I also want to try English food.", translation: "Plans to travel to England.", questions: [
    { q: "When does the person want to travel?", options: ["This year", "Next year", "Last year", "In two years"], correct: 1 },
    { q: "What does the person want to see in London?", options: ["The Eiffel Tower", "Big Ben and the London Eye", "The Colosseum", "The Statue of Liberty"], correct: 1 },
    { q: "How long will the person stay?", options: ["One week", "Two weeks", "Three weeks", "One month"], correct: 1 },
  ]},
  { text: "The United Kingdom is an island country in Europe. It has four parts: England, Scotland, Wales and Northern Ireland. The capital city is London. The UK is famous for its history, its royal family and its music. The official language is English. About 67 million people live there.", translation: "Facts about the United Kingdom.", questions: [
    { q: "How many parts does the UK have?", options: ["Two", "Three", "Four", "Five"], correct: 2 },
    { q: "What is the capital of the UK?", options: ["Manchester", "Liverpool", "London", "Edinburgh"], correct: 2 },
    { q: "What is the UK famous for?", options: ["History, royal family, music", "Fashion, cheese, wine", "Technology, films, sports", "Food, books, theatre"], correct: 0 },
  ]},
];

const TOTAL = TEXTS.reduce((n, t) => n + t.questions.length, 0);

/** Short reading texts with questions, in the shared liquid-glass practice card. */
export function ReadingComprehension() {
  const { completeExercise } = useProgress();
  const { addError } = useErrors();
  const [index, setIndex] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const text = TEXTS[index];
  if (!text) return null;
  const question = text.questions[qIndex];
  const at = TEXTS.slice(0, index).reduce((n, t) => n + t.questions.length, 0) + qIndex;
  const order = stableOrder(question.options.map((_, i) => i), `${index}:${question.q}`);

  function choose(choice: number) {
    if (picked !== null) return;
    setPicked(choice);
    if (choice === question.correct) { setScore(s => s + 1); completeExercise(`reading-${index}-${qIndex}`, 10); playCorrect(); }
    else { playWrong(); addError({ question: question.q, userAnswer: question.options[choice], correctAnswer: question.options[question.correct], explanation: `Based on the text about "${text.text.slice(0, 40)}..."`, source: "exercise", sourceId: `reading-${index}-${qIndex}` }); }
  }
  function next() {
    if (qIndex + 1 >= text.questions.length) {
      if (index + 1 >= TEXTS.length) { setDone(true); return; }
      setIndex(i => i + 1); setQIndex(0); setShowTranslation(false);
    } else setQIndex(i => i + 1);
    setPicked(null);
  }
  const restart = () => { setDone(false); setScore(0); setIndex(0); setQIndex(0); setPicked(null); setShowTranslation(false); };

  if (done) return <PracticeShell title="Reading" heading="Read the text and answer" result={{ score: `${score} / ${TOTAL}`, message: score === TOTAL ? "All correct. Well done!" : "Read the texts again, then try once more.", again: restart, againLabel: "Read again" }} />;

  const right = picked === question.correct;
  return <PracticeShell title="Reading" heading="Read the text and answer" progress={{ at, total: TOTAL }}>
    <div className="camp-reading-passage">
      <p>{text.text}</p>
      <div className="camp-reading-tools">
        <SpeakerButton text={text.text} />
        <button type="button" className="camp-reading-toggle" aria-expanded={showTranslation} onClick={() => setShowTranslation(v => !v)}>{showTranslation ? "Hide translation" : "Show translation"}</button>
      </div>
      {showTranslation && <div className="camp-reading-translation">
        {text.translation !== text.text && <p>{text.translation}</p>}
        {text.ar && <p className="font-arabic" lang="ar" dir="rtl">{text.ar}</p>}
      </div>}
    </div>
    <p className="camp-reading-question">{question.q}</p>
    <div className="camp-lesson-exercise-options" role="group" aria-label="Choose the answer" data-long={question.options.some(o => o.length > 18) ? "" : undefined}>
      {order.map(i => <button key={i} type="button" aria-pressed={picked === i} disabled={picked !== null}
        data-state={picked === null ? undefined : i === question.correct ? "right" : i === picked ? "wrong" : "other"} onClick={() => choose(i)}>{question.options[i]}</button>)}
    </div>
    <div className="camp-lesson-exercise-feedback" role="status">{picked !== null && <strong>{right ? "Correct." : `Not quite. The answer is “${question.options[question.correct]}”.`}</strong>}</div>
    {picked !== null && <button type="button" className="camp-lesson-exercise-next" onClick={next}>{at + 1 >= TOTAL ? "See my score" : "Next question"}</button>}
  </PracticeShell>;
}
