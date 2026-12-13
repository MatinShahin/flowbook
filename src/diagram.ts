import { s } from './dom';
import type { Lesson, LessonNode } from './types';
import { figureFor, FIG, FRAME } from './figure-map.js';
import { drawFigure } from './figures';

const W = 800;
const H = 450;
const NODE_W = 150;
const NODE_H = 64;

/** A static, non-animated drawing of a lesson's nodes and edges (used by the Studio preview). */
export function drawStaticDiagram(lesson: Partial<Lesson>, opts: { grid?: boolean } = {}): SVGSVGElement {
  const svg = s('svg', { viewBox: `${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`, class: 'static-svg', role: 'img', 'aria-label': 'Diagram preview' });
  if (opts.grid) {
    const g = s('g', { class: 'grid' });
    for (let x = 0; x <= W; x += 50) g.append(s('line', { x1: x, y1: 0, x2: x, y2: H, class: x % 100 ? 'minor' : 'major' }));
    for (let y = 0; y <= H; y += 50) g.append(s('line', { x1: 0, y1: y, x2: W, y2: y, class: y % 100 ? 'minor' : 'major' }));
    for (let x = 100; x < W; x += 100) g.append(s('text', { x: x + 3, y: 12, class: 'grid-label' }, String(x)));
    for (let y = 100; y < H; y += 100) g.append(s('text', { x: 3, y: y - 3, class: 'grid-label' }, String(y)));
    svg.append(g);
  }
  const nodes = new Map<string, LessonNode>();
  for (const n of lesson.nodes ?? []) if (n && typeof n.id === 'string' && typeof n.x === 'number' && typeof n.y === 'number') nodes.set(n.id, n);

  for (const e of lesson.edges ?? []) {
    const a = nodes.get(e.from);
    const b = nodes.get(e.to);
    if (!a || !b) continue;
    svg.append(s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: `edge-line${e.dashed ? ' dashed' : ''}` }));
  }
  for (const n of nodes.values()) {
    const fig = figureFor(n);
    if (fig) {
      const g = s('g', { class: `node fig-node kind-${n.kind ?? 'service'}`, transform: `translate(${n.x},${n.y})` });
      g.append(drawFigure(fig, { id: n.id, nodeKind: n.kind, icon: n.icon }));
      g.append(s('text', { x: 0, y: FIG.labelY, class: 'node-label fig-label', 'text-anchor': 'middle' }, String(n.label ?? n.id)));
      if (n.sub) g.append(s('text', { x: 0, y: FIG.subY, class: 'node-sub fig-sub', 'text-anchor': 'middle' }, n.sub));
      g.append(s('text', { x: 0, y: FIG.subY + 12, class: 'node-coords', 'text-anchor': 'middle' }, `${n.id} (${n.x}, ${n.y})`));
      svg.append(g);
      continue;
    }
    const w = n.w ?? NODE_W;
    const ht = n.h ?? NODE_H;
    const g = s('g', { class: `node kind-${n.kind ?? 'service'}`, transform: `translate(${n.x - w / 2},${n.y - ht / 2})` });
    g.append(s('rect', { class: 'body', width: w, height: ht, rx: 14 }));
    const tx = n.icon ? 50 : w / 2;
    const anchor = n.icon ? 'start' : 'middle';
    if (n.icon) g.append(s('text', { x: 27, y: ht / 2 + 8, class: 'node-icon', 'text-anchor': 'middle' }, n.icon));
    g.append(s('text', { x: tx, y: n.sub ? ht / 2 - 3 : ht / 2 + 5, class: 'node-label', 'text-anchor': anchor }, String(n.label ?? n.id)));
    if (n.sub) g.append(s('text', { x: tx, y: ht / 2 + 15, class: 'node-sub', 'text-anchor': anchor }, n.sub));
    g.append(s('text', { x: w / 2, y: ht + 14, class: 'node-coords', 'text-anchor': 'middle' }, `${n.id} (${n.x}, ${n.y})`));
    svg.append(g);
  }
  return svg;
}
