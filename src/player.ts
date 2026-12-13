import { h, s } from './dom';
import type { Flow, FlowKind, Lesson, LessonNode, MetricValue, StepContent, Tone } from './types';
import { getPrefs, savePrefs, saveProgress, getProgress, getAllProgress } from './store';
import { award } from './journey';
import { rankVoices, speakSentences, playRecording } from './narration';
import { icon } from './icons';
import { lessons, paths } from './lessons';
import { locate } from './paths';
import { APP_NAME, REPO_URL, ASSET_BASE } from './config';
import { rich, plain } from './rich';
import { renderSidebar } from './sidebar';
import { t } from './i18n';
import { skipLink, brandMark, themeButton, customiseButton, onPrefsChange, openShortcuts, copyText } from './chrome';
import { figureFor, FIG, FRAME } from './figure-map.js';
import { drawFigure, drawCarrier } from './figures';

const VB_W = 800;
const VB_H = 450;
const NODE_W = 150;
const NODE_H = 64;
const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const PHASE_KEYS = ['scenario', 'idea', 'how', 'action', 'techniques', 'watch-out', 'recap'] as const;
const PHASE_ICONS: Record<string, string> = {
  scenario: 'film', idea: 'bulb', how: 'gear', action: 'activity', techniques: 'toolbox', 'watch-out': 'alert', recap: 'flag',
};
const FLOW_KINDS: FlowKind[] = ['request', 'response', 'data', 'error'];

// 3D (isometric-style) projection settings
const ISO_SQUASH = 0.56;
const ISO_DEPTH = 14;
const ISO_ANGLE = 32;

interface Pt {
  x: number;
  y: number;
}
interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const phaseInfo = (p?: string) =>
  p ? { label: (PHASE_KEYS as readonly string[]).includes(p) ? t(p as (typeof PHASE_KEYS)[number]) : p, icon: PHASE_ICONS[p] ?? '•' } : undefined;
const size = (n: LessonNode) => ({ w: n.w ?? NODE_W, h: n.h ?? NODE_H });
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const wordCount = (txt: string) => txt.trim().split(/\s+/).length;
const pairKey = (a: string, b: string) => [a, b].sort().join('|');
const metricOf = (v: MetricValue) => (typeof v === 'string' ? { value: v, tone: 'neutral' as Tone } : { value: v.value, tone: v.tone ?? 'neutral' });

/** Point where a ray from the node centre in direction (dx, dy) leaves its box (plan coordinates). */
function boxExit(n: LessonNode, dx: number, dy: number): Pt {
  const { w, h: ht } = size(n);
  const tx = dx ? (w / 2 + 6) / Math.abs(dx) : Infinity;
  const ty = dy ? (ht / 2 + 6) / Math.abs(dy) : Infinity;
  const k = Math.min(tx, ty);
  return { x: n.x + dx * k, y: n.y + dy * k };
}

/** Where an edge leaves a node: the box border, or a circle around a figure's art. */
function exitPoint(n: LessonNode, tx: number, ty: number): Pt {
  if (!figureFor(n)) return boxExit(n, tx - n.x, ty - n.y);
  const cy = n.y - 4;
  const dx = tx - n.x;
  const dy = ty - cy;
  const len = Math.hypot(dx, dy) || 1;
  return { x: n.x + (dx / len) * FIG.edgeR, y: cy + (dy / len) * FIG.edgeR };
}

function connect(a: LessonNode, b: LessonNode): [Pt, Pt] {
  return [exitPoint(a, b.x, b.y), exitPoint(b, a.x, a.y)];
}

function pickVoice(prefix: string): SpeechSynthesisVoice | undefined {
  const all = speechSynthesis.getVoices();
  const chosen = getPrefs().voiceName;
  const named = chosen ? all.find((v) => v.name === chosen) : undefined;
  if (named) return named;
  return rankVoices(all, prefix).find((v) => v.lang.toLowerCase().startsWith(prefix));
}

let sidebarOpen = window.matchMedia('(min-width: 1280px)').matches;

export interface PlayerOptions {
  /** URL prefix for scene deep links. Default: #/l/<id> */
  base?: string;
  /** Draft lessons (from the Studio) don't save progress. */
  draft?: boolean;
  /** Minimal chrome for iframes on other sites. */
  embed?: boolean;
}

export function renderLesson(root: HTMLElement, lesson: Lesson, startStep: number, opts: PlayerOptions = {}): () => void {
  const base = opts.base ?? (opts.embed ? `#/embed/${lesson.id}` : `#/l/${lesson.id}`);
  const hasSpeech = 'speechSynthesis' in window;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefs = getPrefs();
  const last = lesson.steps.length - 1;
  const modes = lesson.modes ?? [];

  let index = Math.min(Math.max(0, startStep), last);
  let mode = modes[0]?.id ?? '';
  let playing = false;
  let finished = false;
  let interacted = false; // browsers block speech before a user gesture
  let gen = 0; // bumped on every step change; stale animations check it and stop
  let speed = SPEEDS.includes(prefs.speed) ? prefs.speed : 1;
  let voice = prefs.voice && hasSpeech;
  let view3d = prefs.view3d;
  let angle = ISO_ANGLE;
  let presenting = false;
  let guided = prefs.guided;
  let captions = prefs.captions;

  /** The step as seen in the current mode. */
  const stepAt = (i: number): StepContent & { phase?: string } => {
    const st = lesson.steps[i];
    return { ...st, ...(st.variants?.[mode] ?? {}) };
  };

  const nodeById = new Map(lesson.nodes.map((n) => [n.id, n] as const));
  const nodeEls = new Map<string, SVGGElement>();
  const nodeTextEls = new Map<string, { label: SVGTextElement; sub: SVGTextElement; ly0: number; ly1: number }>();
  const edgeEls: { key: string; el: SVGGElement }[] = [];

  // ---------- projection ----------
  /** Plan (lesson) coordinates → screen. Identity in 2D; rotate + squash in 3D. */
  const P = (p: Pt): Pt => {
    if (!view3d) return p;
    const dx = p.x - VB_W / 2;
    const dy = p.y - VB_H / 2;
    const a = (angle * Math.PI) / 180;
    const c = Math.cos(a);
    const sn = Math.sin(a);
    return { x: VB_W / 2 + dx * c - dy * sn, y: VB_H / 2 + (dx * sn + dy * c) * ISO_SQUASH };
  };
  let baseVB: Box = { ...FRAME };
  const vb: Box = { ...baseVB };

  // ---------- diagram ----------
  const zoneLayer = s('g', { class: 'zones' });
  const edgeLayer = s('g');
  const nodeLayer = s('g');
  const packetLayer = s('g');
  const svg = s('svg', { viewBox: `${FRAME.x} ${FRAME.y} ${FRAME.w} ${FRAME.h}`, class: 'stage-svg', role: 'img', 'aria-label': lesson.title }, zoneLayer, edgeLayer, nodeLayer, packetLayer);

  /** Plan-space box a node occupies, used to wrap zones around their nodes. */
  const planBox = (n: LessonNode) => {
    if (figureFor(n)) return { x0: n.x - 62, y0: n.y - FIG.top - 6, x1: n.x + 62, y1: n.y + FIG.bottom + 6 };
    const { w, h: ht } = size(n);
    return { x0: n.x - w / 2, y0: n.y - ht / 2, x1: n.x + w / 2, y1: n.y + ht / 2 };
  };

  function buildScene() {
    zoneLayer.replaceChildren();
    edgeLayer.replaceChildren();
    nodeLayer.replaceChildren();
    nodeEls.clear();
    nodeTextEls.clear();
    edgeEls.length = 0;
    svg.classList.toggle('iso', view3d);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const grow = (p: Pt) => {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    };

    for (const z of lesson.zones ?? []) {
      const members = z.nodes.map((id) => nodeById.get(id)).filter((n): n is LessonNode => !!n);
      if (!members.length) continue;
      const boxes = members.map(planBox);
      const pad = 20;
      const x0 = Math.min(...boxes.map((b) => b.x0)) - pad;
      const y0 = Math.min(...boxes.map((b) => b.y0)) - pad - 14;
      const x1 = Math.max(...boxes.map((b) => b.x1)) + pad;
      const y1 = Math.max(...boxes.map((b) => b.y1)) + pad;
      const g = s('g', { class: `zone tone-${z.tone ?? 'blue'}` });
      if (view3d) {
        const pts = [P({ x: x0, y: y0 }), P({ x: x1, y: y0 }), P({ x: x1, y: y1 }), P({ x: x0, y: y1 })];
        g.append(s('polygon', { class: 'zone-area', points: pts.map((p) => `${p.x},${p.y + ISO_DEPTH}`).join(' ') }));
        const lab = pts.reduce((a, b) => (b.y < a.y ? b : a));
        g.append(s('text', { x: lab.x, y: lab.y + ISO_DEPTH - 8, class: 'zone-label', 'text-anchor': 'middle' }, z.label));
        pts.forEach((p) => grow({ x: p.x, y: p.y + ISO_DEPTH }));
      } else {
        g.append(s('rect', { class: 'zone-area', x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 18 }));
        g.append(s('text', { x: x0 + 14, y: y0 + 16, class: 'zone-label' }, z.label));
      }
      zoneLayer.append(g);
    }

    for (const e of lesson.edges) {
      const a = nodeById.get(e.from);
      const b = nodeById.get(e.to);
      if (!a || !b) continue;
      const [p1, p2] = connect(a, b).map(P);
      const g = s('g', { class: `edge${e.dashed ? ' dashed' : ''}` }, s('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y }));
      if (e.label) g.append(s('text', { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 + 16, class: 'edge-label', 'text-anchor': 'middle' }, e.label));
      edgeLayer.append(g);
      edgeEls.push({ key: pairKey(e.from, e.to), el: g });
    }

    const ordered = view3d ? [...lesson.nodes].sort((a, b) => P(a).y - P(b).y) : lesson.nodes;
    for (const n of ordered) {
      const { w, h: ht } = size(n);
      const kind = n.kind ?? 'service';
      const fig = figureFor(n);
      if (fig) {
        const c = P(n);
        const g = s('g', { class: `node fig-node kind-${kind}`, transform: `translate(${c.x},${c.y})` });
        if (view3d) g.append(s('ellipse', { class: 'fig-floor', cx: 0, cy: 32, rx: 36, ry: 13 }));
        const art = drawFigure(fig, { id: n.id, nodeKind: kind, icon: n.icon });
        const label = s('text', { x: 0, y: FIG.labelY, class: 'node-label fig-label', 'text-anchor': 'middle' }, n.label);
        const sub = s('text', { x: 0, y: FIG.subY, class: 'node-sub fig-sub', 'text-anchor': 'middle' }, n.sub ?? '');
        g.append(art, label, sub);
        nodeLayer.append(g);
        nodeEls.set(n.id, g);
        nodeTextEls.set(n.id, { label, sub, ly0: FIG.labelY, ly1: FIG.labelY });
        grow({ x: c.x - 60, y: c.y - FIG.top - 6 });
        grow({ x: c.x + 60, y: c.y + FIG.bottom + 4 });
        continue;
      }
      if (!view3d) {
        const g = s('g', { class: `node kind-${kind}`, transform: `translate(${n.x - w / 2},${n.y - ht / 2})` });
        g.append(s('rect', { class: 'shadow', width: w, height: ht, rx: 14, x: 3, y: 5 }));
        g.append(s('rect', { class: 'body', width: w, height: ht, rx: 14 }));
        g.append(s('rect', { class: 'stripe', width: 5, height: ht - 20, x: 0, y: 10, rx: 2 }));
        const tx = n.icon ? 50 : w / 2;
        const anchor = n.icon ? 'start' : 'middle';
        if (n.icon) g.append(s('text', { x: 27, y: ht / 2 + 8, class: 'node-icon', 'text-anchor': 'middle' }, n.icon));
        const label = s('text', { x: tx, y: ht / 2 + 5, class: 'node-label', 'text-anchor': anchor }, n.label);
        const sub = s('text', { x: tx, y: ht / 2 + 15, class: 'node-sub', 'text-anchor': anchor }, n.sub ?? '');
        g.append(label, sub);
        nodeLayer.append(g);
        nodeEls.set(n.id, g);
        nodeTextEls.set(n.id, { label, sub, ly0: ht / 2 + 5, ly1: ht / 2 - 3 });
        grow({ x: n.x - w / 2, y: n.y - ht / 2 });
        grow({ x: n.x + w / 2, y: n.y + ht / 2 });
        continue;
      }
      // 3D: a block whose top face is the projected box, with visible front sides extruded downwards
      const corners = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([sx, sy]) => P({ x: n.x + (sx * w) / 2, y: n.y + (sy * ht) / 2 }));
      const c = P(n);
      const g = s('g', { class: `node node3d kind-${kind}` });
      const shadowPts = corners.map((p) => `${p.x + 6},${p.y + ISO_DEPTH + 8}`).join(' ');
      g.append(s('polygon', { class: 'shadow', points: shadowPts }));
      corners.forEach((a, i) => {
        const b = corners[(i + 1) % 4];
        if ((a.y + b.y) / 2 <= c.y) return; // back face: hidden
        const shade = b.x > a.x ? 'side side-a' : 'side side-b';
        g.append(s('polygon', { class: shade, points: `${a.x},${a.y} ${b.x},${b.y} ${b.x},${b.y + ISO_DEPTH} ${a.x},${a.y + ISO_DEPTH}` }));
      });
      g.append(s('polygon', { class: 'body', points: corners.map((p) => `${p.x},${p.y}`).join(' ') }));
      const topY = Math.min(...corners.map((p) => p.y));
      if (n.icon) g.append(s('text', { x: c.x, y: topY - 6, class: 'node-icon float', 'text-anchor': 'middle' }, n.icon));
      const label = s('text', { x: c.x, y: c.y + 5, class: 'node-label', 'text-anchor': 'middle' }, n.label);
      const sub = s('text', { x: c.x, y: c.y + 14, class: 'node-sub', 'text-anchor': 'middle' }, n.sub ?? '');
      g.append(label, sub);
      nodeLayer.append(g);
      nodeEls.set(n.id, g);
      nodeTextEls.set(n.id, { label, sub, ly0: c.y + 5, ly1: c.y - 1 });
      corners.forEach((p) => {
        grow(p);
        grow({ x: p.x, y: p.y + ISO_DEPTH + 8 });
      });
      grow({ x: c.x, y: topY - (n.icon ? 34 : 8) });
    }
    baseVB = view3d
      ? { x: minX - 50, y: minY - 30, w: maxX - minX + 100, h: maxY - minY + 60 }
      : { ...FRAME };
    if (view3d) {
      // keep the same 16:9 frame so the stage doesn't jump in size
      const want = VB_W / VB_H;
      if (baseVB.w / baseVB.h > want) {
        const nh = baseVB.w / want;
        baseVB.y -= (nh - baseVB.h) / 2;
        baseVB.h = nh;
      } else {
        const nw = baseVB.h * want;
        baseVB.x -= (nw - baseVB.w) / 2;
        baseVB.w = nw;
      }
    }
  }

  // ---------- zoom, pan, rotate ----------
  // The reset button is only active when there is something to reset (zoomed, panned or rotated).
  const btnReset = h('button', { 'aria-label': t('resetView'), title: t('resetView'), onclick: () => resetView() }, icon('fit', 16)) as HTMLButtonElement;
  const viewIsDefault = () =>
    Math.abs(vb.x - baseVB.x) < 0.5 && Math.abs(vb.y - baseVB.y) < 0.5 && Math.abs(vb.w - baseVB.w) < 0.5 && (!view3d || angle === ISO_ANGLE);
  const syncReset = () => { btnReset.disabled = viewIsDefault(); };
  const applyVB = () => {
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    syncReset();
  };
  const toSvg = (cx: number, cy: number): Pt => {
    const m = svg.getScreenCTM();
    if (!m) return { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 };
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  const zoomBy = (factor: number, center?: Pt) => {
    const c = center ?? { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2 };
    const nw = Math.min(baseVB.w * 1.6, Math.max(baseVB.w / 4, vb.w * factor));
    const k = nw / vb.w;
    vb.x = c.x - (c.x - vb.x) * k;
    vb.y = c.y - (c.y - vb.y) * k;
    vb.w = nw;
    vb.h = nw * (baseVB.h / baseVB.w);
    applyVB();
  };
  let resetAnim = 0;
  const resetView = () => {
    if (view3d && angle !== ISO_ANGLE) {
      angle = ISO_ANGLE;
      rebuild();
      return;
    }
    // Glide back to the starting view so the change is visible (instant with reduced motion).
    cancelAnimationFrame(resetAnim);
    const from = { ...vb };
    if (reduceMotion) {
      Object.assign(vb, baseVB);
      applyVB();
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 280);
      const e = 1 - Math.pow(1 - p, 3);
      vb.x = from.x + (baseVB.x - from.x) * e;
      vb.y = from.y + (baseVB.y - from.y) * e;
      vb.w = from.w + (baseVB.w - from.w) * e;
      vb.h = from.h + (baseVB.h - from.h) * e;
      applyVB();
      if (p < 1) resetAnim = requestAnimationFrame(step);
    };
    resetAnim = requestAnimationFrame(step);
  };
  let rebuildQueued = false;
  function rebuild() {
    buildScene();
    paintDiagram(index);
    Object.assign(vb, baseVB);
    applyVB();
  }
  const queueRebuild = () => {
    if (rebuildQueued) return;
    rebuildQueued = true;
    requestAnimationFrame(() => {
      rebuildQueued = false;
      rebuild();
    });
  };

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomBy(e.deltaY > 0 ? 1.12 : 1 / 1.12, toSvg(e.clientX, e.clientY));
  }, { passive: false });
  let drag: { start: Pt; cx: number; angle0: number; rotate: boolean } | null = null;
  svg.addEventListener('pointerdown', (e) => {
    drag = { start: toSvg(e.clientX, e.clientY), cx: e.clientX, angle0: angle, rotate: view3d && !e.shiftKey };
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('dragging');
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (drag.rotate) {
      angle = drag.angle0 + (e.clientX - drag.cx) * 0.35;
      queueRebuild();
      return;
    }
    const p = toSvg(e.clientX, e.clientY);
    vb.x -= p.x - drag.start.x;
    vb.y -= p.y - drag.start.y;
    applyVB();
  });
  const endDrag = () => {
    drag = null;
    svg.classList.remove('dragging');
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('dblclick', resetView);

  // ---------- stage chrome ----------
  const usedKinds = new Set<FlowKind>();
  lesson.steps.forEach((st) => [st, ...Object.values(st.variants ?? {})].forEach((c) => (c.flows ?? []).forEach((f) => usedKinds.add(f.kind ?? 'request'))));
  const legend = h('div', { class: 'legend' }, ...FLOW_KINDS.filter((k) => usedKinds.has(k)).map((k) => h('span', { class: `legend-item kind-${k}` }, h('i', {}), t(k))));
  const caption = h('div', { class: 'caption', dir: 'auto', 'aria-hidden': 'true' });
  const btn3d = h('button', { class: 'view-toggle', onclick: () => toggle3d() });
  const zoomCtl = h(
    'div',
    { class: 'zoom' },
    btn3d,
    opts.embed ? null : btnPresentTop(),
    h('button', { 'aria-label': t('zoomIn'), title: t('zoomIn'), onclick: () => zoomBy(1 / 1.25) }, icon('plus', 16)),
    h('button', { 'aria-label': t('zoomOut'), title: t('zoomOut'), onclick: () => zoomBy(1.25) }, icon('minus', 16)),
    btnReset,
  );
  const hint = h('div', { class: 'hint' });
  const predictBox = h('div', { class: 'predict', hidden: true, role: 'dialog', 'aria-label': 'Predict what happens next' });
  function btnPresentTop() {
    return h('button', { title: t('present'), 'aria-label': t('present'), class: 'present-btn', onclick: () => togglePresent() }, icon('maximize', 16));
  }

  const stagePhase = h('span', { class: 'phase-chip' });
  const stageCount = h('span', { class: 'scene-count' });
  const stageTitle = h('h2', { class: 'stage-title' });
  const metricCards = new Map<string, { card: HTMLElement; val: HTMLElement }>();
  const metricsRow = h('div', { class: 'metrics' }, ...(lesson.metrics ?? []).map((m) => {
    const val = h('div', { class: 'metric-val', dir: 'auto' }, '—');
    const card = h('div', { class: 'metric' }, h('div', { class: 'metric-label' }, m.label), val);
    metricCards.set(m.id, { card, val });
    return card;
  }));
  const stageTop = h('div', { class: 'stage-top' },
    h('div', { class: 'stage-heading' }, h('div', { class: 'stage-meta' }, stagePhase, stageCount), stageTitle),
    metricsRow);

  // ---------- stepper & controls ----------
  // Scenes are grouped by stage, so each stage name appears once above its scenes.
  const stepItems: HTMLElement[] = [];
  const groups: { phase?: string; steps: number[] }[] = [];
  lesson.steps.forEach((st, i) => {
    const lastGroup = groups[groups.length - 1];
    if (lastGroup && lastGroup.phase === st.phase && st.phase) lastGroup.steps.push(i);
    else groups.push({ phase: st.phase, steps: [i] });
  });
  const stepper = h('div', { class: 'stepper', role: 'navigation', 'aria-label': 'Scenes' }, ...groups.map((g) => {
    const p = phaseInfo(g.phase);
    return h('div', { class: 'phase-group', style: `flex:${g.steps.length};min-width:max(calc(${g.steps.length} * var(--step-w, 62px)), ${Math.round((p?.label.length ?? 6) * 8.2 + 44)}px)`, 'data-phase': g.phase ?? '' },
      h('div', { class: 'phase-name', title: p ? p.label : '' }, ...(p ? [icon(p.icon, 14), p.label] : [])),
      h('ol', { class: 'phase-steps' }, ...g.steps.map((i) => {
        const st = lesson.steps[i];
        const li = h('li', {}, h('button', { 'data-step': i, title: st.title, onclick: () => userGo(i) },
          h('span', { class: 'step-dot' }, String(i + 1)), ' ',
          h('span', { class: 'step-name' }, st.title),
          h('span', { class: 'sr-only' }, `, ${t('sceneOf', { i: i + 1, n: lesson.steps.length }).toLowerCase()}`)));
        stepItems[i] = li;
        return li;
      })));
  }));
  const btnPrev = h('button', { class: 'ctl nav-btn prev', title: t('prev'), 'aria-label': t('prev'), onclick: () => userGo(finished ? last : index - 1) }, icon('arrowLeft', 18), h('span', { class: 'nav-word' }, 'Previous'));
  const btnPlay = h('button', { class: 'ctl play', onclick: () => { interacted = true; togglePlay(); } });
  const btnNext = h('button', { class: 'ctl nav-btn next', title: t('next'), 'aria-label': t('next'), onclick: () => !finished && userGo(index + 1) }, h('span', { class: 'nav-word' }, 'Next'), icon('arrowRight', 18));
  const sceneLabel = h('span', { class: 'scene-label' });
  const guidedSwitch = h('button', { class: 'switch guided-switch', role: 'switch', title: 'Autopilot (G): scenes play and move on by themselves', onclick: () => { interacted = true; toggleGuided(); } },
    h('span', { class: 'switch-track', 'aria-hidden': 'true' }, h('span', { class: 'switch-knob' })), h('span', { class: 'switch-text' }, 'Autopilot'));
  const btnCC = h('button', { class: 'ctl cc', title: 'Captions on / off', onclick: () => toggleCaptions() }, 'CC');
  const btnReplay = h('button', { class: 'ctl replay', title: 'Replay this scene (R)', 'aria-label': 'Replay this scene', onclick: () => { interacted = true; if (!finished) show(index); } }, icon('replay', 19));
  const speedSel = h('select', { class: 'speed', 'aria-label': t('speed'), onchange: (e: Event) => { speed = Number((e.target as HTMLSelectElement).value); savePrefs({ speed }); } },
    ...SPEEDS.map((v) => h('option', { value: v, selected: v === speed }, `${v}×`)));
  const btnVoice = h('button', { class: 'ctl', disabled: !hasSpeech, onclick: () => { interacted = true; toggleVoice(); } });
  const controls = h('div', { class: 'controls' }, btnPrev, sceneLabel, h('div', { class: 'spacer' }), btnReplay, btnPlay, guidedSwitch, btnVoice, btnCC, speedSel, h('div', { class: 'spacer' }), btnNext);

  // ---------- side panel ----------
  const panelPhase = h('span', { class: 'phase-chip' });
  const panelCount = h('span', { class: 'scene-count' });
  const stepTitle = h('h2', { class: 'step-title' });
  const narration = h('p', { class: 'narration', 'aria-live': 'polite' });
  const detail = h('p', { class: 'narration-detail' });
  const practice = h('div', { class: 'callout practice' });
  const sceneCard = h('div', { class: 'scene-card', hidden: true });
  const keyIdea = h('div', { class: 'key-idea' });
  const callouts = h('div', { class: 'callouts' });
  const changesBox = h('div', { class: 'changes' });
  const upNext = h('div', { class: 'up-next' });
  const takeaways = h('div', { class: 'takeaways' });
  const objectives = lesson.objectives?.length
    ? h('div', { class: 'objectives' }, h('h3', {}, t('youWill')), h('ol', {}, ...lesson.objectives.map((o) => h('li', {}, rich(o)))))
    : null;
  const explain = h('div', { class: 'panel-body' });
  // Sources, freshness and a one-click correction report: shown under every scene.
  const reportUrl = () => `${REPO_URL}/issues/new?${new URLSearchParams({
    title: `Correction: ${lesson.title} (scene ${index + 1})`,
    labels: 'correction',
    body: `Lesson: ${lesson.title} (${lesson.id})\nScene ${index + 1}: ${stepAt(Math.min(index, last)).title}\n\nWhat is wrong:\n\nWhat it should say (with a source if you have one):\n`,
  })}`;
  const reportLink = h('a', { class: 'report-link', href: '#', target: '_blank', rel: 'noopener', onclick: (e: Event) => { (e.currentTarget as HTMLAnchorElement).href = reportUrl(); } }, icon('alert', 14), 'Report a mistake');
  const sources = opts.draft ? null : h('section', { class: 'sources', 'aria-label': 'Sources' },
    lesson.references?.length ? h('h3', {}, icon('book', 15), 'Further reading') : null,
    lesson.references?.length ? h('ul', {}, ...lesson.references.map((r) => h('li', {}, h('a', { href: r.url, target: '_blank', rel: 'noopener' }, r.title), r.publisher ? h('span', { class: 'src-pub' }, ` · ${r.publisher}`) : null))) : null,
    h('p', { class: 'src-meta' },
      lesson.reviewedBy?.length ? h('span', { class: 'reviewed' }, icon('shieldCheck', 14), `Reviewed by ${lesson.reviewedBy.join(', ')}`) : null,
      lesson.updated ? h('span', {}, `Updated ${new Date(`${lesson.updated}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`) : null,
      reportLink));
  const showExplain = () => explain.replaceChildren(h('div', { class: 'stage-meta' }, panelPhase, panelCount), stepTitle, narration, detail, practice, keyIdea, callouts, changesBox, upNext, takeaways, objectives ?? '', sources ?? '');
  showExplain();

  const scenesList = h('ol', { class: 'scenes' }, ...lesson.steps.map((st, i) => {
    const p = phaseInfo(st.phase);
    return h('li', {}, h('button', { onclick: () => userGo(i) },
      h('span', { class: 'scene-num' }, String(i + 1)),
      h('span', {}, h('span', { class: 'scene-head' }, h('strong', {}, st.title), p ? h('span', { class: 'phase-chip', 'data-phase': st.phase ?? '' }, p.label) : null),
        h('span', { class: 'scene-text' }, plain(st.narration)))));
  }));
  const tabExplain = h('button', { role: 'tab', class: 'tab', onclick: () => setTab('explain') }, t('explain'));
  const tabScenes = h('button', { role: 'tab', class: 'tab', onclick: () => setTab('scenes') }, t('scenes', { n: lesson.steps.length }));
  const panelContent = h('div', { class: 'panel-content' });
  const panel = h('aside', { class: 'panel' }, h('div', { class: 'tabs', role: 'tablist' }, tabExplain, tabScenes), panelContent);
  function setTab(which: 'explain' | 'scenes') {
    tabExplain.setAttribute('aria-selected', String(which === 'explain'));
    tabScenes.setAttribute('aria-selected', String(which === 'scenes'));
    panelContent.replaceChildren(which === 'explain' ? explain : scenesList);
  }

  // ---------- header ----------
  const modeBar = modes.length
    ? h('div', { class: 'modes', role: 'group', 'aria-label': t('storyVersion') }, ...modes.map((m) =>
        h('button', { class: 'mode', 'data-mode': m.id, onclick: () => { interacted = true; setMode(m.id); } }, m.label)))
    : null;
  const shareMsg = h('span', { class: 'share-msg', 'aria-live': 'polite' });
  const pageUrl = (hash: string) => `${location.origin}${location.pathname}${hash}`;
  const shareMenu = h('div', { class: 'share-menu', hidden: true },
    h('button', { onclick: () => copyText(pageUrl(`#/l/${lesson.id}/${index + 1}`), shareMsg) }, icon('link', 16), t('copyLink')),
    h('button', { onclick: () => copyText(`<iframe src="${pageUrl(`#/embed/${lesson.id}/${index + 1}`)}" width="960" height="640" style="border:0;border-radius:12px;max-width:100%" allow="fullscreen" title="${lesson.title.replace(/"/g, '&quot;')}"></iframe>`, shareMsg) }, icon('code', 16), t('copyEmbed')),
    shareMsg);
  const shareBtn = h('button', { class: 'icon-btn', 'aria-haspopup': 'true', title: t('share'), onclick: () => { shareMenu.hidden = !shareMenu.hidden; } }, icon('share'));
  const sideToggle = h('button', { class: 'side-toggle', 'aria-label': t('courseOutline'), title: t('courseOutline') }, icon('menu'));

  const header = opts.embed
    ? h('header', { class: 'lesson-header' },
        brandMark(28),
        h('div', { class: 'lesson-heading' }, h('span', { class: 'track-tag' }, lesson.track), h('h1', {}, lesson.title)),
        h('div', { class: 'header-chips' }, modeBar, h('a', { class: 'btn small', href: `#/l/${lesson.id}/${index + 1}`, target: '_blank', rel: 'noopener' }, t('openFull'))))
    : h('header', { class: 'lesson-header' },
        skipLink(),
        sideToggle,
        h('a', { href: '#/', class: 'home-mark', 'aria-label': APP_NAME }, brandMark(30)),
        h('a', { href: opts.draft ? '#/studio' : '#/', class: 'back' }, opts.draft ? t('backStudio') : t('allLessons')),
        h('div', { class: 'lesson-heading' },
          crumbs(),
          h('h1', {}, lesson.title)),
        h('div', { class: 'header-chips' },
          modeBar,
          h('span', { class: `level level-${lesson.level}` }, t(lesson.level)),
          h('span', { class: 'chip-min' }, t('minutes', { m: lesson.minutes })),
          h('div', { class: 'share-wrap' }, shareBtn, shareMenu),
          customiseButton(),
          themeButton()));

  function crumbs() {
    if (opts.draft) return h('span', { class: 'track-tag' }, `${t('draft')} · ${lesson.track}`);
    const at = locate(paths, lesson.id);
    return h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' },
      at ? h('span', { class: 'track-tag' }, `Module ${String(at.module.n).padStart(2, '0')}`) : null,
      h('a', { href: '#/' }, 'Learn'), h('span', { class: 'sep' }, '›'),
      h('a', { href: `#/track/${encodeURIComponent(lesson.track)}` }, lesson.track),
      at ? h('span', { class: 'sep' }, '›') : null,
      at ? h('span', { class: 'crumb-mod' }, `${at.module.title} · lesson ${at.index + 1} of ${at.module.lessons.length}`) : null);
  }

  const shell = h('div', { class: `lesson${sidebarOpen && !opts.embed ? ' with-side' : ''}${opts.embed ? ' embed' : ''}` },
    header,
    opts.embed ? null : renderSidebar(lesson.id),
    h('main', { class: 'stage' }, stageTop, h('div', { class: 'svg-wrap' }, svg, sceneCard, caption, zoomCtl, legend, hint, predictBox), stepper, controls),
    panel);
  sideToggle.addEventListener('click', () => {
    sidebarOpen = !sidebarOpen;
    shell.classList.toggle('with-side', sidebarOpen);
  });
  root.replaceChildren(shell);
  document.title = `${lesson.title} · ${APP_NAME}`;
  setTab('explain');

  // ---------- behaviour ----------
  function toggleVoice() {
    if (!hasSpeech) return;
    voice = !voice;
    if (!voice) speechSynthesis.cancel();
    savePrefs({ voice });
    updateControls();
  }

  function toggleGuided() {
    guided = !guided;
    savePrefs({ guided });
    if (guided && !playing && !finished) togglePlay();
    if (!guided && playing) togglePlay();
    updateControls();
  }

  function toggleCaptions() {
    captions = !captions;
    savePrefs({ captions });
    updateControls();
  }

  const offPrefs = onPrefsChange(() => {
    const p = getPrefs();
    captions = p.captions;
    if (p.guided !== guided) toggleGuided();
    if (p.view3d !== view3d) toggle3d();
    updateControls();
  });

  function toggle3d() {
    view3d = !view3d;
    savePrefs({ view3d });
    angle = ISO_ANGLE;
    rebuild();
    updateControls();
  }

  function togglePresent(force?: boolean) {
    presenting = force ?? !presenting;
    shell.classList.toggle('present', presenting);
    try {
      if (presenting && !document.fullscreenElement) void shell.requestFullscreen?.().catch(() => {});
      if (!presenting && document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
    } catch {
      /* fullscreen not allowed here; presenter layout still applies */
    }
  }
  const onFsChange = () => {
    if (!document.fullscreenElement && presenting) togglePresent(false);
  };
  document.addEventListener('fullscreenchange', onFsChange);

  function setMode(id: string) {
    if (id === mode) return;
    mode = id;
    show(finished ? 0 : index);
  }

  function updateControls() {
    btnPlay.replaceChildren(icon(playing ? 'pause' : 'play', 20));
    btnPlay.setAttribute('aria-label', playing ? t('pause') : t('play'));
    btnPlay.title = playing ? t('pause') : t('play');
    btnPrev.disabled = !finished && index === 0;
    btnNext.disabled = finished;
    stepItems.forEach((li, i) => {
      li.classList.toggle('on', !finished && i === index);
      li.classList.toggle('seen', finished || i < index);
    });
    stepper.querySelectorAll<HTMLElement>('.phase-group').forEach((g) => {
      const idx = [...g.querySelectorAll('li')].map((li) => stepItems.indexOf(li as HTMLElement));
      g.classList.toggle('current', !finished && idx.includes(index));
      g.classList.toggle('done', finished || Math.max(...idx) < index);
    });
    [...scenesList.children].forEach((li, i) => li.classList.toggle('current', !finished && i === index));
    modeBar?.querySelectorAll<HTMLButtonElement>('.mode').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    btnVoice.replaceChildren(icon(voice ? 'volume' : 'mute', 19));
    btnVoice.setAttribute('aria-label', voice ? t('narrOn') : t('narrOff'));
    btnVoice.title = hasSpeech ? (voice ? t('narrOn') : t('narrOff')) : t('noSpeech');
    btn3d.textContent = view3d ? '2D' : '3D';
    btn3d.title = view3d ? t('view2d') : t('view3d');
    btn3d.setAttribute('aria-pressed', String(view3d));
    hint.textContent = view3d ? t('hint3d') : t('hint2d');
    guidedSwitch.setAttribute('aria-checked', String(guided));
    guidedSwitch.classList.toggle('on', guided);
    btnCC.setAttribute('aria-pressed', String(captions));
    btnCC.setAttribute('aria-label', captions ? 'CC: captions on' : 'CC: captions off');
    caption.hidden = !captions;
    const p = phaseInfo(stepAt(Math.min(index, last)).phase);
    sceneLabel.replaceChildren(finished ? t('complete') : `Scene ${index + 1} of ${lesson.steps.length}`, !finished && p ? h('strong', {}, ` · ${p.label}`) : '');
  }

  function metricsAt(i: number) {
    const acc = new Map<string, { value: string; tone: Tone }>();
    for (let j = 0; j <= i; j++) for (const [k, v] of Object.entries(stepAt(j).metrics ?? {})) acc.set(k, metricOf(v));
    return acc;
  }

  function paintMetrics(i: number) {
    if (!metricCards.size) return;
    const now = metricsAt(i);
    const changed = new Set(Object.keys(stepAt(i).metrics ?? {}));
    metricCards.forEach(({ card, val }, id) => {
      const m = now.get(id);
      val.textContent = m?.value ?? '—';
      card.className = `metric tone-${m?.tone ?? 'neutral'}`;
      if (changed.has(id) && i > 0) {
        void card.offsetWidth;
        card.classList.add('flash');
      }
    });
  }

  /** Labels and sub-texts as changed by scenes 0..i. */
  function paintNodeText(i: number, flash: boolean) {
    const acc = new Map<string, { label?: string; sub?: string }>();
    for (let j = 0; j <= i; j++) for (const [id, tx] of Object.entries(stepAt(j).nodeText ?? {})) acc.set(id, { ...acc.get(id), ...tx });
    const changed = new Set(Object.keys(stepAt(i).nodeText ?? {}));
    for (const n of lesson.nodes) {
      const el = nodeTextEls.get(n.id);
      if (!el) continue;
      const o = acc.get(n.id) ?? {};
      const sub = o.sub ?? n.sub ?? '';
      el.label.textContent = o.label ?? n.label;
      el.sub.textContent = sub;
      el.label.setAttribute('y', String(sub ? el.ly1 : el.ly0));
      const g = nodeEls.get(n.id);
      if (flash && g && changed.has(n.id) && i > 0) {
        g.classList.remove('text-changed');
        void g.getBoundingClientRect();
        g.classList.add('text-changed');
      }
    }
  }

  /** Highlights, active edges and node text for scene i (no narration changes). */
  function paintDiagram(i: number, flash = false) {
    paintNodeText(i, flash);
    if (finished) {
      nodeEls.forEach((el) => el.classList.remove('dim', 'active'));
      edgeEls.forEach((e) => e.el.classList.remove('active'));
      return;
    }
    const st = stepAt(i);
    const flows = st.flows ?? [];
    const focus = new Set(st.highlight ?? flows.flatMap((f) => [f.from, f.to]));
    nodeEls.forEach((el, id) => {
      el.classList.toggle('active', focus.has(id));
      el.classList.toggle('dim', focus.size > 0 && !focus.has(id));
    });
    const used = new Set(flows.map((f) => pairKey(f.from, f.to)));
    edgeEls.forEach((e) => e.el.classList.toggle('active', used.has(e.key)));
  }

  function paint(i: number) {
    {
      // describe the scene for screen readers: what is on the diagram and what moves
      const st0 = stepAt(i);
      const moves = (st0.flows ?? []).map((f) => `${nodeById.get(f.from)?.label ?? f.from} sends ${f.label || 'a message'} to ${nodeById.get(f.to)?.label ?? f.to}`);
      svg.setAttribute('aria-label', `Diagram, scene ${i + 1} of ${lesson.steps.length}: ${st0.title}. Parts: ${lesson.nodes.map((n) => n.label).join(', ')}.${moves.length ? ` ${moves.join('. ')}.` : ''}`);
    }
    paintDiagram(i, true);
    const st = stepAt(i);
    const p = phaseInfo(st.phase);
    const count = t('sceneOf', { i: i + 1, n: lesson.steps.length });
    for (const chip of [stagePhase, panelPhase]) {
      chip.textContent = p ? p.label : '';
      chip.hidden = !p;
      chip.dataset.phase = st.phase ?? '';
    }
    stageCount.textContent = count;
    panelCount.textContent = count;
    stageTitle.textContent = st.title;
    stepTitle.textContent = st.title;
    narration.replaceChildren(rich(st.narration));
    detail.replaceChildren(...(st.detail ? [rich(st.detail)] : []));
    detail.hidden = !st.detail;
    practice.replaceChildren(...(st.practice ? [h('div', { class: 'callout-label' }, icon('briefcase', 15), st.practice.label), h('p', {}, rich(st.practice.text))] : []));
    practice.hidden = !st.practice;
    paintCard(st);
    const kind = st.phase === 'watch-out' ? 'warn' : st.phase === 'techniques' ? 'tip' : 'idea';
    const kidLabel = kind === 'warn' ? [icon('alert', 15), 'Pitfall'] : kind === 'tip' ? [icon('toolbox', 15), 'Pro move'] : [icon('bulb', 15), t('keyIdea')];
    keyIdea.replaceChildren(...(st.keyIdea ? [h('div', { class: 'key-label' }, ...kidLabel), h('p', {}, rich(st.keyIdea))] : []));
    keyIdea.hidden = !st.keyIdea;
    keyIdea.className = kind === 'idea' ? 'key-idea' : `key-idea is-${kind}`;
    callouts.replaceChildren(
      ...(st.tip ? [h('div', { class: 'callout tip' }, h('div', { class: 'callout-label' }, icon('toolbox', 15), 'Pro move'), h('p', {}, rich(st.tip)))] : []),
      ...(st.watchOut ? [h('div', { class: 'callout warn' }, h('div', { class: 'callout-label' }, icon('alert', 15), 'Pitfall'), h('p', {}, rich(st.watchOut)))] : []));
    const ch = changesAt(i);
    changesBox.replaceChildren(...(ch.length ? [h('h3', {}, h('span', { class: 'diff-tag' }, 'diff'), ' since the last scene'), h('ul', {}, ...ch.map((c) => h('li', {}, rich(c))))] : []));
    changesBox.hidden = !ch.length;
    paintUpNext(i);
    caption.textContent = plain(st.caption ?? st.title);
    caption.classList.remove('show');
    void caption.offsetWidth;
    caption.classList.add('show');
    paintMetrics(i);
  }

  /** The data card pinned to the diagram for this scene, if it has one. */
  function paintCard(st: StepContent) {
    const cd = st.card;
    sceneCard.hidden = !cd || finished;
    if (!cd) return sceneCard.replaceChildren();
    // Pin the card to the corner that covers the fewest boxes (plan coordinates, 800 × 450).
    const corners = [
      { cls: 'pos-tl', x0: 0, y0: 0, x1: 290, y1: 150 },
      { cls: 'pos-tr', x0: 470, y0: 0, x1: 750, y1: 150 },
      { cls: 'pos-bl', x0: 0, y0: 300, x1: 290, y1: 430 },
    ];
    const covered = (c: (typeof corners)[number]) => lesson.nodes.reduce((sum, n) => {
      const b = planBox(n);
      const ox = Math.max(0, Math.min(b.x1, c.x1) - Math.max(b.x0, c.x0));
      const oy = Math.max(0, Math.min(b.y1, c.y1) - Math.max(b.y0, c.y0));
      return sum + ox * oy;
    }, 0);
    const best = corners.reduce((a, c) => (covered(c) < covered(a) ? c : a));
    sceneCard.classList.remove('pos-tl', 'pos-tr', 'pos-bl');
    sceneCard.classList.add(best.cls);
    sceneCard.replaceChildren(
      h('div', { class: 'scene-card-title' }, cd.title),
      ...(cd.rows ?? []).map((r) => h('div', { class: `scene-card-row${r.tone ? ` tone-${r.tone}` : ''}` },
        h('span', { class: 'sc-label' }, r.label),
        r.bar !== undefined ? h('span', { class: 'sc-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.round(r.bar * 100)}%` })) : null,
        h('span', { class: 'sc-value' }, r.value))),
      ...(cd.lines?.length ? [h('pre', { class: 'scene-card-code' }, cd.lines.join('\n'))] : []));
  }

  /** Bullets for "What changed in this scene": explicit, or worked out from the scene's data. */
  function changesAt(i: number): string[] {
    const st = stepAt(i);
    if (st.changes?.length) return st.changes;
    const out: string[] = [];
    const name = (id: string) => nodeById.get(id)?.label ?? id;
    for (const f of (st.flows ?? []).slice(0, 3)) out.push(`${f.label ? `**${f.label}**: ` : ''}${name(f.from)} → ${name(f.to)}`);
    if (i > 0) {
      const before = metricsAt(i - 1);
      const now = metricsAt(i);
      for (const m of lesson.metrics ?? []) {
        const a = before.get(m.id)?.value;
        const b = now.get(m.id)?.value;
        if (b && a !== b && Object.prototype.hasOwnProperty.call(st.metrics ?? {}, m.id)) out.push(a ? `${m.label}: ${a} → **${b}**` : `${m.label} is now **${b}**`);
      }
    }
    for (const [id, tx] of Object.entries(st.nodeText ?? {}).slice(0, 2)) {
      const v = tx.sub ?? tx.label;
      if (v) out.push(`${nodeById.get(id)?.label ?? id} now shows “${v}”`);
    }
    return out.slice(0, 5);
  }

  function paintUpNext(i: number) {
    takeaways.replaceChildren();
    takeaways.hidden = true;
    if (i < last) {
      const nx = stepAt(i + 1);
      const p = phaseInfo(lesson.steps[i + 1].phase);
      upNext.replaceChildren(h('div', { class: 'callout-label' }, icon('next', 15), 'Coming up'), h('p', {}, h('strong', {}, nx.title), p ? ` · ${p.label}` : ''));
      upNext.hidden = false;
      return;
    }
    const pos = lessons.findIndex((l) => l.id === lesson.id);
    const next = !opts.draft && pos >= 0 ? lessons[pos + 1] : undefined;
    upNext.replaceChildren(...(next ? [h('div', { class: 'callout-label' }, icon('next', 15), 'Coming up'), h('p', {}, 'Next lesson: ', h('a', { href: `#/l/${next.id}` }, h('strong', {}, next.title)), ` — ${next.summary}`)] : []));
    upNext.hidden = !next;
    const items = lesson.takeaways?.length
      ? lesson.takeaways
      : [...new Set(lesson.steps.map((s2, j) => stepAt(j).keyIdea ?? s2.keyIdea).filter((x): x is string => !!x))].slice(-4);
    if (items.length) {
      takeaways.replaceChildren(h('h3', {}, icon('pin', 15), 'Remember this'), h('ul', {}, ...items.map((x) => h('li', {}, rich(x)))));
      takeaways.hidden = false;
    }
  }

  function animateFlow(f: Flow, my: number): Promise<void> {
    const a = nodeById.get(f.from);
    const b = nodeById.get(f.to);
    if (!a || !b) return Promise.resolve();
    const [p1, p2] = connect(a, b); // plan space; projected every frame so rotation stays in sync

    const carrier = lesson.carrier ?? 'dot';
    const lift = carrier === 'dot' ? 0 : 24;
    const g = s('g', { class: `packet kind-${f.kind ?? 'request'}${carrier !== 'dot' ? ' carried' : ''}` },
      carrier === 'dot' ? s('circle', { r: 7 }) : drawCarrier(carrier, `${f.from}>${f.to}`));
    const pill = s('rect', { class: 'packet-pill', rx: 8, height: 22, y: -37 - lift });
    const label = f.label ? s('text', { class: 'packet-text', y: -21.5 - lift, 'text-anchor': 'middle' }, f.label) : null;
    if (label) g.append(pill, label);
    packetLayer.append(g);
    const labelW = label ? label.getComputedTextLength() + 18 : 0;

    const place = (planPt: Pt) => {
      const { x, y } = P(planPt);
      g.setAttribute('transform', `translate(${x},${y})`);
      if (!label) return;
      let shift = 0; // keep the label inside the visible frame
      const left = baseVB.x + 4;
      const right = baseVB.x + baseVB.w - 4;
      if (x - labelW / 2 < left) shift = left - (x - labelW / 2);
      if (x + labelW / 2 > right) shift = right - (x + labelW / 2);
      pill.setAttribute('x', String(-labelW / 2 + shift));
      pill.setAttribute('width', String(labelW));
      label.setAttribute('x', String(shift));
    };
    place(p1);

    const duration = reduceMotion ? 0 : (carrier === 'dot' ? 1500 : 2100) / speed;
    return new Promise((resolve) => {
      const t0 = performance.now();
      const frame = (now: number) => {
        if (my !== gen) {
          g.remove();
          resolve();
          return;
        }
        const k = duration ? Math.min(1, (now - t0) / duration) : 1;
        const e = carrier === 'dot' ? ease(k) : k; // couriers walk at a steady pace
        place({ x: p1.x + (p2.x - p1.x) * e, y: p1.y + (p2.y - p1.y) * e - (carrier === 'dot' ? 0 : Math.abs(Math.sin(k * Math.PI * 7)) * 2.5) });
        if (k < 1) {
          requestAnimationFrame(frame);
          return;
        }
        const target = nodeEls.get(f.to);
        if (target) {
          target.classList.remove('pulse', 'pulse-error');
          void target.getBoundingClientRect();
          target.classList.add(f.kind === 'error' ? 'pulse-error' : 'pulse');
        }
        g.classList.add('arrived');
        setTimeout(() => {
          g.remove();
          resolve();
        }, reduceMotion ? 700 : 380 / speed);
      };
      requestAnimationFrame(frame);
    });
  }

  /** Speaks the text if narration is on; otherwise waits a reading-time estimate while autoplaying. */
  let currentAudio: HTMLAudioElement | null = null;
  const stopAudio = () => {
    currentAudio?.pause();
    currentAudio = null;
  };
  /** Narrates a scene: a pre-recorded file when the lesson ships one, otherwise the browser's voice. */
  async function speak(text: string, scene: number): Promise<void> {
    const estimate = Math.max(2200, (wordCount(text) / 165) * 60000) / speed;
    const my = gen;
    const isCurrent = () => my === gen;
    if (voice && interacted && lesson.audio && !opts.draft) {
      const ok = await playRecording(`${ASSET_BASE}audio/${lesson.id}/${scene + 1}.mp3`, { rate: speed, isCurrent, onAudio: (a) => { currentAudio = a; } });
      if (ok) return;
    }
    if (!(voice && interacted && hasSpeech)) return playing ? sleep(estimate) : Promise.resolve();
    return speakSentences(text, { voice: pickVoice('en'), rate: speed, isCurrent });
  }

  // ---------- predict what happens next ----------
  // Off under browser automation unless switched on explicitly, so scripted tests keep their timing.
  const predictOn = () => getPrefs().predict ?? !navigator.webdriver;
  const answeredPredictions = new Set<number>();
  const predictions = new Map<number, NonNullable<StepContent['predict']>>();
  (() => {
    const hashN = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const auto: number[] = [];
    lesson.steps.forEach((_, i) => {
      const st = stepAt(i);
      if (st.predict) predictions.set(i, st.predict);
      const f = st.flows?.[0];
      if (!f || i < 2 || lesson.nodes.length < 4 || f.from === f.to || !nodeById.has(f.from) || !nodeById.has(f.to)) return;
      auto.push(i);
    });
    if (predictions.size) return; // hand-written questions replace the automatic ones
    const picks = auto.length <= 3 ? auto : [auto[0], auto[Math.floor(auto.length / 2)], auto[auto.length - 1]];
    for (const i of picks) {
      const st = stepAt(i);
      const f = st.flows![0];
      const from = nodeById.get(f.from)!;
      const to = nodeById.get(f.to)!;
      const others = lesson.nodes.filter((n) => n.id !== f.from && n.id !== f.to).sort((a, b) => hashN(a.id + i) - hashN(b.id + i)).slice(0, 3);
      const order = [to, ...others].map((n, k) => ({ label: n.label, k, r: hashN(n.id + lesson.id + i) })).sort((a, b) => a.r - b.r);
      predictions.set(i, {
        question: `${from.label} is about to send ${f.label ? `“${f.label}”` : 'a message'}. Where does it go?`,
        options: order.map((o) => o.label),
        answer: order.findIndex((o) => o.k === 0),
        explain: `It goes to **${to.label}**.${st.keyIdea ? ` ${st.keyIdea}` : ''}`,
      });
    }
  })();

  function askPrediction(i: number): Promise<void> {
    const p = predictions.get(i)!;
    return new Promise((resolve) => {
      const done = () => {
        predictBox.hidden = true;
        resolve();
      };
      const feedback = h('div', { class: 'predict-feedback', 'aria-live': 'polite' });
      const choices: HTMLButtonElement[] = p.options.map((o, k) => h('button', { class: 'opt', 'data-k': k, onclick: () => pick(k) }, h('span', { class: 'opt-key' }, String(k + 1)), o));
      const pick = (k: number) => {
        if (answeredPredictions.has(i)) return;
        answeredPredictions.add(i);
        const ok = k === p.answer;
        choices.forEach((b, j) => {
          b.disabled = true;
          b.classList.toggle('correct', j === p.answer);
        });
        if (!ok) choices[k].classList.add('wrong');
        if (!opts.draft) award({ type: 'predict', lesson: lesson.id, step: i, correct: ok });
        const go = h('button', { class: 'btn primary small', onclick: done }, icon('play', 14), 'Watch it happen');
        feedback.replaceChildren(h('strong', {}, ok ? 'Right! ' : 'Not quite. '), p.explain ? rich(p.explain) : '', go);
        go.focus({ preventScroll: true });
        if (guided) setTimeout(() => { if (!predictBox.hidden) done(); }, 2600);
      };
      predictBox.replaceChildren(h('div', { class: 'predict-card' },
        h('div', { class: 'predict-eyebrow' }, icon('eye', 15), 'Predict what happens next'),
        h('p', { class: 'predict-q' }, p.question),
        h('div', { class: 'predict-opts' }, ...choices),
        feedback,
        h('button', { class: 'predict-skip', onclick: () => { answeredPredictions.add(i); done(); } }, 'Skip')));
      predictBox.hidden = false;
      choices[0]?.focus({ preventScroll: true });
    });
  }

  async function show(i: number) {
    const my = ++gen;
    const forward = !finished && i === index + 1;
    predictBox.hidden = true;
    index = i;
    if (finished) {
      finished = false;
      showExplain();
    }
    packetLayer.replaceChildren();
    stopAudio();
    if (hasSpeech) speechSynthesis.cancel();
    paint(i);
    updateControls();
    stepItems[i]?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', `${base}/${i + 1}`);
    if (!opts.draft) {
      saveProgress(lesson.id, i);
      award({ type: 'scene', lesson: lesson.id, step: i });
    }

    if (forward && predictOn() && predictions.has(i) && !answeredPredictions.has(i)) {
      await askPrediction(i);
      if (my !== gen) return;
    }
    const st = stepAt(i);
    const spoken = speak(st.narration, i);
    await sleep(reduceMotion ? 0 : 250);
    for (const f of st.flows ?? []) {
      if (my !== gen) return;
      await animateFlow(f, my);
    }
    await spoken;
    if (my !== gen || !playing) return;
    if (i === last) {
      finish();
      return;
    }
    await sleep(600 / speed);
    if (my === gen && playing) show(i + 1);
  }

  function userGo(i: number) {
    interacted = true;
    if (i > last) return finish();
    if (i < 0) return;
    if (guided) playing = true;
    show(i);
  }

  function togglePlay() {
    playing = !playing;
    if (playing) {
      show(finished ? 0 : index);
    } else {
      gen++;
      stopAudio();
    if (hasSpeech) speechSynthesis.cancel();
      packetLayer.replaceChildren();
      updateControls();
    }
  }

  function finish() {
    gen++;
    playing = false;
    finished = true;
    sceneCard.hidden = true;
    stopAudio();
    if (hasSpeech) speechSynthesis.cancel();
    packetLayer.replaceChildren();
    if (!opts.draft) {
      const wasDone = !!getProgress(lesson.id)?.done;
      saveProgress(lesson.id, last, true);
      if (!wasDone) {
        const all = getAllProgress();
        award({ type: 'lesson', lesson: lesson.id, track: lesson.track, trackDone: lessons.filter((l) => l.track === lesson.track).every((l) => all[l.id]?.done), lessonsDone: Object.values(all).filter((p) => p.done).length });
      }
    }
    paintDiagram(index);
    caption.textContent = t('complete');
    explain.replaceChildren(renderFinish());
    setTab('explain');
    updateControls();
  }

  function renderFinish() {
    const quiz = lesson.quiz ?? [];
    const pos = lessons.findIndex((l) => l.id === lesson.id);
    const next = !opts.draft && pos >= 0 ? lessons[pos + 1] : undefined;
    const wrap = h('div', { class: 'finish' },
      h('div', { class: 'scene-count' }, t('complete')),
      h('h2', { class: 'step-title' }, quiz.length ? t('checkUnderstanding') : t('niceWork')));
    quiz.forEach((q, qi) => {
      const feedback = h('p', { class: 'feedback', 'aria-live': 'polite' });
      const opts2: HTMLButtonElement[] = q.options.map((o, oi) =>
        h('button', {
          class: 'opt',
          onclick: () => {
            opts2.forEach((btn, bi) => {
              btn.disabled = true;
              btn.classList.toggle('correct', bi === q.answer);
            });
            if (oi !== q.answer) opts2[oi].classList.add('wrong');
            feedback.textContent = `${oi === q.answer ? t('correct') : t('notQuite')} ${q.explanation}`;
            if (oi === q.answer && !opts.draft) award({ type: 'quiz', lesson: lesson.id, q: qi });
          },
        }, o));
      wrap.append(h('div', { class: 'quiz' }, h('p', { class: 'q' }, q.question), ...opts2, feedback));
    });
    wrap.append(h('div', { class: 'finish-actions' },
      h('button', { class: 'btn', onclick: () => userGo(0) }, icon('replay', 16), t('replay')),
      opts.embed
        ? h('a', { class: 'btn primary', href: `#/l/${lesson.id}`, target: '_blank', rel: 'noopener' }, t('openFull'))
        : opts.draft
          ? h('a', { class: 'btn primary', href: '#/studio' }, t('backStudio'))
          : next
            ? h('a', { class: 'btn primary', href: `#/l/${next.id}` }, t('nextLesson', { title: next.title }))
            : h('a', { class: 'btn primary', href: '#/' }, t('allLessons'))));
    if (sources) wrap.append(sources);
    return wrap;
  }

  const onKey = (e: KeyboardEvent) => {
    const tg = e.target;
    if (tg instanceof HTMLInputElement || tg instanceof HTMLSelectElement || tg instanceof HTMLTextAreaElement || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ' && tg instanceof HTMLButtonElement) return; // the button handles it
    interacted = true;
    // 1–4 answer an open prediction question
    if (!predictBox.hidden && /^[1-4]$/.test(e.key)) {
      e.preventDefault();
      predictBox.querySelector<HTMLButtonElement>(`.opt[data-k="${Number(e.key) - 1}"]`)?.click();
      return;
    }
    switch (e.key) {
      case ' ':
      case 'k':
        e.preventDefault();
        togglePlay();
        break;
      case 'ArrowRight':
        if (!finished) userGo(index + 1);
        break;
      case 'ArrowLeft':
        userGo(finished ? last : index - 1);
        break;
      case 'n':
      case 'N':
        toggleVoice();
        break;
      case 'r':
      case 'R':
        if (!finished) show(index);
        break;
      case 'g':
      case 'G':
        toggleGuided();
        break;
      case '3':
        toggle3d();
        break;
      case '0':
        resetView();
        break;
      case 'f':
      case 'F':
        if (!opts.embed) togglePresent();
        break;
      case '?':
        openShortcuts();
        break;
      case 'Escape':
        if (presenting) togglePresent(false);
        else if (!shareMenu.hidden) shareMenu.hidden = true;
        else if (!opts.embed) location.hash = opts.draft ? '#/studio' : '#/';
        break;
    }
  };
  window.addEventListener('keydown', onKey);

  buildScene();
  Object.assign(vb, baseVB);
  applyVB();
  if (guided) playing = true;
  updateControls();
  show(index);

  return () => {
    gen++;
    playing = false;
    window.removeEventListener('keydown', onKey);
    offPrefs();
    document.removeEventListener('fullscreenchange', onFsChange);
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
    stopAudio();
    if (hasSpeech) speechSynthesis.cancel();
  };
}
