export type TranslationDirection = "ar" | "en";
export type TranslationEntry = { id: string; english: string; arabic: string; topic: string; groupId?: string; speaker?: string };

export function shuffleTranslations<T>(values: readonly T[], random = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function validTranslation(entry: TranslationEntry): boolean {
  return !!entry.english.trim() && /[A-Za-z]/.test(entry.english) && !/[\u0600-\u06ff]/.test(entry.english) && /[\u0600-\u06ff]/.test(entry.arabic);
}

/** The direction names identify the source language. Both sides come from one authored pair. */
export function translationQuestion(entry: TranslationEntry, pool: readonly TranslationEntry[], direction: TranslationDirection, random = Math.random) {
  const sourceKey = direction === "ar" ? "arabic" : "english";
  const answerKey = direction === "ar" ? "english" : "arabic";
  const prompt = entry[sourceKey];
  const answer = entry[answerKey];
  // Equivalent translations of the same prompt must never be offered as wrong answers.
  const accepted = new Set(pool.filter(item => item[sourceKey] === prompt).map(item => item[answerKey]));
  accepted.add(answer);
  // Wrong answers close to the right one (spec section 16): the same topic first, then answers that share a word with it
  // (same verb, same preposition), then the same length; a random draw only breaks ties.
  const candidates = Array.from(new Map(pool.filter(item => item[answerKey].trim() && !accepted.has(item[answerKey])).map(item => [item[answerKey], item])).values());
  const topicSize = pool.filter(item => item.topic === entry.topic).length;
  const words = (text: string) => new Set(text.toLowerCase().split(/[\s.,!?;:"()\u060C\u061F]+/).filter(w => w.length > 1));
  const answerWords = words(answer), answerCount = answer.trim().split(/\s+/).length;
  const closeness = (item: TranslationEntry) => {
    const text = item[answerKey], shared = Array.from(words(text)).filter(w => answerWords.has(w)).length;
    return (topicSize > 1 && item.topic === entry.topic ? -3 : 0) - Math.min(shared, 2) * 1.5 + Math.abs(text.trim().split(/\s+/).length - answerCount) + Math.abs(text.length - answer.length) / 12 + random() * 0.8;
  };
  const distractors = candidates.map(item => ({ text: item[answerKey], score: closeness(item) })).sort((a, b) => a.score - b.score).slice(0, 3).map(d => d.text);
  return { prompt, answer, accepted: Array.from(accepted), options: shuffleTranslations([answer, ...distractors], random) };
}

export function translationSession(pool: readonly TranslationEntry[], direction: TranslationDirection, random = Math.random) {
  const sourceKey = direction === "ar" ? "arabic" : "english";
  const seen = new Set<string>();
  return shuffleTranslations(pool.filter(validTranslation), random).filter(item => {
    if (seen.has(item[sourceKey])) return false;
    seen.add(item[sourceKey]); return true;
  }).slice(0, 10);
}
