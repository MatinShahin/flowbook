// Architecture Playground: drag components onto a canvas, connect them, get a live design review,
// simulate a request, and turn the design into a playable lesson in the Studio.
import { h, s } from './dom';
import { renderOutageList, renderOutage, outageProgress } from './outage';
import { APP_NAME } from './config';
import { topBar, siteFooter } from './chrome';
import { drawFigure } from './figures';
import { icon } from './icons';
import { award } from './journey';
import { CHALLENGES, grade, loadStars, saveStars, type Challenge } from './challenges';
import { FRAME } from './figure-map.js';
import type { FigureKind } from './figure-map.js';
import type { Lesson, NodeKind } from './types';

const SAVE_KEY = 'flowbook:playground:v1';
const DRAFT_KEY = 'flowbook:draft:v1';

type Role = 'client' | 'edge' | 'compute' | 'data' | 'cache' | 'messaging' | 'ai' | 'security' | 'ops';

interface Part {
  type: string;
  label: string;
  icon: string;
  figure: FigureKind;
  kind: NodeKind;
  role: Role;
  group: string;
  /** Typical added latency per request, ms. */
  ms: number;
  /** Rough monthly cost per replica, USD. */
  cost: number;
  /** Single-replica availability. */
  avail: number;
  about: string;
}

export const PARTS: Part[] = [
  { type: 'user', label: 'User', icon: 'user', figure: 'person', kind: 'actor', role: 'client', group: 'People & apps', ms: 0, cost: 0, avail: 1, about: 'a person using the product' },
  { type: 'mobile', label: 'Mobile app', icon: 'phone', figure: 'phone', kind: 'actor', role: 'client', group: 'People & apps', ms: 5, cost: 0, avail: 1, about: 'the phone app that sends requests' },
  { type: 'browser', label: 'Web app', icon: 'laptop', figure: 'laptop', kind: 'actor', role: 'client', group: 'People & apps', ms: 5, cost: 0, avail: 1, about: 'the browser front end' },
  { type: 'dns', label: 'DNS', icon: 'globe', figure: 'globe', kind: 'external', role: 'edge', group: 'Edge', ms: 20, cost: 5, avail: 0.9999, about: 'turns the domain name into an address' },
  { type: 'cdn', label: 'CDN', icon: 'cloud', figure: 'cloud', kind: 'external', role: 'edge', group: 'Edge', ms: 15, cost: 60, avail: 0.9999, about: 'serves cached files close to the user' },
  { type: 'waf', label: 'Firewall', icon: 'shield', figure: 'shield', kind: 'service', role: 'security', group: 'Edge', ms: 3, cost: 40, avail: 0.9995, about: 'blocks malicious traffic before it reaches the app' },
  { type: 'lb', label: 'Load balancer', icon: 'scale', figure: 'server', kind: 'service', role: 'edge', group: 'Edge', ms: 2, cost: 25, avail: 0.9999, about: 'spreads requests across healthy servers' },
  { type: 'gateway', label: 'API gateway', icon: 'door', figure: 'server', kind: 'service', role: 'edge', group: 'Edge', ms: 8, cost: 50, avail: 0.9995, about: 'checks auth, rate limits and routes each API call' },
  { type: 'api', label: 'API service', icon: 'gear', figure: 'server', kind: 'service', role: 'compute', group: 'Compute', ms: 30, cost: 70, avail: 0.999, about: 'runs the business logic for each request' },
  { type: 'worker', label: 'Worker', icon: 'wrench', figure: 'server', kind: 'service', role: 'compute', group: 'Compute', ms: 40, cost: 50, avail: 0.999, about: 'does slow jobs in the background' },
  { type: 'function', label: 'Function', icon: 'code', figure: 'cube', kind: 'service', role: 'compute', group: 'Compute', ms: 60, cost: 15, avail: 0.9995, about: 'serverless code that runs on each event' },
  { type: 'sql', label: 'SQL database', icon: 'database', figure: 'database', kind: 'store', role: 'data', group: 'Data', ms: 12, cost: 180, avail: 0.999, about: 'stores orders and accounts with transactions' },
  { type: 'nosql', label: 'Document DB', icon: 'layers', figure: 'database', kind: 'store', role: 'data', group: 'Data', ms: 8, cost: 150, avail: 0.9995, about: 'stores flexible documents at large scale' },
  { type: 'cache', label: 'Cache', icon: 'zap', figure: 'cube', kind: 'store', role: 'cache', group: 'Data', ms: 1, cost: 45, avail: 0.999, about: 'keeps hot data in memory for fast reads' },
  { type: 'blob', label: 'Object storage', icon: 'folder', figure: 'vault', kind: 'store', role: 'data', group: 'Data', ms: 25, cost: 20, avail: 0.9999, about: 'stores files, images and backups' },
  { type: 'queue', label: 'Queue', icon: 'mail', figure: 'queue', kind: 'queue', role: 'messaging', group: 'Messaging', ms: 5, cost: 15, avail: 0.9999, about: 'holds jobs until a worker is ready' },
  { type: 'stream', label: 'Event stream', icon: 'antenna', figure: 'queue', kind: 'queue', role: 'messaging', group: 'Messaging', ms: 8, cost: 90, avail: 0.9995, about: 'publishes events to many subscribers' },
  { type: 'llm', label: 'LLM', icon: 'brain', figure: 'chip', kind: 'model', role: 'ai', group: 'AI', ms: 900, cost: 300, avail: 0.999, about: 'generates the answer from a prompt' },
  { type: 'agent', label: 'AI agent', icon: 'bot', figure: 'robot', kind: 'model', role: 'ai', group: 'AI', ms: 150, cost: 80, avail: 0.999, about: 'plans steps and calls tools' },
  { type: 'vector', label: 'Vector DB', icon: 'compass', figure: 'database', kind: 'store', role: 'data', group: 'AI', ms: 20, cost: 120, avail: 0.999, about: 'finds passages with a similar meaning' },
  { type: 'guard', label: 'Guardrails', icon: 'shieldCheck', figure: 'shield', kind: 'tool', role: 'security', group: 'AI', ms: 40, cost: 30, avail: 0.9995, about: 'screens prompts and answers for risky content' },
  { type: 'idp', label: 'Identity', icon: 'key', figure: 'shield', kind: 'external', role: 'security', group: 'Security & ops', ms: 30, cost: 25, avail: 0.9999, about: 'signs users in and issues tokens' },
  { type: 'secrets', label: 'Key vault', icon: 'lock', figure: 'vault', kind: 'store', role: 'security', group: 'Security & ops', ms: 5, cost: 5, avail: 0.9999, about: 'keeps passwords and keys out of the code' },
  { type: 'monitor', label: 'Monitoring', icon: 'chart', figure: 'doc', kind: 'tool', role: 'ops', group: 'Security & ops', ms: 0, cost: 60, avail: 1, about: 'collects logs, metrics and traces' },
];
export const partOf = (type: string) => PARTS.find((p) => p.type === type) ?? PARTS[0];

export interface PNode { id: string; type: string; label: string; x: number; y: number; replicas: number }
export interface PEdge { from: string; to: string; label?: string; async?: boolean }
export interface Design { name: string; nodes: PNode[]; edges: PEdge[] }

const T = (name: string, nodes: [string, string, number, number, number?][], edges: [string, string, string?, boolean?][]): Design => ({
  name,
  nodes: nodes.map(([id, type, x, y, r]) => ({ id, type, label: partOf(type).label, x, y, replicas: r ?? 1 })),
  edges: edges.map(([from, to, label, async]) => ({ from, to, label, async })),
});

export const TEMPLATES: Record<string, Design> = {
  blank: { name: 'Untitled design', nodes: [], edges: [] },
  web: T('Three-tier web app',
    [['u', 'user', 50, 230], ['cdn', 'cdn', 220, 70], ['lb', 'lb', 230, 330], ['api', 'api', 430, 330, 2], ['cache', 'cache', 630, 150], ['db', 'sql', 650, 370]],
    [['u', 'cdn', 'static files'], ['u', 'lb', 'API call'], ['lb', 'api'], ['api', 'cache', 'read'], ['api', 'db', 'query']]),
  rag: T('RAG chatbot',
    [['u', 'browser', 50, 250], ['gw', 'gateway', 210, 250], ['ag', 'agent', 390, 250], ['g', 'guard', 390, 50], ['v', 'vector', 600, 110], ['llm', 'llm', 620, 360], ['m', 'monitor', 210, 390]],
    [['u', 'gw', 'question'], ['gw', 'ag'], ['ag', 'g', 'screen'], ['ag', 'v', 'search'], ['ag', 'llm', 'prompt'], ['ag', 'm', 'traces', true]]),
  events: T('Event-driven orders',
    [['u', 'mobile', 50, 200], ['api', 'api', 220, 200, 2], ['db', 'sql', 220, 390], ['q', 'stream', 420, 200], ['w1', 'worker', 620, 70], ['w2', 'function', 600, 320], ['b', 'blob', 750, 380]],
    [['u', 'api', 'place order'], ['api', 'db', 'save'], ['api', 'q', 'OrderPlaced', true], ['q', 'w1', 'email', true], ['q', 'w2', 'invoice', true], ['w2', 'b', 'PDF']]),
};

// ---------------- analysis ----------------
export interface Review { level: 'error' | 'warn' | 'tip' | 'good'; text: string; nodes?: string[] }

export function analyse(d: Design) {
  const by = new Map(d.nodes.map((n) => [n.id, n] as const));
  const adj = new Map<string, string[]>(d.nodes.map((n) => [n.id, []]));
  for (const e of d.edges) adj.get(e.from)?.push(e.to);
  const clients = d.nodes.filter((n) => partOf(n.type).role === 'client');
  const reviews: Review[] = [];
  const role = (id: string) => partOf(by.get(id)?.type ?? '').role;

  // reachability and the slowest synchronous path (DFS; cycles are cut)
  const reach = new Set<string>();
  let worst = { ms: 0, path: [] as string[] };
  const walk = (id: string, ms: number, path: string[]) => {
    reach.add(id);
    const n = by.get(id)!;
    const here = ms + partOf(n.type).ms;
    const p = [...path, id];
    if (here > worst.ms) worst = { ms: here, path: p };
    for (const e of d.edges.filter((x) => x.from === id && !x.async)) if (!p.includes(e.to)) walk(e.to, here, p);
    for (const e of d.edges.filter((x) => x.from === id && x.async)) if (!reach.has(e.to)) reachOnly(e.to);
  };
  const reachOnly = (id: string) => {
    if (reach.has(id)) return;
    reach.add(id);
    for (const nx of adj.get(id) ?? []) reachOnly(nx);
  };
  clients.forEach((c) => walk(c.id, 0, []));

  const availOf = (n: PNode) => 1 - Math.pow(1 - partOf(n.type).avail, Math.max(1, n.replicas));
  const availability = worst.path.reduce((a, id) => a * availOf(by.get(id)!), 1);
  const cost = d.nodes.reduce((c, n) => c + partOf(n.type).cost * Math.max(1, n.replicas), 0);

  if (!d.nodes.length) reviews.push({ level: 'tip', text: 'Start by dragging a **User** onto the canvas, or load a template.' });
  else if (!clients.length) reviews.push({ level: 'error', text: 'No user or app: add a client so requests have somewhere to start.' });
  const orphans = d.nodes.filter((n) => !reach.has(n.id) && partOf(n.type).role !== 'client' && partOf(n.type).role !== 'ops');
  if (clients.length && orphans.length) reviews.push({ level: 'warn', text: `${orphans.map((n) => n.label).join(', ')} ${orphans.length === 1 ? 'is' : 'are'} not reachable from any client.`, nodes: orphans.map((n) => n.id) });
  for (const e of d.edges) {
    if (role(e.from) === 'client' && (role(e.to) === 'data' || role(e.to) === 'ai')) {
      reviews.push({ level: 'error', text: `${by.get(e.from)?.label} talks to ${by.get(e.to)?.label} directly. Put an API or gateway in between so you can check who is asking.`, nodes: [e.from, e.to] });
    }
  }
  const spof = worst.path.map((id) => by.get(id)!).filter((n) => ['compute', 'data'].includes(partOf(n.type).role) && n.replicas < 2);
  if (spof.length) reviews.push({ level: 'warn', text: `Single point of failure: ${spof.map((n) => n.label).join(', ')}. Give ${spof.length === 1 ? 'it' : 'them'} 2+ replicas.`, nodes: spof.map((n) => n.id) });
  const dbReaders = d.edges.filter((e) => role(e.from) === 'compute' && role(e.to) === 'data');
  if (dbReaders.length && !d.nodes.some((n) => partOf(n.type).role === 'cache')) reviews.push({ level: 'tip', text: 'Every read hits the database. A **cache** in front of hot data cuts latency and load.' });
  const syncDepth = worst.path.filter((id) => role(id) !== 'client').length;
  if (syncDepth >= 5) reviews.push({ level: 'tip', text: `The slowest path makes ${syncDepth} synchronous hops. Move slow work behind a **queue** and answer the user sooner.` });
  for (const q of d.nodes.filter((n) => partOf(n.type).role === 'messaging')) {
    if (!d.edges.some((e) => e.from === q.id)) reviews.push({ level: 'warn', text: `${q.label} has no consumer. Connect a worker or function to it.`, nodes: [q.id] });
  }
  const hasAI = d.nodes.some((n) => partOf(n.type).role === 'ai');
  if (hasAI && !d.nodes.some((n) => n.type === 'guard')) reviews.push({ level: 'tip', text: 'AI in the path but no **guardrails**: screen prompts and answers for injection and leaks.' });
  if (d.nodes.length >= 4 && !d.nodes.some((n) => n.type === 'monitor')) reviews.push({ level: 'tip', text: 'No **monitoring**: you will not see errors or slow requests until users complain.' });
  if (d.nodes.some((n) => partOf(n.type).role === 'data') && d.nodes.some((n) => partOf(n.type).role === 'compute') && !d.nodes.some((n) => n.type === 'secrets' || n.type === 'idp')) {
    reviews.push({ level: 'tip', text: 'Where do database passwords live? A **key vault** or managed identity keeps them out of code.' });
  }
  if (d.nodes.length && !reviews.some((r) => r.level !== 'good')) reviews.push({ level: 'good', text: 'No problems found. Try the simulation, or turn it into a lesson.' });
  const penalty = reviews.reduce((p, r) => p + (r.level === 'error' ? 25 : r.level === 'warn' ? 12 : r.level === 'tip' ? 5 : 0), 0);
  return { reviews, latency: worst.ms, path: worst.path, availability, cost, score: worst.path.length >= 2 ? Math.max(0, 100 - penalty) : 0, reach };
}

/** Availability with enough decimals that 99.899% never shows as 99.90%. */
const nines = (a: number) => `${(Math.floor(a * 100000) / 1000).toFixed(3).replace(/0$/, '')}%`;

// ---------------- lesson export ----------------
export function designToLesson(d: Design): Lesson {
  const a = analyse(d);
  const by = new Map(d.nodes.map((n) => [n.id, n] as const));
  const nodes = d.nodes.map((n) => {
    const p = partOf(n.type);
    return { id: n.id, label: n.label.slice(0, 24), sub: n.replicas > 1 ? `×${n.replicas}` : undefined, icon: p.icon, kind: p.kind, x: n.x, y: n.y, figure: p.figure };
  });
  const edges = d.edges.map((e) => ({ from: e.from, to: e.to, label: e.label?.slice(0, 18) || undefined, dashed: e.async || undefined }));
  const steps: Lesson['steps'] = [];
  steps.push({
    phase: 'scenario',
    title: `Meet the ${d.name}`.slice(0, 60),
    narration: `This design has ${d.nodes.length} parts: ${d.nodes.map((n) => n.label).join(', ')}.`.slice(0, 400),
    keyIdea: `The slowest request path takes about **${Math.round(a.latency)} ms**.`,
    metrics: { lat: `${Math.round(a.latency)} ms`, cost: `$${Math.round(a.cost)}/mo`, up: nines(a.availability) },
  });
  // walk the graph in breadth-first layers from the clients
  const seen = new Set(d.nodes.filter((n) => partOf(n.type).role === 'client').map((n) => n.id));
  let frontier = [...seen];
  let hop = 0;
  while (frontier.length && hop < 6) {
    const out = d.edges.filter((e) => frontier.includes(e.from) && !seen.has(e.to));
    if (!out.length) break;
    hop++;
    const targets = [...new Set(out.map((e) => e.to))];
    targets.forEach((id) => seen.add(id));
    const first = by.get(targets[0])!;
    steps.push({
      phase: hop === 1 ? 'how' : 'action',
      title: `Hop ${hop}: ${targets.map((id) => by.get(id)!.label).join(' and ')}`.slice(0, 60),
      narration: targets.map((id) => `The **${by.get(id)!.label}** ${partOf(by.get(id)!.type).about}.`).join(' ').slice(0, 410).padEnd(12, '.'),
      caption: `${first.label}${targets.length > 1 ? ` +${targets.length - 1}` : ''}`.slice(0, 80),
      flows: out.slice(0, 4).map((e) => ({ from: e.from, to: e.to, label: (e.label || (e.async ? 'event' : 'request')).slice(0, 40), kind: e.async ? 'data' as const : 'request' as const })),
    });
    frontier = targets;
  }
  const back = [...a.path].reverse();
  if (back.length > 1) {
    steps.push({
      phase: 'action',
      title: 'The answer travels back',
      narration: `The reply retraces the slowest path, ${back.map((id) => by.get(id)!.label).join(' → ')}, in about ${Math.round(a.latency)} ms.`.slice(0, 410),
      flows: back.slice(0, -1).slice(0, 4).map((id, i) => ({ from: id, to: back[i + 1], label: 'response', kind: 'response' as const })),
    });
  }
  const warnings = a.reviews.filter((r) => r.level === 'warn' || r.level === 'error');
  steps.push({
    phase: warnings.length ? 'watch-out' : 'recap',
    title: warnings.length ? 'What the review found' : 'Recap',
    narration: (warnings.length ? warnings.map((r) => r.text.replace(/\*\*/g, '')).join(' ') : `A clean design: about ${Math.round(a.latency)} ms per request, roughly $${Math.round(a.cost)} a month, ${nines(a.availability)} available.`).slice(0, 410),
    highlight: warnings.flatMap((r) => r.nodes ?? []).filter((id, i, arr) => arr.indexOf(id) === i).slice(0, 6),
  });
  const slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design';
  return {
    id: `playground-${slug}`.slice(0, 60),
    title: d.name.slice(0, 70),
    track: 'Blueprint Lab',
    summary: `An architecture sketched in the Flowbook Blueprint Lab with ${d.nodes.length} components.`,
    level: 'intermediate',
    minutes: Math.max(3, steps.length),
    metrics: [{ id: 'lat', label: 'Latency' }, { id: 'cost', label: 'Cost' }, { id: 'up', label: 'Availability' }],
    nodes, edges, steps,
  } as Lesson;
}

// ---------------- page ----------------
const GRID = 10;
// Where a part's centre may go: keeps the whole figure, its label and its halo inside the lesson canvas.
const MIN_X = 40, MAX_X = 760, MIN_Y = 50, MAX_Y = 390;
// Extra drawing room around the canvas so halos and labels are never clipped.
const VIEW = { x: FRAME.x - 40, y: FRAME.y - 40, w: FRAME.w + 80, h: FRAME.h + 80 };
// The figure's footprint around its centre (art, label and sub-label), for arrow ends.
const FOOT = { left: -44, right: 44, top: -54, bottom: 70 };
function footExit(cx: number, cy: number, dx: number, dy: number, gap: number) {
  const tx = dx > 0 ? (FOOT.right + gap) / dx : dx < 0 ? (FOOT.left - gap) / dx : Infinity;
  const ty = dy > 0 ? (FOOT.bottom + gap) / dy : dy < 0 ? (FOOT.top - gap) / dy : Infinity;
  const t = Math.min(tx, ty);
  return { x: cx + dx * t, y: cy + dy * t };
}
const snap = (v: number) => Math.round(v / GRID) * GRID;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function loadDesign(key = SAVE_KEY, fallback: () => Design = () => structuredClone(TEMPLATES.web)): Design {
  try {
    const d = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (d && Array.isArray(d.nodes) && Array.isArray(d.edges)) {
      for (const n of d.nodes) {
        n.x = clamp(Number(n.x) || 400, MIN_X, MAX_X);
        n.y = clamp(Number(n.y) || 225, MIN_Y, MAX_Y);
      }
      return d;
    }
  } catch {
    /* fall through */
  }
  return fallback();
}

function challengeStart(ch: Challenge): Design {
  return { name: ch.title, nodes: ch.start.map(([id, type, x, y]) => ({ id, type, label: partOf(type).label, x, y, replicas: 1 })), edges: [] };
}

function labTabs(active: 'sketch' | 'challenges' | 'outages') {
  const stars = loadStars();
  const solved = CHALLENGES.filter((c) => (stars[c.id] ?? 0) >= 2).length;
  return h('nav', { class: 'lab-tabs', 'aria-label': 'Blueprint Lab mode' },
    h('a', { href: '#/playground', class: active === 'sketch' ? 'on' : '', 'aria-current': active === 'sketch' ? 'page' : null }, icon('pencil', 16), 'Free sketch'),
    h('a', { href: '#/playground/challenges', class: active === 'challenges' ? 'on' : '', 'aria-current': active === 'challenges' ? 'page' : null }, icon('target', 16), 'Interview challenges ', h('span', { class: 'tab-count' }, `${solved}/${CHALLENGES.length}`)),
    h('a', { href: '#/playground/outages', class: active === 'outages' ? 'on' : '', 'aria-current': active === 'outages' ? 'page' : null }, icon('alert', 16), 'Outage drills ', h('span', { class: 'tab-count' }, `${outageProgress().solved}/${outageProgress().total}`)));
}

/** #/playground/challenges: the list of interview briefs. */
function renderChallengeList(root: HTMLElement): () => void {
  document.title = `Interview challenges · ${APP_NAME}`;
  const stars = loadStars();
  const total = CHALLENGES.reduce((n, c) => n + (stars[c.id] ?? 0), 0);
  root.replaceChildren(h('div', { class: 'pg-page' },
    topBar('playground'),
    h('header', { class: 'page-hero compact' },
      h('div', { class: 'eyebrow-sm' }, 'Blueprint Lab'),
      h('h1', {}, 'System design interview challenges'),
      h('p', { class: 'lede' }, `Read the brief, sketch an architecture, and watch the requirements tick off as you build. Earn up to 3 stars per challenge. You have ${total} of ${CHALLENGES.length * 3} stars.`)),
    labTabs('challenges'),
    h('section', { class: 'ch-grid' }, ...CHALLENGES.map((c, i) => {
      const st = stars[c.id] ?? 0;
      return h('a', { class: `ch-card${st >= 2 ? ' solved' : ''}`, href: `#/playground/challenge/${c.id}`, 'data-challenge': c.id },
        h('div', { class: 'ch-top' }, h('span', { class: 'ch-icon', 'aria-hidden': 'true' }, icon(c.icon, 24)), h('span', { class: `lvl-chip lvl-${c.level.toLowerCase().replace(/[^a-z]/g, '')}` }, c.level)),
        h('h3', {}, `${i + 1}. ${c.title}`),
        h('p', {}, c.brief),
        h('div', { class: 'ch-foot' },
          h('span', { class: 'stars', 'aria-label': `${st} of 3 stars` }, '★'.repeat(st), h('i', {}, '★'.repeat(3 - st))),
          h('span', { class: 'muted small' }, `${c.reqs.length} requirements`),
          h('span', { class: 'ch-go' }, st ? 'Improve →' : 'Start →')));
    })),
    siteFooter()));
  return () => {};
}

export function renderPlayground(root: HTMLElement, view?: string, challengeId?: string): () => void {
  if (view === 'challenges') return renderChallengeList(root);
  if (view === 'outages') return renderOutageList(root, labTabs('outages'));
  if (view === 'outage' && challengeId) return renderOutage(root, challengeId, labTabs('outages'));
  const challenge = view === 'challenge' ? CHALLENGES.find((c) => c.id === challengeId) : undefined;
  if (view === 'challenge' && !challenge) return renderChallengeList(root);
  const saveKey = challenge ? `flowbook:playground:ch:${challenge.id}:v1` : SAVE_KEY;
  document.title = `Blueprint Lab · ${APP_NAME}`;
  let design = challenge ? loadDesign(saveKey, () => challengeStart(challenge)) : loadDesign();
  let selected: { node?: string; edge?: number } = {};
  let linking: string | null = null;
  let linkMode = false;
  let simTimer = 0;
  const persist = () => {
    try {
      localStorage.setItem(saveKey, JSON.stringify(design));
    } catch {
      /* storage unavailable */
    }
  };

  // ----- canvas -----
  const gridPat = s('pattern', { id: 'pg-grid', width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, s('circle', { cx: 1, cy: 1, r: 1, class: 'pg-dot' }));
  const edgeLayer = s('g');
  const nodeLayer = s('g');
  const fxLayer = s('g');
  const svg = s('svg', { class: 'pg-canvas', viewBox: `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`, role: 'application', 'aria-label': 'Blueprint canvas' },
    s('defs', {}, gridPat),
    s('rect', { x: VIEW.x, y: VIEW.y, width: VIEW.w, height: VIEW.h, fill: 'url(#pg-grid)', class: 'pg-bg' }),
    edgeLayer, nodeLayer, fxLayer);
  const toSvg = (cx: number, cy: number) => {
    const m = svg.getScreenCTM();
    if (!m) return { x: 400, y: 225 };
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  const nameInput = h('input', { class: 'pg-name', value: design.name, 'aria-label': 'Design name', maxlength: 60 });
  nameInput.addEventListener('input', () => {
    design.name = nameInput.value || 'Untitled design';
    persist();
  });

  const inspector = h('div', { class: 'pg-inspector' });
  const reviewBox = h('div', { class: 'pg-review' });
  const briefBox = h('div', { class: 'pg-brief' });
  const openHints = new Set<number>();
  let lastResult: HTMLElement | null = null;
  function drawBrief() {
    if (!challenge) return;
    const g = grade(challenge, design);
    const best = loadStars()[challenge.id] ?? 0;
    briefBox.replaceChildren(
      h('div', { class: 'brief-head' }, h('span', { class: 'brief-icon', 'aria-hidden': 'true' }, icon(challenge.icon, 22)), h('div', {}, h('span', { class: `lvl-chip lvl-${challenge.level.toLowerCase().replace(/[^a-z]/g, '')}` }, challenge.level), h('h3', {}, challenge.title))),
      h('p', { class: 'brief-text' }, challenge.brief),
      h('ul', { class: 'reqs' }, ...challenge.reqs.map((r, i) => {
        const li = h('li', { class: g.passed[i] ? 'ok' : 'todo', 'data-req': i },
          h('span', { class: 'req-mark', 'aria-label': g.passed[i] ? 'done' : 'not yet' }, g.passed[i] ? '✓' : ''),
          h('span', { class: 'req-text' }, h('span', {}, ...richBits(r.text)),
            openHints.has(i) ? h('small', { class: 'req-hint' }, r.hint) : null),
          g.passed[i] ? null : h('button', { class: 'hint-btn', title: 'Show a hint', 'aria-label': 'Show a hint', onclick: () => { openHints.has(i) ? openHints.delete(i) : openHints.add(i); drawBrief(); } }, icon('bulb', 16)));
        return li;
      })),
      h('div', { class: 'brief-stars' }, h('span', { class: 'stars', 'aria-label': `${g.stars} of 3 stars right now` }, '★'.repeat(g.stars), h('i', {}, '★'.repeat(3 - g.stars))), h('small', {}, `${g.passed.filter(Boolean).length}/${challenge.reqs.length} requirements · best ${'★'.repeat(best) || 'none yet'}`)),
      h('div', { class: 'brief-actions' },
        h('button', { class: 'btn primary small', 'data-submit': '', onclick: submit }, icon('check', 16), 'Submit design'),
        h('button', { class: 'btn small ghost', onclick: () => { design = challengeStart(challenge); openHints.clear(); lastResult = null; changed(); } }, icon('replay', 16), 'Start over')),
      ...(lastResult ? [lastResult] : []));
  }
  function submit() {
    if (!challenge) return;
    const g = grade(challenge, design);
    const before = loadStars()[challenge.id] ?? 0;
    const improved = saveStars(challenge.id, g.stars);
    if (improved && g.stars > before) {
      const solved = Object.values(loadStars()).filter((v) => v >= 2).length;
      award({ type: 'challenge', gained: g.stars - before, solved });
    }
    const idx = CHALLENGES.indexOf(challenge);
    const next = CHALLENGES[idx + 1];
    lastResult = h('div', { class: `brief-result ${g.stars >= 2 ? 'win' : 'try'}`, 'aria-live': 'polite' },
      h('strong', {}, g.stars === 3 ? 'Perfect: 3 stars!' : g.stars === 2 ? 'Solved: 2 stars' : g.stars === 1 ? 'Halfway: 1 star' : 'Not yet: keep going'),
      h('p', {}, g.stars === 3 ? 'Every requirement met with a clean check-up. That is an interview-ready answer.'
        : g.stars === 2 ? `All requirements met. For the third star, raise the check-up score to 90+ (now ${g.score}).`
        : 'Meet every requirement to solve it. Use the hint button next to an open item if you are stuck.'),
      h('div', { class: 'brief-actions' },
        h('a', { class: 'btn small', href: '#/playground/challenges' }, '← All challenges'),
        next && g.stars >= 2 ? h('a', { class: 'btn small primary', href: `#/playground/challenge/${next.id}` }, `Next: ${next.title} →`) : null));
    drawBrief();
  }
  const statsBox = h('div', { class: 'pg-stats' });
  const status = h('div', { class: 'pg-status', 'aria-live': 'polite' });
  const btnLink = h('button', { class: 'btn small', 'aria-pressed': 'false', title: 'Connect two parts (L)', onclick: () => setLinkMode(!linkMode) }, icon('link', 16), 'Connect');

  function setLinkMode(on: boolean) {
    linkMode = on;
    linking = null;
    btnLink.setAttribute('aria-pressed', String(on));
    svg.classList.toggle('linking', on);
    status.textContent = on ? 'Connect: click the part a request starts from, then the part it goes to.' : '';
    draw();
  }

  function addNode(type: string, x?: number, y?: number) {
    const p = partOf(type);
    let n = 1;
    while (design.nodes.some((k) => k.id === `${type}${n}`)) n++;
    const pos = x !== undefined && y !== undefined ? { x, y } : freeSpot();
    const node: PNode = { id: `${type}${n}`, type, label: n > 1 ? `${p.label} ${n}` : p.label, x: snap(clamp(pos.x, MIN_X, MAX_X)), y: snap(clamp(pos.y, MIN_Y, MAX_Y)), replicas: 1 };
    design.nodes.push(node);
    selected = { node: node.id };
    changed();
  }
  function freeSpot() {
    for (let y = 60; y <= 400; y += 110) for (let x = 60; x <= 760; x += 140) {
      if (!design.nodes.some((n) => Math.abs(n.x - x) < 110 && Math.abs(n.y - y) < 100)) return { x, y };
    }
    return { x: 400, y: 225 };
  }
  function removeSelected() {
    if (selected.node) {
      const id = selected.node;
      design.nodes = design.nodes.filter((n) => n.id !== id);
      design.edges = design.edges.filter((e) => e.from !== id && e.to !== id);
    } else if (selected.edge !== undefined) design.edges.splice(selected.edge, 1);
    selected = {};
    changed();
  }
  function changed() {
    persist();
    draw();
  }

  function draw() {
    const a = analyse(design);
    const flagged = new Set(a.reviews.filter((r) => r.level === 'error' || r.level === 'warn').flatMap((r) => r.nodes ?? []));
    const by = new Map(design.nodes.map((n) => [n.id, n] as const));
    edgeLayer.replaceChildren(...design.edges.map((e, i) => {
      const f = by.get(e.from);
      const tn = by.get(e.to);
      if (!f || !tn) return s('g');
      const dx = tn.x - f.x;
      const dy = tn.y - f.y;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const a1 = footExit(f.x, f.y, ux, uy, 2);
      const a2 = footExit(tn.x, tn.y, -ux, -uy, 6);
      const x1 = a1.x, y1 = a1.y, x2 = a2.x, y2 = a2.y;
      const g = s('g', { class: `edge pg-edge${e.async ? ' dashed' : ''}${selected.edge === i ? ' sel' : ''}${a.path.includes(e.from) && a.path.includes(e.to) ? ' hot' : ''}`, 'data-edge': i },
        s('line', { x1, y1, x2, y2, class: 'pg-hit' }),
        s('line', { x1, y1, x2, y2, 'marker-end': 'url(#pg-arrow)' }));
      if (e.label) {
        // beside steep lines, above flat ones, so the label never sits on the line or on a node's text
        const steep = Math.abs(dy) > Math.abs(dx) * 1.5;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        g.append(s('text', steep ? { x: mx + 9, y: my + 4, class: 'edge-label', 'text-anchor': 'start' } : { x: mx, y: my - 7, class: 'edge-label', 'text-anchor': 'middle' }, e.label));
      }
      g.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        selected = { edge: i };
        draw();
      });
      return g;
    }));
    if (!svg.querySelector('#pg-arrow')) {
      svg.querySelector('defs')!.append(s('marker', { id: 'pg-arrow', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', class: 'pg-arrowhead' })));
    }
    nodeLayer.replaceChildren(...design.nodes.map((n) => {
      const p = partOf(n.type);
      const g = s('g', { class: `node fig-node kind-${p.kind} pg-node${selected.node === n.id ? ' sel' : ''}${linking === n.id ? ' link-src' : ''}${flagged.has(n.id) ? ' flagged' : ''}`, transform: `translate(${n.x},${n.y})`, 'data-node': n.id, tabindex: 0 },
        s('ellipse', { class: 'pg-halo', cx: 0, cy: 4, rx: 58, ry: 64 }),
        drawFigure(p.figure, { id: n.id, nodeKind: p.kind, icon: p.icon }),
        s('text', { x: 0, y: 50, class: 'node-label fig-label', 'text-anchor': 'middle' }, n.label),
        s('text', { x: 0, y: 63, class: 'node-sub fig-sub', 'text-anchor': 'middle' }, n.replicas > 1 ? `×${n.replicas} replicas` : p.ms ? `~${p.ms} ms` : ''));
      g.addEventListener('pointerdown', (ev) => startDrag(ev, n));
      return g;
    }));
    // inspector
    const sel = selected.node ? by.get(selected.node) : undefined;
    const se = selected.edge !== undefined ? design.edges[selected.edge] : undefined;
    if (sel) {
      const p = partOf(sel.type);
      const label = h('input', { value: sel.label, maxlength: 24, 'aria-label': 'Label' });
      label.addEventListener('change', () => { sel.label = label.value.trim() || p.label; changed(); });
      inspector.replaceChildren(
        h('h3', {}, icon(p.icon, 18), p.label), h('p', { class: 'muted' }, `${p.about[0].toUpperCase()}${p.about.slice(1)}.`),
        h('label', {}, 'Label', label),
        h('div', { class: 'pg-rep' }, h('span', {}, 'Replicas'),
          h('button', { class: 'icon-btn', 'aria-label': 'Fewer replicas', onclick: () => { sel.replicas = Math.max(1, sel.replicas - 1); changed(); } }, '−'),
          h('strong', { 'data-replicas': '' }, String(sel.replicas)),
          h('button', { class: 'icon-btn', 'aria-label': 'More replicas', onclick: () => { sel.replicas = Math.min(9, sel.replicas + 1); changed(); } }, '+')),
        h('p', { class: 'muted small' }, `~${p.ms} ms · $${p.cost}/mo each · ${nines(p.avail)} up`),
        h('button', { class: 'btn small danger', onclick: removeSelected }, icon('trash', 16), 'Remove'));
    } else if (se) {
      const label = h('input', { value: se.label ?? '', maxlength: 18, 'aria-label': 'Connection label', placeholder: 'e.g. query' });
      label.addEventListener('change', () => { se.label = label.value.trim() || undefined; changed(); });
      const asyncBox = h('input', { type: 'checkbox', checked: !!se.async });
      asyncBox.addEventListener('change', () => { se.async = asyncBox.checked || undefined; changed(); });
      inspector.replaceChildren(
        h('h3', {}, `${by.get(se.from)?.label} → ${by.get(se.to)?.label}`),
        h('label', {}, 'Label', label),
        h('label', { class: 'row' }, asyncBox, ' Asynchronous (fire and forget)'),
        h('button', { class: 'btn small danger', onclick: removeSelected }, icon('trash', 16), 'Remove connection'));
    } else {
      inspector.replaceChildren(h('h3', {}, 'Inspector'), h('p', { class: 'muted' }, 'Select a part or connection to edit it. Drag parts to move them; press Delete to remove.'));
    }
    const live = a.path.length >= 2;
    statsBox.replaceChildren(
      stat('Design score', live ? `${a.score}` : '—', !live ? 'neutral' : a.score >= 80 ? 'good' : a.score >= 50 ? 'neutral' : 'bad'),
      stat('Slowest request', live ? `${Math.round(a.latency)} ms` : '—', a.latency > 1500 ? 'bad' : 'neutral'),
      stat('Availability', live ? nines(a.availability) : '—', !live ? 'neutral' : a.availability >= 0.999 ? 'good' : a.availability >= 0.99 ? 'neutral' : 'bad'),
      stat('Est. cost', live ? `$${Math.round(a.cost).toLocaleString()}/mo` : '—', 'neutral'));
    drawBrief();
    reviewBox.replaceChildren(h('h3', {}, icon('stethoscope', 18), 'Blueprint check-up'), h('ul', {}, ...a.reviews.map((r) => {
      const li = h('li', { class: `rv ${r.level}` }, h('span', { class: 'rv-icon', 'aria-hidden': 'true' }, icon(r.level === 'error' ? 'ban' : r.level === 'warn' ? 'alert' : r.level === 'good' ? 'check' : 'bulb', 16)), h('span', {}, ...richBits(r.text)));
      if (r.nodes?.length) {
        li.classList.add('clickable');
        li.addEventListener('click', () => { selected = { node: r.nodes![0] }; draw(); });
      }
      return li;
    })));
  }
  const stat = (label: string, value: string, tone: string) => h('div', { class: `metric tone-${tone}` }, h('div', { class: 'metric-label' }, label), h('div', { class: 'metric-val' }, value));
  const richBits = (txt: string) => txt.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? h('strong', {}, part) : part));

  // ----- interaction -----
  let drag: { id: string; dx: number; dy: number; moved: boolean } | null = null;
  function startDrag(ev: PointerEvent, n: PNode) {
    ev.stopPropagation();
    if (linkMode) {
      if (!linking) {
        linking = n.id;
        status.textContent = `From ${n.label}: now click where the request goes.`;
      } else if (linking !== n.id) {
        if (!design.edges.some((e) => e.from === linking && e.to === n.id)) design.edges.push({ from: linking, to: n.id });
        status.textContent = 'Connected. Click another source, or press Esc to finish.';
        linking = null;
        persist();
      }
      draw();
      return;
    }
    const p = toSvg(ev.clientX, ev.clientY);
    drag = { id: n.id, dx: p.x - n.x, dy: p.y - n.y, moved: false };
    selected = { node: n.id };
    svg.setPointerCapture(ev.pointerId);
    draw();
  }
  svg.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const n = design.nodes.find((k) => k.id === drag!.id);
    if (!n) return;
    const p = toSvg(ev.clientX, ev.clientY);
    n.x = snap(clamp(p.x - drag.dx, MIN_X, MAX_X));
    n.y = snap(clamp(p.y - drag.dy, MIN_Y, MAX_Y));
    drag.moved = true;
    draw();
  });
  const endDrag = () => {
    if (drag?.moved) persist();
    drag = null;
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
  svg.addEventListener('pointerdown', () => {
    selected = {};
    linking = null;
    draw();
  });
  svg.addEventListener('dragover', (e) => e.preventDefault());
  svg.addEventListener('drop', (e) => {
    e.preventDefault();
    const type = e.dataTransfer?.getData('text/x-flowbook-part');
    if (!type) return;
    const p = toSvg(e.clientX, e.clientY);
    addNode(type, p.x, p.y);
  });

  const onKey = (e: KeyboardEvent) => {
    const tg = e.target;
    if (tg instanceof HTMLInputElement || tg instanceof HTMLTextAreaElement || tg instanceof HTMLSelectElement) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && (selected.node || selected.edge !== undefined)) {
      e.preventDefault();
      removeSelected();
    } else if (e.key === 'l' || e.key === 'L') setLinkMode(!linkMode);
    else if (e.key === 'Escape' && linkMode) setLinkMode(false);
  };
  window.addEventListener('keydown', onKey);

  // ----- simulate -----
  function simulate() {
    cancelAnimationFrame(simTimer);
    fxLayer.replaceChildren();
    const a = analyse(design);
    const by = new Map(design.nodes.map((n) => [n.id, n] as const));
    const path = a.path;
    if (path.length < 2) {
      status.textContent = 'Nothing to simulate yet: connect a client to at least one part.';
      return;
    }
    status.textContent = `Simulating the slowest request: ${path.map((id) => by.get(id)!.label).join(' → ')}.`;
    const rev = [...path].reverse();
    const legs: [string, string, string][] = [
      ...path.slice(0, -1).map((id, i): [string, string, string] => [id, path[i + 1], 'request']),
      ...rev.slice(0, -1).map((id, i): [string, string, string] => [id, rev[i + 1], 'response']),
    ];
    const dot = s('circle', { r: 8, class: 'pg-packet' });
    const tag = s('text', { class: 'packet-text', 'text-anchor': 'middle', y: -14 });
    const g = s('g', { class: 'packet kind-request' }, dot, tag);
    fxLayer.append(g);
    let leg = 0;
    let t0 = performance.now();
    let elapsed = 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = (now: number) => {
      const [from, to, kind] = legs[leg];
      const A = by.get(from)!, B = by.get(to)!;
      const k = reduce ? 1 : Math.min(1, (now - t0) / 650);
      g.setAttribute('class', `packet kind-${kind}`);
      g.setAttribute('transform', `translate(${A.x + (B.x - A.x) * k},${A.y + (B.y - A.y) * k})`);
      if (k >= 1) {
        if (kind === 'request') elapsed += partOf(B.type).ms;
        tag.textContent = `${Math.round(elapsed)} ms`;
        leg++;
        t0 = now;
        if (leg >= legs.length) {
          status.textContent = `Round trip done: about ${Math.round(a.latency)} ms, mostly in ${[...path].sort((x, y) => partOf(by.get(y)!.type).ms - partOf(by.get(x)!.type).ms).map((id) => by.get(id)!.label)[0]}.`;
          setTimeout(() => g.remove(), 1200);
          return;
        }
      }
      simTimer = requestAnimationFrame(frame);
    };
    simTimer = requestAnimationFrame(frame);
  }

  // ----- toolbar actions -----
  function loadTemplate(key: string) {
    design = structuredClone(TEMPLATES[key]);
    nameInput.value = design.name;
    selected = {};
    setLinkMode(false);
    changed();
  }
  function exportJson() {
    const blob = new Blob([JSON.stringify(design, null, 2)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `${design.name.replace(/[^\w-]+/g, '-').toLowerCase() || 'design'}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const fileInput = h('input', { type: 'file', accept: 'application/json', hidden: true });
  fileInput.addEventListener('change', async () => {
    const f = fileInput.files?.[0];
    if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!Array.isArray(d.nodes) || !Array.isArray(d.edges)) throw new Error('not a design');
      design = { name: String(d.name ?? 'Imported design'), nodes: d.nodes, edges: d.edges };
      for (const n of design.nodes) { n.x = clamp(Number(n.x) || 400, MIN_X, MAX_X); n.y = clamp(Number(n.y) || 225, MIN_Y, MAX_Y); }
      nameInput.value = design.name;
      changed();
      status.textContent = 'Design imported.';
    } catch {
      status.textContent = 'That file is not a Flowbook design.';
    }
    fileInput.value = '';
  });
  function toLesson() {
    if (design.nodes.length < 2) {
      status.textContent = 'Add at least two connected parts first.';
      return;
    }
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(designToLesson(design), null, 2));
      award({ type: 'blueprint' });
    } catch {
      status.textContent = 'Could not save the draft in this browser.';
      return;
    }
    location.hash = '#/studio';
  }

  const tplSel = h('select', { 'aria-label': 'Template', class: 'pg-template', onchange: (e: Event) => { const v = (e.target as HTMLSelectElement).value; if (v) loadTemplate(v); (e.target as HTMLSelectElement).value = ''; } },
    h('option', { value: '' }, 'Templates…'),
    ...Object.entries(TEMPLATES).map(([k, d]) => h('option', { value: k }, k === 'blank' ? 'Blank canvas' : d.name)));

  const groups = [...new Set(PARTS.map((p) => p.group))];
  const palette = h('aside', { class: 'pg-palette', 'aria-label': 'Components' },
    h('h3', {}, 'Components'), h('p', { class: 'muted small' }, 'Drag onto the canvas, or click to add.'),
    ...groups.map((gname) => h('div', { class: 'pg-group' }, h('h4', {}, gname), h('div', { class: 'pg-parts' }, ...PARTS.filter((p) => p.group === gname).map((p) => {
      const b = h('button', { class: 'pg-part', draggable: 'true', 'data-part': p.type, title: p.about, onclick: () => addNode(p.type) }, h('span', { 'aria-hidden': 'true' }, icon(p.icon, 16)), p.label);
      b.addEventListener('dragstart', (e) => e.dataTransfer?.setData('text/x-flowbook-part', p.type));
      return b;
    })))));

  root.replaceChildren(h('div', { class: 'pg-page' },
    topBar('playground'),
    challenge
      ? h('header', { class: 'page-hero compact' },
          h('div', { class: 'eyebrow-sm' }, `Blueprint Lab · Interview challenge ${CHALLENGES.indexOf(challenge) + 1} of ${CHALLENGES.length}`),
          h('h1', {}, challenge.title))
      : h('header', { class: 'page-hero compact' },
          h('div', { class: 'eyebrow-sm' }, 'Blueprint Lab'),
          h('h1', {}, 'Sketch a system. Stress-test it. Teach it.'),
          h('p', { class: 'lede' }, 'Drop in users, services, databases, queues and AI parts. Connect them, get an instant design review with latency, availability and cost, simulate a request, and turn your design into a narrated lesson.')),
    labTabs(challenge ? 'challenges' : 'sketch'),
    h('div', { class: 'pg-toolbar' },
      challenge ? null : nameInput, challenge ? null : tplSel, btnLink,
      h('button', { class: 'btn small primary', onclick: simulate }, icon('play', 15), 'Simulate request'),
      h('button', { class: 'btn small', onclick: toLesson, title: 'Open this design as a lesson draft in the Studio' }, icon('film', 16), 'Make it a lesson'),
      h('span', { class: 'spacer' }),
      h('button', { class: 'btn small ghost', onclick: exportJson }, icon('download', 16), 'Export'),
      h('button', { class: 'btn small ghost', onclick: () => fileInput.click() }, icon('upload', 16), 'Import'),
      h('button', { class: 'btn small ghost', onclick: () => loadTemplate('blank') }, 'Clear'),
      fileInput),
    h('div', { class: 'pg-main' },
      palette,
      h('div', { class: 'pg-center' }, statsBox, h('div', { class: 'pg-canvas-wrap' }, svg), status),
      h('aside', { class: 'pg-side' }, challenge ? briefBox : null, inspector, reviewBox)),
    siteFooter()));
  draw();

  return () => {
    cancelAnimationFrame(simTimer);
    window.removeEventListener('keydown', onKey);
  };
}
