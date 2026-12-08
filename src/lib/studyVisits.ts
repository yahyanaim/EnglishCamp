"use client";
import { useCallback, useEffect, useState } from "react";
import { learnerStorage } from "./learnerStorage";

/**
 * Items a learner has studied in a reference page (an idiom opened, a topic read, a sound group visited),
 * kept per learner on this device. Drives the hub progress bar and the "Next" card.
 */
const key = (scope: string) => `englishcamp-studied-${scope}`;

function read(scope: string): string[] {
  try { const value = JSON.parse(learnerStorage.getItem(key(scope)) || "[]"); return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []; } catch { return []; }
}

export function useStudied(scope: string) {
  const [studied, setStudied] = useState<string[]>([]);
  useEffect(() => { setStudied(read(scope)); }, [scope]);
  const mark = useCallback((id: string) => {
    setStudied(list => {
      if (list.includes(id)) return list;
      const next = [...list, id];
      try { learnerStorage.setItem(key(scope), JSON.stringify(next)); } catch { /* private mode: kept for this visit */ }
      return next;
    });
  }, [scope]);
  const has = useCallback((id: string) => studied.includes(id), [studied]);
  return { studied, mark, has };
}

/** The first item not studied yet, or the first item when everything is done. */
export function nextToStudy<T>(items: T[], id: (item: T) => string, studied: string[]): { item: T; allDone: boolean } | null {
  if (!items.length) return null;
  const item = items.find(i => !studied.includes(id(i)));
  return item ? { item, allDone: false } : { item: items[0], allDone: true };
}
