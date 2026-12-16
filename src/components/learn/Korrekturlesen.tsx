"use client";
import { TypingPractice, sameAnswer } from "@/components/learn/TypingPractice";
import { ERRORS, type ErrorEntry } from "@/data/korrektur";

function getErrorTip(entry: ErrorEntry): { tip: string; suggest: string } {
  if (entry.category === "Prepositions") return { tip: "Each preposition has fixed usage. Memorise verb + preposition collocations: 'interested IN', 'good AT', 'afraid OF', 'married TO'.", suggest: "Practice with the Grammar Reference and exercises in Practice Hub." };
  if (entry.category === "Tenses") return { tip: "Past simple = finished time. Present perfect = past with present relevance. Conditional: if + present, will + infinitive.", suggest: "Review the Tenses guide and practice with tense exercises." };
  if (entry.category === "Subject-Verb Agreement") return { tip: "Third-person singular (he/she/it) takes -s: he goes, she does, it works. Uncountable nouns take singular verbs.", suggest: "Practice subject-verb agreement with verb conjugation exercises." };
  if (entry.category === "Conditionals") return { tip: "First conditional: if + present, will + infinitive. No 'will' in the if-clause.", suggest: "Review the Conditionals section in the Grammar reference." };
  if (entry.category === "Reported Speech") return { tip: "Past reporting verb → tense shifts back: present → past, past → past perfect, will → would.", suggest: "Review the Reported Speech (reported speech) lesson." };
  if (entry.category === "Relative Clauses") return { tip: "who → people, which → things, that → both. In defining relative clauses, 'that' is more common in speech.", suggest: "Practice relative clauses with the Relative Clauses trainer." };
  if (entry.category === "Vocabulary") return { tip: "Learn words in context. Pay attention to whether verbs take gerunds or infinitives.", suggest: "Review the vocabulary sections in each topic area." };
  if (entry.category === "Countable/Uncountable") return { tip: "Uncountable nouns (information, advice, furniture, news) take singular verbs and no 'a/an'. Use 'some' or 'a piece of'.", suggest: "Practice with uncountable noun exercises in the Grammar reference." };
  if (entry.category === "Negation") return { tip: "English does not allow double negatives. Use 'any-' words with negative verbs or 'no-' words with positive verbs.", suggest: "Review negation rules in the Grammar reference." };
  if (entry.category === "Word Order") return { tip: "English: adjective BEFORE noun. Adverbs of degree AFTER the object. Indirect questions have NO inversion.", suggest: "Review word order rules in the Word Order lesson." };
  if (entry.category === "Passive Voice") return { tip: "Passive: be (conjugated) + past participle (V3). The agent uses 'by' + person.", suggest: "Review the Passive Voice lesson and practice with the Passive Voice trainer." };
  if (entry.category === "Conjunctions") return { tip: "'Despite' is a preposition (followed by noun/gerund). 'Although/even though' are conjunctions (followed by clause).", suggest: "Review connector rules in the Conjunctions lesson." };
  if (entry.category === "Articles") return { tip: "Cities, countries, and general concepts take NO article. First mention → a/an. Specific → the.", suggest: "Review article usage in the Grammar reference." };
  return { tip: "Read the sentence carefully. Check the verb form, word order, prepositions, and subject-verb agreement.", suggest: "Review the Grammar Reference in Practice Hub for detailed rules." };
}

/** The same sentence: case, spaces, apostrophes and the final full stop do not count. */
const sameSentence = (input: string, answer: string) => sameAnswer(input.replace(/[.!?]+\s*$/, ""), answer.replace(/[.!?]+\s*$/, ""));

/** Error correction: the shared liquid-glass practice card (typing). Write the whole sentence without the mistake. */
export function Proofreading() {
  return <TypingPractice title="Error correction" heading="Find the mistake and write the correct sentence" items={ERRORS} count={10} xp={10} label="The correct sentence"
    toTyping={(e: ErrorEntry) => ({ text: e.incorrect, detail: e.category, hint: e.hints[0], answer: e.correct, why: `${e.explanation} ${getErrorTip(e).tip}`, key: e.id })}
    check={(input, item) => sameSentence(input, item.answer)}
    progressId={(_, item) => `korrektur-${item.key}`}
    error={{ question: item => `Error correction: "${item.text}"`, source: "exercise", sourceId: (_, item) => `korrektur-${item.key}` }} />;
}
