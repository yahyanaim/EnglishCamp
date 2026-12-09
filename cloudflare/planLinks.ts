import type { LearnerEnv } from './learners';

/** M5: links in study-plan sessions that the owner paused (Admin › Plan links). */
const json = (value: unknown, status = 200, cache = 'no-store') => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache } });
const now = () => Math.floor(Date.now() / 1000);
/** A plan link is a site path with an optional ?query or #anchor, e.g. /reading?lesson=tech-computers or /grammar#verb-be. */
export const validPlanHref = (value: unknown): value is string => typeof value === 'string' && value.length <= 160 && /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*(?:\?(?:lesson|scenario|task|trainer|view)=[a-z0-9-]+|#[a-z0-9-]+)?$/.test(value);

async function paused(db: NonNullable<LearnerEnv['LEARNERS_DB']>) {
  try {
    const row = await db.prepare("SELECT json_group_array(json_object('href',href,'paused_at',paused_at,'note',note)) payload FROM (SELECT href,paused_at,note FROM cloud_plan_link_pauses ORDER BY paused_at DESC)").first<{ payload: string }>();
    return JSON.parse(row?.payload || '[]') as { href: string; paused_at: number; note: string }[];
  } catch { return []; }
}

/** GET /api/plan-links: the paused links, so session cards open the section page instead. */
export async function publicPlanLinks(request: Request, env: LearnerEnv) {
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  if (!env.LEARNERS_DB) return json({ paused: [] }, 200, 'public, max-age=60');
  return json({ paused: (await paused(env.LEARNERS_DB)).map(p => p.href) }, 200, 'private, max-age=60');
}

/** Admin actions: plan-links (GET) and plan-links-pause (POST { href, paused, note }). */
export async function planLinksAdmin(action: string, request: Request, env: LearnerEnv, body?: Record<string, unknown>) {
  const db = env.LEARNERS_DB;
  if (!db) return json({ error: 'The learner database is not configured.' }, 503);
  try {
    if (action === 'plan-links' && request.method === 'GET') return json({ paused: (await paused(db)).map(p => ({ href: p.href, pausedAt: p.paused_at, note: p.note })) });
    if (action === 'plan-links-pause' && request.method === 'POST') {
      const href = body?.href, pause = body?.paused === true, note = typeof body?.note === 'string' ? body.note.trim().slice(0, 200) : '';
      if (!validPlanHref(href)) return json({ error: 'Choose a valid plan link.' }, 400);
      const at = now();
      await db.batch([
        pause ? db.prepare('INSERT INTO cloud_plan_link_pauses(href,paused_at,note) VALUES(?,?,?) ON CONFLICT(href) DO UPDATE SET paused_at=excluded.paused_at,note=excluded.note').bind(href, at, note)
          : db.prepare('DELETE FROM cloud_plan_link_pauses WHERE href=?').bind(href),
        db.prepare("INSERT INTO cloud_admin_audit(at,action,detail) VALUES(?,'plan-link',?)").bind(at, `${pause ? 'Paused' : 'Resumed'} ${href}${note ? ` (${note})` : ''}`),
      ]);
      return json({ ok: true, href, paused: pause });
    }
    return json({ error: 'Not found.' }, 404);
  } catch {
    return json({ error: 'Plan links are temporarily unavailable. Nothing was changed.' }, 503);
  }
}
