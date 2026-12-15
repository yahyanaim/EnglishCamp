/**
 * Phase 2: Text Analyzer feedback for a writing task. Fixed rules only (no AI, no cost): word count against the task,
 * the points the task asks for, linking words of the level, the language the task practises, frequent mistakes and a
 * sentence-level estimate. It never gives a mark: every line is a note to improve the text.
 */
export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type FocusKey =
  | "present-simple" | "past-simple" | "going-to" | "present-perfect" | "past-continuous" | "past-perfect" | "comparative"
  | "advice" | "can" | "there-is" | "time-prepositions" | "frequency" | "contrast" | "formal-email" | "question" | "since-for";
/** A point the task asks for: `cues` are words that usually show it is there (lower case, whole words or short phrases). */
export type TaskPoint = { label: string; cues: string[] };
export type TaskChecks = { points: TaskPoint[]; focus: FocusKey[] };

const IRREGULAR_PAST = ["was", "were", "went", "saw", "ate", "came", "took", "bought", "got", "made", "had", "did", "found", "gave", "told", "said", "met", "left", "lost", "felt", "thought", "knew", "began", "ran", "sat", "slept", "spent", "wrote", "read", "heard", "kept", "brought", "taught", "drank", "drove", "flew", "swam", "won", "became", "forgot", "chose", "paid", "sent", "stood", "understood", "woke", "wore", "broke", "fell", "caught", "sold", "put", "could"];
const PARTICIPLES = "been|done|gone|seen|made|had|taken|written|met|learned|learnt|become|begun|found|got|given|known|left|lost|read|spent|tried|changed|started|finished|visited|lived|worked|run|eaten|bought|told|heard|forgotten|worn|placed|ordered|realised|realized";
const NOT_PAST = new Set(["need", "bed", "red", "feed", "seed", "speed", "hundred", "shed", "bleed", "breed", "wed", "led", "fed", "ted", "sled", "weed", "freed", "shred"]);

export const FOCUS: Record<FocusKey, { label: string; tip: string; test: (t: string) => string[] }> = {
  "present-simple": { label: "present simple", tip: "Use the present simple for facts and habits: I live in …, she works …", test: t => [...matches(t, /\b(?:i|you|we|they)\s+(?:usually\s+|always\s+|often\s+|sometimes\s+|never\s+)?(live|work|study|like|love|have|go|get|watch|play|eat|swim|visit|walk|take|read|cook|drink|sleep|speak|want|need)\b/gi), ...matches(t, /\b(?:he|she|it|my \w+)\s+(?:usually\s+|always\s+|often\s+|sometimes\s+|never\s+)?(?!is\b|was\b|has\b|always\b|sometimes\b|perhaps\b|its\b|this\b|thus\b|has\b|as\b)(\w+s)\b/gi)] },
  "past-simple": { label: "past simple", tip: "Tell what happened in the past: I went, we visited, it was.", test: t => [...words(t).filter(w => IRREGULAR_PAST.includes(w)), ...words(t).filter(w => /^[a-z]{3,}ed$/.test(w) && !NOT_PAST.has(w))] },
  "going-to": { label: "going to for plans", tip: "Talk about plans with going to: I am going to visit …", test: t => matches(t, /\b(?:am|is|are|'m|’m|'s|’s|'re|’re)\s+going to\s+\w+/gi) },
  "present-perfect": { label: "present perfect", tip: "Use have / has + past participle for changes and experience: I have made friends.", test: t => matches(t, new RegExp(`\\b(?:have|has|'ve|’ve)\\s+(?:not\\s+|never\\s+|already\\s+|just\\s+)?(?:${PARTICIPLES}|\\w+ed)\\b`, "gi")) },
  "past-continuous": { label: "past continuous", tip: "Set the scene with was / were + -ing: I was cooking when …", test: t => matches(t, /\b(?:was|were)\s+\w+ing\b/gi) },
  "past-perfect": { label: "past perfect", tip: "Show what happened earlier with had + past participle: someone had …", test: t => matches(t, new RegExp(`\\bhad\\s+(?:not\\s+|never\\s+|already\\s+|just\\s+)?(?:${PARTICIPLES}|\\w+ed)\\b`, "gi")) },
  comparative: { label: "a comparative", tip: "Compare with -er than or more … than: quieter than, more interesting than.", test: t => matches(t, /\b(?:\w+er|more \w+|better|worse|less \w+)\s+than\b/gi) },
  advice: { label: "advice words", tip: "Give advice with should, you could or I’d recommend.", test: t => matches(t, /\b(?:should|could|recommend|why not|you can)\b/gi) },
  can: { label: "can for things to do", tip: "Say what is possible with can: you can read, you can swim.", test: t => matches(t, /\bcan\s+\w+/gi) },
  "there-is": { label: "there is / there are", tip: "Say what is in a place with there is / there are.", test: t => matches(t, /\bthere\s+(?:is|are|'s|’s)\b/gi) },
  "time-prepositions": { label: "times and days (at, on, in)", tip: "Use at + time, on + day, in the morning: on Saturday at four o’clock.", test: t => matches(t, /\b(?:at\s+(?:\d|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon|night)\w*|on\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?|in the (?:morning|afternoon|evening)|from \w+ to \w+)/gi) },
  frequency: { label: "frequency words", tip: "Say how often: usually, always, often, sometimes, every day.", test: t => matches(t, /\b(?:usually|always|often|sometimes|never|every day|every week|every \w+day)\b/gi) },
  contrast: { label: "contrast words", tip: "Show the other side with however, although or but.", test: t => matches(t, /\b(?:however|although|though|but|on the other hand)\b/gi) },
  "formal-email": { label: "a formal opening and ending", tip: "Open with Dear Sir or Madam and close with I look forward to hearing from you.", test: t => matches(t, /\bdear (?:sir|madam|mr|mrs|ms)\b|\bi look forward to hearing from you\b|\byours (?:faithfully|sincerely)\b/gi) },
  question: { label: "a question to the reader", tip: "Ask your reader something: What did you do? Can you come?", test: t => (t.match(/[^.!?]*\?/g) ?? []).map(s => s.trim()).filter(Boolean) },
  "since-for": { label: "since and for", tip: "Say how long with since (a start) and for (a period): since 2020, for three years.", test: t => matches(t, /\b(?:since|for)\s+(?:then|\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|many|several|last|\w+ (?:years|months|weeks|days))\b/gi) },
};

/** Linking words a learner should start using at each level (EnglishCamp lists, after the Cambridge writing guides). */
export const LINKING_WORDS: Record<"A1" | "A2" | "B1", string[]> = {
  A1: ["and", "but", "because", "or"],
  A2: ["first", "then", "after that", "so", "when", "finally"],
  B1: ["however", "although", "in my opinion", "on the other hand", "for example", "which"],
};

/** Frequent learner mistakes: each rule shows the words it found and the usual correct form. */
type MistakeRule = { id: string; find: RegExp; note: string; fix: (m: string) => string };
const THIRD: Record<string, string> = { have: "has", do: "does", go: "goes", study: "studies", teach: "teaches", watch: "watches" };
const BASE_VERBS = "have|do|go|like|want|live|work|study|play|watch|need|love|eat|drink|get|make|take|say|know|think|come|teach|speak|read|write";
export const MISTAKES: MistakeRule[] = [
  { id: "be-agree", find: /\b(?:i|you|we|they|he|she)\s+(?:am|is|are)\s+agree\b/gi, note: "agree is a verb: you do not need am / is / are.", fix: m => m.replace(/\s+(?:am|is|are)\s+agree/i, " agree") },
  { id: "third-person", find: new RegExp(`(?<!\\b(?:does|did|doesn't|doesn’t|didn't|didn’t|can|could|will|would|should|must|might|may|to|let|make|help)\\s+)\\b(?:he|she|it)\\s+(?:${BASE_VERBS})\\b`, "gi"), note: "After he, she or it, the present simple verb takes -s: he has, she works.", fix: m => m.replace(/(\w+)$/, v => THIRD[v.toLowerCase()] ?? v + "s") },
  { id: "people-is", find: /\bpeople\s+(?:is|was|has)\b/gi, note: "people is plural: people are, people were, people have.", fix: m => m.replace(/is$/i, "are").replace(/was$/i, "were").replace(/has$/i, "have") },
  { id: "lower-i", find: /(?:^|[\s(“"])i(?=[\s'’,.!?])/g, note: "The word I is always a capital letter.", fix: m => m.replace(/i$/, "I") },
  { id: "age-have", find: /\bi\s+have\s+(?:\d+|[a-z]+-?[a-z]*)\s+years(?:\s+old)?\b/gi, note: "For age, English uses be: I am 22 years old.", fix: m => m.replace(/have\s+(.+?)\s+years(?:\s+old)?/i, "am $1 years old") },
  { id: "more-er", find: /\bmore\s+(?:better|worse|bigger|smaller|easier|cheaper|faster|older|younger|happier|nicer|quieter)\b/gi, note: "Do not use more with an -er comparative.", fix: m => m.replace(/^more\s+/i, "") },
  { id: "did-past", find: /\b(?:did|didn't|didn’t|did not)\s+(?:went|saw|ate|came|took|bought|got|made|had|told|said|found|gave)\b/gi, note: "After did / didn’t, use the base verb: didn’t go, did you see.", fix: m => m.replace(/(went|saw|ate|came|took|bought|got|made|had|told|said|found|gave)$/i, w => ({ went: "go", saw: "see", ate: "eat", came: "come", took: "take", bought: "buy", got: "get", made: "make", had: "have", told: "tell", said: "say", found: "find", gave: "give" } as Record<string, string>)[w.toLowerCase()]) },
  { id: "modal-to", find: /\b(?:can|must|should|will|could|would)\s+to\s+\w+/gi, note: "After can, must, should or will, use the verb without to.", fix: m => m.replace(/\s+to\s+/i, " ") },
  { id: "explain-me", find: /\bexplain\s+(?:me|him|her|us|them)\b/gi, note: "Explain something to someone: explain to me.", fix: m => m.replace(/explain\s+/i, "explain to ") },
  { id: "a-an", find: /\ba\s+(?!(?:uni|use|usu|euro|one|once|uk\b|us\b|u\.)\w*)[aeiou]\w*/gi, note: "Use an before a vowel sound: an apple, an email.", fix: m => m.replace(/^a\s+/i, w => (w[0] === "A" ? "An " : "an ")) },
  { id: "uncountable", find: /\b(?:informations|advices|furnitures|homeworks|equipments|luggages|knowledges)\b/gi, note: "This noun has no plural: information, advice, homework.", fix: m => m.replace(/s$/i, "") },
  { id: "day-capital", find: /\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|september|october|november|december)\b/g, note: "Days and months start with a capital letter.", fix: m => m[0].toUpperCase() + m.slice(1) },
  { id: "in-day", find: /\bin\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, note: "Use on with days: on Monday.", fix: m => m.replace(/^in/i, "on") },
  { id: "since-period", find: /\bsince\s+(?:\d+|two|three|four|five|six|seven|eight|nine|ten|many|several)\s+(?:years|months|weeks|days|hours)\b/gi, note: "For a period of time use for: for three years (since is for a start: since 2020).", fix: m => m.replace(/^since/i, "for") },
  { id: "sentence-capital", find: /^\s*[a-z]\w*|(?<!\b(?:e\.g|i\.e|a\.m|p\.m|etc|[Mm]rs?|[Mm]s|[Dd]r|[Nn]o|[Ss]t))[.!?]\s+[a-z]\w*/g, note: "Start every sentence with a capital letter.", fix: m => m.replace(/^(\s*|[.!?]\s+)([a-z])/, (_, a, b) => a + b.toUpperCase()) },
];

const matches = (t: string, re: RegExp) => Array.from(t.matchAll(re), m => (m[1] ?? m[0]).trim());
const words = (t: string) => (t.toLowerCase().match(/[a-z’']+/g) ?? []).map(w => w.replace(/[’']/g, "'"));
/** `@name` matches a name: a capitalised word inside a sentence (not I, not the first word). */
const NAME = /[a-z,;:]\s+(?!I\b)[A-Z][a-z]+/;
const has = (t: string, cue: string) => cue === "@name" ? NAME.test(t) : new RegExp(`(?:^|[^a-z])${cue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]")}(?:[^a-z]|$)`, "i").test(t);
const an = (level: string) => (level.startsWith("A") ? "an" : "a");
const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function countWords(text: string) { return text.trim() ? text.trim().split(/\s+/).length : 0; }

/** The same sentence-level estimate the Text Analyzer shows, as a CEFR level. */
export function sentenceLevel(text: string): CefrLevel {
  const ws = text.trim().split(/\s+/).filter(Boolean), sentences = text.split(/[.!?]+/).filter(s => s.trim()).length || 1;
  const perSentence = ws.length / sentences, syllables = ws.reduce((n, w) => n + ((w.match(/[aeiouAEIOU]/g) ?? []).length || 1), 0) / (ws.length || 1);
  if (perSentence < 10 && syllables < 1.5) return "A1";
  if (perSentence < 15 && syllables < 1.8) return "A2";
  if (perSentence < 20 && syllables < 2.1) return "B1";
  return perSentence < 25 ? "B2" : "C1";
}

export type Mistake = { id: string; found: string; fix: string; note: string };
export type TaskFeedback = {
  words: { count: number; min: number; max: number; status: "short" | "good" | "long" };
  points: { label: string; found: boolean }[];
  linking: { found: string[]; tryNext: string[] };
  focus: { key: FocusKey; label: string; found: string[]; tip: string }[];
  mistakes: Mistake[];
  level: { task: CefrLevel; text: CefrLevel; fits: boolean; note: string };
};

export function analyseTask(text: string, task: { level: CefrLevel; wordCount: { min: number; max: number }; checks?: TaskChecks }): TaskFeedback {
  const count = countWords(text), { min, max } = task.wordCount;
  const linkLevels = (["A1", "A2", "B1"] as const).filter(l => LEVELS.indexOf(l) <= Math.max(0, LEVELS.indexOf(task.level)));
  const linkWords = linkLevels.flatMap(l => LINKING_WORDS[l]);
  const found = linkWords.filter(w => has(text, w));
  const tryNext = (LINKING_WORDS[linkLevels[linkLevels.length - 1] ?? "A1"]).filter(w => !found.includes(w)).slice(0, 3);
  const mistakes: Mistake[] = [];
  for (const rule of MISTAKES) for (const m of Array.from(text.matchAll(rule.find))) {
    const raw = m[0].replace(/^[\s(“"]+/, "");
    if (mistakes.length < 20 && !mistakes.some(x => x.id === rule.id && x.found === raw)) mistakes.push({ id: rule.id, found: raw, fix: rule.fix(raw), note: rule.note });
  }
  const textLevel = sentenceLevel(text), gap = LEVELS.indexOf(textLevel) - LEVELS.indexOf(task.level);
  // The estimate only reads sentence and word length, so a one-level difference counts as a fit.
  const note = Math.abs(gap) <= 1 ? `Your sentences fit ${an(task.level)} ${task.level} task (they read like ${textLevel}).` : gap < 0 ? `Your sentences read like ${textLevel}, simpler than ${task.level}. Join some ideas with a linking word.` : `Your sentences read like ${textLevel}, longer than ${an(task.level)} ${task.level} task needs. Check that each one is clear.`;
  return {
    words: { count, min, max, status: count < min ? "short" : count > max ? "long" : "good" },
    points: (task.checks?.points ?? []).map(p => ({ label: p.label, found: p.cues.some(c => has(text, c)) })),
    linking: { found, tryNext },
    focus: (task.checks?.focus ?? []).map(key => ({ key, label: FOCUS[key].label, found: Array.from(new Set(FOCUS[key].test(text))).slice(0, 4), tip: FOCUS[key].tip })),
    mistakes,
    level: { task: task.level, text: textLevel, fits: Math.abs(gap) <= 1, note },
  };
}

/** Drafts of one task, kept on this device for the learner (never in the address). */
export type TaskDrafts = { current: string; drafts: { at: string; text: string; words: number; mistakes: number; linking: number }[] };
export const DRAFTS_KEY = "englishcamp-writing-drafts";
export const MAX_DRAFTS = 10;
