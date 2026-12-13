// Reference solutions: each must earn 3 stars, and each challenge must start at 0 requirements met.
import { CHALLENGES, grade } from '../../src/challenges';
import type { Design } from '../../src/playground';
const D = (nodes: [string, string, number?][], edges: [string, string, boolean?][]): Design => ({ name: 'x', nodes: nodes.map(([id, type, r]) => ({ id, type, label: id, x: 100, y: 100, replicas: r ?? 1 })), edges: edges.map(([from, to, async]) => ({ from, to, async })) });
export const S: Record<string, Design> = {
  'blog-launch': D([['u','user'],['lb','lb'],['api','api',2],['db','sql',2],['m','monitor'],['c','cache'],['k','secrets']], [['u','lb'],['lb','api'],['api','db'],['api','c'],['api','m',true],['api','k']]),
  'url-shortener': D([['u','browser'],['lb','lb'],['api','api',2],['c','cache',2],['db','nosql',2],['m','monitor'],['k','secrets']], [['u','lb'],['lb','api'],['api','c'],['api','db'],['api','m',true],['api','k']]),
  'photo-pipeline': D([['a','mobile'],['gw','gateway'],['api','api',2],['b','blob',2],['q','queue'],['w','worker',2],['m','monitor'],['k','secrets'],['c','cache']], [['a','gw'],['gw','api'],['api','b'],['api','q',true],['q','w',true],['w','b'],['api','m',true],['api','k'],['api','c']]),
  'rag-assistant': D([['w','browser'],['gw','gateway'],['ag','agent',2],['v','vector',2],['l','llm'],['g','guard'],['m','monitor']], [['w','gw'],['gw','ag'],['ag','v'],['ag','l'],['ag','g'],['ag','m',true]]),
  'checkout': D([['w','browser'],['a','mobile'],['gw','gateway'],['api','api',2],['db','sql',2],['i','idp'],['k','secrets'],['s','stream'],['wk','worker'],['m','monitor'],['c','cache']], [['w','gw'],['a','gw'],['gw','api'],['api','db'],['api','i'],['api','k'],['api','s',true],['s','wk',true],['api','m',true],['api','c']]),
  'news-site': D([['u','user'],['cdn','cdn'],['waf','waf'],['lb','lb'],['api','api',2],['c','cache'],['db','sql',2],['m','monitor'],['k','secrets']], [['u','cdn'],['u','waf'],['waf','lb'],['lb','api'],['api','c'],['api','db'],['api','m',true],['api','k']]),
  'order-events': D([['a','mobile'],['api','api',2],['db','nosql',2],['s','stream'],['w1','worker'],['w2','worker'],['f','function'],['m','monitor'],['k','secrets'],['c','cache']], [['a','api'],['api','db'],['api','s',true],['s','w1',true],['s','w2',true],['s','f',true],['api','m',true],['api','k'],['api','c']]),
  'budget-ha': D([['u','user'],['lb','lb'],['api','api',2],['ag','agent',2],['l','llm',2],['g','guard',2],['db','sql',2],['c','cache',2],['m','monitor'],['k','secrets']], [['u','lb'],['lb','api'],['api','ag'],['ag','l'],['ag','g'],['api','db'],['api','c'],['api','m',true],['api','k']]),
};

export function checkAll() {
  const problems: string[] = [];
  for (const ch of CHALLENGES) {
    const start = D(ch.start.map(([id, type]) => [id, type]), []);
    const s0 = grade(ch, start);
    if (s0.passed.some(Boolean)) problems.push(`${ch.id}: ${s0.passed.filter(Boolean).length} requirement(s) already met at the start`);
    const sol = S[ch.id];
    if (!sol) { problems.push(`${ch.id}: no reference solution in tests/fixtures/challenge-solutions.ts`); continue; }
    const g = grade(ch, sol);
    if (g.stars !== 3) problems.push(`${ch.id}: reference solution earns ${g.stars} stars (fails: ${ch.reqs.filter((_, i) => !g.passed[i]).map((r) => r.text).join('; ')})`);
  }
  return { count: CHALLENGES.length, problems };
}
