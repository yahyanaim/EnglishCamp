"use client";
import { useCallback, useEffect, useState } from "react";
import { loadCatalogue } from "@/lib/learningContent";
import type { ContentState } from "@/lib/learningContent";

/** A bundled lesson the owner has not approved yet carries `review: true`. */
export type Reviewable = { id: string; review?: true };

/**
 * Whether a learner may see `item`: reviewed lessons always, a `review: true` lesson only once the owner
 * approved it in Admin › Content, and never one the owner hid. Until the catalogue loads (or when it cannot
 * load, e.g. a static preview), lessons waiting for review stay hidden.
 */
export function isApproved(item: Reviewable, states: Record<string, ContentState> | null): boolean {
  const state = states?.[item.id];
  if (state?.status === "hidden") return false;
  return !item.review || state?.status === "published";
}

/** Returns a stable predicate, re-rendering once the owner's decisions arrive. */
export function useApproved() {
  const [states, setStates] = useState<Record<string, ContentState> | null>(null);
  useEffect(() => { let live = true; loadCatalogue().then(c => { if (live) setStates(c?.states ?? {}); }); return () => { live = false; }; }, []);
  return useCallback((item: Reviewable) => isApproved(item, states), [states]);
}
