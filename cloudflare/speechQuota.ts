import { accessHash, approvedLearner, invitationRequired } from './access';
import type { LearnerEnv } from './learners';
import { isFixedSpeech, neuralVoice, normalizeSpeech, speechAccent, speechResponse, type SpeechEnv } from './speech';
import { AiError } from './aiShared';
import { BURST_LIMITS, clientIp, consumeUsage } from './usageLimits';
import { withUsageOverrides } from './usageSettings';

export type SpeechQuotaEnv = LearnerEnv & SpeechEnv & { SPEECH_DAILY_CHARS_PER_LEARNER?: string };

/** Characters of synthesised speech one learner may request per UTC day (bounded 1,000–1,000,000). */
export function speechDailyChars(env?: SpeechQuotaEnv) {
  const raw = Number(env?.SPEECH_DAILY_CHARS_PER_LEARNER);
  return Number.isInteger(raw) && raw >= 1000 && raw <= 1_000_000 ? raw : 30_000;
}

const json = (body: object, status: number) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

/**
 * Charges the learner's daily character budget before calling the speech provider and refunds it
 * when no audio was produced. Without invitation access there is no learner identity, so only the
 * provider-side guard in speechResponse applies (see the deployment rule in docs/deployment-rules.md).
 */
export async function speechWithQuota(request: Request, env: SpeechQuotaEnv, fetcher: typeof fetch = fetch): Promise<Response> {
  const db = env.LEARNERS_DB;
  if (!db) return speechResponse(request, env, fetcher);
  const learnerId = invitationRequired(env) ? await approvedLearner(request, db) : undefined;
  if (invitationRequired(env) && !learnerId) return json({ error: 'Restore your invited learning profile to use natural audio.' }, 401);
  // Lesson texts (the fixed catalogue) are made once per voice and kept in the edge cache, so a cached clip
  // costs no provider call and no allowance. Personal text is never cached.
  const cached = await cachedLessonAudio(request);
  if (cached?.hit) return cached.hit;
  // Request bursts per learner and per IP, on top of the daily character budget below.
  try { await consumeUsage(db, 'speech', BURST_LIMITS.speech, { learnerId: learnerId || undefined, ip: clientIp(request) }); }
  catch (error) { if (error instanceof AiError) return json({ error: error.message, code: 'speech_rate' }, 429); throw error; }
  if (!learnerId) return remember(cached, await speechResponse(request, env, fetcher));
  let chars = 0;
  try {
    const raw = await request.clone().text();
    if (raw.length <= 25_000) { const input = JSON.parse(raw); if (typeof input?.text === 'string') chars = input.text.length; }
  } catch { /* speechResponse rejects malformed bodies itself */ }
  if (!chars) return remember(cached, await speechResponse(request, env, fetcher));
  const now = Math.floor(Date.now() / 1000), expiry = (Math.floor(now / 86400) + 1) * 86400, limit = speechDailyChars(await withUsageOverrides(db, env));
  const bucket = await accessHash(`speech:learner:${learnerId}:${expiry}`);
  await db.prepare('DELETE FROM cloud_ai_limits WHERE expires_at<?').bind(now).run();
  const charged = await db.prepare('INSERT INTO cloud_ai_limits(bucket,used,expires_at) SELECT ?,?,? WHERE ?<=? ON CONFLICT(bucket) DO UPDATE SET used=used+? WHERE used+?<=? RETURNING used')
    .bind(bucket, chars, expiry, chars, limit, chars, chars, limit).first();
  if (!charged) return json({ error: 'You have used today’s natural-audio allowance. Bundled lesson recordings still work, and the allowance resets tomorrow.', code: 'speech_limit' }, 429);
  const response = await speechResponse(request, env, fetcher);
  if (!response.ok) await db.prepare('UPDATE cloud_ai_limits SET used=MAX(0,used-?) WHERE bucket=?').bind(chars, bucket).run().catch(() => {});
  return remember(cached, response);
}

type LessonCache = { cache: Cache; key: Request; hit?: Response };
const edgeCache = () => (typeof caches !== 'undefined' ? (caches as unknown as { default?: Cache }).default : undefined);
async function cachedLessonAudio(request: Request): Promise<LessonCache | undefined> {
  const cache = edgeCache(); if (!cache) return undefined;
  try {
    const raw = await request.clone().text(); if (raw.length > 25_000) return undefined;
    const input = JSON.parse(raw);
    if (typeof input?.text !== 'string' || !isFixedSpeech(input.text)) return undefined;
    const voice = neuralVoice(input.text, speechAccent(input.accent));
    const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(voice + '\0' + normalizeSpeech(input.text))))).map(b => b.toString(16).padStart(2, '0')).join('');
    const key = new Request(`https://speech-audio.englishcamp.internal/${voice}/${digest}.mp3`);
    const stored = await cache.match(key);
    return { cache, key, hit: stored ? new Response(stored.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=604800', 'X-Content-Type-Options': 'nosniff' } }) : undefined };
  } catch { return undefined; }
}
async function remember(cached: LessonCache | undefined, response: Response) {
  if (!cached || !response.ok) return response;
  const bytes = await response.arrayBuffer();
  await cached.cache.put(cached.key, new Response(bytes, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'public, max-age=31536000' } })).catch(() => {});
  return new Response(bytes, { status: response.status, headers: response.headers });
}
