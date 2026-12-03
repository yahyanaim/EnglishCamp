"use client";
import { useEffect, useState } from "react";
import type { CefrResult } from "@/lib/cefrPlacement";

/**
 * The server-issued certificate for a finished level test. The server re-grades the answers, so the
 * whole result is sent; the same result always returns the same certificate.
 */
export function usePlacementCertificate(cloudId: string | null | undefined, result: CefrResult | undefined) {
  const [id, setId] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState("");
  useEffect(() => {
    setId(""); setError("");
    if (!cloudId || !result) return;
    let alive = true;
    // Already issued for this result? Then the button opens it instead of asking again.
    fetch("/api/learners/certificate", { cache: "no-store", credentials: "same-origin", headers: { "X-EnglishCamp-Learner": cloudId } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (alive && d?.certificates) setId(d.certificates.find((c: { kind: string; resultId?: string }) => c.kind === "placement" && c.resultId === result.id)?.id || ""); })
      .catch(() => {});
    return () => { alive = false; };
  }, [cloudId, result?.id]);
  async function request(): Promise<string> {
    if (id) return id;
    if (!cloudId || !result) { setError("Sign in with your EnglishCamp profile to get a certificate."); return ""; }
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/learners/certificate", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-EnglishCamp-Learner": cloudId }, body: JSON.stringify({ result }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "The certificate could not be prepared. Please try again.");
      setId(d.id); return d.id as string;
    } catch (e) { setError((e as Error).message); return ""; } finally { setBusy(false); }
  }
  return { id, busy, error, request };
}
