// The welcome-page signature visual: a "flow constellation". Characters float in space,
// joined by glowing curves; comets carry each message and speech bubbles say what it is.
import { s } from './dom';
import { drawFigure } from './figures';
import type { FigureKind } from './figure-map.js';
import type { NodeKind } from './types';

interface HeroNode { id: string; label: string; fig: FigureKind; kind: NodeKind; icon?: string; x: number; y: number }

const NODES: HeroNode[] = [
  { id: 'you', label: 'You', fig: 'person', kind: 'actor', x: 95, y: 250 },
  { id: 'agent', label: 'AI agent', fig: 'robot', kind: 'model', x: 330, y: 205 },
  { id: 'guard', label: 'Guardrails', fig: 'shield', kind: 'tool', x: 250, y: 410 },
  { id: 'llm', label: 'LLM', fig: 'chip', kind: 'model', icon: 'brain', x: 560, y: 90 },
  { id: 'mem', label: 'Memory', fig: 'database', kind: 'store', icon: 'database', x: 545, y: 330 },
  { id: 'tools', label: 'Tools', fig: 'server', kind: 'tool', icon: 'wrench', x: 735, y: 225 },
  { id: 'web', label: 'Web APIs', fig: 'cloud', kind: 'external', x: 760, y: 420 },
];
const EDGES: [string, string, number][] = [
  ['you', 'agent', -40], ['agent', 'guard', 30], ['agent', 'llm', -50], ['agent', 'mem', 40], ['agent', 'tools', -30], ['tools', 'web', 40], ['llm', 'tools', 30],
];
// from, to, kind, bubble text, caption
const SCRIPT: [string, string, string, string, string][] = [
  ['you', 'agent', 'request', 'Plan my trip?', 'You ask the agent for help'],
  ['agent', 'guard', 'request', 'safe?', 'Guardrails screen the request'],
  ['guard', 'agent', 'response', 'all clear ✓', 'Guardrails screen the request'],
  ['agent', 'mem', 'data', 'what do I know?', 'The agent recalls your preferences'],
  ['mem', 'agent', 'response', 'likes trains', 'The agent recalls your preferences'],
  ['agent', 'llm', 'request', 'think it through', 'The model plans the next step'],
  ['llm', 'agent', 'response', 'call a tool', 'The model plans the next step'],
  ['agent', 'tools', 'request', 'search trains', 'A tool does the real work'],
  ['tools', 'web', 'request', 'GET /timetable', 'A tool does the real work'],
  ['web', 'tools', 'response', '3 options', 'A tool does the real work'],
  ['tools', 'agent', 'response', 'results', 'Results come back to the agent'],
  ['agent', 'you', 'response', 'Here is your plan', 'You get a grounded answer'],
];

const byId = new Map(NODES.map((n) => [n.id, n] as const));
const ctrl = (a: HeroNode, b: HeroNode, bend: number) => {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return { x: mx - (dy / len) * bend, y: my + (dx / len) * bend };
};
const bendOf = (a: string, b: string) => {
  const e = EDGES.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
  if (!e) return 0;
  return e[0] === a ? e[2] : -e[2];
};
const qpt = (a: { x: number; y: number }, c: { x: number; y: number }, b: { x: number; y: number }, t: number) => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});

export function heroScene(onCaption?: (text: string, i: number, n: number) => void): { el: SVGSVGElement; stop: () => void } {
  const defs = s('defs', {},
    s('linearGradient', { id: 'hero-link', x1: 0, y1: 0, x2: 1, y2: 1 },
      s('stop', { offset: '0%', 'stop-color': '#22d3ee' }), s('stop', { offset: '55%', 'stop-color': '#6366f1' }), s('stop', { offset: '100%', 'stop-color': '#c026d3' })),
    s('filter', { id: 'hero-glow', x: '-50%', y: '-50%', width: '200%', height: '200%' },
      s('feGaussianBlur', { stdDeviation: 4, result: 'b' }), s('feMerge', {}, s('feMergeNode', { in: 'b' }), s('feMergeNode', { in: 'SourceGraphic' }))));

  // starfield
  const stars = s('g', { class: 'hero-stars' });
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 70; i++) stars.append(s('circle', { cx: rnd() * 880 - 40, cy: rnd() * 540 - 40, r: rnd() * 1.4 + 0.3, style: `animation-delay:${(rnd() * 4).toFixed(2)}s` }));

  const links = s('g', { class: 'hero-links' });
  const linkEls = new Map<string, SVGPathElement>();
  for (const [a, b, bend] of EDGES) {
    const A = byId.get(a)!;
    const B = byId.get(b)!;
    const c = ctrl(A, B, bend);
    const d = `M${A.x},${A.y} Q${c.x},${c.y} ${B.x},${B.y}`;
    links.append(s('path', { d, class: 'hero-link-glow' }));
    const p = s('path', { d, class: 'hero-link' });
    links.append(p);
    linkEls.set([a, b].sort().join('|'), p);
  }

  const nodes = s('g');
  const nodeEls = new Map<string, SVGGElement>();
  NODES.forEach((n, i) => {
    const inner = s('g', { class: 'hero-float', style: `animation-delay:${(-i * 0.7).toFixed(1)}s` },
      s('ellipse', { class: 'hero-halo', cx: 0, cy: 4, rx: 50, ry: 50 }),
      drawFigure(n.fig, { id: `hero-${n.id}`, nodeKind: n.kind, icon: n.icon }),
      s('text', { y: 54, 'text-anchor': 'middle', class: 'node-label fig-label' }, n.label));
    const g = s('g', { class: `node fig-node kind-${n.kind}`, transform: `translate(${n.x},${n.y}) scale(1.22)` }, inner);
    nodes.append(g);
    nodeEls.set(n.id, g);
  });

  const comet = s('g', { class: 'hero-comet' });
  const trail = [0, 1, 2, 3, 4].map((i) => s('circle', { r: 7 - i * 1.2, class: `trail t${i}` }));
  comet.append(...[...trail].reverse());
  const bubble = s('g', { class: 'hero-bubble' });
  const bRect = s('rect', { rx: 12, height: 28, y: -98 });
  const bTail = s('path', { d: 'M-6,-71 L0,-62 L6,-71 Z' });
  const bText = s('text', { y: -79, 'text-anchor': 'middle' });
  bubble.append(bRect, bTail, bText);

  const svg = s('svg', { viewBox: '10 -40 830 530', class: 'hero-svg', role: 'img', 'aria-label': 'Animated example: you ask an AI agent for help; it checks guardrails, memory, a model and tools, then answers' },
    defs, stars, links, nodes, comet, bubble);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running = !reduce;
  let visible = true;
  let raf = 0;
  let step = 0;
  let t0 = performance.now();
  const STEP_MS = 1500;
  const history: { x: number; y: number }[] = [];

  const setBubble = (txt: string, at: HeroNode) => {
    bText.textContent = txt;
    const w = Math.max(60, (bText.getComputedTextLength?.() || txt.length * 7) + 24);
    bRect.setAttribute('width', String(w));
    bRect.setAttribute('x', String(-w / 2));
    bubble.setAttribute('transform', `translate(${at.x},${at.y})`);
  };
  const announce = () => {
    const [from, to, , text, cap] = SCRIPT[step];
    setBubble(text, byId.get(from)!);
    bubble.classList.remove('pop');
    void bubble.getBoundingClientRect();
    bubble.classList.add('pop');
    linkEls.forEach((p, k) => p.classList.toggle('live', k === [from, to].sort().join('|')));
    nodeEls.forEach((g, id) => g.classList.toggle('active', id === from || id === to));
    onCaption?.(cap, step, SCRIPT.length);
  };
  announce();

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!running || !visible) {
      t0 = now - ((now - t0) % STEP_MS);
      return;
    }
    let k = (now - t0) / STEP_MS;
    if (k >= 1) {
      nodeEls.get(SCRIPT[step][1])?.classList.add('pulse');
      setTimeout((id: string) => nodeEls.get(id)?.classList.remove('pulse'), 500, SCRIPT[step][1]);
      step = (step + 1) % SCRIPT.length;
      t0 = now;
      k = 0;
      history.length = 0;
      announce();
    }
    const [from, to, kind] = SCRIPT[step];
    const A = byId.get(from)!;
    const B = byId.get(to)!;
    const c = ctrl(A, B, bendOf(from, to));
    const travel = Math.min(1, Math.max(0, (k - 0.25) / 0.7));
    const e = travel < 0.5 ? 2 * travel * travel : 1 - Math.pow(-2 * travel + 2, 2) / 2;
    const p = qpt(A, c, B, e);
    history.unshift(p);
    if (history.length > 14) history.pop();
    comet.setAttribute('class', `hero-comet kind-${kind}`);
    trail.forEach((dot, i) => {
      const h = history[Math.min(history.length - 1, i * 3)];
      dot.setAttribute('cx', String(h.x));
      dot.setAttribute('cy', String(h.y));
    });
  };
  raf = requestAnimationFrame(frame);

  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([en]) => { visible = en.isIntersecting; }) : null;
  io?.observe(svg);
  if (reduce) {
    const a = byId.get('agent')!;
    trail.forEach((d) => { d.setAttribute('cx', String(a.x)); d.setAttribute('cy', String(a.y)); });
  }
  return {
    el: svg,
    stop: () => {
      running = false;
      cancelAnimationFrame(raf);
      io?.disconnect();
    },
  };
}
