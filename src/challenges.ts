// Interview-style design challenges for the Blueprint Lab. Each brief has requirements that are
// checked live against the learner's design, using the same model as the Blueprint check-up.
import type { Design } from './playground';
import { partOf, analyse } from './playground';

type Analysis = ReturnType<typeof analyse>;

export interface Requirement {
  text: string;
  hint: string;
  check: (g: Graph) => boolean;
}

export interface Challenge {
  id: string;
  title: string;
  level: 'Warm-up' | 'Interview' | 'Senior';
  icon: string;
  brief: string;
  /** Parts placed on the canvas when the challenge starts. */
  start: [string, string, number, number][];
  reqs: Requirement[];
}

/** Helpers that requirements use to ask questions about a design. */
export class Graph {
  readonly a: Analysis;
  private sync = new Set<string>();
  constructor(readonly d: Design) {
    this.a = analyse(d);
    const clients = d.nodes.filter((n) => partOf(n.type).role === 'client').map((n) => n.id);
    const stack = [...clients];
    while (stack.length) {
      const id = stack.pop()!;
      if (this.sync.has(id)) continue;
      this.sync.add(id);
      d.edges.filter((e) => e.from === id && !e.async).forEach((e) => stack.push(e.to));
    }
  }
  private ofType = (t: string) => this.d.nodes.filter((n) => n.type === t);
  private ofRole = (r: string) => this.d.nodes.filter((n) => partOf(n.type).role === r);
  has = (t: string) => this.ofType(t).length > 0;
  reaches = (t: string) => this.ofType(t).some((n) => this.a.reach.has(n.id));
  /** Reached, but only through asynchronous hops: the user never waits for it. */
  reachesAsyncOnly = (t: string) => this.ofType(t).some((n) => this.a.reach.has(n.id) && !this.sync.has(n.id));
  link = (from: string, to: string) => this.d.edges.some((e) => this.d.nodes.find((n) => n.id === e.from)?.type === from && this.d.nodes.find((n) => n.id === e.to)?.type === to);
  linkFromRole = (role: string, to: string) => this.d.edges.some((e) => this.ofRole(role).some((n) => n.id === e.from) && this.d.nodes.find((n) => n.id === e.to)?.type === to);
  consumers = (t: string) => Math.max(0, ...this.ofType(t).map((q) => this.d.edges.filter((e) => e.from === q.id).length));
  replicas = (t: string) => Math.max(0, ...this.ofType(t).map((n) => n.replicas));
  /** A real request path exists: a client reaches at least two other parts. */
  ready = () => this.a.path.length >= 3;
  noDirectData = () => this.ready() && !this.d.edges.some((e) => partOf(this.d.nodes.find((n) => n.id === e.from)?.type ?? '').role === 'client' && ['data', 'ai', 'cache'].includes(partOf(this.d.nodes.find((n) => n.id === e.to)?.type ?? '').role));
  noSpof = () => this.ready() && !this.a.reviews.some((r) => r.text.startsWith('Single point of failure'));
  noWarnings = () => this.ready() && !this.a.reviews.some((r) => r.level === 'warn' || r.level === 'error');
}

const R = (text: string, hint: string, check: (g: Graph) => boolean): Requirement => ({ text, hint, check });

export const CHALLENGES: Challenge[] = [
  {
    id: 'blog-launch', title: 'Launch day for a blog', level: 'Warm-up', icon: 'file',
    brief: 'A popular writer is moving their blog to your platform tomorrow. Readers arrive from phones and laptops. Keep it simple, but it must not fall over if one server dies.',
    start: [['user', 'user', 60, 220]],
    reqs: [
      R('Traffic enters through a **load balancer**', 'Connect the User to a Load balancer.', (g) => g.linkFromRole('client', 'lb')),
      R('The **API service** runs at least **2 replicas**', 'Select the API service and press + in the inspector.', (g) => g.replicas('api') >= 2),
      R('Posts live in a **database** the API can reach', 'Add a SQL or Document database and connect the API to it.', (g) => g.reaches('sql') || g.reaches('nosql')),
      R('Readers never talk to the database directly', 'Remove any arrow from a client straight to a store.', (g) => g.noDirectData()),
    ],
  },
  {
    id: 'url-shortener', title: 'Design a URL shortener', level: 'Interview', icon: 'link',
    brief: 'Short links are read a hundred times more often than they are created. Redirects must feel instant and the service must stay up through a database hiccup.',
    start: [['user', 'browser', 60, 220]],
    reqs: [
      R('A **cache** sits behind the API for hot links', 'Add a Cache and connect the API service to it.', (g) => g.link('api', 'cache')),
      R('Links are stored durably in a **database**', 'Connect the API to a database too: the cache is only a copy.', (g) => g.link('api', 'sql') || g.link('api', 'nosql')),
      R('Slowest request is **80 ms or less**', 'Remove slow hops from the synchronous path.', (g) => g.ready() && g.a.latency <= 80),
      R('**No single point of failure** on the request path', 'Give the API and the database 2+ replicas each.', (g) => g.noSpof()),
      R('Availability is **99.9% or better**', 'Replicas raise availability; check the Availability card.', (g) => g.ready() && g.a.availability >= 0.999),
    ],
  },
  {
    id: 'photo-pipeline', title: 'Photo upload pipeline', level: 'Interview', icon: 'image',
    brief: 'Users upload photos from a mobile app. Thumbnails in three sizes must be made, but the upload screen should say "Done" straight away.',
    start: [['app', 'mobile', 60, 220]],
    reqs: [
      R('Originals are saved in **object storage**', 'Add Object storage and connect it.', (g) => g.reaches('blob')),
      R('Uploads put a job on a **queue** or **event stream**', 'Add a Queue and connect the API to it with an asynchronous link.', (g) => g.link('api', 'queue') || g.link('api', 'stream')),
      R('A **worker or function** makes thumbnails off the queue', 'Connect the queue to a Worker or Function.', (g) => g.link('queue', 'worker') || g.link('queue', 'function') || g.link('stream', 'worker') || g.link('stream', 'function')),
      R('Thumbnail work is **asynchronous**: the user never waits for it', 'Tick "Asynchronous" on the link into the queue.', (g) => g.reachesAsyncOnly('worker') || g.reachesAsyncOnly('function')),
      R('The upload request finishes in **120 ms or less**', 'Keep slow parts off the synchronous path.', (g) => g.ready() && g.a.latency <= 120),
    ],
  },
  {
    id: 'rag-assistant', title: 'A safe company AI assistant', level: 'Interview', icon: 'bot',
    brief: 'Employees ask questions about internal documents. Answers must come from the documents, risky prompts must be blocked, and every conversation must be traceable.',
    start: [['web', 'browser', 60, 220]],
    reqs: [
      R('Requests pass through an **API gateway**', 'Connect the Web app to an API gateway.', (g) => g.linkFromRole('client', 'gateway')),
      R('An **AI agent** searches a **vector DB** for relevant passages', 'Connect the AI agent to a Vector DB.', (g) => g.link('agent', 'vector')),
      R('The agent calls an **LLM** with those passages', 'Connect the AI agent to an LLM.', (g) => g.link('agent', 'llm')),
      R('**Guardrails** screen prompts and answers', 'Connect the agent (or gateway) to Guardrails.', (g) => g.link('agent', 'guard') || g.link('gateway', 'guard')),
      R('Every request is traced in **monitoring**', 'Add Monitoring and connect the agent to it (asynchronous is fine).', (g) => g.reaches('monitor')),
      R('Users never reach the model or data directly', 'Clients should only talk to the gateway.', (g) => g.noDirectData()),
    ],
  },
  {
    id: 'checkout', title: 'Checkout that never double-charges', level: 'Interview', icon: 'card',
    brief: 'Shoppers pay on web and mobile. Orders must be stored with transactions, the receipt email can wait, and no password may live in code.',
    start: [['web', 'browser', 60, 140], ['app', 'mobile', 60, 320]],
    reqs: [
      R('Orders are stored in a **SQL database** (transactions)', 'Add a SQL database behind the API.', (g) => g.link('api', 'sql')),
      R('The database has **2+ replicas**', 'Select the SQL database and add a replica.', (g) => g.replicas('sql') >= 2),
      R('Sign-in goes through an **identity** service', 'Connect the API or gateway to Identity.', (g) => g.link('api', 'idp') || g.link('gateway', 'idp')),
      R('Secrets come from a **key vault**', 'Connect the API to a Key vault.', (g) => g.link('api', 'secrets')),
      R('Receipt emails are sent **asynchronously**', 'API → event stream (async) → worker.', (g) => g.reachesAsyncOnly('worker') || g.reachesAsyncOnly('function')),
      R('Availability is **99.9% or better**', 'Add replicas to the parts on the slowest path.', (g) => g.ready() && g.a.availability >= 0.999),
    ],
  },
  {
    id: 'news-site', title: 'Breaking-news traffic spike', level: 'Interview', icon: 'megaphone',
    brief: 'A news site gets ten times its normal traffic when a story breaks. Static pages must be served from the edge, attacks filtered, and the bill kept under control.',
    start: [['user', 'user', 60, 220]],
    reqs: [
      R('Readers get pages from a **CDN**', 'Connect the User to a CDN.', (g) => g.linkFromRole('client', 'cdn')),
      R('A **firewall** filters traffic before the app', 'Put a Firewall between the user and the load balancer or gateway.', (g) => g.linkFromRole('client', 'waf') && (g.link('waf', 'lb') || g.link('waf', 'gateway'))),
      R('Hot articles are served from a **cache**', 'Connect the API service to a Cache.', (g) => g.link('api', 'cache')),
      R('Estimated cost stays **under $900 a month**', 'Fewer replicas or cheaper parts; watch the cost card.', (g) => g.ready() && g.a.cost < 900),
      R('**No single point of failure** on the request path', 'Two replicas for the API and the database.', (g) => g.noSpof()),
    ],
  },
  {
    id: 'order-events', title: 'One order, many listeners', level: 'Senior', icon: 'antenna',
    brief: 'When an order is placed, billing, shipping and analytics all need to know, but none of them may slow the customer down, and adding a fourth team later must be easy.',
    start: [['app', 'mobile', 60, 220]],
    reqs: [
      R('The API publishes to an **event stream**', 'Connect the API service to an Event stream.', (g) => g.link('api', 'stream')),
      R('At least **3 consumers** subscribe to the stream', 'Connect the stream to three workers or functions.', (g) => g.consumers('stream') >= 3),
      R('All consumers run **asynchronously**', 'Mark the links out of the stream as asynchronous.', (g) => g.reachesAsyncOnly('worker') || g.reachesAsyncOnly('function')),
      R('The customer waits **60 ms or less**', 'Only the API and its database should be synchronous.', (g) => g.ready() && g.a.latency <= 60),
      R('**Monitoring** is connected', 'Add Monitoring and connect any service to it.', (g) => g.reaches('monitor')),
    ],
  },
  {
    id: 'budget-ha', title: 'Highly available on a budget', level: 'Senior', icon: 'trophy',
    brief: 'The final round: a complete web product with an AI feature. It must be fast, highly available, observable and affordable, with a clean check-up.',
    start: [['user', 'user', 60, 220]],
    reqs: [
      R('Availability is **99.95% or better**', 'Every part on the slowest path needs replicas.', (g) => g.ready() && g.a.availability >= 0.9995),
      R('Slowest request is **1.2 s or less**', 'LLM calls are slow: keep only one on the path.', (g) => g.ready() && g.a.latency <= 1200),
      R('Cost stays **under $1,700 a month**', 'Watch the replica counts: not every part needs two.', (g) => g.ready() && g.a.cost < 1700),
      R('Includes an **LLM** behind **guardrails**', 'Add an LLM and Guardrails, both reachable.', (g) => g.reaches('llm') && g.reaches('guard')),
      R('**No warnings** in the Blueprint check-up', 'Fix every warning in the check-up panel.', (g) => g.noWarnings()),
    ],
  },
];

const KEY = 'flowbook:challenges:v1';
export function loadStars(): Record<string, number> {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}
export function saveStars(id: string, stars: number) {
  const all = loadStars();
  if ((all[id] ?? 0) >= stars) return false;
  all[id] = stars;
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
  return true;
}

export interface Grade { passed: boolean[]; stars: number; score: number }
/** 1 star: half the requirements. 2 stars: all of them. 3 stars: all, with a check-up score of 90+. */
export function grade(ch: Challenge, d: Design): Grade {
  const g = new Graph(d);
  const passed = ch.reqs.map((r) => {
    try {
      return r.check(g);
    } catch {
      return false;
    }
  });
  const n = passed.filter(Boolean).length;
  const all = n === ch.reqs.length;
  const stars = all ? (g.a.score >= 90 ? 3 : 2) : n >= Math.ceil(ch.reqs.length / 2) ? 1 : 0;
  return { passed, stars, score: g.a.score };
}
