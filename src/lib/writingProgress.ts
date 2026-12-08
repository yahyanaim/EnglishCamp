"use client";
import { useCallback, useEffect, useState } from "react";
import { learnerStorage } from "./learnerStorage";

/** Writing tasks the learner has submitted (writing prompts, letters), kept per learner on this device. */
const KEY = "englishcamp-writing-done";

function read(): string[] {
  try { const value = JSON.parse(learnerStorage.getItem(KEY) || "[]"); return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []; } catch { return []; }
}

export function useWritingDone() {
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => { setDone(read()); }, []);
  const mark = useCallback((id: string) => {
    setDone(list => {
      if (list.includes(id)) return list;
      const next = [...list, id];
      try { learnerStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: progress stays for this visit */ }
      return next;
    });
  }, []);
  return { done, mark };
}
