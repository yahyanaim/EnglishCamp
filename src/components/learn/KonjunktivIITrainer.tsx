"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

type Item = { prompt: string; correct: string; options: string[]; explanation: string };

const ITEMS: Item[] = [
  { prompt: "If I ___ rich, I would travel. (be)", correct: "were", options: ["were", "am", "was", "will be"], explanation: "Second conditional: 'If I were' (subjunctive 'were' for all persons)" },
  { prompt: "If it rains, I ___ home. (stay)", correct: "will stay", options: ["will stay", "stayed", "would stay", "stay"], explanation: "First conditional: if + present, will + infinitive" },
  { prompt: "I ___ a car if I had money. (buy)", correct: "would buy", options: ["would buy", "will buy", "bought", "buy"], explanation: "Second conditional: if + past, would + infinitive" },
  { prompt: "If I ___ you, I would say sorry. (be)", correct: "were", options: ["were", "am", "was", "would be"], explanation: "Second conditional: 'If I were' is used for unreal situations" },
  { prompt: "If she studies hard, she ___ the exam. (pass)", correct: "will pass", options: ["will pass", "would pass", "passed", "passes"], explanation: "First conditional: if + present, will + infinitive" },
  { prompt: "We ___ to the beach if it was sunny. (go)", correct: "would go", options: ["would go", "will go", "went", "go"], explanation: "Second conditional: if + past, would + infinitive" },
  { prompt: "If he had known, he ___ come. (would + come)", correct: "would have come", options: ["would have come", "would come", "will come", "came"], explanation: "Third conditional: if + had + past participle, would have + past participle" },
  { prompt: "If I had more time, I ___ more books. (read)", correct: "would read", options: ["would read", "will read", "read", "have read"], explanation: "Second conditional: imaginary situation in present/future" },
  { prompt: "If you heat ice, it ___ . (melt)", correct: "melts", options: ["melts", "melted", "would melt", "will melt"], explanation: "Zero conditional: general truth — if + present, present" },
  { prompt: "What ___ you do if you won the lottery?", correct: "would", options: ["would", "will", "did", "do"], explanation: "Second conditional question: 'What would you do if...?'" },
  { prompt: "If they arrive early, we ___ dinner together. (have)", correct: "will have", options: ["will have", "would have", "had", "have"], explanation: "First conditional: likely future situation" },
  { prompt: "If she had left earlier, she ___ the bus. (catch)", correct: "would have caught", options: ["would have caught", "would catch", "will catch", "caught"], explanation: "Third conditional: unreal situation in the past" },
  { prompt: "I ___ happy if you came. (be)", correct: "would be", options: ["would be", "will be", "am", "was"], explanation: "Second conditional: 'would be' + if + past" },
  { prompt: "If I ___ tired, I go to bed early. (be)", correct: "am", options: ["am", "was", "were", "would be"], explanation: "Zero conditional: habitual action" },
  { prompt: "If we had left now, we ___ late. (be)", correct: "would be", options: ["would be", "will be", "are", "were"], explanation: "Second conditional: present unreal situation" },
];

const toChoice = (x: (typeof ITEMS)[number]) => ({ text: x.prompt, options: x.options, answer: x.correct, why: x.explanation });

/** Conditionals: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function KonjunktivIITrainer() {
  return <ChoicePractice title="Conditionals" instruction="Choose the right form" items={ITEMS} toChoice={toChoice} count={12} xp={10}
    progressId={i => `konjunktiv2-${i}`} error={{ question: x => `Conditional: ${x.text}`, source: "conditional", sourceId: i => `conditional-${i}` }} />;
}
