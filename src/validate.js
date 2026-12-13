// Lesson validation rules, shared by the CLI (`npm run validate`), the unit tests,
// and the in-browser Lesson Studio. Plain JavaScript with no dependencies so it runs
// in Node and in the browser unchanged.

export const CANVAS = { W: 800, H: 450, NODE_W: 150, NODE_H: 64 };
export const LEVELS = ['beginner', 'intermediate', 'advanced'];
export const KINDS = ['actor', 'service', 'model', 'tool', 'store', 'queue', 'external'];
export const FLOW_KINDS = ['request', 'response', 'data', 'error'];
export const PHASES = ['scenario', 'idea', 'how', 'action', 'techniques', 'watch-out', 'recap'];
const TONES = ['good', 'bad', 'neutral'];
export const ZONE_TONES = ['blue', 'green', 'amber', 'violet', 'rose', 'slate'];
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
import { FIGURES, figureFor, figureBox, FRAME } from './figure-map.js';

/** Layout box of a node: its rectangle, or the art + label footprint of a figure. */
function footprint(n) {
  if (figureFor(n)) return figureBox(n);
  return { cx: n.x, cy: n.y, w: n.w ?? CANVAS.NODE_W, h: n.h ?? CANVAS.NODE_H };
}


/**
 * Validate one lesson object.
 * @param {any} l the parsed lesson
 * @param {{ fileId?: string }} [opts] fileId: expected id (the file name without .json)
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function validateLesson(l, opts = {}) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);
  const { W, H } = CANVAS;

  if (!l || typeof l !== 'object' || Array.isArray(l)) return { errors: ['lesson must be a JSON object'], warnings };

  for (const key of ['id', 'title', 'track', 'summary', 'level', 'minutes', 'nodes', 'edges', 'steps']) {
    if (l[key] === undefined) err(`missing "${key}"`);
  }
  if (typeof l.id === 'string' && !ID_RE.test(l.id)) err(`id "${l.id}" must be lowercase words joined by dashes`);
  if (opts.fileId !== undefined && l.id !== opts.fileId) err(`id "${l.id}" must match the file name "${opts.fileId}"`);
  if (l.level !== undefined && !LEVELS.includes(l.level)) err(`level must be one of ${LEVELS.join(', ')}`);
  if (l.minutes !== undefined && (!Number.isInteger(l.minutes) || l.minutes < 1 || l.minutes > 30)) err('minutes must be a whole number from 1 to 30');
  if (l.carrier !== undefined && !['dot', 'courier', 'robot'].includes(l.carrier)) err('carrier must be dot, courier or robot');
  if (typeof l.summary === 'string' && l.summary.length > 200) err('summary is longer than 200 characters');
  if (l.title !== undefined && (typeof l.title !== 'string' || l.title.length < 3 || l.title.length > 80)) err('title must be 3–80 characters');

  // ----- nodes -----
  const nodes = new Map();
  const nodeList = Array.isArray(l.nodes) ? l.nodes : [];
  if (l.nodes !== undefined && !Array.isArray(l.nodes)) err('"nodes" must be an array');
  if (nodeList.length && nodeList.length < 2) err('needs at least 2 nodes');
  for (const n of nodeList) {
    if (!n || typeof n.id !== 'string') {
      err('every node needs a string "id"');
      continue;
    }
    if (nodes.has(n.id)) err(`duplicate node id "${n.id}"`);
    nodes.set(n.id, n);
    if (typeof n.label !== 'string' || !n.label) err(`node "${n.id}" needs a label`);
    if (typeof n.x !== 'number' || typeof n.y !== 'number') {
      err(`node "${n.id}" needs numeric x and y`);
      continue;
    }
    if (n.kind && !KINDS.includes(n.kind)) err(`node "${n.id}" has unknown kind "${n.kind}" (use ${KINDS.join(', ')})`);
    if (n.label?.length > 24) err(`node "${n.id}" label is longer than 24 characters`);
    if (n.sub?.length > 30) err(`node "${n.id}" sub is longer than 30 characters`);
    if (n.figure !== undefined && n.figure !== 'box' && !FIGURES.includes(n.figure)) err(`node "${n.id}" has unknown figure "${n.figure}" (use box or ${FIGURES.join(', ')})`);
    const fb = footprint(n);
    // boxes stay on the canvas; figures (art + label) may use the frame's margin
    const [x0, y0, x1, y1] = figureFor(n) ? [FRAME.x, FRAME.y, FRAME.x + FRAME.w, FRAME.y + FRAME.h] : [0, 0, W, H];
    if (n.x < 0 || n.x > W || n.y < 0 || n.y > H || fb.cx - fb.w / 2 < x0 || fb.cx + fb.w / 2 > x1 || fb.cy - fb.h / 2 < y0 || fb.cy + fb.h / 2 > y1) {
      err(`node "${n.id}" extends past the ${W}×${H} canvas${figureFor(n) ? ' (figures need about 50px above and 70px below their centre)' : ''}`);
    }
  }
  const list = [...nodes.values()].filter((n) => typeof n.x === 'number' && typeof n.y === 'number');
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = footprint(list[i]), b = footprint(list[j]);
      const ox = Math.abs(a.cx - b.cx) < (a.w + b.w) / 2 + 8;
      const oy = Math.abs(a.cy - b.cy) < (a.h + b.h) / 2 + 8;
      if (ox && oy) err(`nodes "${list[i].id}" and "${list[j].id}" overlap or touch`);
    }
  }
  const ref = (id, where) => {
    if (!nodes.has(id)) err(`${where} references unknown node "${id}"`);
  };

  // ----- edges -----
  const edgeKeys = new Set();
  const edges = Array.isArray(l.edges) ? l.edges : [];
  edges.forEach((e, i) => {
    ref(e.from, `edge ${i + 1}`);
    ref(e.to, `edge ${i + 1}`);
    if (e.from === e.to) err(`edge ${i + 1} connects "${e.from}" to itself`);
    edgeKeys.add([e.from, e.to].sort().join('|'));
    const a = nodes.get(e.from), b = nodes.get(e.to);
    if (!a || !b) return;
    for (const n of list) {
      if (n === a || n === b) continue;
      if (segmentHitsBox(a.x, a.y, b.x, b.y, n)) err(`edge ${e.from} → ${e.to} is drawn through node "${n.id}"; move a node`);
    }
  });

  // ----- metrics & modes -----
  const metricIds = new Set((l.metrics ?? []).map((m) => m.id));
  if ((l.metrics ?? []).length > 4) err('at most 4 metrics fit above the diagram');
  const modeIds = new Set((l.modes ?? []).map((m) => m.id));
  if (l.modes && l.modes.length < 2) err('"modes" needs at least two entries');

  const checkContent = (c, where) => {
    if (c.title?.length > 60) err(`${where} title is longer than 60 characters`);
    if (c.narration !== undefined && (typeof c.narration !== 'string' || c.narration.length < 10)) err(`${where} needs narration (10+ characters)`);
    if (c.narration?.length > 420) err(`${where} narration is ${c.narration.length} characters (max 420)`);
    if (c.keyIdea?.length > 220) err(`${where} keyIdea is longer than 220 characters`);
    if (c.caption?.length > 80) err(`${where} caption is longer than 80 characters`);
    if (c.tip !== undefined && (typeof c.tip !== 'string' || c.tip.length > 220)) err(`${where} tip must be a string of at most 220 characters`);
    if (c.watchOut !== undefined && (typeof c.watchOut !== 'string' || c.watchOut.length > 220)) err(`${where} watchOut must be a string of at most 220 characters`);
    if (c.predict !== undefined) {
      const p = c.predict;
      if (!p || typeof p.question !== 'string' || !p.question || p.question.length > 160) err(`${where} predict.question must be 1–160 characters`);
      else if (!Array.isArray(p.options) || p.options.length < 2 || p.options.length > 4 || p.options.some((o) => typeof o !== 'string' || !o || o.length > 60)) err(`${where} predict.options must be 2–4 short answers`);
      else if (!Number.isInteger(p.answer) || p.answer < 0 || p.answer >= p.options.length) err(`${where} predict.answer must be the index of an option`);
    }
    if (c.detail !== undefined && (typeof c.detail !== 'string' || c.detail.length < 20 || c.detail.length > 650)) err(`${where} detail must be 20–650 characters`);
    if (c.practice !== undefined && (!c.practice || typeof c.practice.label !== 'string' || !c.practice.label || c.practice.label.length > 28 || typeof c.practice.text !== 'string' || c.practice.text.length < 20 || c.practice.text.length > 320)) err(`${where} practice needs a label (1–28 characters) and text (20–320 characters)`);
    if (c.card !== undefined) {
      const cd = c.card;
      if (!cd || typeof cd.title !== 'string' || !cd.title || cd.title.length > 40) err(`${where} card.title must be 1–40 characters`);
      else {
        if (!cd.rows?.length && !cd.lines?.length) err(`${where} card needs rows or lines`);
        if (cd.rows !== undefined && (!Array.isArray(cd.rows) || cd.rows.length > 5)) err(`${where} card.rows must be up to 5 rows`);
        (Array.isArray(cd.rows) ? cd.rows : []).forEach((r, k) => {
          if (!r || typeof r.label !== 'string' || !r.label || r.label.length > 24) err(`${where} card row ${k + 1} label must be 1–24 characters`);
          if (!r || typeof r.value !== 'string' || r.value.length > 24) err(`${where} card row ${k + 1} value must be a string of at most 24 characters`);
          if (r?.bar !== undefined && (typeof r.bar !== 'number' || r.bar < 0 || r.bar > 1)) err(`${where} card row ${k + 1} bar must be a number from 0 to 1`);
          if (r?.tone !== undefined && !TONES.includes(r.tone)) err(`${where} card row ${k + 1} has unknown tone "${r.tone}"`);
        });
        if (cd.lines !== undefined && (!Array.isArray(cd.lines) || cd.lines.length > 4 || cd.lines.some((x) => typeof x !== 'string' || x.length > 48))) err(`${where} card.lines must be up to 4 strings of at most 48 characters`);
      }
    }
    if (c.changes !== undefined && (!Array.isArray(c.changes) || c.changes.length > 5 || c.changes.some((x) => typeof x !== 'string' || x.length > 90))) err(`${where} changes must be up to 5 strings of at most 90 characters`);
    (c.highlight ?? []).forEach((id) => ref(id, `${where} highlight`));
    (c.flows ?? []).forEach((f, j) => {
      const fw = `${where} flow ${j + 1}`;
      ref(f.from, fw);
      ref(f.to, fw);
      if (f.kind && !FLOW_KINDS.includes(f.kind)) err(`${fw} has unknown kind "${f.kind}" (use ${FLOW_KINDS.join(', ')})`);
      if (f.label?.length > 40) err(`${fw} label is longer than 40 characters`);
      if (nodes.has(f.from) && nodes.has(f.to) && !edgeKeys.has([f.from, f.to].sort().join('|'))) {
        err(`${fw} (${f.from} → ${f.to}) has no edge to travel along`);
      }
    });
    for (const [id, t] of Object.entries(c.nodeText ?? {})) {
      ref(id, `${where} nodeText`);
      if (t?.label !== undefined && (typeof t.label !== 'string' || t.label.length > 24)) err(`${where} nodeText "${id}" label must be a string of at most 24 characters`);
      if (t?.sub !== undefined && (typeof t.sub !== 'string' || t.sub.length > 30)) err(`${where} nodeText "${id}" sub must be a string of at most 30 characters`);
    }
    for (const [k, v] of Object.entries(c.metrics ?? {})) {
      if (!metricIds.has(k)) err(`${where} sets unknown metric "${k}"`);
      if (v && typeof v === 'object' && v.tone && !TONES.includes(v.tone)) err(`${where} metric "${k}" has unknown tone "${v.tone}"`);
    }
  };

  // ----- zones -----
  if (l.zones !== undefined) {
    if (!Array.isArray(l.zones) || l.zones.length > 4) err('zones must be an array of at most 4 zones');
    else l.zones.forEach((z, i) => {
      const zw = `zone ${i + 1}`;
      if (!z || typeof z.label !== 'string' || !z.label || z.label.length > 32) err(`${zw} label must be 1–32 characters`);
      if (!z || !Array.isArray(z.nodes) || z.nodes.length < 1) err(`${zw} needs at least one node`);
      else z.nodes.forEach((id) => ref(id, `${zw}`));
      if (z?.tone !== undefined && !ZONE_TONES.includes(z.tone)) err(`${zw} tone must be one of ${ZONE_TONES.join(', ')}`);
    });
  }

  // ----- steps -----
  const steps = Array.isArray(l.steps) ? l.steps : [];
  if (l.steps !== undefined && steps.length === 0) err('needs at least one step');
  if (steps.length > 15) err('at most 15 steps per lesson; split it into two lessons');
  steps.forEach((s, i) => {
    const where = `step ${i + 1}`;
    if (!s.title) err(`${where} is missing a title`);
    if (!s.narration) err(`${where} needs narration`);
    if (s.phase && !PHASES.includes(s.phase)) warn(`${where} uses custom phase "${s.phase}"`);
    checkContent(s, where);
    for (const [m, v] of Object.entries(s.variants ?? {})) {
      if (!modeIds.has(m)) err(`${where} has a variant for unknown mode "${m}"`);
      checkContent(v, `${where} (${m})`);
    }
  });

  if (l.takeaways !== undefined && (!Array.isArray(l.takeaways) || l.takeaways.length > 6 || l.takeaways.some((x) => typeof x !== 'string' || x.length > 160))) err('takeaways must be up to 6 strings of at most 160 characters');

  if (l.references !== undefined) {
    if (!Array.isArray(l.references) || l.references.length > 5) err('references must be an array of at most 5 sources');
    else l.references.forEach((r, i) => {
      if (!r || typeof r.title !== 'string' || !r.title || r.title.length > 140) err(`references[${i}].title must be 1–140 characters`);
      if (!r || typeof r.url !== 'string' || !/^https?:\/\/[^\s]+$/.test(r.url)) err(`references[${i}].url must be an http(s) URL`);
    });
  }
  if (l.updated !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(l.updated)) err('updated must be a date like 2026-12-10');
  if (l.audio !== undefined && typeof l.audio !== 'boolean') err('audio must be true or false');
  if (l.reviewedBy !== undefined && (!Array.isArray(l.reviewedBy) || l.reviewedBy.some((n) => typeof n !== 'string' || !n))) err('reviewedBy must be a list of names');

  // ----- quiz -----
  (l.quiz ?? []).forEach((q, i) => {
    if (!q.question) err(`quiz ${i + 1} needs a question`);
    if (!q.explanation) warn(`quiz ${i + 1} has no explanation`);
    if (!Array.isArray(q.options) || q.options.length < 2) err(`quiz ${i + 1} needs at least 2 options`);
    else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) err(`quiz ${i + 1} answer index is out of range`);
    else if (new Set(q.options.map((o) => String(o).trim().toLowerCase())).size !== q.options.length) err(`quiz ${i + 1} has duplicate options`);
  });
  if (!l.quiz?.length) warn('has no quiz, so it won\'t appear in "Test yourself"');

  return { errors, warnings };
}

/** True if the segment (x1,y1)→(x2,y2) passes through node n's box (shrunk by 4px to allow grazing). */
function segmentHitsBox(x1, y1, x2, y2, n) {
  const f = footprint(n);
  const hw = f.w / 2 - 6;
  const hh = f.h / 2 - 6;
  const minX = f.cx - hw, maxX = f.cx + hw, minY = f.cy - hh, maxY = f.cy + hh;
  // Liang–Barsky clipping
  let t0 = 0, t1 = 1;
  const dx = x2 - x1, dy = y2 - y1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - minX, maxX - x1, y1 - minY, maxY - y1];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) t0 = Math.max(t0, t);
      else t1 = Math.min(t1, t);
      if (t0 > t1) return false;
    }
  }
  return true;
}
