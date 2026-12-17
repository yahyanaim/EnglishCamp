import type { TopicCategory } from "./themen-wortschatz";
import { VOCAB_A1 } from "./vocabulary-a1";
import { VOCAB_A2 } from "./vocabulary-a2";

/**
 * A full vocabulary lesson (cahier des charges, section 4): can-do, a scene, the words in sentences, collocations and
 * chunks, practice (meaning, gap fill, odd one out), and three sentences about the learner's life. It is also a
 * topic, so the topic-vocabulary page and the study plan read it like the older topic lists.
 */
export type VocabLesson = TopicCategory & {
  level: "A1" | "A2" | "B1";
  /** Waits for the owner's approval in Admin › Content. */
  review?: true;
  canDo: string;
  scene: { title: string; text: string; arabic: string };
  collocations: { phrase: string; example: string; arabic: string }[];
  /** Gap fill: one gap (___) and three options, one of them right. */
  gaps: { sentence: string; answer: string; options: string[] }[];
  oddOneOut: { options: string[]; answer: string; why: string }[];
  /** Three short prompts: write about your own life with the new words. */
  useIt: string[];
};

export const VOCAB_LESSONS: VocabLesson[] = [...VOCAB_A1, ...VOCAB_A2];
export const isVocabLesson = (topic: TopicCategory): topic is VocabLesson => "canDo" in topic;
