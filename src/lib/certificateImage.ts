/**
 * M10: certificate images drawn in the browser (no server cost).
 * - full: the whole certificate, A4 landscape proportions, for downloading.
 * - social: 1200 × 630 for link posts. Without a name it is the generic level image used for link previews.
 * Pure drawing code with no imports, so the build script can run it to make the six level preview images.
 */
export type ImageCertificate = {
  id: string; kind: string; name?: string; level: string; levelName: string; issuedAt: number;
  skills?: Record<string, { level: string | null }>; startLevel?: string | null; sessionsDone?: number | null; hours?: number | null;
};
export type ImageAssets = { logo: CanvasImageSource | null; display: string; body: string; brand?: string };
export type ImageQr = { size: number; dark: (x: number, y: number) => boolean } | null;

const INK = '#1f1530', MUTED = '#5b5070', LINE = '#e7e2f0';
const day = (s: number) => new Date(s * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const spaced = (id: string) => id.replace(/(.{4})(?=.)/g, '$1 ');
const SKILLS: [string, string][] = [['reading', 'Reading'], ['listening', 'Listening'], ['writing', 'Writing'], ['speaking', 'Speaking']];

function fit(ctx: CanvasRenderingContext2D, text: string, weight: number, max: number, family: string, width: number, min = 12) {
  let size = max;
  for (; size > min; size -= 2) { ctx.font = `${weight} ${size}px ${family}`; if (ctx.measureText(text).width <= width) break; }
  ctx.font = `${weight} ${size}px ${family}`;
  return size;
}
function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lineHeight: number) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) { const next = line ? line + ' ' + w : w; if (ctx.measureText(next).width > width && line) { ctx.fillText(line, x, yy); line = w; yy += lineHeight; } else line = next; }
  if (line) ctx.fillText(line, x, yy);
  return yy + lineHeight;
}

/** The coloured band with a guilloché-style rosette seal (fine interlaced rings), drawn still for images. */
function band(ctx: CanvasRenderingContext2D, x: number, w: number, h: number, c: ImageCertificate, a: ImageAssets) {
  const brand = a.brand || '#7e22ce', g = ctx.createLinearGradient(x, 0, x + w, h);
  g.addColorStop(0, brand); g.addColorStop(1, '#3b0764');
  ctx.fillStyle = g; ctx.fillRect(x, 0, w, h);
  const cx = x + w / 2, cy = h * 0.44, r = Math.min(w * 0.36, h * 0.24);
  // Rosette: rotated ellipses make the interlaced lines of a banknote seal.
  ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = Math.max(1, r / 160);
  for (let i = 0; i < 36; i++) { ctx.rotate(Math.PI / 36); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.18, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  // Metallic foil disc.
  const foil = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  foil.addColorStop(0, 'rgba(255,255,255,.95)'); foil.addColorStop(0.45, 'rgba(233,213,255,.9)'); foil.addColorStop(0.55, 'rgba(196,181,253,.9)'); foil.addColorStop(1, 'rgba(255,255,255,.95)');
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.fillStyle = foil; ctx.fill();
  ctx.lineWidth = Math.max(2, r / 40); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.66, 0, Math.PI * 2); ctx.lineWidth = Math.max(1, r / 120); ctx.strokeStyle = 'rgba(88,28,135,.45)'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.fillStyle = '#3b0764';
  ctx.font = `800 ${Math.round(r * 0.13)}px ${a.body}`; ctx.fillText('LEVEL', cx, cy - r * 0.3);
  ctx.font = `800 ${Math.round(r * 0.52)}px ${a.display}`; ctx.fillText(c.level, cx, cy + r * 0.2);
  ctx.font = `700 ${Math.round(r * 0.12)}px ${a.body}`; ctx.fillText(c.levelName, cx, cy + r * 0.44);
  ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(r * 0.14)}px ${a.body}`; ctx.fillText('LEVEL CERTIFICATE', cx, cy + r * 1.45);
  ctx.textAlign = 'left';
}

function brandRow(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, a: ImageAssets) {
  if (a.logo) ctx.drawImage(a.logo, x, y, size, size);
  ctx.fillStyle = INK; ctx.font = `800 ${Math.round(size * 0.6)}px ${a.display}`; ctx.textBaseline = 'middle';
  ctx.fillText('EnglishCamp', x + size * 1.25, y + size / 2); ctx.textBaseline = 'alphabetic';
}

export function drawCertificate(canvas: HTMLCanvasElement, c: ImageCertificate, url: string, kind: 'full' | 'social', a: ImageAssets, qr: ImageQr = null) {
  const W = kind === 'full' ? 2000 : 1200, H = kind === 'full' ? 1414 : 630;
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  const bandW = Math.round(W * (kind === 'full' ? 0.3 : 0.34)), left = Math.round(W * 0.06), width = W - bandW - left * 1.6;
  band(ctx, W - bandW, bandW, H, c, a);
  const brand = a.brand || '#7e22ce', achievement = c.kind === 'achievement';
  if (kind === 'social') {
    brandRow(ctx, left, 60, 64, a);
    ctx.fillStyle = MUTED; ctx.font = `700 26px ${a.body}`;
    ctx.fillText(achievement ? 'EnglishCamp 6-month programme' : 'EnglishCamp level test', left, 200);
    ctx.fillStyle = INK;
    if (c.name) { fit(ctx, c.name, 800, 76, a.display, width); ctx.fillText(c.name, left, 300); ctx.fillStyle = MUTED; ctx.font = `600 30px ${a.body}`; ctx.fillText('reached', left, 356); }
    else { ctx.font = `800 64px ${a.display}`; ctx.fillText('Level certificate', left, 300); }
    ctx.fillStyle = brand; fit(ctx, `Level ${c.level} · ${c.levelName}`, 800, 56, a.display, width); ctx.fillText(`Level ${c.level} · ${c.levelName}`, left, c.name ? 430 : 390);
    ctx.fillStyle = MUTED; ctx.font = `600 22px ${a.body}`; ctx.fillText(url.replace(/^https?:\/\//, ''), left, H - 60);
    return canvas;
  }
  // Full certificate.
  let y = 110;
  brandRow(ctx, left, y, 84, a); y += 190;
  ctx.fillStyle = brand; ctx.font = `800 30px ${a.body}`; ctx.fillText((achievement ? 'EnglishCamp 6-month programme' : 'EnglishCamp level test').toUpperCase(), left, y);
  y += 56; ctx.fillStyle = MUTED; ctx.font = `600 30px ${a.body}`; ctx.fillText(`Issued ${day(c.issuedAt)}`, left, y);
  y += 150; ctx.fillStyle = INK; fit(ctx, c.name || '', 800, 120, a.display, width); ctx.fillText(c.name || '', left, y);
  y += 80; ctx.fillStyle = MUTED; ctx.font = `600 36px ${a.body}`;
  y = wrap(ctx, achievement ? 'has completed the EnglishCamp 6-month programme and reached' : 'has completed the EnglishCamp level test and reached', left, y, width, 48);
  y += 40; ctx.fillStyle = brand; fit(ctx, `Level ${c.level} · ${c.levelName}`, 800, 76, a.display, width); ctx.fillText(`Level ${c.level} · ${c.levelName}`, left, y);
  if (achievement && (c.startLevel || c.sessionsDone)) {
    y += 56; ctx.fillStyle = MUTED; ctx.font = `600 28px ${a.body}`;
    ctx.fillText([c.startLevel ? `Started at ${c.startLevel}` : '', c.sessionsDone ? `${c.sessionsDone} sessions` : '', c.hours ? `${c.hours} hours of study` : ''].filter(Boolean).join(' · '), left, y);
  }
  if (c.skills) {
    y += 80; let x = left; ctx.font = `700 28px ${a.body}`;
    for (const [k, label] of SKILLS) {
      const ok = !!c.skills[k]?.level, text = `${ok ? '✓' : '·'} ${label}`, w = ctx.measureText(text).width + 44;
      ctx.fillStyle = ok ? '#f3e8ff' : '#f4f4f5'; ctx.beginPath(); ctx.roundRect(x, y - 38, w, 54, 27); ctx.fill();
      ctx.fillStyle = ok ? '#581c87' : MUTED; ctx.fillText(text, x + 22, y - 2); x += w + 16;
    }
  }
  // Foot: QR, ID, address and the study-estimate line.
  const footY = H - 250; ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(left, footY - 30); ctx.lineTo(left + width, footY - 30); ctx.stroke();
  if (qr) { const cell = 180 / (qr.size + 4); ctx.fillStyle = '#fff'; ctx.fillRect(left, footY, 180, 180); ctx.fillStyle = INK; for (let yy = 0; yy < qr.size; yy++) for (let xx = 0; xx < qr.size; xx++) if (qr.dark(xx, yy)) ctx.fillRect(left + (xx + 2) * cell, footY + (yy + 2) * cell, Math.ceil(cell), Math.ceil(cell)); }
  const tx = left + (qr ? 220 : 0); ctx.fillStyle = INK; ctx.font = `700 28px ${a.body}`; ctx.fillText(`Certificate ID ${spaced(c.id)}`, tx, footY + 40);
  ctx.fillStyle = MUTED; ctx.font = `600 26px ${a.body}`; ctx.fillText(`Check it at ${url.replace(/^https?:\/\//, '')}`, tx, footY + 86);
  ctx.font = `500 22px ${a.body}`; wrap(ctx, 'An EnglishCamp study estimate from an online test. Not an official Cambridge English or British Council certificate.', tx, footY + 132, width - (tx - left), 30);
  return canvas;
}
