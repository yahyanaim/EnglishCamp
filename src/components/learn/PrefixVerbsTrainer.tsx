"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";

import { prefixStem } from "@/lib/practiceQuestions";

type Item = { verb: string; en: string; prefix: string; options: string[]; sentence: string };

const ITEMS: Item[] = [
  { verb: "rewrite", en: "to write again", prefix: "re-", options: ["re-", "pre-", "un-", "dis-"], sentence: "Please ___ this essay." },
  { verb: "unlock", en: "to open a lock", prefix: "un-", options: ["un-", "re-", "dis-", "over-"], sentence: "Can you ___ the door?" },
  { verb: "preview", en: "to see before", prefix: "pre-", options: ["pre-", "re-", "mis-", "under-"], sentence: "Let's ___ the movie first." },
  { verb: "disagree", en: "to not agree", prefix: "dis-", options: ["dis-", "un-", "mis-", "over-"], sentence: "I ___ with your opinion." },
  { verb: "misunderstand", en: "to understand wrongly", prefix: "mis-", options: ["mis-", "un-", "dis-", "pre-"], sentence: "Don't ___ what I said." },
  { verb: "overcook", en: "to cook too much", prefix: "over-", options: ["over-", "under-", "re-", "pre-"], sentence: "Don't ___ the pasta!" },
  { verb: "undercook", en: "to not cook enough", prefix: "under-", options: ["under-", "over-", "mis-", "re-"], sentence: "It's dangerous to ___ chicken." },
  { verb: "redo", en: "to do again", prefix: "re-", options: ["re-", "pre-", "un-", "dis-"], sentence: "I need to ___ my homework." },
  { verb: "unpack", en: "to take out of a bag", prefix: "un-", options: ["un-", "re-", "dis-", "over-"], sentence: "Let's ___ our suitcases." },
  { verb: "prepay", en: "to pay in advance", prefix: "pre-", options: ["pre-", "re-", "mis-", "under-"], sentence: "You can ___ for the order." },
  { verb: "dislike", en: "to not like", prefix: "dis-", options: ["dis-", "un-", "mis-", "over-"], sentence: "I really ___ that movie." },
  { verb: "misplace", en: "to put in wrong place", prefix: "mis-", options: ["mis-", "un-", "dis-", "pre-"], sentence: "I always ___ my keys." },
  { verb: "overthink", en: "to think too much", prefix: "over-", options: ["over-", "under-", "re-", "pre-"], sentence: "Don't ___ the problem." },
  { verb: "underestimate", en: "to estimate too low", prefix: "under-", options: ["under-", "over-", "mis-", "re-"], sentence: "Never ___ your opponent." },
  { verb: "rebuild", en: "to build again", prefix: "re-", options: ["re-", "pre-", "un-", "dis-"], sentence: "They will ___ the city." },
];

const toChoice = (x: Item) => ({ text: `___${prefixStem(x.verb, x.prefix)}`, detail: `${x.sentence} (${x.en})`, options: x.options, answer: x.prefix, why: `"${x.verb}" takes the prefix "${x.prefix}".`, key: x.verb });

/** Prefix verbs: the shared liquid-glass practice screen; questions, progress keys and the mistake log are unchanged. */
export function PrefixVerbsTrainer() {
  return <ChoicePractice title="Prefix verbs" instruction="Choose the prefix that makes the verb" items={ITEMS} toChoice={toChoice} count={12} xp={5}
    progressId={(_, x) => `prefix-${x.key}`} error={{ question: x => `Prefix for "${x.key}"`, source: "prefix", sourceId: (_, x) => `prefix-${x.key}` }} />;
}
