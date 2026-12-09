import type { WritingPrompt } from "./writing";

/** Builds a level-based writing task. New tasks wait for the owner's approval (`review: true`). */
type Band = WritingPrompt["levelId"];
type Level = NonNullable<WritingPrompt["cefr"]>;
export function task(p: {
  id: string; cefr: Level; levelId: Band; type: WritingPrompt["type"]; title: string; titleAr: string;
  instructions: string; instructionsAr: string; hints: string[]; hintsAr: string[]; words: [number, number]; tags: string[]; model: string;
}): WritingPrompt {
  return {
    id: p.id, cefr: p.cefr, levelId: p.levelId, type: p.type, titleDe: p.title, titleEn: p.title, titleAr: p.titleAr,
    instructions: p.instructions, instructionsAr: p.instructionsAr, hints: p.hints, hintsAr: p.hintsAr,
    wordCount: { min: p.words[0], max: p.words[1] }, tags: p.tags, correction: { de: p.model, en: p.model }, review: true,
  };
}
