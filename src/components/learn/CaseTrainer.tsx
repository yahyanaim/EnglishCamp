"use client";
import { ChoicePractice } from "@/components/learn/ChoicePractice";
import { SpeakerButton } from "@/components/ui/SpeakerButton";

const CASE_QS: { sentence: string; answer: "subject" | "object" | "possessive" | "reflexive"; word: string; options: string[]; en: string }[] = [
  { sentence: "___ is studying for the Cambridge exam.", answer: "subject", word: "She", options: ["She", "Her", "Hers", "Herself"], en: "Subject case: 'She' performs the action." },
  { sentence: "The teacher gave the textbook to ___.", answer: "object", word: "him", options: ["he", "him", "his", "himself"], en: "Object case: 'him' receives the action after preposition 'to'." },
  { sentence: "This is ___ new laptop.", answer: "possessive", word: "their", options: ["they", "them", "their", "themselves"], en: "Possessive adjective: modifies 'laptop'." },
  { sentence: "He prepared the entire presentation by ___.", answer: "reflexive", word: "himself", options: ["him", "his", "he", "himself"], en: "Reflexive pronoun: 'by himself' means alone." },
  { sentence: "___ told me that the meeting was postponed.", answer: "subject", word: "They", options: ["They", "Them", "Their", "Themselves"], en: "Subject case: 'They' performs the action." },
  { sentence: "Can you help ___ with this grammar exercise?", answer: "object", word: "us", options: ["we", "us", "our", "ourselves"], en: "Object case: after the verb 'help'." },
  { sentence: "That coat looks very similar to ___.", answer: "possessive", word: "mine", options: ["me", "my", "mine", "myself"], en: "Possessive pronoun: stands alone without a noun." },
  { sentence: "She taught ___ how to play the piano.", answer: "reflexive", word: "herself", options: ["her", "hers", "she", "herself"], en: "Reflexive: subject and object refer to the same person." },
  { sentence: "___ visited London during the summer holidays.", answer: "subject", word: "We", options: ["We", "Us", "Our", "Ourselves"], en: "Subject case: 'We' is the subject of visited." },
  { sentence: "I will call ___ as soon as I arrive at the airport.", answer: "object", word: "her", options: ["she", "her", "hers", "herself"], en: "Object case: 'her' is the direct object of 'call'." },
  { sentence: "The students forgot ___ homework on the bus.", answer: "possessive", word: "their", options: ["they", "them", "their", "theirs"], en: "Possessive case: 'their homework'." },
  { sentence: "They organized the entire conference all by ___.", answer: "reflexive", word: "themselves", options: ["them", "their", "themselves", "they"], en: "Reflexive case: 'by themselves'." },
  { sentence: "___ wrote this bestselling novel?", answer: "subject", word: "Who", options: ["Who", "Whom", "Whose", "Whoever"], en: "Subject pronoun: 'Who' did the action." },
  { sentence: "To ___ should I address this formal inquiry?", answer: "object", word: "whom", options: ["who", "whom", "whose", "whoever"], en: "Object pronoun: after preposition 'to', formal English uses 'whom'." },
  { sentence: "___ car is parked in front of the entrance?", answer: "possessive", word: "Whose", options: ["Who", "Whom", "Whose", "Who's"], en: "Possessive interrogative: 'Whose' asks about ownership." },
  { sentence: "I cut ___ while chopping vegetables.", answer: "reflexive", word: "myself", options: ["me", "my", "mine", "myself"], en: "Reflexive pronoun: subject 'I' and object 'myself' are identical." },
  { sentence: "Between you and ___, I think the plan will succeed.", answer: "object", word: "me", options: ["I", "me", "my", "mine"], en: "Object case: prepositions take object pronouns ('between you and me')." },
  { sentence: "The company announced ___ new environmental policy.", answer: "possessive", word: "its", options: ["it", "its", "it's", "itself"], en: "Possessive pronoun without apostrophe: 'its policy'." },
];

const CASE_NAMES: Record<string, string> = {
  subject: "Subject (I / he / they)",
  object: "Object (me / him / them)",
  possessive: "Possessive (my / their / whose)",
  reflexive: "Reflexive (myself / himself)",
};

export function PronounQuestion({ sentence, word, answered }: { sentence: string; word: string; answered: boolean }) {
  return <><div className="flex items-start gap-2 mb-2"><p className="text-base font-medium text-[var(--color-text-primary)]">{word === "herself" ? "She learned without a teacher. " : ""}{sentence}</p>{answered && <SpeakerButton text={sentence.replace("___", word)} />}</div><p className="text-xs text-[var(--color-text-secondary)] italic">Choose the word that completes the sentence. Review its grammatical role after answering.</p></>;
}

const toChoice = (x: (typeof CASE_QS)[number]) => ({ text: (x.word === "herself" ? "She learned without a teacher. " : "") + x.sentence, options: x.options, answer: x.word,
  why: `${x.word} is ${CASE_NAMES[x.answer]}. ${x.en}`, listen: x.sentence.replace("___", x.word) });

/** Pronoun cases: the shared liquid-glass practice screen; questions, progress ids and the mistake log are unchanged. */
export function CaseTrainer() {
  return <ChoicePractice title="Pronoun cases" instruction="Choose the right pronoun" items={CASE_QS} toChoice={toChoice} count={12} xp={5}
    progressId={i => `case-${i}`} error={{ question: x => `Pronoun Case for: "${x.text.replace(/_{3,}/, "…")}"`, source: "exercise", sourceId: i => `case-${i}` }} />;
}
