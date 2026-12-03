"use client";
import { useEffect, useState } from 'react';
import { currentCloudId, localShareConsent, setLocalShareConsent, shareLearningRecords, stopSharingLearningRecords } from '@/lib/learningRecordsClient';
import './learning-records-share.css';

/** Opt-in: the learner decides whether the owner may see their placement, study plan and mock-exam summaries. Off by default. */
export function LearningRecordsShare() {
  const [id, setId] = useState<string | null>(null), [on, setOn] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [updatedAt, setUpdatedAt] = useState<string | null>(null), [ready, setReady] = useState(false);
  useEffect(() => {
    const learner = currentCloudId(); setId(learner); if (!learner) { setReady(true); return; }
    let cancelled = false;
    fetch('/api/learners/records', { credentials: 'same-origin', cache: 'no-store', headers: { 'X-EnglishCamp-Learner': learner } }).then(r => r.ok ? r.json() : null).then(async state => {
      if (cancelled || !state) return;
      setLocalShareConsent(learner, !!state.consent); setOn(!!state.consent); setUpdatedAt(state.updatedAt);
      // Keep the shared copy current each time this page opens.
      if (state.consent) { const r = await shareLearningRecords(learner).catch(() => null); if (r && !cancelled) setUpdatedAt(r.updatedAt); }
    }).catch(() => { if (!cancelled) setOn(localShareConsent(learner)); }).finally(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, []);
  async function toggle() {
    if (!id || busy) return; setBusy(true); setError('');
    try { const r = on ? await stopSharingLearningRecords(id) : await shareLearningRecords(id); setOn(r.consent); setUpdatedAt(r.updatedAt); setLocalShareConsent(id, r.consent); }
    catch (e) { setError(e instanceof Error ? e.message : 'Your choice could not be saved.'); }
    finally { setBusy(false); }
  }
  return <section className="camp-records-share" aria-labelledby="records-share-title">
    <div className="camp-records-share-copy">
      <h2 id="records-share-title">Share my results with my teacher</h2>
      <p>Lets the EnglishCamp owner see a summary of your placement level, study plan and mock-exam scores, to guide your learning. Your answers, writing and recordings stay on this device. Turn it off at any time to delete the shared copy.</p>
      {on && updatedAt && <p className="camp-records-share-state" role="status">Shared · updated {new Date(updatedAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>}
      {!id && ready && <p className="camp-records-share-state">Connect an online profile in Your learning session to use this.</p>}
      {error && <p className="camp-records-share-error" role="alert">{error}</p>}
    </div>
    <button type="button" role="switch" aria-checked={on} aria-labelledby="records-share-title" className="camp-records-switch" disabled={!id || busy || !ready} onClick={() => void toggle()}><span aria-hidden="true" /></button>
  </section>;
}
