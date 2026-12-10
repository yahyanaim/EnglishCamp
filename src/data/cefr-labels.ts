import type { CefrLevel } from "./placement/cefr";
import { levelLabel } from "./levelTitles";

/** "B1 · Intermediate" for each level, from the one shared list of level names. */
export const CEFR_LABELS = Object.fromEntries((["A1", "A2", "B1", "B2", "C1", "C2"] as const).map(l => [l, levelLabel(l)])) as Record<CefrLevel, string>;
