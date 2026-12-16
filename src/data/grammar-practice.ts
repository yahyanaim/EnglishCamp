/**
 * "Practise it" in a grammar lesson opens the Practice trainer that drills the same rule (questions, answers and an
 * explanation for each mistake). Lessons with no matching trainer show no practice link yet: their exercises come
 * inside the lesson (spec section 4, phase 5). Older full topic pages become a "Read more" link.
 */
/** `params` opens the trainer on the lesson's own verb or tense (e.g. verb=be), so the questions match the lesson. */
export const GRAMMAR_PRACTICE: Record<string, { trainer: string; label: string; params?: string }> = {
  // A1
  "verb-be": { trainer: "conjugation", label: "am, is and are", params: "verb=be&tense=present" },
  "word-order": { trainer: "word-order", label: "Word Order" },
  "singular-and-plural": { trainer: "plural", label: "Plural Forms" },
  articles: { trainer: "noun-gender", label: "Articles (a / an)" },
  possessives: { trainer: "possessives", label: "Possessives" },
  "present-tenses": { trainer: "conjugation", label: "Present simple forms", params: "tense=present" },
  "subject-verb-agreement": { trainer: "conjugation", label: "Present simple forms", params: "tense=present" },
  "like-love-hate-ing": { trainer: "infinitiv-mit-zu", label: "Infinitives & Gerunds" },
  "can-ability": { trainer: "modal-verbs", label: "Modal Verbs" },
  "imperatives-a1": { trainer: "imperative", label: "Imperative" },
  "time-prepositions": { trainer: "prepositions", label: "Prepositions" },
  prepositions: { trainer: "prepositions", label: "Prepositions" },
  "asking-questions": { trainer: "frageworter", label: "Question Words" },
  "was-were": { trainer: "conjugation", label: "was and were", params: "verb=be&tense=past" },
  // A2
  "simple-past-guide": { trainer: "narrative-past", label: "Narrative Past" },
  "past-tenses": { trainer: "narrative-past", label: "Narrative Past" },
  "past-questions": { trainer: "question-formation", label: "Question Formation" },
  "past-continuous": { trainer: "conjugation", label: "Past continuous forms", params: "tense=past-continuous" },
  "future-tenses": { trainer: "future-tense", label: "Future Tense" },
  "present-perfect-experience": { trainer: "conjugation", label: "Present perfect forms", params: "tense=perfect" },
  comparatives: { trainer: "comparative", label: "Comparatives" },
  "articles-countable": { trainer: "noun-gender", label: "Articles (a / an)" },
  "object-pronouns": { trainer: "case", label: "Noun & Pronoun Forms" },
  "should-must": { trainer: "modal-verbs", label: "Modal Verbs" },
  "modal-verbs": { trainer: "modal-verbs", label: "Modal Verbs" },
  "zero-first-conditional": { trainer: "konjunktiv2", label: "Conditionals" },
  "verb-patterns": { trainer: "infinitiv-mit-zu", label: "Infinitives & Gerunds" },
  "phrasal-verbs-everyday": { trainer: "separable-verbs", label: "Phrasal Verbs" },
  "prepositions-of-movement": { trainer: "two-way-prepositions", label: "Direction vs Location" },
  "irregular-plurals-guide": { trainer: "weak-nouns", label: "Irregular Plurals" },
  "tense-overview": { trainer: "tenses", label: "Tenses Quiz" },
  // B1
  "perfect-simple-continuous": { trainer: "tenses", label: "Tenses Quiz" },
  "perfect-or-past": { trainer: "tenses", label: "Tenses Quiz" },
  "past-perfect-guide": { trainer: "narrative-past", label: "Narrative Past" },
  "will-going-to-predictions": { trainer: "future-tense", label: "Future Tense" },
  conditionals: { trainer: "konjunktiv2", label: "Conditionals" },
  "present-deduction": { trainer: "modal-verbs", label: "Modal Verbs" },
  passive: { trainer: "passive-voice", label: "Passive Voice" },
  "relative-clauses-guide": { trainer: "relative-clauses", label: "Relative Clauses" },
  "tag-questions": { trainer: "question-formation", label: "Question Formation" },
  "clauses-guide": { trainer: "sub-clauses", label: "Subordinate Clauses" },
  "linking-words-guide": { trainer: "conjunctions", label: "Conjunctions" },
  "contrast-linkers": { trainer: "conjunctions", label: "Conjunctions" },
  "participle-adjectives-guide": { trainer: "adjective-endings", label: "Adjective Forms" },
  "prepositions-gerunds": { trainer: "infinitiv-mit-zu", label: "Infinitives & Gerunds" },
  "phrasal-verbs-b1": { trainer: "separable-verbs", label: "Phrasal Verbs" },
  // B2 and above
  "third-mixed-conditionals": { trainer: "konjunktiv2", label: "Conditionals" },
  "passive-reporting": { trainer: "passive-voice", label: "Passive Voice" },
  "future-continuous-perfect": { trainer: "conjugation", label: "Future continuous forms", params: "tense=future-continuous" },
  "paired-conjunctions-guide": { trainer: "konjunktionen", label: "Conjunctions" },
  "discourse-markers-guide": { trainer: "modal-particles", label: "Discourse Markers" },
  "c1-mixed-conditionals": { trainer: "konjunktiv2", label: "Conditionals" },
  "c1-passive-reporting": { trainer: "passive-voice", label: "Passive Voice" },
};

/** Pages that are exercises themselves (they stay as practice when a lesson has no trainer). */
export const PRACTICE_PAGES = new Set(["/tenses-quiz", "/conjunction-challenge", "/past-tense-practice", "/question-practice"]);
