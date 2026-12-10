"use client";
import { useState } from "react";
import QRCode from "qrcode";
import { BadgePlus, Check, Copy, Download, Eye, EyeOff, Image as ImageIcon, MessageCircle, Send, Share2 } from "lucide-react";
import { Button } from "@/components/ui/shadcn/button";
import { drawCertificate, type ImageCertificate } from "@/lib/certificateImage";

export type SharePlatform = "linkedin-profile" | "linkedin" | "x" | "facebook" | "whatsapp" | "copy" | "image" | "native";

/** The ready line used in posts. */
export const shareLine = (level: string) => `I reached ${level} in English with EnglishCamp`;

/** LinkedIn's public Add to Profile link: the add-certification form, pre-filled. The issuer is the plain name. */
export function linkedInProfileUrl(c: { id: string; level: string; issuedAt: number }, url: string) {
  const d = new Date(c.issuedAt * 1000);
  const q = new URLSearchParams({ startTask: "CERTIFICATION_NAME", name: `English — Level ${c.level}`, organizationName: "EnglishCamp", issueYear: String(d.getFullYear()), issueMonth: String(d.getMonth() + 1), certUrl: url, certId: c.id });
  return `https://www.linkedin.com/profile/add?${q.toString()}`;
}
export function shareLinks(level: string, url: string) {
  const text = shareLine(level), e = encodeURIComponent;
  return {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`,
    x: `https://twitter.com/intent/tweet?text=${e(text)}&url=${e(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,
    whatsapp: `https://wa.me/?text=${e(`${text} ${url}`)}`,
  };
}

/** Counts a share on the server: numbers only, never who shared. Failures are ignored. */
function count(id: string, platform: SharePlatform) {
  try { void fetch(`/api/certificates/${encodeURIComponent(id)}/share`, { method: "POST", keepalive: true, credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ platform }) }).catch(() => {}); } catch { /* offline */ }
}

async function render(c: ImageCertificate, url: string, kind: "full" | "social") {
  const root = getComputedStyle(document.documentElement);
  const display = (root.getPropertyValue("--font-display").trim() || "Nunito") + ", Nunito, sans-serif";
  const body = (getComputedStyle(document.body).fontFamily || "sans-serif");
  const brand = root.getPropertyValue("--camp-purple").trim() || "#7e22ce";
  await Promise.all([`800 40px ${display}`, `600 30px ${body}`, `700 30px ${body}`].map(f => document.fonts?.load(f).catch(() => null)));
  const logo = await new Promise<HTMLImageElement | null>(resolve => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = "/media/brand/englishcamp-mascot-256.png"; });
  let qr = null;
  if (kind === "full") { const q = QRCode.create(url, { errorCorrectionLevel: "M" }); qr = { size: q.modules.size, dark: (x: number, y: number) => !!q.modules.data[y * q.modules.size + x] }; }
  const canvas = drawCertificate(document.createElement("canvas"), c, url, kind, { logo, display, body, brand }, qr);
  return await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error("The image could not be made."))), "image/png"));
}
function save(blob: Blob, name: string) {
  const href = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(href), 1000);
}

/**
 * Share panel on the certificate page. The owner gets Add to LinkedIn profile, the images, the phone's share sheet
 * and the privacy switch; anyone viewing a public certificate gets the post links and Copy link.
 */
export function CertificateShare({ c, url, owner, isPublic, onPublicChange }: { c: ImageCertificate; url: string; owner: boolean; isPublic: boolean; onPublicChange?: (next: boolean) => Promise<void> }) {
  const [copied, setCopied] = useState(false), [busy, setBusy] = useState(""), [problem, setProblem] = useState("");
  const links = shareLinks(c.level, url), canNative = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const file = `englishcamp-certificate-${c.level}-${c.id}`;
  async function copy() { try { await navigator.clipboard.writeText(url); setCopied(true); count(c.id, "copy"); setTimeout(() => setCopied(false), 1800); } catch { setProblem("Copy did not work. Select the address in the bar above instead."); } }
  async function download(kind: "full" | "social") {
    setBusy(kind); setProblem("");
    try { save(await render(c, url, kind), `${file}${kind === "social" ? "-1200x630" : ""}.png`); count(c.id, "image"); }
    catch (e) { setProblem(e instanceof Error ? e.message : "The image could not be made."); } finally { setBusy(""); }
  }
  async function native() {
    setProblem("");
    try {
      const data: ShareData = { title: "My EnglishCamp certificate", text: shareLine(c.level), url };
      try { const image = new File([await render(c, url, "social")], `${file}.png`, { type: "image/png" }); if (navigator.canShare?.({ files: [image] })) data.files = [image]; } catch { /* share the link only */ }
      await navigator.share(data); count(c.id, "native");
    } catch (e) { if (!(e instanceof DOMException && e.name === "AbortError")) setProblem("Sharing did not open. Use one of the links instead."); }
  }
  const out = (platform: SharePlatform, href: string, label: string, icon: React.ReactNode) =>
    <a className="camp-cert-share-link" href={href} target="_blank" rel="noopener noreferrer" onClick={() => count(c.id, platform)}>{icon}{label}<span className="sr-only"> (opens in a new tab)</span></a>;

  if (!isPublic) return owner ? <section className="camp-cert-share" aria-labelledby="cert-share-title">
    <h2 id="cert-share-title">Share your certificate</h2>
    <p>Your certificate page is private: anyone opening the link sees “This certificate is not public” and no name. Make it public to share it.</p>
    {onPublicChange && <div className="camp-cert-share-row"><Button type="button" disabled={busy === "privacy"} onClick={async () => { setBusy("privacy"); try { await onPublicChange(true); } catch { setProblem("Nothing was changed. Try again."); } finally { setBusy(""); } }}><Eye size={16} aria-hidden="true" />Make my certificate page public</Button></div>}
    {problem && <p className="camp-cert-share-error" role="alert">{problem}</p>}
  </section> : null;

  return <section className="camp-cert-share" aria-labelledby="cert-share-title">
    <h2 id="cert-share-title">{owner ? "Share your certificate" : "Share this certificate"}</h2>
    {owner && <div className="camp-cert-share-row">
      <a className="camp-cert-share-link" data-primary href={linkedInProfileUrl(c, url)} target="_blank" rel="noopener noreferrer" onClick={() => count(c.id, "linkedin-profile")}><BadgePlus size={16} aria-hidden="true" />Add to LinkedIn profile<span className="sr-only"> (opens in a new tab)</span></a>
      <p className="camp-cert-share-note">Opens LinkedIn’s add-certification form with “English — Level {c.level}”, issuer EnglishCamp, the date, this link and the certificate ID.</p>
    </div>}
    <div className="camp-cert-share-row" role="group" aria-label="Post a link">
      {out("linkedin", links.linkedin, "LinkedIn post", <Send size={16} aria-hidden="true" />)}
      {out("x", links.x, "X", <Send size={16} aria-hidden="true" />)}
      {out("facebook", links.facebook, "Facebook", <Send size={16} aria-hidden="true" />)}
      {out("whatsapp", links.whatsapp, "WhatsApp", <MessageCircle size={16} aria-hidden="true" />)}
    </div>
    <div className="camp-cert-share-row">
      <Button type="button" variant="outline" onClick={() => void copy()}>{copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? "Link copied" : "Copy link"}</Button>
      {owner && <>
        <Button type="button" variant="outline" disabled={!!busy} onClick={() => void download("full")}><Download size={16} aria-hidden="true" />{busy === "full" ? "Making the image…" : "Download image"}</Button>
        <Button type="button" variant="outline" disabled={!!busy} onClick={() => void download("social")}><ImageIcon size={16} aria-hidden="true" />{busy === "social" ? "Making the image…" : "Image for posts (1200 × 630)"}</Button>
        {canNative && <Button type="button" variant="outline" onClick={() => void native()}><Share2 size={16} aria-hidden="true" />Share…</Button>}
      </>}
    </div>
    <p className="camp-cert-share-note">Posts carry the link and the line “{shareLine(c.level)}”.</p>
    {owner && onPublicChange && <div className="camp-cert-share-row"><Button type="button" variant="ghost" disabled={busy === "privacy"} onClick={async () => { setBusy("privacy"); try { await onPublicChange(false); } catch { setProblem("Nothing was changed. Try again."); } finally { setBusy(""); } }}><EyeOff size={16} aria-hidden="true" />Make my certificate page private</Button></div>}
    {problem && <p className="camp-cert-share-error" role="alert">{problem}</p>}
  </section>;
}
