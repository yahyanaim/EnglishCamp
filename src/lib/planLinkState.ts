"use client";
import { useEffect, useState } from "react";
import { useProgress } from "@/store/useProgress";
import { usePracticeHistory } from "@/store/usePracticeHistory";
import { useWritingDone } from "./writingProgress";
import { learnerStorage } from "./learnerStorage";
import type { PlanAlt, PlanCheck } from "./planLinks";
import { useApproved } from "./reviewGate";

/** Links the owner paused in Admin › Plan links. Fetched once per page load; empty if the request fails. */
let pausedCache: Promise<Set<string>> | null = null;
export function usePausedPlanLinks() {
  const [paused, setPaused] = useState<Set<string>>(new Set());
  useEffect(() => {
    pausedCache ??= fetch("/api/plan-links", { cache: "no-store" }).then(r => r.ok ? r.json() : { paused: [] }).then(d => new Set<string>(Array.isArray(d?.paused) ? d.paused : [])).catch(() => new Set<string>());
    let alive = true; pausedCache.then(s => { if (alive) setPaused(s); });
    return () => { alive = false; };
  }, []);
  return paused;
}

/** Whether the learner finished the page a plan block opens (reading or listening completed, grammar learned, trainer practised...). */
export function usePlanBlockDone() {
  const exercises = useProgress(s => s.exercisesDone), visits = usePracticeHistory(s => s.visits), { done: written } = useWritingDone();
  const [conversations, setConversations] = useState<Record<string, unknown>>({});
  useEffect(() => { try { const v = JSON.parse(learnerStorage.getItem("englishcamp-conversations") || "{}"); setConversations(v && typeof v === "object" ? v : {}); } catch { /* none yet */ } }, []);
  return (check?: PlanCheck) => {
    if (!check) return false;
    if (check.kind === "exercise") return !!exercises[check.id];
    if (check.kind === "trainer") return !!visits[check.id];
    if (check.kind === "writing") return written.includes(check.id);
    return !!conversations[check.id];
  };
}

/** Swaps a step whose lesson waits for the owner's review for its published stand-in (`alt`) until it is approved. */
export function useResolvedBlock() {
  const approved = useApproved();
  return <T extends { title?: string; href?: string; check?: PlanCheck; gap?: string; reviewId?: string; alt?: PlanAlt }>(part: T): T =>
    part.reviewId && part.alt && !approved({ id: part.reviewId, review: true }) ? { ...part, ...part.alt } : part;
}
