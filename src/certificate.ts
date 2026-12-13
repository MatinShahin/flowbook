// Printable / downloadable certificate for passing an exam.
import { h, s } from './dom';
import { APP_NAME, BRAND, DEVELOPER } from './config';
import { t, num } from './i18n';

import { award } from './journey';
import { shareActions, credentialUrl, withId } from './credential';
import { encodeQr, qrPath } from './qr';
import { icon } from './icons';

export const CERT_KEY = 'flowbook:certs:v1';
export const CERT_MIN_QUESTIONS = 20;
export const CERT_MIN_SCORE = 80;

export interface CertData {
  name: string;
  score: number;
  total: number;
  tracks: string[];
  at: number;
  id: string;
}

/** Short, stable id derived from the certificate's contents. */
export function certId(name: string, score: number, total: number, at: number) {
  let hsh = 2166136261;
  for (const ch of `${name}|${score}|${total}|${at}`) hsh = Math.imul(hsh ^ ch.charCodeAt(0), 16777619);
  return `FB-${(hsh >>> 0).toString(36).toUpperCase().padStart(7, '0')}`;
}

export function saveCert(c: CertData) {
  try {
    const list = JSON.parse(localStorage.getItem(CERT_KEY) ?? '[]');
    localStorage.setItem(CERT_KEY, JSON.stringify([c, ...(Array.isArray(list) ? list : [])].slice(0, 20)));
    award({ type: 'certificate' });
  } catch {
    /* storage unavailable */
  }
}

async function toDataUrl(src: string): Promise<string> {
  try {
    const blob = await (await fetch(src)).blob();
    return await new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result));
      r.onerror = () => res(src);
      r.readAsDataURL(blob);
    });
  } catch {
    return src;
  }
}

/** Draws the certificate as an SVG (1200 × 850). */
export async function certificateSvg(cert: CertData): Promise<SVGSVGElement> {
  const c = withId(cert);
  const qr = encodeQr(credentialUrl(c), 'L');
  const qn = qr.size + 8;
  const W = 1200;
  const H = 850;
  const font = "Inter, 'Segoe UI', Arial, sans-serif";
  const logo = await toDataUrl(BRAND.logoLight);
  const pct = Math.round((c.score / c.total) * 100);
  const date = new Date(c.at).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
  const tracks = c.tracks.length > 4 ? `${c.tracks.slice(0, 4).join(' · ')} +${num(c.tracks.length - 4)}` : c.tracks.join(' · ');
  const txt = (y: number, size: number, content: string, extra: Record<string, string | number> = {}) =>
    s('text', { x: W / 2, y, 'text-anchor': 'middle', 'font-family': font, 'font-size': size, fill: '#1a1d2e', ...extra }, content);

  const svg = s('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'cert-svg', role: 'img', 'aria-label': t('certTitle') },
    s('defs', {},
      s('linearGradient', { id: 'cg', x1: '0', y1: '0', x2: '1', y2: '1' },
        s('stop', { offset: '0', 'stop-color': '#00d4ff' }),
        s('stop', { offset: '0.5', 'stop-color': '#2f5bff' }),
        s('stop', { offset: '1', 'stop-color': '#7b2cff' }))),
    s('rect', { width: W, height: H, fill: '#ffffff' }),
    s('rect', { x: 18, y: 18, width: W - 36, height: H - 36, rx: 28, fill: 'none', stroke: 'url(#cg)', 'stroke-width': 10 }),
    s('rect', { x: 40, y: 40, width: W - 80, height: H - 80, rx: 18, fill: 'none', stroke: '#d9def0', 'stroke-width': 2 }),
    s('image', { href: logo, x: W / 2 - 230, y: 70, width: 460, height: 131 }),
    txt(270, 50, t('certTitle'), { 'font-weight': 800, fill: 'url(#cg)' }),
    txt(340, 24, t('certAwarded'), { fill: '#5b6475' }),
    txt(420, 64, c.name, { 'font-weight': 700 }),
    s('line', { x1: W / 2 - 260, y1: 445, x2: W / 2 + 260, y2: 445, stroke: 'url(#cg)', 'stroke-width': 3 }),
    txt(505, 26, t('certFor', { n: c.total, p: pct })),
    txt(550, 20, t('certTracks', { t: tracks }), { fill: '#5b6475' }),
    txt(650, 18, `${t('certDate', { d: date })}   ·   ${t('certId', { id: c.id })}`, { fill: '#5b6475' }),
    txt(740, 20, `${APP_NAME} · ${t('developedBy')} ${DEVELOPER} · ${BRAND.name}`, { 'font-weight': 600 }),
    s('svg', { x: W - 182, y: H - 212, width: 118, height: 118, viewBox: `0 0 ${qn} ${qn}`, 'shape-rendering': 'crispEdges', class: 'cert-qr' }, s('rect', { width: qn, height: qn, fill: '#fff' }), s('path', { d: qrPath(qr), fill: '#1a1d2e' })),
    s('text', { x: W - 123, y: H - 80, 'text-anchor': 'middle', 'font-family': font, 'font-size': 13, fill: '#5b6475' }, 'Scan to verify'));
  return svg;
}

async function svgToPng(svg: SVGSVGElement, scale = 2): Promise<Blob | null> {
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error('render failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = 1200 * scale;
    canvas.height = 850 * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((res) => canvas.toBlob(res, 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Panel shown on the results page: name form → certificate with download / print. */
export function certificatePanel(score: number, total: number, tracks: string[]) {
  const out = h('div', { class: 'cert-out' });
  const input = h('input', { class: 'cert-name', type: 'text', maxlength: 60, autocomplete: 'name', 'aria-label': t('certName'), placeholder: t('certName') });
  const msg = h('p', { class: 'cert-msg', 'aria-live': 'polite' });
  const make = async () => {
    const name = input.value.trim();
    if (!name) {
      input.focus();
      return;
    }
    const at = Date.now();
    const data: CertData = { name, score, total, tracks, at, id: certId(name, score, total, at) };
    saveCert(data);
    const svg = await certificateSvg(data);
    const dl = h('button', { class: 'btn primary', onclick: async () => {
      const png = await svgToPng(svg);
      if (!png) return;
      const a = h('a', { href: URL.createObjectURL(png), download: `flowbook-certificate-${data.id}.png` });
      document.body.append(a);
      a.click();
      a.remove();
    } }, icon('download', 16), t('certDownload'));
    const pr = h('button', { class: 'btn', onclick: () => { try { window.print(); } catch { /* printing blocked */ } } }, icon('printer', 16), t('certPrint'));
    out.replaceChildren(h('div', { class: 'cert-frame', id: 'certificate' }, svg), h('div', { class: 'result-actions' }, dl, pr, h('a', { class: 'btn', href: credentialUrl(data) }, icon('eye', 16), 'Open credential page')), h('h3', { class: 'share-title' }, 'Show it off'), shareActions(data));
    msg.textContent = t('certSaved');
  };
  const form = h('form', { class: 'cert-form', onsubmit: (e: Event) => { e.preventDefault(); void make(); } },
    input, h('button', { class: 'btn primary', type: 'submit' }, t('certCreate')));
  return h('section', { class: 'exam-card cert-card' }, h('h2', {}, icon('award', 22), t('getCert')), form, msg, out);
}
