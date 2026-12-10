/**
 * Which plan sessions count: session n of a plan with d study days a week falls in week floor(n/d)+1, and it counts
 * once that week has started (a day of slack for time zones). Shared by the server and the plan page.
 */
const DAY = 86400;
export type CountedPlan = { weeks: number; days_per_week: number; start_date: string };
export function openSessions(plan: CountedPlan, now = Math.floor(Date.now() / 1000)) {
  const start = Math.floor(Date.parse(plan.start_date + 'T00:00:00Z') / 1000), total = plan.weeks * plan.days_per_week;
  if (!Number.isFinite(start) || now + DAY < start) return 0;
  const weeks = Math.min(plan.weeks, Math.floor((now + DAY - start) / (7 * DAY)) + 1);
  return Math.min(total, weeks * plan.days_per_week);
}
/** The done sessions of a 26-week route that the server counts, from the learner's done IDs. */
export function routeSessionIndexes(scheduleId: string, done: string[]) {
  const prefix = `${scheduleId}-route-`;
  return Array.from(new Set(done.filter(id => id.startsWith(prefix)).map(id => Number(id.slice(prefix.length))).filter(n => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b);
}
