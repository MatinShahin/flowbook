// Shareable credentials: a link that carries the certificate details, a verify page that
// shows them and checks them against the certificate rules, a social share card with a QR code, and
// LinkedIn "Add to profile" links. No server: the link itself is the record.
import { h, s } from './dom';
import { APP_NAME, ASSET_BASE, BRAND, DEVELOPER, TRACK_ORDER } from './config';
import { topBar, siteFooter, copyText } from './chrome';
import { certId, certificateSvg, CERT_MIN_QUESTIONS, CERT_MIN_SCORE, type CertData } from './certificate';
import { encodeQr, qrPath } from './qr';
import { icon } from './icons';

const b64url = (str: string) => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = (str: string) => new TextDecoder().decode(Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

/** Fills in the ID for certificates saved before IDs existed. */
export const withId = (c: CertData): CertData => (c.id ? c : { ...c, id: certId(c.name, c.score, c.total, c.at) });

/** The credential's public title, e.g. "Flowbook Systems Navigator" or "Flowbook DevOps Certificate". */
export function credentialTitle(tracks: string[]) {
  return tracks.length === 1 ? `${APP_NAME} ${tracks[0]} Certificate` : `${APP_NAME} Systems Navigator`;
}

/** Compact payload: version|name|score|total|time(base36)|track indexes. */
export function encodeCredential(c: CertData) {
  const idx = c.tracks.map((tr) => TRACK_ORDER.indexOf(tr)).filter((i) => i >= 0).join('.');
  return b64url(['1', c.name, c.score, c.total, c.at.toString(36), idx].join('|'));
}

export function decodeCredential(payload: string): CertData | null {
  try {
    const [v, name, score, total, at36, idx] = unb64url(payload).split('|');
    if (v !== '1' || !name) return null;
    const at = parseInt(at36, 36);
    const data = { name, score: Number(score), total: Number(total), at, tracks: (idx ?? '').split('.').filter(Boolean).map((i) => TRACK_ORDER[Number(i)]).filter(Boolean), id: '' };
    if (![data.score, data.total, data.at].every(Number.isFinite) || data.total <= 0 || data.score < 0 || data.score > data.total) return null;
    data.id = certId(data.name, data.score, data.total, data.at);
    return data;
  } catch {
    return null;
  }
}

export function credentialUrl(cert: CertData) {
  const c = withId(cert);
  // Always the site's home address, whichever page the learner is on, so shared links look clean.
  const base = ASSET_BASE;
  return `${base}#/verify/${encodeCredential(c)}`;
}

export function linkedInAddUrl(cert: CertData) {
  const c = withId(cert);
  const d = new Date(c.at);
  const q = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: credentialTitle(c.tracks),
    organizationName: `${APP_NAME} by ${BRAND.name}`,
    issueYear: String(d.getFullYear()),
    issueMonth: String(d.getMonth() + 1),
    certUrl: credentialUrl(c),
    certId: c.id,
  });
  return `https://www.linkedin.com/profile/add?${q}`;
}

export function linkedInShareUrl(c: CertData) {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(credentialUrl(c))}`;
}

/** A 1200 × 630 card for social posts, with a QR code to the verify page. */
export function shareCardSvg(cert: CertData, logoHref: string) {
  const c = withId(cert);
  const W = 1200, H = 630;
  const font = "Inter, 'Segoe UI', Arial, sans-serif";
  const pct = Math.round((c.score / c.total) * 100);
  const qr = encodeQr(credentialUrl(c), 'L');
  const qn = qr.size + 8;
  const date = new Date(c.at).toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
  const t = (x: number, y: number, size: number, text: string, extra: Record<string, string | number> = {}) =>
    s('text', { x, y, 'font-family': font, 'font-size': size, fill: '#eef1fb', ...extra }, text);
  return s('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'share-card', role: 'img', 'aria-label': `${credentialTitle(c.tracks)} for ${c.name}` },
    s('defs', {},
      s('linearGradient', { id: 'sc-g', x1: 0, y1: 0, x2: 1, y2: 1 }, s('stop', { offset: 0, 'stop-color': '#67e8f9' }), s('stop', { offset: 0.5, 'stop-color': '#818cf8' }), s('stop', { offset: 1, 'stop-color': '#f0abfc' })),
      s('radialGradient', { id: 'sc-a', cx: 0.85, cy: 0.05, r: 0.7 }, s('stop', { offset: 0, 'stop-color': '#4c1d95' }), s('stop', { offset: 1, 'stop-color': '#070912', 'stop-opacity': 0 })),
      s('radialGradient', { id: 'sc-b', cx: 0.05, cy: 1, r: 0.6 }, s('stop', { offset: 0, 'stop-color': '#075985' }), s('stop', { offset: 1, 'stop-color': '#070912', 'stop-opacity': 0 }))),
    s('rect', { width: W, height: H, fill: '#070912' }),
    s('rect', { width: W, height: H, fill: 'url(#sc-a)' }),
    s('rect', { width: W, height: H, fill: 'url(#sc-b)' }),
    s('rect', { x: 14, y: 14, width: W - 28, height: H - 28, rx: 26, fill: 'none', stroke: 'url(#sc-g)', 'stroke-width': 3, opacity: 0.8 }),
    s('image', { href: logoHref, x: 60, y: 52, width: 250, height: 71 }),
    t(64, 190, 22, 'CREDENTIAL', { 'letter-spacing': 4, fill: '#a3acc4', 'font-weight': 700 }),
    t(64, 250, 50, credentialTitle(c.tracks), { 'font-weight': 800, fill: 'url(#sc-g)' }),
    t(64, 340, 64, c.name.length > 26 ? `${c.name.slice(0, 25)}…` : c.name, { 'font-weight': 800 }),
    t(64, 400, 26, `Scored ${pct}% on ${c.total} timed questions`, { fill: '#c9d2ea' }),
    t(64, 440, 22, c.tracks.length > 3 ? `${c.tracks.slice(0, 3).join(' · ')} +${c.tracks.length - 3}` : c.tracks.join(' · '), { fill: '#a3acc4' }),
    t(64, 560, 20, `${date}  ·  ID ${c.id}  ·  ${APP_NAME} by ${DEVELOPER}`, { fill: '#a3acc4' }),
    s('g', { transform: `translate(${W - 330},${H - 390})` },
      s('rect', { width: 270, height: 300, rx: 20, fill: '#ffffff' }),
      s('svg', { x: 15, y: 15, width: 240, height: 240, viewBox: `0 0 ${qn} ${qn}`, 'shape-rendering': 'crispEdges' }, s('path', { d: qrPath(qr), fill: '#0b1020' })),
      s('text', { x: 135, y: 282, 'text-anchor': 'middle', 'font-family': font, 'font-size': 18, 'font-weight': 700, fill: '#0b1020' }, 'Scan to verify')));
}

async function dataUrl(src: string) {
  try {
    const blob = await (await fetch(src)).blob();
    return await new Promise<string>((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => res(src);
      r.readAsDataURL(blob);
    });
  } catch {
    return src;
  }
}

/** Renders an SVG to a PNG and downloads it. */
export async function downloadSvgAsPng(svg: SVGSVGElement, w: number, hgt: number, filename: string) {
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('render failed')); img.src = url; });
    const canvas = document.createElement('canvas');
    canvas.width = w * 2;
    canvas.height = hgt * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const png = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
    if (!png) return;
    const a = h('a', { href: URL.createObjectURL(png), download: filename });
    document.body.append(a);
    a.click();
    a.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Buttons for sharing a credential: LinkedIn add/share, copy link, share card. */
export function shareActions(cert: CertData) {
  const c = withId(cert);
  const status = h('span', { class: 'share-status', 'aria-live': 'polite' });
  const card = async () => {
    const svg = shareCardSvg(c, await dataUrl(BRAND.logoDark));
    await downloadSvgAsPng(svg, 1200, 630, `flowbook-credential-${c.id}.png`);
  };
  return h('div', { class: 'share-actions' },
    h('a', { class: 'btn linkedin', href: linkedInAddUrl(c), target: '_blank', rel: 'noopener', 'data-share': 'linkedin-add' }, icon('linkedin', 18), 'Add to LinkedIn profile'),
    h('a', { class: 'btn', href: linkedInShareUrl(c), target: '_blank', rel: 'noopener', 'data-share': 'linkedin-post' }, icon('megaphone', 16), 'Share a post'),
    h('button', { class: 'btn', 'data-share': 'copy', onclick: () => void copyText(credentialUrl(c), status) }, icon('link', 16), 'Copy credential link'),
    h('button', { class: 'btn', 'data-share': 'card', onclick: () => void card() }, icon('image', 16), 'Download share card'),
    status);
}

/** #/verify/<payload>: shows a shared credential and whether it meets the certificate rules. */
export function renderVerify(root: HTMLElement, payload: string): () => void {
  const c = decodeCredential(payload);
  document.title = c ? `${c.name} · ${credentialTitle(c.tracks)}` : `Credential not found · ${APP_NAME}`;
  const frame = h('div', { class: 'cert-frame verify-frame' });
  const pct = c ? Math.round((c.score / c.total) * 100) : 0;
  const qualifies = !!c && c.total >= CERT_MIN_QUESTIONS && pct >= CERT_MIN_SCORE;
  if (c) void certificateSvg(c).then((svg) => frame.replaceChildren(svg));
  root.replaceChildren(h('div', { class: 'cert-page verify-page' },
    topBar('certification'),
    c
      ? h('div', {},
          h('header', { class: 'page-hero compact' },
            h('div', { class: `verify-badge ${qualifies ? 'ok' : 'bad'}` }, ...(qualifies ? [icon('shieldCheck', 16), 'Meets the certificate rules'] : [icon('x', 16), 'These details do not meet the certificate rules'])),
            h('h1', {}, credentialTitle(c.tracks)),
            h('p', { class: 'lede' }, `Awarded to `, h('strong', {}, c.name), ` for scoring ${pct}% on ${c.total} timed questions`, c.tracks.length ? ` in ${c.tracks.join(', ')}` : '', `.`)),
          h('dl', { class: 'verify-facts' },
            h('div', {}, h('dt', {}, 'Certificate ID'), h('dd', {}, h('code', {}, c.id))),
            h('div', {}, h('dt', {}, 'Issued'), h('dd', {}, new Date(c.at).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }))),
            h('div', {}, h('dt', {}, 'Score'), h('dd', {}, `${c.score} / ${c.total} (${pct}%)`)),
            h('div', {}, h('dt', {}, 'Issuer'), h('dd', {}, `${APP_NAME} · ${BRAND.name}`))),
          frame,
          h('p', { class: 'verify-note' }, `About this check: Flowbook has no accounts or server, so exams run in the learner's own browser and the details live in this link. This page confirms the score meets the certificate rules (${CERT_MIN_SCORE}% or more on ${CERT_MIN_QUESTIONS}+ questions). It cannot confirm who took the exam, that it was supervised, or that the link was not changed. To cross-check, compare the certificate ID above with the one on the certificate the learner shared with you.`),
          h('div', { class: 'verify-cta' }, h('a', { class: 'btn primary big', href: '#/certification' }, icon('award', 20), 'Earn your own credential'), h('a', { class: 'btn big', href: '#/' }, 'Start learning free')))
      : h('header', { class: 'page-hero compact' },
          h('div', { class: 'verify-badge bad' }, icon('x', 16), 'Not a valid credential link'),
          h('h1', {}, 'We could not read this credential'),
          h('p', { class: 'lede' }, 'The link may be incomplete. Ask the owner to copy it again from their certificate.'),
          h('div', { class: 'verify-cta' }, h('a', { class: 'btn primary big', href: '#/certification' }, 'See the exams'))),
    siteFooter()));
  return () => {};
}
