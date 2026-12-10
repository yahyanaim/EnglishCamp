"use client";
import { levelLabel } from "@/data/levelTitles";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, CalendarClock, Clock, CreditCard, Landmark, Lock, PlayCircle } from "lucide-react";
import { HubContinue, HubHero } from "@/components/learn/HubHero";
import { CERTIFICATE_LEVEL_NAME, CertificateSheet } from "@/components/certificate/CertificateSheet";
import { useSessionProfile } from "@/components/session/SessionProvider";
import { Button, buttonVariants } from "@/components/ui/shadcn/button";
import { PageLoading } from "@/components/ui/PageLoading";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { ExamRunner } from "@/components/final-exam/ExamRunner";
import { ExamResult } from "@/components/final-exam/ExamResult";
import { examApi, type ExamReview, type ExamStatus, type PaperView } from "@/components/final-exam/types";
import { usePlacementRecord } from "@/components/placement/usePlacementRecord";
import { planDoneCount } from "@/lib/studyProgress";
import { certificateProgress } from "@/lib/certificateRule";
import "./final-exam.css";

type Screen = { kind: "home" } | { kind: "intro"; level: string } | { kind: "exam"; view: PaperView } | { kind: "result"; review: ExamReview };
const waitingLabel = (left: number) => left ? `Passed · certificate after ${left} more ${left === 1 ? "session" : "sessions"}` : "Passed · certificate being issued";
const day = (s: number) => new Date(s * 1000).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const setQuery = (q: Record<string, string> | null) => { const url = new URL(window.location.href); url.search = q ? new URLSearchParams(q).toString() : ""; window.history.replaceState(null, "", url); };

/** Bank transfer for one exam: the learner sends the receipt and the owner approves it. */
function TransferForm({ level, status, onSent }: { level: string; status: ExamStatus; onSent: () => void }) {
  const t = status.transfer!, [file, setFile] = useState<File | null>(null), [reference, setReference] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  async function send() {
    if (!file || busy) return; setBusy(true); setError("");
    try { const form = new FormData(); form.set("receipt", file); if (reference.trim()) form.set("reference", reference.trim()); await examApi("transfer?level=" + level, form); onSent(); }
    catch (e) { setError(e instanceof Error ? e.message : "The receipt could not be sent."); } finally { setBusy(false); }
  }
  return <div className="camp-fx-transfer">
    <p>Transfer <b>{t.priceMad} MAD</b> to the account below, then send a photo or PDF of the receipt. The exam unlocks when the receipt is approved.</p>
    <dl><div><dt>Account holder</dt><dd>{t.holder}</dd></div>{t.bank && <div><dt>Bank</dt><dd>{t.bank}</dd></div>}<div><dt>RIB</dt><dd><code>{t.rib}</code></dd></div></dl>
    {t.instructions && <p className="camp-fx-muted">{t.instructions}</p>}
    <label>Receipt (PNG, JPG, WEBP or PDF, up to 1.5 MB)<input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={e => setFile(e.target.files?.[0] || null)} /></label>
    <label>Reference (optional)<input value={reference} maxLength={120} onChange={e => setReference(e.target.value)} /></label>
    {error && <p className="camp-fx-error" role="alert">{error}</p>}
    <Button type="button" disabled={!file || busy} onClick={send}>{busy ? "Sending…" : "Send the receipt"}</Button>
  </div>;
}

export default function FinalExamPage() {
  const { profile } = useSessionProfile();
  const { record, ready: recordReady } = usePlacementRecord();
  // Done sessions are counted on the server (sessions of weeks that have started); until it answers, show this device's count.
  const localDone = record.schedule ? planDoneCount(record) : 0;
  const [status, setStatus] = useState<ExamStatus | null>(null), [screen, setScreen] = useState<Screen>({ kind: "home" });
  const [error, setError] = useState(""), [notice, setNotice] = useState(""), [busy, setBusy] = useState(""), [consent, setConsent] = useState(false), [transferFor, setTransferFor] = useState("");

  const load = useCallback(async () => { setError(""); try { setStatus(await examApi<ExamStatus>("status")); } catch (e) { setError(e instanceof Error ? e.message : "The exam is unavailable."); } }, []);
  const openAttempt = useCallback(async (id: string, result: boolean) => {
    setBusy("open"); setError("");
    try {
      if (result) { setScreen({ kind: "result", review: await examApi<ExamReview>("result?attempt=" + id) }); setQuery({ attempt: id, view: "result" }); }
      else { setScreen({ kind: "exam", view: await examApi<PaperView>("paper?attempt=" + id) }); setQuery({ attempt: id }); }
    } catch (e) { setError(e instanceof Error ? e.message : "This exam could not be opened."); } finally { setBusy(""); }
  }, []);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search), token = q.get("token"), paid = q.get("paid"), attempt = q.get("attempt");
    (async () => {
      if (paid && token) {
        setBusy("capture");
        try { await examApi("capture", { orderId: token }); setNotice(`Payment received. Your ${paid} exam is unlocked.`); }
        catch (e) { setError(e instanceof Error ? e.message : "The payment could not be confirmed."); }
        finally { setBusy(""); setQuery(null); }
      }
      await load();
      if (attempt) await openAttempt(attempt, q.get("view") === "result");
    })();
  }, [load, openAttempt]);

  // Once the status is known, ask the server to check the rule: a pass waiting for sessions gets its certificate here.
  useEffect(() => {
    if (!status?.certificate || !recordReady || !record.schedule) return;
    let alive = true;
    examApi<{ issued: string[] }>("progress", {})
      .then(r => { if (alive && r.issued?.length) { setNotice("You have done enough sessions: your certificate is issued."); void load(); } })
      .catch(() => { /* the count is sent again on the next visit */ });
    return () => { alive = false; };
  }, [!!status?.certificate, recordReady]); // eslint-disable-line react-hooks/exhaustive-deps

  async function pay(level: string) {
    setBusy("pay-" + level); setError("");
    try { const { approvalUrl } = await examApi<{ approvalUrl: string }>("checkout", { level }); window.location.assign(approvalUrl); }
    catch (e) { setError(e instanceof Error ? e.message : "PayPal could not be opened."); setBusy(""); }
  }
  async function start(level: string) {
    setBusy("start"); setError("");
    try { const { attemptId } = await examApi<{ attemptId: string }>("start", { level }); if (consent) { try { localStorage.setItem("final-" + attemptId + "-consent", "1"); } catch { /* private mode */ } } await openAttempt(attemptId, false); }
    catch (e) { setError(e instanceof Error ? e.message : "The exam could not be started."); setBusy(""); }
  }

  if (screen.kind === "exam") return <PageWrapper><div className="camp-hub-v2 camp-fx-page space-y-6" data-mode="exam">
    <h1 className="sr-only">{screen.view.paper.title}</h1>
    <ExamRunner view={screen.view} consent={consent || Object.values(screen.view.writing).some(w => w.assessed) || Object.values(screen.view.speaking).some(s => s.assessed) || (() => { try { return localStorage.getItem("final-" + screen.view.attemptId + "-consent") === "1"; } catch { return false; } })()} onSubmitted={() => { void load(); void openAttempt(screen.view.attemptId, true); }} />
  </div></PageWrapper>;

  if (screen.kind === "result") return <PageWrapper><div className="camp-hub-v2 camp-fx-page space-y-6">
    <header className="camp-fx-examhead"><span className="camp-lesson-eyebrow">Final exam · {levelLabel(screen.review.level)}</span><h1>Your result</h1>
      <button type="button" className="camp-fx-link" onClick={() => { setScreen({ kind: "home" }); setQuery(null); }}>Back to the final exam</button></header>
    <ExamResult review={screen.review} pass={status?.pass} />
  </div></PageWrapper>;

  if (!status) return <PageWrapper><div className="camp-hub-v2 camp-fx-page space-y-6">{error ? <p className="camp-fx-error" role="alert">{error}</p> : <PageLoading label={busy === "capture" ? "Confirming your payment" : "Loading the final exam"} />}</div></PageWrapper>;

  const sessionsDone = status.sessionsDone ?? localDone;
  const target = status.plan?.target, opens = status.plan?.examOpensAt || null, now = Date.now() / 1000;
  const inProgress = status.attempts.find(a => a.status === "in_progress" && a.deadline > now);

  if (screen.kind === "intro") {
    const level = status.levels.find(l => l.level === screen.level);
    if (!level || level.upcoming) return null;
    return <PageWrapper><div className="camp-hub-v2 camp-fx-page space-y-6">
      <header className="camp-fx-examhead"><span className="camp-lesson-eyebrow">Final exam · {levelLabel(level.level)}</span><h1>Before you start</h1></header>
      <section className="camp-fx-card camp-fx-intro">
        <ol className="camp-fx-sections">{level.sections.map(s => <li key={s.id}><b>{s.title}</b><span>{s.minutes} min</span></li>)}</ol>
        <ul className="camp-fx-points">
          <li>The exam takes about {level.minutes} minutes. Each section has its own timer; when you finish a section you cannot go back.</li>
          <li>You hear each listening recording twice. Use headphones in a quiet room.</li>
          <li>Your answers are saved as you go. If you lose your connection, open this page again to continue.</li>
          <li>One payment gives one attempt.</li>
        </ul>
        <label className="camp-fx-consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /><span>I agree that my writing and my speaking recordings are sent to OpenAI for automatic assessment. Without this, writing and speaking cannot be scored and the exam cannot be passed.</span></label>
        {error && <p className="camp-fx-error" role="alert">{error}</p>}
        <div className="camp-fx-actions">
          <Button type="button" disabled={!consent || busy === "start"} onClick={() => void start(level.level)}><PlayCircle size={16} aria-hidden="true" />{busy === "start" ? "Starting…" : "Start the exam"}</Button>
          <Button type="button" variant="outline" onClick={() => setScreen({ kind: "home" })}>Not now</Button>
        </div>
      </section>
    </div></PageWrapper>;
  }

  // The level the certificate preview shows: the learner's target, or the first exam on offer.
  const certLevel = target || status.levels.find(l => !l.upcoming)?.level || "B1";
  const certExam = status.levels.find((l): l is Extract<typeof l, { upcoming?: false }> => l.level === certLevel && !l.upcoming);
  const canPay = !!certExam && certExam.available && !certExam.paid && !certExam.transferPending && (status.paypal || !!status.transfer);
  const showCertificate = () => document.getElementById("fx-certificate")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const heroNext = certExam?.paid && (certExam.adminGranted || (!!opens && opens <= now))
    ? <HubContinue art="Trophy" kicker="Ready" title={`Start your ${certLevel} exam`} meta={`About ${certExam.minutes} minutes`} onClick={() => setScreen({ kind: "intro", level: certLevel })} />
    : canPay && status.paypal
      ? <HubContinue art="Trophy" kicker={`Unlock for US$${status.price.usd}`} title={`Your ${certLevel} certificate`} meta="Pass the exam to get it · see the certificate below" onClick={() => void pay(certLevel)} />
      : <HubContinue art="Trophy" kicker="Your goal" title={`Level ${certLevel} certificate`} meta="See the certificate you can earn" onClick={showCertificate} />;
  const sampleUrl = typeof location === "undefined" ? "https://englishcamp.example/certificate" : `${location.origin}/certificate`;

  return <PageWrapper><div className="camp-hub-v2 camp-fx-page space-y-6">
    <HubHero eyebrow="End of your programme" title="Final exam" art="Trophy"
      description="One exam at your target level that tests reading, listening, writing, speaking, grammar and vocabulary. Pass it to get your EnglishCamp certificate."
      stats={[{ label: "Your target", value: target || "—" }, { label: "Opens", value: opens ? new Date(opens * 1000).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "Week 26" }, { label: "Price", value: `US$${status.price.usd}` }, { label: "Certificate", value: "Included" }]}
      action={heroNext} />

    {notice && <p className="camp-fx-notice" role="status"><BadgeCheck size={15} aria-hidden="true" />{notice}</p>}
    {error && <p className="camp-fx-error" role="alert">{error}</p>}
    {inProgress && <section className="camp-fx-card camp-fx-continue"><div><h2>Your {inProgress.level} exam is in progress</h2><p className="camp-fx-muted"><Clock size={14} aria-hidden="true" /> It closes on {day(inProgress.deadline)} at {new Date(inProgress.deadline * 1000).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}.</p></div>
      <Button type="button" onClick={() => void openAttempt(inProgress.id, false)}>Continue the exam</Button></section>}

    {!status.plan || status.plan.kind !== "six-month"
      ? <p className="camp-fx-card camp-fx-muted"><CalendarClock size={15} aria-hidden="true" /> The final exam is part of the six-month plan. <Link href="/study-plan">Build your plan</Link> and it opens in week 26.</p>
      : opens && opens > now && <p className="camp-fx-card camp-fx-muted"><CalendarClock size={15} aria-hidden="true" /> Your exam opens on <b>{day(opens)}</b> (week 26). You can pay for it now.</p>}

    <section id="fx-certificate" className="camp-fx-card camp-fx-cert" aria-labelledby="fx-cert-title">
      <div className="camp-fx-cert-copy">
        <span className="camp-lesson-eyebrow">What you get</span>
        <h2 id="fx-cert-title">Your Level {levelLabel(certLevel)} certificate</h2>
        <p>Pass the {certLevel} exam and this certificate is issued in your name, with the level you reached.</p>
        {status.certificate && (() => { const p = certificateProgress(status.certificate, sessionsDone); return <p className="camp-fx-cert-rule" data-met={!p.left}><b>{p.line}</b><span>{p.detail}</span></p>; })()}
        <ul className="camp-fx-cert-points">
          <li><BadgeCheck size={16} aria-hidden="true" />Your name, your level and the four skills you were tested on</li>
          <li><BadgeCheck size={16} aria-hidden="true" />A certificate ID and a QR code anyone can check online</li>
          <li><BadgeCheck size={16} aria-hidden="true" />Print it or save it as a PDF</li>
        </ul>
        {canPay && <div className="camp-fx-actions">
          {status.paypal && <Button type="button" disabled={busy === "pay-" + certLevel} onClick={() => pay(certLevel)}><CreditCard size={15} aria-hidden="true" />{busy === "pay-" + certLevel ? "Opening PayPal…" : `Unlock the ${certLevel} exam for US$${status.price.usd}`}</Button>}
          {status.transfer && <Button type="button" variant="outline" onClick={() => { setTransferFor(certLevel); requestAnimationFrame(() => document.getElementById("fx-level-" + certLevel)?.scrollIntoView({ behavior: "smooth", block: "center" })); }}><Landmark size={15} aria-hidden="true" />Bank transfer ({status.transfer.priceMad} MAD)</Button>}
        </div>}
      </div>
      <figure className="camp-fx-cert-preview">
        <CertificateSheet sample url={sampleUrl} c={{ id: "SAMPLE", kind: "achievement", name: profile?.name || "Your name", level: certLevel, levelName: CERTIFICATE_LEVEL_NAME[certLevel] || "", issuedAt: Math.floor((opens && opens > now ? opens : now)), revokedAt: null,
          skills: { reading: { level: certLevel }, listening: { level: certLevel }, writing: { level: certLevel }, speaking: { level: certLevel } } }} />
        <figcaption>Sample. Your real certificate has your own ID and date.</figcaption>
      </figure>
    </section>

    <section className="camp-fx-levels" aria-label="Exam levels">
      {status.levels.map(l => {
        if (l.upcoming) return <article key={l.level} className="camp-fx-level" data-upcoming><header><span className="camp-fx-badge">{l.level}</span><h2>{l.level} exam</h2></header><p className="camp-fx-muted">Coming soon.</p></article>;
        const isTarget = l.level === target, open = l.adminGranted || (!!opens && opens <= now);
        return <article key={l.level} id={"fx-level-" + l.level} className="camp-fx-level" data-target={isTarget}>
          <header><span className="camp-fx-badge">{l.level}</span><h2>{l.title}</h2>{isTarget && <span className="camp-fx-tag">Your target</span>}</header>
          <p className="camp-fx-muted">Same parts, question types and timing as {l.modelledOn}. About {l.minutes} minutes.</p>
          <ul className="camp-fx-mini">{l.sections.map(s => <li key={s.id}>{s.title} · {s.minutes} min</li>)}</ul>
          {!l.available ? <p className="camp-fx-muted"><Lock size={14} aria-hidden="true" /> Being prepared. It opens soon.</p>
            : l.paid ? (open ? <Button type="button" onClick={() => setScreen({ kind: "intro", level: l.level })}><PlayCircle size={16} aria-hidden="true" />Start the exam</Button>
              : <p className="camp-fx-muted"><BadgeCheck size={14} aria-hidden="true" /> Paid. It opens in week 26.</p>)
            : l.transferPending ? <p className="camp-fx-muted"><Clock size={14} aria-hidden="true" /> Your receipt is being checked.</p>
            : <div className="camp-fx-actions">
                {status.paypal && <Button type="button" disabled={busy === "pay-" + l.level} onClick={() => pay(l.level)}><CreditCard size={15} aria-hidden="true" />{busy === "pay-" + l.level ? "Opening PayPal…" : `Unlock for US$${status.price.usd}`}</Button>}
                {status.transfer && <Button type="button" variant="outline" onClick={() => setTransferFor(transferFor === l.level ? "" : l.level)}><Landmark size={15} aria-hidden="true" />Bank transfer ({status.transfer.priceMad} MAD)</Button>}
                {!status.paypal && !status.transfer && <p className="camp-fx-muted">Payment is not open yet.</p>}
              </div>}
          {transferFor === l.level && status.transfer && <TransferForm level={l.level} status={status} onSent={() => { setTransferFor(""); setNotice("Receipt sent. Your exam unlocks when it is approved."); void load(); }} />}
        </article>;
      })}
    </section>

    {status.attempts.some(a => a.status !== "in_progress") && <section className="camp-fx-card"><h2>Your results</h2><ul className="camp-fx-history">
      {status.attempts.filter(a => a.status !== "in_progress").map(a => <li key={a.id}><span><b>{a.level}</b> · {a.submittedAt ? day(a.submittedAt) : ""}</span><span>{a.overall ?? 0}% · {a.status === "confirmed" ? (a.passed ? (a.certificateId || !status.certificate ? "Passed" : waitingLabel(certificateProgress(status.certificate, sessionsDone).left)) : "Not passed") : "Provisional"}</span>
        <button type="button" className="camp-fx-link" onClick={() => openAttempt(a.id, true)}>See result</button>{a.certificateId && <Link className={buttonVariants({ variant: "outline", size: "sm" })} href={"/certificate/" + a.certificateId}>Certificate</Link>}</li>)}
    </ul></section>}
  </div></PageWrapper>;
}
