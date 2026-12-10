"use client";
import { useMemo } from "react";
import QRCode from "qrcode";
import { BrandMark } from "@/components/brand/BrandMark";
import "@/app/certificate/certificate.css";

export type CertificateSkill = "reading" | "listening" | "writing" | "speaking";
export type CertificateData = { id: string; kind: string; name: string; level: string; levelName: string; skills: Record<CertificateSkill, { level: string | null }>; testVersion?: string; issuedAt: number; revokedAt: number | null; public?: boolean; startLevel?: string | null; sessionsDone?: number | null; hours?: number | null };

const SKILLS: [CertificateSkill, string][] = [["reading", "Reading"], ["listening", "Listening"], ["writing", "Writing"], ["speaking", "Speaking"]];
const day = (s: number) => new Date(s * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const spaced = (id: string) => id.replace(/(.{4})(?=.)/g, "$1 ");
export const CERTIFICATE_LEVEL_NAME: Record<string, string> = { "Pre-A1": "Foundations", A1: "Beginner", A2: "Elementary", B1: "Intermediate", B2: "Upper intermediate", C1: "Advanced", C2: "Proficient" };

function Qr({ value }: { value: string }) {
  const path = useMemo(() => { const q = QRCode.create(value, { errorCorrectionLevel: "M" }), n = q.modules.size; let d = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.modules.data[y * n + x]) d += `M${x + 2} ${y + 2}h1v1h-1z`; return { d, size: n + 4 }; }, [value]);
  return <svg className="camp-cert-qr" viewBox={`0 0 ${path.size} ${path.size}`} role="img" aria-label="QR code to check this certificate"><rect width={path.size} height={path.size} fill="#fff" /><path d={path.d} fill="#1f1530" /></svg>;
}

/**
 * The printable certificate. Level only: no framework wording on the certificate itself.
 * `sample` draws the same sheet with a SAMPLE mark and no real ID (shown before the learner has one).
 */
export function CertificateSheet({ c, url, sample = false }: { c: CertificateData; url: string; sample?: boolean }) {
  return <article className="camp-cert-sheet" data-sample={sample || undefined} aria-label={sample ? `Sample certificate for ${c.name}` : `Certificate for ${c.name}`}>
    <div className="camp-cert-main">
      <header className="camp-cert-brand"><BrandMark size={40} /><strong>EnglishCamp</strong></header>
      <p className="camp-cert-kind">{c.kind === "achievement" ? "EnglishCamp 6-month programme" : "EnglishCamp level test"}</p>
      <p className="camp-cert-date">Issued {day(c.issuedAt)}</p>
      <h1 className="camp-cert-name">{c.name}</h1>
      <p className="camp-cert-line">{c.kind === "achievement" ? "has completed the EnglishCamp 6-month programme and reached" : "has completed the EnglishCamp level test and reached"}</p>
      <p className="camp-cert-level">Level {c.level} · {c.levelName}</p>
      <ul className="camp-cert-skills">{SKILLS.map(([k, label]) => <li key={k} data-assessed={!!c.skills[k]?.level}><span aria-hidden="true">{c.skills[k]?.level ? "✓" : "·"}</span>{label}<small>{c.skills[k]?.level ? "Assessed" : "Not assessed"}</small></li>)}</ul>
      <footer className="camp-cert-foot">
        <Qr value={url} />
        <div><p>Certificate ID <b>{sample ? "XXXX XXXX XXXX" : spaced(c.id)}</b></p><p>Check it at <b>{url.replace(/^https?:\/\//, "")}</b></p><p className="camp-cert-disclaimer">An EnglishCamp study estimate from an online test. Not an official Cambridge English or British Council certificate.</p></div>
      </footer>
    </div>
    <aside className="camp-cert-band" aria-hidden="true">
      <div className="camp-cert-seal"><span>Level</span><strong>{c.level}</strong><small>{c.levelName}</small></div>
      <p>Level certificate</p>
    </aside>
    {c.revokedAt && <div className="camp-cert-void" role="note">Revoked</div>}
  </article>;
}
