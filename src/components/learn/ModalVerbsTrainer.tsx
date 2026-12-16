"use client";
import { TypingPractice } from "@/components/learn/TypingPractice";
import { MODAL_PRACTICE } from "@/data/practice-audit-corrections";
import { modalAnswers } from "@/lib/practiceQuestions";

type ModalEntry = { verb: string; en: string; sentence: string; answer: string; accepted?: string[] };

const MODALS: ModalEntry[] = MODAL_PRACTICE;

function getModalTip(verb: string, answer: string): { tip: string; suggest: string } {
  const v = verb.toLowerCase();
  if (v === "can") return { tip: "'can' (ability): I can, you can, he/she/it can, we can, they can. It never changes form — no he/she/it -s!", suggest: "Practice 'can' with the Modal Verbs trainer in Practice Hub." };
  if (v === "must") return { tip: "'must' (obligation): I must, you must, he/she must, we must, they must. Never changes form. Expresses strong necessity.", suggest: "Review 'must' in the Modal Verbs lesson." };
  if (v === "may") return { tip: "'may' (permission/possibility): I may, you may, he/she may, we may, they may. Used for polite requests and possibility.", suggest: "Practice 'may' with modal verb exercises in Practice Hub." };
  if (v === "should") return { tip: "'should' (advice): I should, you should, he/she should, we should, they should. Never changes form. Used for giving advice.", suggest: "Review 'should' in the Modal Verbs lesson." };
  if (v === "will") return { tip: "'will' (future): I will, you will, he/she will, we will, they will. Never changes form. Used for future tense and promises.", suggest: "Practice 'will' with the Future Tense trainer." };
  if (v === "would") return { tip: "'would' (polite/conditional): I would, you would, he/she would, we would, they would. Used for polite requests: 'Would you like...?'", suggest: "Review 'would' in the Modal Verbs lesson." };
  return { tip: `Modal verbs are followed by the base form of the main verb: "I can speak English." No 'to' after modals!`, suggest: "Review all modal verbs (can, must, may, should, will, would) in the Modal Verbs lesson." };
}

/** Modal verbs: the shared liquid-glass practice card (typing). Accepted alternatives (e.g. may, can, could) all count. */
export function ModalVerbsTrainer() {
  const byKey = new Map(MODALS.map(m => [m.sentence, m]));
  return <TypingPractice title="Modal verbs" heading="Write the missing modal verb" items={MODALS} count={10} xp={5} label="Your modal verb"
    toTyping={x => ({ text: x.sentence.replace("____", "___"), detail: x.en, answer: x.answer, why: getModalTip(x.verb, x.answer).tip, key: x.sentence })}
    check={(input, item) => { const entry = byKey.get(item.key ?? ""); return entry ? modalAnswers(entry).includes(input.trim().toLowerCase().replace(/\s+/g, " ")) : input.trim().toLowerCase() === item.answer.toLowerCase(); }}
    progressId={i => `modal-${i}`}
    error={{ question: item => `Modal verb: "${item.text}"`, source: "exercise", sourceId: i => `modal-${i}` }} />;
}
