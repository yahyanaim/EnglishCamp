"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { forgetPlanReturn, readPlanReturn, type PlanReturn } from "@/lib/planReturn";
import { toggleStudySession } from "@/lib/studyProgress";
import { useProgress } from "@/store/useProgress";
import { usePlacementRecord } from "./usePlacementRecord";

/** Shown on a lesson page the learner opened from a study-plan session: back to the plan, or mark the session done. */
export function PlanReturnBar() {
  const pathname = usePathname() || "/";
  const [from, setFrom] = useState<PlanReturn | null>(null);
  useEffect(() => { setFrom(readPlanReturn(pathname.replace(/\/$/, "") || "/")); }, [pathname]);
  if (!from) return null;
  return <PlanReturnCard from={from} />;
}

function PlanReturnCard({ from }: { from: PlanReturn }) {
  const { record, ready, update } = usePlacementRecord();
  const done = (record.studyDone ?? []).includes(from.sessionId);
  const markDone = () => {
    let xp = 0;
    if (update(r => { if ((r.studyDone ?? []).includes(from.sessionId)) return r; const next = toggleStudySession(r, from.sessionId); xp = next.xp; return next.record; }) && xp) useProgress.getState().addXP(xp);
  };
  return (
    <aside className="camp-plan-return no-print" aria-label="From your study plan">
      <p><small>From your plan</small><span>{from.title}</span></p>
      <div className="camp-plan-return-actions">
        {ready && (done
          ? <span className="camp-plan-return-done" role="status"><CheckCircle2 size={16} aria-hidden="true" />Session done</span>
          : <button type="button" className="camp-plan-return-mark" onClick={markDone}><CheckCircle2 size={16} aria-hidden="true" />Mark session done</button>)}
        <Link className="camp-plan-return-back" href="/study-plan" onClick={forgetPlanReturn}><ArrowLeft size={16} aria-hidden="true" />Back to my plan</Link>
      </div>
    </aside>
  );
}
