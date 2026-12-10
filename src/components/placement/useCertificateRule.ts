"use client";
import { useEffect, useState } from "react";
import { validRule, type CertificateRule } from "@/lib/certificateRule";

/** M10: the sessions the achievement certificate needs, read on each visit so an admin change shows at once. */
export function useCertificateRule(enabled: boolean) {
  const [rule, setRule] = useState<CertificateRule | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    fetch("/api/exam/rule", { cache: "no-store", credentials: "same-origin" })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (alive && validRule(d?.certificate)) setRule(d.certificate); })
      .catch(() => {});
    return () => { alive = false; };
  }, [enabled]);
  return rule;
}
