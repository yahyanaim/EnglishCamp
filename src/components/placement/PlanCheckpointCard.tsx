"use client";
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/shadcn/button';
import { cefrProfile } from '@/lib/cefrPlacement';
import type { PlacementRecord } from '@/lib/placement';
import { nextLevel } from '@/lib/sixMonthRoute';
import { archiveActivePlan, skillChanges, type PlanCheckpoint } from '@/lib/studyProgress';
import './plan-checkpoint.css';

const skillName = { reading: 'Reading', listening: 'Listening', writing: 'Writing', speaking: 'Speaking' } as const;

/**
 * Shown after a re-test while a study plan is active. The plan is never changed
 * here unless the learner confirms a rebuild, which archives the current plan first.
 */
export function PlanCheckpointCard({ record, checkpoint, update }: { record: PlacementRecord; checkpoint: PlanCheckpoint; update: (change: (r: PlacementRecord) => PlacementRecord) => boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const schedule = record.schedule;
  if (!schedule) return null;
  const weeks = schedule.weeks || 4;
  const route = weeks === 26 ? `${schedule.startingLevel} → ${nextLevel(schedule.startingLevel)}` : schedule.startingLevel;
  const newLevel = cefrProfile(checkpoint.now).studyLevel;
  const final = checkpoint.stage === 'final';
  const rebuild = () => { if (update(r => archiveActivePlan(r))) router.push('/study-plan'); };

  return (
    <section className="camp-placement-card camp-plan-checkpoint" aria-labelledby="plan-checkpoint-heading">
      <h2 id="plan-checkpoint-heading">{final ? 'Your six months are complete' : Math.abs(checkpoint.week - 13) <= 1 ? 'Mid-point result' : 'Progress check'}</h2>
      <p>
        {final ? 'Here is how far you came. ' : 'Your study plan has not changed. '}
        <strong>{route}</strong> · {checkpoint.done} of {checkpoint.total} sessions done · week {checkpoint.week} of {weeks}
      </p>
      <div className="overflow-x-auto">
        <table className="camp-plan-checkpoint-table">
          <caption className="sr-only">Skill levels at the start of the plan and now</caption>
          <thead><tr><th scope="col">Skill</th><th scope="col">At the start</th><th scope="col">Now</th></tr></thead>
          <tbody>
            {skillChanges(checkpoint.start, checkpoint.now).map(change => (
              <tr key={change.skill}>
                <th scope="row">{skillName[change.skill]}</th>
                <td>{change.start ?? 'Unassessed'}</td>
                <td>{change.now ?? 'Unassessed'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {confirming ? (
        <div className="camp-plan-checkpoint-confirm" role="group" aria-label="Confirm a new plan">
          <p>{final ? `Your finished plan is kept in your history with ${checkpoint.done} sessions done. The new plan starts from ${newLevel}.` : `Your current plan is kept in your history with ${checkpoint.done} sessions done, and a new plan starts from ${newLevel}. Your progress in the current plan stops counting.`}</p>
          <div className="camp-placement-actions">
            <Button onClick={rebuild}>{final ? 'Start my next plan' : 'Yes, rebuild my plan'}</Button>
            <Button variant="outline" onClick={() => setConfirming(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="camp-placement-actions">
          {final ? (
            <>
              <Button onClick={() => setConfirming(true)}>Plan my next six months</Button>
              <Button asChild variant="outline"><Link href="/study-plan">View my study plan</Link></Button>
            </>
          ) : (
            <>
              <Button asChild><Link href="/study-plan">Continue my study plan →</Link></Button>
              <Button variant="outline" onClick={() => setConfirming(true)}>Rebuild my plan from this result</Button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
