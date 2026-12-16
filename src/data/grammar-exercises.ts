/**
 * Short exercises inside a grammar lesson (spec section 4, phase 5). Each one practises the lesson's own rule:
 * the affirmative, the negative and questions with short answers, in everyday sentences. A learner answers six
 * questions drawn from the set and sees why each answer is right. New sets wait for the owner's approval
 * (`review: true`) and show in Admin › Content as grammar items.
 */
import { shuffled } from "@/lib/choiceOrder";

export type GrammarExerciseItem = {
  /** The sentence with ___ where the answer goes. */
  text: string;
  options: string[];
  answer: string;
  /** One line: why this form, tied to the subject or the sentence type. */
  why: string;
};
export type GrammarExercise = { id: string; lesson: string; lessonTitle: string; review?: true; level: "A1" | "A2" | "B1"; title: string; items: GrammarExerciseItem[] };

const BE = ["am", "is", "are"], BE_NOT = ["am not", "isn’t", "aren’t"], BE_Q = ["Am", "Is", "Are"];
const WAS = ["was", "were"], WAS_NOT = ["wasn’t", "weren’t"], WAS_Q = ["Was", "Were"];

export const GRAMMAR_EXERCISES: GrammarExercise[] = [
  {
    id: "ex-verb-be", lesson: "verb-be", lessonTitle: "The verb be: am, is, are", review: true, level: "A1", title: "Choose am, is or are",
    items: [
      { text: "I ___ from Morocco.", options: BE, answer: "am", why: "With I, use am." },
      { text: "My brother ___ a doctor.", options: BE, answer: "is", why: "My brother = he, so use is." },
      { text: "My parents ___ at home today.", options: BE, answer: "are", why: "My parents = they, so use are." },
      { text: "You ___ very kind.", options: BE, answer: "are", why: "With you, use are, for one person or more." },
      { text: "Is Karim your teacher? — No, he ___.", options: BE_NOT, answer: "isn’t", why: "Short answer with he: No, he isn’t." },
      { text: "Rabat and Fes ___ big cities.", options: BE, answer: "are", why: "Two cities = they, so use are." },
      { text: "___ your sisters at school? — Yes, they are.", options: BE_Q, answer: "Are", why: "Your sisters = they, so the question starts with Are." },
      { text: "Amina ___ twenty-five years old.", options: BE, answer: "is", why: "Amina = she, so use is. For age, English uses be, not have." },
      { text: "I ___ tired today.", options: BE_NOT, answer: "am not", why: "With I, the negative is am not (I’m not). There is no amn’t." },
      { text: "He ___ at work today. He’s at home.", options: BE_NOT, answer: "isn’t", why: "With he, the negative is isn’t (is not)." },
      { text: "We ___ late. It’s 8:50 and the class starts at nine.", options: BE_NOT, answer: "aren’t", why: "With we, the negative is aren’t (are not)." },
      { text: "___ the shop open on Sunday?", options: BE_Q, answer: "Is", why: "The shop = it. In a question, is comes before the subject." },
      { text: "___ you ready? — Yes, I am.", options: BE_Q, answer: "Are", why: "With you, the question starts with Are." },
      { text: "Are you a student? — Yes, I ___.", options: ["am", "’m", "are"], answer: "am", why: "In a short yes answer, do not contract: Yes, I am (not Yes, I’m)." },
    ],
  },
  {
    id: "ex-was-were", lesson: "was-were", lessonTitle: "Was and were", review: true, level: "A1", title: "Choose was or were",
    items: [
      { text: "I ___ at home yesterday.", options: WAS, answer: "was", why: "With I, the past of be is was." },
      { text: "My friends ___ at the beach last weekend.", options: WAS, answer: "were", why: "My friends = they, so use were." },
      { text: "The film ___ very funny.", options: WAS, answer: "was", why: "The film = it, so use was." },
      { text: "You ___ right about the test.", options: WAS, answer: "were", why: "With you, use were, for one person or more." },
      { text: "Karim ___ tired after the match.", options: WAS, answer: "was", why: "Karim = he, so use was." },
      { text: "The shops ___ closed last Sunday.", options: WAS, answer: "were", why: "The shops = they, so use were." },
      { text: "The test ___ difficult. It was easy.", options: WAS_NOT, answer: "wasn’t", why: "The test = it, so the negative is wasn’t (was not)." },
      { text: "My sisters ___ at school last Friday. They were at home.", options: WAS_NOT, answer: "weren’t", why: "My sisters = they, so the negative is weren’t (were not)." },
      { text: "I ___ at school yesterday. I was ill.", options: WAS_NOT, answer: "wasn’t", why: "With I, the negative is wasn’t (was not)." },
      { text: "He ___ hungry. He ate a big lunch.", options: WAS_NOT, answer: "wasn’t", why: "With he, the negative is wasn’t (was not)." },
      { text: "Was Karim at the match? — Yes, he ___.", options: WAS, answer: "was", why: "Short answer with he: Yes, he was." },
      { text: "___ you at the party last night?", options: WAS_Q, answer: "Were", why: "With you, the question starts with Were." },
      { text: "___ it cold in Ifrane? — Yes, it was.", options: WAS_Q, answer: "Was", why: "With it, the question starts with Was." },
      { text: "Were they happy with the hotel? — No, they ___.", options: ["wasn’t", "weren’t"], answer: "weren’t", why: "Short answer with they: No, they weren’t." },
    ],
  },
];

/** A negative answer (isn’t, aren’t, am not, wasn’t, weren’t). */
export const isNegativeItem = (item: GrammarExerciseItem) => /n’t$|not$/.test(item.answer);
/** A question or a short answer. */
export const isQuestionItem = (item: GrammarExerciseItem) => item.text.startsWith("___") || item.text.includes("—");

/**
 * One round: `count` items in random order that always include a negative and a question or short answer, so every
 * round practises the whole lesson, not only the affirmative.
 */
export function drawRound<T extends GrammarExerciseItem>(items: readonly T[], count: number, random: () => number = Math.random): T[] {
  const mix = <U,>(xs: readonly U[]) => shuffled(xs, random);
  const order = mix(items), pick: T[] = [];
  for (const need of [isNegativeItem, isQuestionItem]) { const found = order.find(i => need(i) && !pick.includes(i)); if (found) pick.push(found); }
  for (const item of order) { if (pick.length >= count) break; if (!pick.includes(item)) pick.push(item); }
  return mix(pick).map(item => ({ ...item, options: mix(item.options) }));
}

/** The full practice page for a lesson: every question of its set, in a new order each time. */
export const lessonPracticeHref = (lesson: string) => `/grammar-practice?lesson=${lesson}`;
export const exerciseForLesson = (lesson: string) => GRAMMAR_EXERCISES.find(e => e.lesson === lesson);
/** How many questions one round asks. */
export const EXERCISE_ROUND = 6;
