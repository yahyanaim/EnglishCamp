"use client";
import { learnerStorage } from "./learnerStorage";
import { DRAFTS_KEY, MAX_DRAFTS, type TaskDrafts } from "./taskFeedback";

/**
 * Writing drafts per task, kept on this device for the current learner (learnerStorage), never sent in an address
 * and not part of cloud progress. `current` is the text being written; `drafts` are the analysed versions.
 */
type Store = Record<string, TaskDrafts & { ticks?: Record<string, boolean>; updatedAt?: string }>;
const MAX_TASKS = 40;

function read(): Store {
  try { const v = JSON.parse(learnerStorage.getItem(DRAFTS_KEY) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch { return {}; }
}
function write(store: Store) {
  // Keep the most recently used tasks only, so the record stays small.
  const kept = Object.entries(store).sort(([, a], [, b]) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "")).slice(0, MAX_TASKS);
  try { learnerStorage.setItem(DRAFTS_KEY, JSON.stringify(Object.fromEntries(kept))); } catch { /* private mode: the draft stays for this visit */ }
}
const entry = (store: Store, id: string) => store[id] ?? { current: "", drafts: [] };

export function readTaskDrafts(id: string) { return entry(read(), id); }

export function saveCurrentText(id: string, text: string) {
  const store = read(), e = entry(store, id);
  store[id] = { ...e, current: text, updatedAt: new Date().toISOString() }; write(store);
}

/** Records an analysed version; the same text twice in a row counts once. Returns the drafts after the change. */
export function addDraft(id: string, draft: TaskDrafts["drafts"][number]) {
  const store = read(), e = entry(store, id), last = e.drafts[e.drafts.length - 1];
  // The first draft is always kept, so the learner can compare the first and the latest text.
  const all = last && last.text === draft.text ? e.drafts : [...e.drafts, draft];
  const drafts = all.length > MAX_DRAFTS ? [all[0], ...all.slice(-(MAX_DRAFTS - 1))] : all;
  store[id] = { ...e, current: draft.text, drafts, updatedAt: draft.at }; write(store);
  return drafts;
}

export function saveTicks(id: string, ticks: Record<string, boolean>) {
  const store = read(), e = entry(store, id);
  store[id] = { ...e, ticks, updatedAt: new Date().toISOString() }; write(store);
}
