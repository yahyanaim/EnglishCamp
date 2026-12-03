"use client";
import { useEffect, useState } from 'react';

/**
 * Route lessons the owner marked "Needs fix" are paused for learners until they are corrected.
 * One request per page load; if it fails, lessons stay available (the bundled content is still valid).
 */
let pending: Promise<Set<string>> | null = null;
export function routeLessonPauses(): Promise<Set<string>> {
  pending ??= fetch('/api/content/route-status', { credentials: 'same-origin' })
    .then(r => r.ok ? r.json() : { paused: [] })
    .then((d: { paused?: unknown }) => new Set(Array.isArray(d.paused) ? d.paused.filter((x): x is string => typeof x === 'string') : []))
    .catch(() => { pending = null; return new Set<string>(); });
  return pending;
}
export function useRouteLessonPaused(id: string) {
  const [paused, setPaused] = useState(false);
  useEffect(() => { let live = true; void routeLessonPauses().then(set => { if (live) setPaused(set.has(id)); }); return () => { live = false; }; }, [id]);
  return paused;
}
