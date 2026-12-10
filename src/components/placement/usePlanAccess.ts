"use client";
import { useEffect, useState } from "react";
import type { PlacementRecord } from "@/lib/placement";

/** What /api/billing/status reports, as far as the plan needs it. */
export type PlanMembership = { mode: "legacy" | "trial"; trialUntil: number; paidUntil: number; allowed: boolean; enabled: boolean; subscribed?: boolean; firstChargeAt?: number | null; planLock?: boolean; price: string; periodMonths?: number; currency: string; subscription: { status: string } | null; transfer?: { ready: boolean; priceMad: number; latest: { status: string } | null } | null };

/**
 * The preview rule from the plan: a learner on the free trial who finished the level test and built the plan
 * sees week 1 in full and weeks 2–26 as titles, until they subscribe. Everyone else sees the whole plan.
 * The server decides `planLock` (owner setting, billing open, not grandfathered); this only adds the learner's state.
 */
export function planLocked(m: PlanMembership | null, record: PlacementRecord, now = Date.now() / 1000, kind: "cefr" | "exam" = "cefr") {
  if (!m || !m.planLock || m.mode === "legacy" || !m.enabled) return false;
  if (m.subscribed || m.paidUntil > now) return false;
  // M6: the exam calendar follows the same rule as the CEFR plan.
  return !!(kind === "exam" ? record.examSchedule : record.schedule) && !!record.cefr?.results.length;
}

export function usePlanAccess(record: PlacementRecord, enabled: boolean) {
  const [membership, setMembership] = useState<PlanMembership | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    fetch("/api/billing/status", { cache: "no-store", credentials: "same-origin" })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (alive && d && typeof d === "object") setMembership(d as PlanMembership); })
      .catch(() => {});
    return () => { alive = false; };
  }, [enabled]);
  return { membership, locked: planLocked(membership, record), examLocked: planLocked(membership, record, Date.now() / 1000, "exam") };
}
