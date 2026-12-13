// Original illustrations for diagram nodes: people, robots and isometric objects.
// Each draw function returns SVG markup centred on (0, 0), roughly 70 × 68 px,
// standing on an implied floor at y ≈ +26 (shadows sit there).
import { s } from './dom';
import { FIG, type FigureKind } from './figure-map.js';
import type { NodeKind } from './types';

import { iconFor, iconMarkup } from './icons';

const SVG_NS = 'http://www.w3.org/2000/svg';

function hash(str: string) {
  let h = 2166136261;
  for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
const pick = <T,>(arr: T[], seed: number, salt: number) => arr[(seed >>> salt) % arr.length];

const SKIN = ['#f7d7c0', '#eab894', '#d39a6c', '#a86b45', '#7a4a2e', '#5a3622'];
const HAIR = ['#2b1d14', '#5b3519', '#a8742f', '#161616', '#8b8b8b', '#a83d22', '#3b2a52'];
const SHIRT = ['#2f5bff', '#7b2cff', '#0ea5c6', '#16a34a', '#e11d48', '#f59e0b', '#334155', '#db2777', '#0d9488'];
const PANTS = ['#1e293b', '#334155', '#3f3a35', '#1e3a5f', '#4b5563'];

/** Face colours [top, left, right] for isometric blocks, by node kind. */
const KIND_FACES: Record<NodeKind, [string, string, string]> = {
  service: ['#a9c1ff', '#5b7cfa', '#3e5bd8'],
  model: ['#d6c8ff', '#8b5cf6', '#6d28d9'],
  tool: ['#fde08a', '#f59e0b', '#b45309'],
  store: ['#a7f3c9', '#22c55e', '#15803d'],
  queue: ['#9eeef9', '#06b6d4', '#0e7490'],
  external: ['#dbe3ee', '#94a3b8', '#64748b'],
  actor: ['#e4dcff', '#a78bfa', '#7c3aed'],
};

const shadow = (rx = 18) => `<ellipse class="fig-shadow" cx="0" cy="27" rx="${rx}" ry="${rx * 0.28}" />`;

/** Isometric box standing on (x, y): half-width a, height h, faces [top, left, right]. */
function isoBox(x: number, y: number, a: number, h: number, [top, left, right]: [string, string, string], extra = '') {
  const t = y - h;
  return `<g ${extra}>
    <polygon points="${x - a},${t} ${x},${t + a / 2} ${x},${y + a / 2} ${x - a},${y}" fill="${left}"/>
    <polygon points="${x},${t + a / 2} ${x + a},${t} ${x + a},${y} ${x},${y + a / 2}" fill="${right}"/>
    <polygon points="${x},${t - a / 2} ${x + a},${t} ${x},${t + a / 2} ${x - a},${t}" fill="${top}"/>
    <polyline points="${x - a},${t} ${x},${t + a / 2} ${x + a},${t}" fill="none" stroke="#ffffff55" stroke-width="1"/>
  </g>`;
}

function person(seed: number, dx = 0, scale = 1) {
  const skin = pick(SKIN, seed, 0);
  const hair = pick(HAIR, seed, 3);
  const shirt = pick(SHIRT, seed, 6);
  const pants = pick(PANTS, seed, 9);
  const style = (seed >>> 12) % 5;
  const hairArt = [
    `<path d="M-10.5,-20 a10.5,10.5 0 0 1 21,0 c-3,-3.5 -7,-4.5 -10.5,-4.5 c-3.5,0 -7.5,1 -10.5,4.5z" fill="${hair}"/>`,
    `<path d="M-10.8,-19 a10.8,10.8 0 0 1 21.6,0 v10 h-4 v-8 c-2,-2 -5,-3 -6.8,-3 c-2,0 -5,1 -6.8,3 v8 h-4z" fill="${hair}"/>`,
    `<path d="M-10.5,-20 a10.5,10.5 0 0 1 21,0 c-3,-3.5 -7,-4.5 -10.5,-4.5 c-3.5,0 -7.5,1 -10.5,4.5z" fill="${hair}"/><circle cx="0" cy="-31.5" r="4.5" fill="${hair}"/>`,
    `<path d="M-11,-21 a11,9 0 0 1 22,0 z" fill="${shirt}"/><rect x="-2" y="-22.5" width="17" height="3" rx="1.5" fill="${shirt}"/>`,
    `<path d="M-10,-22 a10,7 0 0 1 20,0 c-4,-1.5 -16,-1.5 -20,0z" fill="${hair}"/>`,
  ][style];
  return `<g transform="translate(${dx},0) scale(${scale})">
    ${shadow(14)}
    <rect x="-7" y="12" width="5.6" height="13" rx="2" fill="${pants}"/>
    <rect x="1.4" y="12" width="5.6" height="13" rx="2" fill="${pants}"/>
    <rect x="-8.2" y="23.4" width="7.4" height="3.6" rx="1.6" fill="#1f2937"/>
    <rect x="0.8" y="23.4" width="7.4" height="3.6" rx="1.6" fill="#1f2937"/>
    <rect x="-14.5" y="-5" width="5" height="15" rx="2.5" fill="${shirt}" opacity=".85"/>
    <rect x="9.5" y="-5" width="5" height="15" rx="2.5" fill="${shirt}" opacity=".85"/>
    <circle cx="-12" cy="10.5" r="2.6" fill="${skin}"/>
    <circle cx="12" cy="10.5" r="2.6" fill="${skin}"/>
    <path d="M-10.5,14 v-13 a10.5,9 0 0 1 21,0 v13 z" fill="${shirt}"/>
    <rect x="-3" y="-11.5" width="6" height="4" fill="${skin}"/>
    <circle cx="0" cy="-19" r="10" fill="${skin}"/>
    ${hairArt}
    <circle cx="-3.6" cy="-18" r="1.3" fill="#1f2937"/>
    <circle cx="3.6" cy="-18" r="1.3" fill="#1f2937"/>
    <path d="M-3.2,-13.6 q3.2,2.6 6.4,0" fill="none" stroke="#1f2937" stroke-width="1.2" stroke-linecap="round"/>
  </g>`;
}

const robot = (accent: string) => `${shadow(17)}
  <rect x="-10" y="17" width="20" height="9" rx="4" fill="#475569"/>
  <rect x="-19.5" y="-3" width="5.5" height="15" rx="2.75" fill="#cbd5e1"/>
  <rect x="14" y="-3" width="5.5" height="15" rx="2.75" fill="#cbd5e1"/>
  <rect x="-14" y="-6" width="28" height="24" rx="7" fill="#eef2f7" stroke="#94a3b8" stroke-width="1"/>
  <circle cx="0" cy="6" r="4.2" fill="${accent}"/><circle cx="0" cy="6" r="1.8" fill="#fff" opacity=".8"/>
  <rect x="-3" y="-10" width="6" height="5" fill="#94a3b8"/>
  <rect x="-13" y="-31" width="26" height="21" rx="7" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/>
  <rect x="-9.5" y="-27" width="19" height="11" rx="5.5" fill="#0f172a"/>
  <circle class="fig-eye" cx="-4.2" cy="-21.5" r="2.3" fill="#22d3ee"/><circle class="fig-eye" cx="4.2" cy="-21.5" r="2.3" fill="#22d3ee"/>
  <line x1="0" y1="-31" x2="0" y2="-37" stroke="#94a3b8" stroke-width="1.6"/><circle cx="0" cy="-38.5" r="2.8" fill="${accent}"/>`;

const chip = (faces: [string, string, string]) => `${shadow(24)}
  ${isoBox(0, 16, 27, 11, faces)}
  <g stroke="#ffffffaa" stroke-width="1.2" fill="none">
    <polyline points="-14,4 -7,7.5 -7,11"/><polyline points="14,4 7,7.5 7,11"/>
  </g>
  <ellipse class="fig-core" cx="0" cy="5" rx="9" ry="4.5" fill="#fff" opacity=".9"/>
  <ellipse cx="0" cy="5" rx="5" ry="2.5" fill="${faces[1]}"/>
  ${[-18, -9, 9, 18].map((x) => `<line x1="${x}" y1="${16 + Math.abs(x) * 0.5 - 13.5}" x2="${x}" y2="${16 + Math.abs(x) * 0.5 - 8}" stroke="#ffffffcc" stroke-width="1.4"/>`).join('')}`;

const server = () => `${shadow(20)}
  ${isoBox(0, 22, 20, 46, ['#4b5563', '#1f2937', '#111827'])}
  ${[0, 1, 2, 3, 4].map((i) => {
    const y = -16 + i * 8.5;
    return `<line x1="-16" y1="${y}" x2="-5" y2="${y + 5.5}" stroke="#374151" stroke-width="3"/>
      <circle cx="-14" cy="${y + 1}" r="1.2" fill="${i % 2 ? '#22c55e' : '#38bdf8'}" class="fig-led"/>`;
  }).join('')}`;

const database = (faces: [string, string, string]) => `${shadow(21)}
  <path d="M-20,-14 v28 a20,7 0 0 0 40,0 v-28" fill="${faces[1]}"/>
  <path d="M0,-7 a20,7 0 0 0 20,-7 v28 a20,7 0 0 1 -20,7z" fill="${faces[2]}" opacity=".55"/>
  <path d="M-20,-4 a20,7 0 0 0 40,0" fill="none" stroke="#ffffff66" stroke-width="1.2"/>
  <path d="M-20,5 a20,7 0 0 0 40,0" fill="none" stroke="#ffffff66" stroke-width="1.2"/>
  <ellipse cx="0" cy="-14" rx="20" ry="7" fill="${faces[0]}"/>`;

const laptop = () => `${shadow(22)}
  <polygon points="-24,14 2,27 24,16 -2,3" fill="#cbd5e1"/>
  <polygon points="-24,14 -2,3 -2,6 -24,17" fill="#94a3b8"/>
  <polygon points="-2,3 -2,-27 22,-15 22,15" fill="#334155"/>
  <polygon points="1,-1 1,-22 19,-13 19,8" fill="#60a5fa"/>
  <polyline points="4,-14 10,-11 16,-8" stroke="#e0f2fe" stroke-width="1.6" fill="none"/>
  <polyline points="4,-8 10,-5" stroke="#e0f2fe" stroke-width="1.6" fill="none"/>`;

const phone = () => `${shadow(14)}
  <rect x="-12" y="-30" width="24" height="52" rx="5" fill="#1e293b"/>
  <rect x="-9.5" y="-25" width="19" height="40" rx="2.5" fill="#60a5fa"/>
  <rect x="-4" y="-28" width="8" height="1.8" rx=".9" fill="#475569"/>
  <rect x="-6" y="-19" width="12" height="3" rx="1.5" fill="#e0f2fe"/>
  <rect x="-6" y="-12" width="9" height="3" rx="1.5" fill="#bae6fd"/>
  <circle cx="0" cy="18.5" r="1.8" fill="#475569"/>`;

const globe = () => `${shadow(19)}
  <circle cx="0" cy="-2" r="22" fill="#38bdf8"/>
  <path d="M-12,-14 q6,-4 10,1 q4,4 -2,8 q-6,3 -9,-2z M4,2 q8,-3 12,3 q-2,8 -9,8 q-6,-4 -3,-11z" fill="#4ade80"/>
  <ellipse cx="0" cy="-2" rx="9" ry="22" fill="none" stroke="#ffffff88" stroke-width="1.2"/>
  <line x1="-22" y1="-2" x2="22" y2="-2" stroke="#ffffff88" stroke-width="1.2"/>
  <circle cx="0" cy="-2" r="22" fill="none" stroke="#0284c7" stroke-width="1.5"/>`;

const cloud = () => `${shadow(22)}
  <path d="M-20,14 a11,11 0 0 1 1,-21 a14,14 0 0 1 26,-6 a11,11 0 0 1 14,13 a8,8 0 0 1 -2,14z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/>
  <path d="M-12,8 h24" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/>`;

const shield = () => `${shadow(16)}
  <path d="M0,-30 l20,7 v14 c0,17 -10,28 -20,33 c-10,-5 -20,-16 -20,-33 v-14z" fill="#22c55e"/>
  <path d="M0,-30 l20,7 v14 c0,17 -10,28 -20,33z" fill="#15803d" opacity=".45"/>
  <path d="M-8,-3 l6,6 l11,-12" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;

const queue = (faces: [string, string, string]) => `${shadow(22)}
  ${isoBox(0, 22, 22, 7, faces)}
  ${isoBox(0, 12, 22, 7, faces)}
  ${isoBox(0, 2, 22, 7, faces)}
  <polyline points="-10,-10 0,-5 10,-10" fill="none" stroke="#ffffffcc" stroke-width="1.5"/>`;

const vault = () => `${shadow(20)}
  ${isoBox(0, 22, 21, 36, ['#cbd5e1', '#64748b', '#475569'])}
  <ellipse cx="11" cy="4" rx="6" ry="7.5" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.5"/>
  <line x1="11" y1="0" x2="11" y2="8" stroke="#334155" stroke-width="1.6"/>
  <line x1="7" y1="4" x2="15" y2="4" stroke="#334155" stroke-width="1.6"/>`;

const doc = () => `${shadow(18)}
  <rect x="-13" y="-22" width="28" height="36" rx="3" fill="#cbd5e1" transform="rotate(8)"/>
  <rect x="-16" y="-26" width="28" height="38" rx="3" fill="#ffffff" stroke="#94a3b8" stroke-width="1"/>
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="-11" y="${-19 + i * 6.5}" width="${i === 4 ? 10 : 18}" height="2.6" rx="1.3" fill="#94a3b8"/>`).join('')}`;

/** Build the art for one node. Seed varies people's looks per node id. */
export function drawFigure(kind: FigureKind, opts: { id: string; nodeKind?: NodeKind; icon?: string }): SVGGElement {
  const seed = hash(opts.id);
  const faces = KIND_FACES[opts.nodeKind ?? 'service'];
  let art = '';
  let badge = true;
  switch (kind) {
    case 'person': art = person(seed); badge = false; break;
    case 'group': art = person(seed + 7, -15, 0.82) + person(seed + 99, 15, 0.82) + person(seed, 0, 0.95); badge = false; break;
    case 'robot': art = robot(faces[1]); badge = false; break;
    case 'chip': art = chip(faces); break;
    case 'server': art = server(); break;
    case 'laptop': art = laptop(); break;
    case 'phone': art = phone(); badge = false; break;
    case 'database': art = database(faces); break;
    case 'globe': art = globe(); badge = false; break;
    case 'cloud': art = cloud(); break;
    case 'shield': art = shield(); badge = false; break;
    case 'queue': art = queue(faces); break;
    case 'vault': art = vault(); break;
    case 'doc': art = doc(); break;
    default: art = `${shadow(24)}${isoBox(0, 22, 26, 30, faces)}`;
  }
  const g = document.createElementNS(SVG_NS, 'g');
  g.setAttribute('class', `fig fig-${kind}`);
  g.innerHTML = `<g transform="scale(${FIG.scale})">${art}</g>`;
  // A node's emoji becomes a matching line icon; with no good match the figure speaks for itself.
  const ic = iconFor(opts.icon);
  if (ic && kind === 'cube') {
    const face = document.createElementNS(SVG_NS, 'g');
    face.setAttribute('class', 'fig-face-icon');
    face.setAttribute('transform', 'translate(-11,-14)');
    face.innerHTML = iconMarkup(ic, 22);
    g.append(face);
  } else if (ic && badge) {
    const b = s('g', { class: 'fig-badge', transform: 'translate(25,-36)' }, s('circle', { r: 11 }));
    const inner = document.createElementNS(SVG_NS, 'g');
    inner.setAttribute('transform', 'translate(-7,-7)');
    inner.innerHTML = iconMarkup(ic, 14);
    b.append(inner);
    g.append(b);
  }
  return g;
}

/** A small walking courier or robot that carries a message along an edge. */
export function drawCarrier(kind: 'courier' | 'robot', seed: string): SVGGElement {
  const g = document.createElementNS(SVG_NS, 'g');
  g.setAttribute('class', 'carrier');
  g.innerHTML = kind === 'robot' ? `<g transform="translate(0,-14) scale(.5)">${robot('#22d3ee')}</g>` : `<g transform="translate(0,-14) scale(.52)">${person(hash(seed))}</g>`;
  return g;
}
