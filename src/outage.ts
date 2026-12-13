// Outage drills: turn-based incident simulations inside the Blueprint Lab.
// Every investigation and action costs simulated minutes; customer impact keeps growing until the system
// recovers. The player investigates, names a root cause, and acts. A postmortem explains what happened.
import { h, s } from './dom';
import { icon } from './icons';
import { APP_NAME } from './config';
import { topBar, siteFooter } from './chrome';

type Health = 'ok' | 'warn' | 'down';
type Effect = 'fix' | 'partial' | 'none' | 'worse';

interface Svc { id: string; label: string; emoji: string; col: number; row: number; }
interface Clue { id: string; label: string; icon: string; cost: number; finding: string; rows?: [string, string][]; marks?: string[]; }
interface Action { id: string; label: string; icon: string; cost: number; effect: Effect; result: string; }
interface Hypothesis { id: string; text: string; correct?: boolean; }

export interface Drill {
  id: string;
  title: string;
  level: 'Starter' | 'Intermediate' | 'Advanced';
  icon: string;
  brief: string;
  alert: string;
  services: Svc[];
  links: [string, string][];
  /** Health of each service while the incident is active. Missing ids are healthy. */
  health: Record<string, Health>;
  /** Normal and incident values. */
  base: { err: number; p95: number };
  incident: { err: number; p95: number };
  /** Customers who try to use the product per simulated minute. */
  usersPerMin: number;
  /** Minutes for a strong response, used for stars. */
  par: number;
  clues: Clue[];
  hypotheses: Hypothesis[];
  actions: Action[];
  cause: string;
  lessons: string[];
  related: [string, string][];
}

export const DRILLS: Drill[] = [
  {
    id: 'deploy-pool-leak',
    title: 'Checkout errors after a deploy',
    level: 'Starter',
    icon: 'cart',
    brief: 'At 10:04 checkout starts failing for a growing share of shoppers. Find out why and restore checkout.',
    alert: 'ALERT checkout error rate 18% (threshold 2%)',
    services: [
      { id: 'web', label: 'Web shop', emoji: '🛍️', col: 0, row: 1 },
      { id: 'checkout', label: 'Checkout', emoji: '🛒', col: 1, row: 1 },
      { id: 'payments', label: 'Payments', emoji: '💳', col: 2, row: 0 },
      { id: 'catalog', label: 'Catalog', emoji: '📚', col: 2, row: 2 },
      { id: 'db', label: 'Orders DB', emoji: '🗄️', col: 3, row: 0 },
      { id: 'cache', label: 'Cache', emoji: '⚡', col: 3, row: 2 },
    ],
    links: [['web', 'checkout'], ['checkout', 'payments'], ['checkout', 'catalog'], ['payments', 'db'], ['catalog', 'cache']],
    health: { checkout: 'warn', payments: 'down', db: 'warn' },
    base: { err: 0.4, p95: 320 },
    incident: { err: 18, p95: 4200 },
    usersPerMin: 900,
    par: 14,
    clues: [
      { id: 'dash', label: 'Open service dashboards', icon: 'chart', cost: 2, finding: 'Errors start in Payments and spread to Checkout. Catalog and Cache look normal.', rows: [['Payments errors', '31%'], ['Checkout errors', '18%'], ['Catalog errors', '0.2%']], marks: ['payments', 'checkout'] },
      { id: 'deploys', label: 'List recent changes', icon: 'clock', cost: 1, finding: 'Payments v3.2 was deployed at 09:58, six minutes before the alert. No other changes today.', rows: [['09:58', 'payments v3.2 deployed'], ['Yesterday', 'catalog v1.9']], marks: ['payments'] },
      { id: 'logs', label: 'Read Payments logs', icon: 'file', cost: 3, finding: 'Repeated "timeout waiting for a database connection from the pool (50/50 in use)".', marks: ['payments'] },
      { id: 'db', label: 'Check database metrics', icon: 'database', cost: 2, finding: 'The database is healthy on CPU (35%) but shows 400 idle connections held open by Payments.', rows: [['CPU', '35%'], ['Idle connections', '400 from payments']], marks: ['db'] },
      { id: 'trace', label: 'Look at one slow trace', icon: 'activity', cost: 3, finding: 'The request waits 4 seconds to get a connection, then the query itself takes 6 ms.', marks: ['payments', 'db'] },
    ],
    hypotheses: [
      { id: 'leak', text: 'Payments v3.2 leaks database connections, exhausting its pool', correct: true },
      { id: 'dbslow', text: 'The database is overloaded and slow' },
      { id: 'traffic', text: 'A traffic spike is overwhelming Checkout' },
      { id: 'cache', text: 'The cache is returning stale data' },
    ],
    actions: [
      { id: 'rollback', label: 'Roll back Payments to v3.1', icon: 'replay', cost: 4, effect: 'fix', result: 'Rollback complete. Connections return to the pool and checkout recovers.' },
      { id: 'restart', label: 'Restart Payments pods', icon: 'repeat', cost: 3, effect: 'partial', result: 'Errors drop for a few minutes, then climb again as the new pods leak connections too.' },
      { id: 'pool', label: 'Raise pool size to 500', icon: 'plus', cost: 4, effect: 'worse', result: 'The leak now holds even more connections and the database starts refusing new ones. Things get worse.' },
      { id: 'scaledb', label: 'Scale up the database', icon: 'server', cost: 10, effect: 'none', result: 'The database was never the bottleneck. Ten minutes spent, no change.' },
      { id: 'flush', label: 'Flush the cache', icon: 'trash', cost: 2, effect: 'none', result: 'Cache flushed. Catalog was healthy, so nothing changes for checkout.' },
    ],
    cause: 'Payments v3.2 forgot to release database connections on one error path. Each failed card check kept a connection, the pool filled within minutes, and every later payment waited until it timed out.',
    lessons: ['Ask "what changed?" first: a deploy six minutes before the alert is the prime suspect.', 'Roll back first, debug later. Mitigation beats root-cause hunting while customers are affected.', 'Raising limits on a leaking resource makes the leak bigger, not smaller.'],
    related: [['incident-management-postmortems', 'Incident management'], ['canary-release', 'Canary releases'], ['aiops-root-cause-analysis', 'Automated root cause analysis']],
  },
  {
    id: 'expired-certificate',
    title: 'Everything is down at midnight',
    level: 'Starter',
    icon: 'lock',
    brief: 'Just after midnight every app and API call fails. Servers report healthy. Find the cause and bring the site back.',
    alert: 'ALERT synthetic check failed: https://api.example.test (all regions)',
    services: [
      { id: 'users', label: 'Customers', emoji: '👥', col: 0, row: 1 },
      { id: 'edge', label: 'API gateway', emoji: '🚪', col: 1, row: 1 },
      { id: 'api', label: 'API servers', emoji: '⚙️', col: 2, row: 1 },
      { id: 'db', label: 'Database', emoji: '🗄️', col: 3, row: 1 },
      { id: 'certs', label: 'Certificate store', emoji: '📜', col: 1, row: 0 },
      { id: 'dns', label: 'DNS', emoji: '🧭', col: 1, row: 2 },
    ],
    links: [['users', 'edge'], ['edge', 'api'], ['api', 'db'], ['edge', 'certs'], ['edge', 'dns']],
    health: { edge: 'down', certs: 'warn' },
    base: { err: 0.2, p95: 180 },
    incident: { err: 100, p95: 0 },
    usersPerMin: 400,
    par: 14,
    clues: [
      { id: 'synthetic', label: 'Read the synthetic check', icon: 'activity', cost: 1, finding: 'The check fails during the TLS handshake, before any HTTP request is sent.', marks: ['edge'] },
      { id: 'browser', label: 'Open the site in a browser', icon: 'globe', cost: 1, finding: 'The browser shows a certificate error: the certificate is not valid after 00:00 today.', marks: ['edge', 'certs'] },
      { id: 'servers', label: 'Check API server health', icon: 'server', cost: 2, finding: 'All API servers are healthy and idle. No requests are reaching them.', rows: [['API CPU', '3%'], ['Requests / min', '0']], marks: ['api'] },
      { id: 'inventory', label: 'Look up the certificate', icon: 'key', cost: 2, finding: 'api.example.test certificate expired at 00:00. Auto-renewal failed 30 days ago: DNS validation could not be completed.', rows: [['Expires', 'today 00:00'], ['Renewal', 'failed 30 days ago']], marks: ['certs', 'dns'] },
      { id: 'deploys', label: 'List recent changes', icon: 'clock', cost: 1, finding: 'No deploys in the last three days.' },
    ],
    hypotheses: [
      { id: 'cert', text: 'The TLS certificate on the gateway has expired', correct: true },
      { id: 'dbdown', text: 'The database crashed' },
      { id: 'deploy', text: 'A bad deploy broke the API' },
      { id: 'ddos', text: 'A DDoS attack is saturating the gateway' },
    ],
    actions: [
      { id: 'renew', label: 'Issue and install a new certificate', icon: 'key', cost: 8, effect: 'fix', result: 'New certificate installed on the gateway. Handshakes succeed and traffic returns.' },
      { id: 'restart', label: 'Restart the gateway', icon: 'repeat', cost: 3, effect: 'none', result: 'The gateway restarts and serves the same expired certificate.' },
      { id: 'failover', label: 'Fail over to the other region', icon: 'globe', cost: 6, effect: 'none', result: 'The other region uses the same certificate. Still failing.' },
      { id: 'rollback', label: 'Roll back the last deploy', icon: 'replay', cost: 5, effect: 'none', result: 'The last deploy was three days ago and was fine. No change.' },
      { id: 'scale', label: 'Add more API servers', icon: 'plus', cost: 5, effect: 'none', result: 'API servers were idle. No change.' },
    ],
    cause: 'The gateway certificate expired at midnight. Automatic renewal had been failing silently for 30 days because a DNS record used for validation was removed during a clean-up.',
    lessons: ['When servers are healthy but receive no traffic, look in front of them: DNS, TLS, the load balancer.', 'Alert on certificate expiry at 30, 14 and 3 days, and on renewal failures.', 'Failover does not help when both regions share the same broken dependency.'],
    related: [['tls-13-handshake', 'TLS 1.3 handshake'], ['pki-certificates', 'PKI and certificates'], ['dns-resolution', 'DNS resolution']],
  },
  {
    id: 'cache-stampede',
    title: 'Slow pages after maintenance',
    level: 'Intermediate',
    icon: 'zap',
    brief: 'At 14:05 every product page takes seconds to load and some time out. Nobody deployed code. Restore normal speed.',
    alert: 'ALERT product page p95 latency 6.8 s (threshold 800 ms)',
    services: [
      { id: 'users', label: 'Shoppers', emoji: '👥', col: 0, row: 1 },
      { id: 'web', label: 'Web servers', emoji: '🖥️', col: 1, row: 1 },
      { id: 'cache', label: 'Redis cache', emoji: '⚡', col: 2, row: 0 },
      { id: 'db', label: 'Product DB', emoji: '🗄️', col: 2, row: 2 },
      { id: 'replica', label: 'Read replica', emoji: '📖', col: 3, row: 2 },
      { id: 'search', label: 'Search', emoji: '🔎', col: 3, row: 0 },
    ],
    links: [['users', 'web'], ['web', 'cache'], ['web', 'db'], ['db', 'replica'], ['cache', 'search']],
    health: { web: 'warn', db: 'down', cache: 'warn' },
    base: { err: 0.3, p95: 420 },
    incident: { err: 9, p95: 6800 },
    usersPerMin: 1200,
    par: 12,
    clues: [
      { id: 'cache', label: 'Check cache metrics', icon: 'zap', cost: 1, finding: 'Cache hit rate fell from 96% to 4% at 14:02. Memory used: almost zero.', rows: [['Hit rate', '4% (normally 96%)'], ['Keys', '1,204 (normally 2.1 M)']], marks: ['cache'] },
      { id: 'db', label: 'Check database metrics', icon: 'database', cost: 2, finding: 'Database CPU is at 98%, running thousands of identical product queries per second.', rows: [['CPU', '98%'], ['Same query, per second', '3,400']], marks: ['db'] },
      { id: 'changes', label: 'List recent changes', icon: 'clock', cost: 1, finding: 'No code deploys. Maintenance log at 14:02: "redis FLUSHALL before memory upgrade".', marks: ['cache'] },
      { id: 'web', label: 'Read web server logs', icon: 'file', cost: 2, finding: 'Many requests time out waiting for the database. Each page miss triggers its own database query.', marks: ['web', 'db'] },
      { id: 'search', label: 'Check Search', icon: 'search', cost: 2, finding: 'Search is healthy and not involved.' },
    ],
    hypotheses: [
      { id: 'stampede', text: 'The cache was emptied, and every miss is hitting the database at once', correct: true },
      { id: 'slowquery', text: 'A new slow query was deployed' },
      { id: 'network', text: 'The network between web and database is degraded' },
      { id: 'search', text: 'Search is overloaded' },
    ],
    actions: [
      { id: 'warm', label: 'Warm the cache with top 10,000 products', icon: 'zap', cost: 5, effect: 'fix', result: 'Hot keys are back in the cache. Hit rate climbs to 90% and the database calms down.' },
      { id: 'shed', label: 'Shed 30% of bot and crawler traffic', icon: 'ban', cost: 2, effect: 'partial', result: 'Database load drops a little and some pages load again, but the cache is still cold.' },
      { id: 'replica', label: 'Add another read replica', icon: 'plus', cost: 15, effect: 'partial', result: 'A new replica comes online after 15 minutes and takes some load. The cache is still cold.' },
      { id: 'restart', label: 'Restart all web servers', icon: 'repeat', cost: 4, effect: 'worse', result: 'Web servers lose their small local caches too and reconnect all at once. The database is hit even harder.' },
      { id: 'rollback', label: 'Roll back the last deploy', icon: 'replay', cost: 5, effect: 'none', result: 'There was no deploy today. No change.' },
    ],
    cause: 'A maintenance step flushed the whole Redis cache. With every key missing, each page request queried the database directly, and thousands of identical queries overloaded it: a cache stampede.',
    lessons: ['Maintenance is a change too. "No deploys" does not mean "no changes".', 'Warm caches before sending traffic, and protect hot keys with single-flight rebuilds.', 'Restarting everything during overload often makes a stampede worse.'],
    related: [['cache-stampede-invalidation', 'Cache invalidation and stampedes'], ['cache-aside', 'Cache-aside'], ['backpressure-load-shedding', 'Backpressure and load shedding']],
  },
  {
    id: 'retry-storm',
    title: 'A small blip that will not go away',
    level: 'Advanced',
    icon: 'repeat',
    brief: 'Inventory had a 30-second network blip at 09:12. It is still failing 20 minutes later even though the network is fine.',
    alert: 'ALERT inventory availability 61% (SLO 99.9%)',
    services: [
      { id: 'apps', label: 'Mobile apps', emoji: '📱', col: 0, row: 0 },
      { id: 'web', label: 'Web shop', emoji: '🛍️', col: 0, row: 2 },
      { id: 'gw', label: 'API gateway', emoji: '🚪', col: 1, row: 1 },
      { id: 'inv', label: 'Inventory', emoji: '📦', col: 2, row: 1 },
      { id: 'db', label: 'Inventory DB', emoji: '🗄️', col: 3, row: 1 },
      { id: 'net', label: 'Network', emoji: '🌐', col: 2, row: 0 },
    ],
    links: [['apps', 'gw'], ['web', 'gw'], ['gw', 'inv'], ['inv', 'db'], ['inv', 'net']],
    health: { inv: 'down', gw: 'warn', apps: 'warn' },
    base: { err: 0.2, p95: 140 },
    incident: { err: 39, p95: 5200 },
    usersPerMin: 700,
    par: 16,
    clues: [
      { id: 'traffic', label: 'Check request rate', icon: 'chart', cost: 2, finding: 'Inventory receives 4.2 times its normal traffic, although user numbers are normal.', rows: [['Requests / s', '8,400 (normally 2,000)'], ['Unique users', 'normal']], marks: ['inv', 'gw'] },
      { id: 'net', label: 'Check the network', icon: 'globe', cost: 2, finding: 'The network blip ended at 09:13. Packet loss is zero now.', marks: ['net'] },
      { id: 'headers', label: 'Sample request headers', icon: 'file', cost: 2, finding: '76% of requests carry "x-retry-attempt" between 1 and 5. Retries arrive in synchronised waves every 200 ms.', marks: ['apps', 'gw'] },
      { id: 'client', label: 'Read the mobile client config', icon: 'phone', cost: 3, finding: 'Mobile apps retry 5 times with a fixed 200 ms delay and no jitter. Version 6.1, released last week.', marks: ['apps'] },
      { id: 'db', label: 'Check the inventory database', icon: 'database', cost: 2, finding: 'The database is fine. Inventory instances are saturated before queries even reach it.', marks: ['db', 'inv'] },
    ],
    hypotheses: [
      { id: 'storm', text: 'Client retries without backoff are overloading Inventory and keep it from recovering', correct: true },
      { id: 'network', text: 'The network is still unstable' },
      { id: 'db', text: 'The inventory database is too small' },
      { id: 'bug', text: 'A code bug in Inventory crashes on some requests' },
    ],
    actions: [
      { id: 'ratelimit', label: 'Rate-limit retried requests at the gateway', icon: 'ban', cost: 3, effect: 'fix', result: 'The gateway rejects excess retries with 429 and Retry-After. Inventory load falls to normal and it recovers.' },
      { id: 'scale', label: 'Double Inventory instances', icon: 'plus', cost: 8, effect: 'partial', result: 'More capacity helps, but retries grow to fill it. Errors fall only a little.' },
      { id: 'flag', label: 'Switch on server-side backoff hints', icon: 'clock', cost: 4, effect: 'partial', result: 'Newer clients honour the hint and slow down; version 6.1 ignores it. Some improvement.' },
      { id: 'restart', label: 'Restart Inventory', icon: 'repeat', cost: 3, effect: 'worse', result: 'Restarting drops in-flight requests, which are all retried at once. A bigger wave hits Inventory.' },
      { id: 'dbscale', label: 'Scale up the database', icon: 'server', cost: 10, effect: 'none', result: 'The database was never the bottleneck. No change.' },
    ],
    cause: 'A short network blip caused failures, and mobile app 6.1 retried every failed call five times with a fixed delay and no jitter. The synchronised retries quadrupled load, so Inventory stayed overloaded long after the original problem had gone.',
    lessons: ['When an incident outlives its trigger, look for a feedback loop: retries, timeouts, queue backlogs.', 'Clients need exponential backoff with jitter and retry budgets; servers need rate limits and Retry-After.', 'Restarting an overloaded service can trigger an even bigger retry wave.'],
    related: [['retries-backoff-jitter', 'Retries, backoff and jitter'], ['token-bucket-rate-limit', 'Token bucket rate limiting'], ['bulkhead-pattern', 'Circuit breakers and bulkheads']],
  },
  {
    id: 'disk-full',
    title: 'Orders stop saving',
    level: 'Intermediate',
    icon: 'database',
    brief: 'Customers can browse but every new order fails with "please try again". Restore order taking.',
    alert: 'ALERT order creation success 0% (last 5 min)',
    services: [
      { id: 'web', label: 'Web shop', emoji: '🛍️', col: 0, row: 1 },
      { id: 'orders', label: 'Orders API', emoji: '🧾', col: 1, row: 1 },
      { id: 'db', label: 'Orders DB', emoji: '🗄️', col: 2, row: 1 },
      { id: 'disk', label: 'Data disk', emoji: '💽', col: 3, row: 1 },
      { id: 'replica', label: 'Replica', emoji: '📖', col: 2, row: 2 },
      { id: 'logs', label: 'Log settings', emoji: '📝', col: 2, row: 0 },
    ],
    links: [['web', 'orders'], ['orders', 'db'], ['db', 'disk'], ['db', 'replica'], ['db', 'logs']],
    health: { orders: 'warn', db: 'down', disk: 'down' },
    base: { err: 0.1, p95: 210 },
    incident: { err: 100, p95: 900 },
    usersPerMin: 120,
    par: 12,
    clues: [
      { id: 'logs', label: 'Read Orders API logs', icon: 'file', cost: 2, finding: 'Every insert fails with "could not extend file: No space left on device".', marks: ['orders', 'db'] },
      { id: 'disk', label: 'Check disk usage', icon: 'server', cost: 1, finding: 'Data disk is 100% full. It grew 140 GB since yesterday afternoon.', rows: [['Used', '1,000 / 1,000 GB'], ['Growth since yesterday', '+140 GB']], marks: ['disk'] },
      { id: 'what', label: 'Find what is using space', icon: 'search', cost: 3, finding: 'Database statement logs take 150 GB. Logging was set to "all statements" yesterday for debugging and never reverted.', marks: ['logs', 'disk'] },
      { id: 'replica', label: 'Check the replica', icon: 'database', cost: 2, finding: 'The replica has the same disk size and the same log settings: it is at 97%.', marks: ['replica'] },
      { id: 'reads', label: 'Test read queries', icon: 'activity', cost: 1, finding: 'Reads work normally. Only writes fail.', marks: ['db'] },
    ],
    hypotheses: [
      { id: 'disk', text: 'The database disk is full because of verbose statement logging', correct: true },
      { id: 'lock', text: 'A long-running transaction is locking the orders table' },
      { id: 'api', text: 'The Orders API has a bug in the latest release' },
      { id: 'network', text: 'The database is unreachable from the API' },
    ],
    actions: [
      { id: 'fix', label: 'Turn off statement logging and remove old logs', icon: 'trash', cost: 5, effect: 'fix', result: 'Logging back to normal and 150 GB freed. Writes succeed again.' },
      { id: 'grow', label: 'Expand the data disk by 500 GB', icon: 'plus', cost: 7, effect: 'partial', result: 'Writes resume, but logs are still growing fast. You bought about a day.' },
      { id: 'failover', label: 'Fail over to the replica', icon: 'replay', cost: 6, effect: 'partial', result: 'The replica accepts writes for a while, but it is at 97% with the same log settings.' },
      { id: 'restart', label: 'Restart the database', icon: 'repeat', cost: 4, effect: 'worse', result: 'Crash recovery needs to write files too. With no free space it takes much longer to start, and reads stop as well.' },
      { id: 'rollback', label: 'Roll back the Orders API', icon: 'replay', cost: 4, effect: 'none', result: 'The API was not the problem. No change.' },
    ],
    cause: 'Statement logging was switched to "all" for debugging and never reverted. Logs grew 140 GB in a day and filled the data disk; the database could no longer write, so every new order failed.',
    lessons: ['Alert on disk usage trends and time-to-full, not only at 100%.', 'Temporary debug settings need an expiry or a reminder to revert.', 'Restarting a database with a full disk can turn a write outage into a full outage.'],
    related: [['aiops-capacity-forecast', 'Capacity forecasting'], ['write-ahead-log', 'Write-ahead log'], ['incident-management-postmortems', 'Incident management']],
  },
];

// ---------- persistence ----------
const STARS_KEY = 'flowbook:outages:v1';
function loadStars(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(STARS_KEY) ?? '{}') as Record<string, number>; } catch { return {}; }
}
function saveStars(id: string, stars: number) {
  try {
    const all = loadStars();
    if ((all[id] ?? 0) < stars) all[id] = stars;
    localStorage.setItem(STARS_KEY, JSON.stringify(all));
  } catch { /* storage unavailable */ }
}
export function outageProgress() {
  const st = loadStars();
  return { solved: DRILLS.filter((d) => (st[d.id] ?? 0) >= 1).length, total: DRILLS.length };
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const clock = (start: string, min: number) => {
  const [hh, mm] = start.split(':').map(Number);
  const t = hh * 60 + mm + min;
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};
const START: Record<string, string> = { 'deploy-pool-leak': '10:04', 'expired-certificate': '00:03', 'cache-stampede': '14:05', 'retry-storm': '09:32', 'disk-full': '11:20' };

// ---------- list page ----------
export function renderOutageList(root: HTMLElement, tabs: HTMLElement): () => void {
  document.title = `Outage drills · ${APP_NAME}`;
  const stars = loadStars();
  root.replaceChildren(h('div', { class: 'pg-page' },
    topBar('playground'),
    h('header', { class: 'page-hero compact' },
      h('div', { class: 'eyebrow-sm' }, 'Blueprint Lab'),
      h('h1', {}, 'Outage drills'),
      h('p', { class: 'lede' }, 'You are on call. An alert fires. Investigate, name the root cause and act, while every minute adds to the number of customers affected. Each drill ends with a postmortem.')),
    tabs,
    h('section', { class: 'ch-grid' }, ...DRILLS.map((d, i) => {
      const st = stars[d.id] ?? 0;
      return h('a', { class: `ch-card od-card${st >= 2 ? ' solved' : ''}`, href: `#/playground/outage/${d.id}`, 'data-drill': d.id },
        h('div', { class: 'ch-top' }, h('span', { class: 'ch-icon od-icon', 'aria-hidden': 'true' }, icon(d.icon, 24)), h('span', { class: `lvl-chip lvl-${d.level.toLowerCase()}` }, d.level)),
        h('h3', {}, `${i + 1}. ${d.title}`),
        h('p', {}, d.brief),
        h('div', { class: 'ch-foot' },
          h('span', { class: 'stars', 'aria-label': `${st} of 3 stars` }, '★'.repeat(st), h('i', {}, '★'.repeat(3 - st))),
          h('span', { class: 'muted small' }, `Par ${d.par} min`),
          h('span', { class: 'ch-go' }, st ? 'Try again' : 'Start drill')));
    })),
    siteFooter()));
  return () => {};
}

// ---------- the drill ----------
interface LogEntry { t: number; kind: 'alert' | 'clue' | 'hyp' | 'act' | 'ok' | 'bad'; text: string; }

export function renderOutage(root: HTMLElement, id: string, tabs: HTMLElement): () => void {
  const d = DRILLS.find((x) => x.id === id);
  if (!d) { location.replace('#/playground/outages'); return () => {}; }
  document.title = `${d.title} · Outage drills · ${APP_NAME}`;

  // state
  let minutes = 0;
  let affected = 0;
  let level = 1; // 1 = full incident, 0 = recovered; partial fixes lower it, harmful actions raise it
  let resolved = false;
  let harmful = 0;
  let wasted = 0;
  let hypothesis: string | null = null;
  let hypothesisAt: number | null = null;
  const seen = new Set<string>();
  const done = new Set<string>();
  const marked = new Set<string>();
  const log: LogEntry[] = [{ t: 0, kind: 'alert', text: d.alert }];
  let tab: 'investigate' | 'diagnose' | 'act' = 'investigate';

  const err = () => d.base.err + (d.incident.err - d.base.err) * level;
  const p95 = () => (d.incident.p95 === 0 && level > 0.5 ? 0 : d.base.p95 + (Math.max(d.incident.p95, d.base.p95) - d.base.p95) * level);
  const advance = (cost: number) => {
    affected += d.usersPerMin * (err() / 100) * cost;
    minutes += cost;
  };

  // ---- system map ----
  const X = [100, 300, 500, 700];
  const Y = [60, 160, 260];
  const map = s('svg', { viewBox: '0 0 800 320', class: 'od-map', role: 'img', 'aria-label': 'System map with service health' });
  const nodeEls = new Map<string, SVGGElement>();
  for (const [a, b] of d.links) {
    const A = d.services.find((x) => x.id === a)!;
    const B = d.services.find((x) => x.id === b)!;
    map.append(s('line', { x1: X[A.col], y1: Y[A.row], x2: X[B.col], y2: Y[B.row], class: 'od-link' }));
  }
  for (const sv of d.services) {
    const g = s('g', { class: 'od-node', transform: `translate(${X[sv.col]} ${Y[sv.row]})`, 'data-svc': sv.id },
      s('rect', { x: -78, y: -30, width: 156, height: 60, rx: 14 }),
      s('text', { x: -54, y: 7, class: 'od-emoji' }, sv.emoji),
      s('text', { x: -26, y: 0, class: 'od-label' }, sv.label),
      s('text', { x: -26, y: 17, class: 'od-state' }, ''),
      s('circle', { cx: 62, cy: -16, r: 6, class: 'od-dot' }));
    nodeEls.set(sv.id, g);
    map.append(g);
  }
  const paintMap = () => {
    for (const sv of d.services) {
      const g = nodeEls.get(sv.id)!;
      const base = d.health[sv.id] ?? 'ok';
      const hState: Health = resolved ? 'ok' : level <= 0.35 && base !== 'ok' ? 'warn' : base;
      g.setAttribute('class', `od-node h-${hState}${marked.has(sv.id) ? ' marked' : ''}`);
      (g.querySelector('.od-state') as SVGTextElement).textContent = hState === 'ok' ? 'healthy' : hState === 'warn' ? 'degraded' : 'failing';
    }
  };

  // ---- dashboard ----
  const tiles = h('div', { class: 'od-tiles', 'aria-live': 'polite' });
  const paintTiles = () => {
    const e = err();
    const lat = p95();
    const tile = (label: string, value: string, tone: string) => h('div', { class: `od-tile ${tone}` }, h('span', {}, label), h('strong', {}, value));
    tiles.replaceChildren(
      tile('Time on incident', `${minutes} min`, minutes > d.par ? 'bad' : 'neutral'),
      tile('Error rate', `${e.toFixed(e < 10 ? 1 : 0)}%`, e > 5 ? 'bad' : e > 1 ? 'warn' : 'good'),
      tile('p95 latency', lat === 0 ? 'no response' : lat >= 1000 ? `${(lat / 1000).toFixed(1)} s` : `${Math.round(lat)} ms`, lat === 0 || lat > 1500 ? 'bad' : lat > 600 ? 'warn' : 'good'),
      tile('Customers affected', fmt(affected), affected > d.usersPerMin * d.par * 0.2 ? 'bad' : 'warn'));
  };

  // ---- timeline ----
  const logEl = h('ol', { class: 'od-log', 'aria-label': 'Incident timeline' });
  const paintLog = () => {
    logEl.replaceChildren(...log.slice().reverse().map((e) => h('li', { class: `k-${e.kind}` }, h('time', {}, clock(START[d.id], e.t)), h('span', {}, e.text))));
  };

  // ---- panel ----
  const panel = h('div', { class: 'od-panel' });
  const tabsEl = h('div', { class: 'od-tabs', role: 'tablist', 'aria-label': 'Responder actions' });
  const body = h('div', { class: 'od-body' });
  const tabBtn = (id2: typeof tab, label: string, ic: string) => h('button', { role: 'tab', 'aria-selected': String(tab === id2), class: tab === id2 ? 'on' : '', onclick: () => { tab = id2; paint(); } }, icon(ic, 16), label);

  const finding = (c: Clue) => h('div', { class: 'od-finding' },
    h('p', {}, c.finding),
    c.rows ? h('dl', {}, ...c.rows.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])) : null);

  const paintBody = () => {
    if (tab === 'investigate') {
      body.replaceChildren(
        h('p', { class: 'od-hint' }, 'Each check costs time. Pick the ones that narrow things down fastest.'),
        h('ul', { class: 'od-list' }, ...d.clues.map((c) => h('li', {},
          h('button', { class: `od-opt${seen.has(c.id) ? ' done' : ''}`, disabled: resolved || seen.has(c.id), 'data-clue': c.id, onclick: () => {
            advance(c.cost);
            seen.add(c.id);
            (c.marks ?? []).forEach((m) => marked.add(m));
            log.push({ t: minutes, kind: 'clue', text: `${c.label}: ${c.finding}` });
            paint();
          } }, icon(c.icon, 16), h('span', {}, c.label), h('em', {}, seen.has(c.id) ? 'checked' : `${c.cost} min`)),
          seen.has(c.id) ? finding(c) : null))));
    } else if (tab === 'diagnose') {
      body.replaceChildren(
        h('p', { class: 'od-hint' }, 'What is your working theory? You can change it later. Naming the cause before acting earns credit in the postmortem.'),
        h('ul', { class: 'od-list' }, ...d.hypotheses.map((hy) => h('li', {},
          h('button', { class: `od-opt hyp${hypothesis === hy.id ? ' chosen' : ''}`, 'aria-pressed': String(hypothesis === hy.id), disabled: resolved, 'data-hyp': hy.id, onclick: () => {
            hypothesis = hy.id;
            hypothesisAt = minutes;
            log.push({ t: minutes, kind: 'hyp', text: `Working theory: ${hy.text}` });
            paint();
          } }, icon(hypothesis === hy.id ? 'check' : 'bulb', 16), h('span', {}, hy.text))))));
    } else {
      body.replaceChildren(
        h('p', { class: 'od-hint' }, 'Actions take time and some can make things worse. Mitigate first, then fix properly later.'),
        h('ul', { class: 'od-list' }, ...d.actions.map((a) => h('li', {},
          h('button', { class: `od-opt act${done.has(a.id) ? ' done' : ''}`, disabled: resolved || done.has(a.id), 'data-action': a.id, onclick: () => act(a) },
            icon(a.icon, 16), h('span', {}, a.label), h('em', {}, done.has(a.id) ? 'done' : `${a.cost} min`))))));
    }
  };

  const act = (a: Action) => {
    advance(a.cost);
    done.add(a.id);
    if (a.effect === 'fix') {
      level = 0;
      resolved = true;
      log.push({ t: minutes, kind: 'ok', text: `${a.label}. ${a.result}` });
    } else if (a.effect === 'partial') {
      level = Math.max(0.3, level * 0.6);
      log.push({ t: minutes, kind: 'act', text: `${a.label}. ${a.result}` });
    } else if (a.effect === 'worse') {
      harmful += 1;
      // the harm costs time before you can undo it
      level = Math.min(1.35, level + 0.35);
      advance(3);
      log.push({ t: minutes, kind: 'bad', text: `${a.label}. ${a.result}` });
    } else {
      wasted += 1;
      log.push({ t: minutes, kind: 'act', text: `${a.label}. ${a.result}` });
    }
    paint();
  };

  const starsFor = () => {
    if (!resolved) return 0;
    let st = 1;
    if (minutes <= d.par * 2 && harmful === 0) st = 2;
    if (minutes <= d.par && harmful === 0 && hypothesisCorrect()) st = 3;
    return st;
  };
  const hypothesisCorrect = () => !!hypothesis && !!d.hypotheses.find((x) => x.id === hypothesis)?.correct;

  const postmortem = () => {
    const st = starsFor();
    saveStars(d.id, st);
    const right = d.hypotheses.find((x) => x.correct)!;
    return h('section', { class: 'od-post', 'aria-label': 'Postmortem' },
      h('div', { class: 'od-post-head' },
        h('div', {}, h('div', { class: 'eyebrow-sm' }, icon('flag', 15), 'Postmortem'), h('h2', {}, 'Service restored')),
        h('span', { class: 'stars big', 'aria-label': `${st} of 3 stars` }, '★'.repeat(st), h('i', {}, '★'.repeat(3 - st)))),
      h('div', { class: 'od-score' },
        h('div', {}, h('span', {}, 'Time to recover'), h('strong', {}, `${minutes} min`), h('em', {}, `par ${d.par}`)),
        h('div', {}, h('span', {}, 'Customers affected'), h('strong', {}, fmt(affected))),
        h('div', {}, h('span', {}, 'Harmful actions'), h('strong', {}, String(harmful))),
        h('div', {}, h('span', {}, 'Actions with no effect'), h('strong', {}, String(wasted))),
        h('div', {}, h('span', {}, 'Root cause named'), h('strong', {}, hypothesisCorrect() ? `yes, at ${hypothesisAt} min` : 'no'))),
      h('h3', {}, 'What happened'),
      h('p', {}, d.cause),
      !hypothesisCorrect() ? h('p', { class: 'od-note' }, icon('info', 15), ` The root cause was: ${right.text}.`) : null,
      h('h3', {}, 'What to take away'),
      h('ul', { class: 'od-lessons' }, ...d.lessons.map((l) => h('li', {}, l))),
      h('h3', {}, 'Learn more'),
      h('div', { class: 'od-related' }, ...d.related.map(([lid, label]) => h('a', { class: 'btn outline small', href: `#/l/${lid}/1` }, icon('play', 14), label))),
      h('div', { class: 'od-post-actions' },
        h('a', { class: 'btn primary', href: `#/playground/outage/${d.id}`, onclick: (e: Event) => { e.preventDefault(); renderOutage(root, d.id, tabs); } }, icon('replay', 16), 'Run it again'),
        h('a', { class: 'btn outline', href: '#/playground/outages' }, icon('list', 16), 'All drills')));
  };

  const paint = () => {
    paintMap();
    paintTiles();
    paintLog();
    if (resolved) {
      panel.replaceChildren(postmortem());
      return;
    }
    tabsEl.replaceChildren(tabBtn('investigate', `Investigate ${seen.size}/${d.clues.length}`, 'search'), tabBtn('diagnose', 'Diagnose', 'bulb'), tabBtn('act', 'Act', 'zap'));
    paintBody();
    panel.replaceChildren(tabsEl, body);
  };

  root.replaceChildren(h('div', { class: 'pg-page od-page' },
    topBar('playground'),
    h('header', { class: 'page-hero compact' },
      h('div', { class: 'eyebrow-sm' }, h('a', { href: '#/playground/outages' }, 'Outage drills'), ` · ${d.level}`),
      h('h1', {}, d.title),
      h('p', { class: 'lede' }, d.brief)),
    tabs,
    h('div', { class: 'od-alert', role: 'status' }, icon('alert', 18), h('strong', {}, clock(START[d.id], 0)), h('span', {}, d.alert)),
    h('div', { class: 'od-grid' },
      h('div', { class: 'od-left' }, tiles, h('div', { class: 'od-map-wrap' }, map), h('div', { class: 'od-log-wrap' }, h('h3', {}, icon('clock', 16), 'Timeline'), logEl)),
      panel),
    siteFooter()));
  paint();
  return () => {};
}
