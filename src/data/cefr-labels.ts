import type { CefrLevel } from "./placement/cefr";

/**
 * "B1 · Intermediate" for each level. Written out (not built from levelTitles.ts) so the speech catalogue
 * collector can read them; tests/level-titles.test.cjs keeps them equal to the shared list.
 */
export const CEFR_LABELS: Record<CefrLevel, string> = {
  A1: "A1 · Beginner", A2: "A2 · Elementary", B1: "B1 · Intermediate",
  B2: "B2 · Upper intermediate", C1: "C1 · Advanced", C2: "C2 · Proficient",
};
