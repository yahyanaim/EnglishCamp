"use client";
import Link from "next/link";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import type { PlanMembership } from "./usePlanAccess";

const day = (s: number) => new Date(s * 1000).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
const daysLeft = (until: number) => Math.max(0, Math.ceil((until * 1000 - Date.now()) / 86400000));

/**
 * Shown right after the plan. Locked: week 1 is open and the card explains how to unlock weeks 2–26.
 * Subscribed during the trial: a short confirmation with the first charge date.
 */
export function PlanPaymentCard({ membership, locked, weeks }: { membership: PlanMembership | null; locked: boolean; weeks: number }) {
  if (!membership || membership.mode === "legacy" || !membership.enabled) return null;
  const now = Date.now() / 1000, price = Number(membership.price || 20).toFixed(0), months = membership.periodMonths || 6;
  const trial = membership.trialUntil > now;
  if (!locked) {
    if (!membership.subscribed || !membership.firstChargeAt || membership.firstChargeAt <= now || membership.paidUntil > now) return null;
    return (
      <p className="camp-plan-pay-done" role="status">
        <CheckCircle2 size={16} aria-hidden="true" />
        <span>All {weeks} weeks are unlocked. PayPal takes the first payment of ${price} on {day(membership.firstChargeAt)}, when your free trial ends.</span>
        <Link href="/membership">Membership</Link>
      </p>
    );
  }
  const left = daysLeft(membership.trialUntil);
  return (
    <section className="camp-plan-pay" aria-labelledby="plan-pay-heading">
      <span className="camp-plan-pay-icon" aria-hidden="true"><Lock size={20} /></span>
      <div className="camp-plan-pay-main">
        <p className="camp-route-eyebrow">Week 1 is open</p>
        <h3 id="plan-pay-heading">Unlock weeks 2–{weeks}</h3>
        <p>{trial
          ? <>Subscribe now and keep your free days: PayPal takes the first payment on <b>{day(membership.trialUntil)}</b>, when your trial ends{left ? ` (${left} ${left === 1 ? "day" : "days"} from now)` : ""}. Cancel before then and nothing is charged.</>
          : <>Your free trial has ended. Subscribe to open the whole plan and keep your saved progress.</>}</p>
        <ul>
          <li>Every session, lesson and checkpoint of the {months}-month plan</li>
          <li>The level test again at the end, and your certificate</li>
          <li>Your progress, notes and badges stay with your profile</li>
        </ul>
      </div>
      <div className="camp-plan-pay-offer">
        <p className="camp-plan-pay-price"><strong>${price}</strong><span>{membership.currency || "USD"} · {months} months</span></p>
        {membership.transfer?.latest?.status === "pending"
          ? <p className="camp-plan-pay-pending" role="status">Your bank transfer receipt is being checked. The full plan opens as soon as it is approved.</p>
          : <>
            <Link className="camp-plan-pay-cta" href="/membership?from=plan">Subscribe with PayPal</Link>
            {membership.transfer?.ready && <Link className="camp-plan-pay-alt" href="/membership?from=plan#transfer">Or pay {membership.transfer.priceMad} MAD by bank transfer</Link>}
          </>}
        <small><ShieldCheck size={13} aria-hidden="true" />You approve on PayPal’s page. Renews every {months} months until you cancel.</small>
      </div>
    </section>
  );
}
