/**
 * Remembers which plan session the learner opened a lesson from, so the lesson page can offer
 * "Back to my plan" and "Mark session done". Kept in sessionStorage: it belongs to this tab only and
 * expires after a few hours.
 */
export type PlanReturn = { sessionId: string; title: string; path: string; at: number };
const KEY = "englishcamp-plan-return";
export const PLAN_RETURN_HOURS = 4;

/** The page part of a link: `/reading?lesson=x` and `/grammar#y` give `/reading` and `/grammar`. */
export const planReturnPath = (href: string) => href.split(/[?#]/)[0] || "/";

export function rememberPlanReturn(sessionId: string, title: string, href: string, now = Date.now()) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ sessionId, title, path: planReturnPath(href), at: now } satisfies PlanReturn)); } catch { /* storage unavailable */ }
}

/** The remembered session when the learner is on the page it opened and it is recent enough. */
export function readPlanReturn(pathname: string, now = Date.now()): PlanReturn | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || "null") as PlanReturn | null;
    if (!v || typeof v.sessionId !== "string" || typeof v.path !== "string" || typeof v.at !== "number") return null;
    if (now - v.at > PLAN_RETURN_HOURS * 3_600_000 || now < v.at) return null;
    return v.path === pathname ? v : null;
  } catch { return null; }
}

export function forgetPlanReturn() { try { sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ } }
