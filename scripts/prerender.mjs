// Runs after `vite build`. Writes a real, crawlable HTML page for every lesson (plus an index,
// the About page, sitemap.xml and robots.txt) so search engines and link previews see each
// lesson's own title, description, image and text. In a browser the app then takes over.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const src = (f) => readFileSync(join(root, f), 'utf8');
const cfg = (name) => src('src/config.ts').match(new RegExp(`export const ${name} = '([^']*)'`))?.[1] ?? '';
// The public address: SITE_URL from the environment, then Vercel's production domain, then src/config.ts.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE = (process.env.SITE_URL || (vercelHost ? `https://${vercelHost}/` : cfg('SITE_URL'))).replace(/\/?$/, '/');
const REPO = cfg('REPO_URL');
const AUTHOR = cfg('DEVELOPER');
const LINKEDIN = cfg('LINKEDIN_URL');
const BRAND = 'AI Innovators';
const today = new Date().toISOString().slice(0, 10);

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s = '') => s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
const rich = (s = '') => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// ---- lessons in course order (paths → modules → lessons, from src/paths.ts) ----
const all = new Map(readdirSync(join(root, 'lessons')).filter((f) => f.endsWith('.json')).map((f) => {
  const l = JSON.parse(src(`lessons/${f}`));
  return [l.id, l];
}));
const pathDefs = src('src/paths.ts').split(/\n  \{\n    track: /).slice(1).map((b) => ({
  track: b.match(/^'([^']+)'/)[1],
  blurb: b.match(/blurb: '([^']+)'/)?.[1] ?? '',
  modules: [...b.matchAll(/title: '([^']+)', lessons: \[([^\]]*)\]/g)].map((m) => ({ title: m[1], ids: [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]) })),
}));
const order = pathDefs.flatMap((p) => p.modules.flatMap((m) => m.ids)).filter((id) => all.has(id));
for (const id of all.keys()) if (!order.includes(id)) order.push(id);
const lessons = order.map((id) => all.get(id));
const moduleOf = (id) => {
  for (const p of pathDefs) for (const [i, m] of p.modules.entries()) if (m.ids.includes(id)) return { path: p, module: m, n: i + 1 };
  return undefined;
};

// ---- the built shell (asset tags) ----
const shell = readFileSync(join(dist, 'index.html'), 'utf8');
const headAssets = [...shell.matchAll(/<(?:script|link)[^>]+(?:src|href)="\.\/assets\/[^"]+"[^>]*>(?:<\/script>)?/g)].map((m) => m[0]);
const fonts = [...shell.matchAll(/<link rel="(?:preconnect|stylesheet)"[^>]+fonts\.g[^>]+>/g)].map((m) => m[0]);
const atDepth = (html, depth) => html.replace(/(src|href)="\.\/(assets|brand|og)\//g, `$1="${'../'.repeat(depth)}$2/`);

function page({ depth, path, title, description, image, type = 'website', jsonld, body }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="author" content="${esc(AUTHOR)}" />
<meta name="theme-color" content="#2f5bff" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="${type}" />
<meta property="og:site_name" content="Flowbook" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}og/${image}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${SITE}og/${image}" />
<link rel="icon" type="image/png" href="${'../'.repeat(depth)}brand/favicon.png" />
<link rel="apple-touch-icon" href="${'../'.repeat(depth)}brand/apple-touch-icon.png" />
${fonts.join('\n')}
${atDepth(headAssets.join('\n'), depth)}
<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<div id="app"><main class="static-page">${body}</main></div>
</body>
</html>
`;
}

const authorLd = { '@type': 'Person', name: AUTHOR, ...(LINKEDIN ? { url: LINKEDIN } : {}) };
const publisherLd = { '@type': 'Organization', name: BRAND, logo: `${SITE}brand/logo-mark.png` };
const write = (rel, html) => {
  mkdirSync(join(dist, rel), { recursive: true });
  writeFileSync(join(dist, rel, 'index.html'), html);
};
const nav = (depth) => `<nav class="static-nav"><a href="${'../'.repeat(depth)}">Flowbook</a> · <a href="${'../'.repeat(depth)}lessons/">All lessons</a> · <a href="${'../'.repeat(depth)}about/">About</a></nav>`;

// ---- one page per lesson ----
for (const [i, l] of lessons.entries()) {
  const at = moduleOf(l.id);
  const prev = lessons[i - 1];
  const next = lessons[i + 1];
  const description = clip(`${plain(l.summary)} An animated, narrated lesson in ${l.steps.length} scenes.`, 158);
  const refs = l.references ?? [];
  const body = `${nav(2)}
<article>
<p class="static-crumbs">${esc(l.track)}${at ? ` · Module ${String(at.n).padStart(2, '0')}: ${esc(at.module.title)}` : ''}</p>
<h1>${esc(l.title)}</h1>
<p class="static-lede">${rich(l.summary)}</p>
<p><a class="static-cta" href="./#/l/${l.id}/1">▶ Play the interactive lesson</a> · ${l.minutes} min · ${esc(l.level)}</p>
${l.objectives?.length ? `<h2>In this lesson you will</h2><ul>${l.objectives.map((o) => `<li>${rich(o)}</li>`).join('')}</ul>` : ''}
<h2>Scenes</h2>
<ol class="static-scenes">${l.steps.map((s, n) => `<li><h3><a href="./#/l/${l.id}/${n + 1}">${esc(s.title)}</a></h3><p>${rich(s.narration)}</p>${s.detail ? `<p>${rich(s.detail)}</p>` : ''}${s.practice ? `<p><strong>${esc(s.practice.label)}:</strong> ${rich(s.practice.text)}</p>` : ''}${s.keyIdea ? `<p><strong>Key idea:</strong> ${rich(s.keyIdea)}</p>` : ''}</li>`).join('\n')}</ol>
${l.quiz?.length ? `<p>Ends with a ${l.quiz.length}-question quiz.</p>` : ''}
${refs.length ? `<h2>Further reading</h2><ul>${refs.map((r) => `<li><a href="${esc(r.url)}" rel="noopener">${esc(r.title)}</a>${r.publisher ? ` (${esc(r.publisher)})` : ''}</li>`).join('')}</ul>` : ''}
<p class="static-meta">${l.updated ? `Updated ${esc(l.updated)} · ` : ''}By ${esc(AUTHOR)} · Lesson content CC BY-NC-SA 4.0</p>
<nav class="static-pager">${prev ? `<a href="../${prev.id}/">← ${esc(prev.title)}</a>` : ''}${next ? ` <a href="../${next.id}/">${esc(next.title)} →</a>` : ''}</nav>
</article>`;
  write(`lessons/${l.id}`, page({
    depth: 2, path: `lessons/${l.id}/`, title: `${l.title} · ${l.track} · Flowbook`, description, type: 'article',
    image: `${slug(l.track)}.jpg`,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'LearningResource', name: l.title, description: plain(l.summary),
      url: `${SITE}lessons/${l.id}/`, inLanguage: 'en', learningResourceType: 'Animated lesson', educationalLevel: l.level,
      timeRequired: `PT${l.minutes}M`, keywords: (l.tags ?? []).join(', '), teaches: (l.objectives ?? []).map(plain),
      isPartOf: { '@type': 'Course', name: `${l.track} · Flowbook`, url: `${SITE}lessons/#${slug(l.track)}`, provider: publisherLd },
      author: authorLd, publisher: publisherLd, isAccessibleForFree: true,
      license: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
      ...(l.updated ? { dateModified: l.updated } : {}),
    },
    body,
  }));
}

// ---- lessons index ----
write('lessons', page({
  depth: 1, path: 'lessons/', title: 'All lessons · Flowbook', image: 'flowbook.jpg',
  description: clip(`${lessons.length} free animated lessons on AI agents, LLMs, system design, networking, security, DevOps, cloud and algorithms.`, 158),
  jsonld: { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Flowbook lessons', itemListElement: lessons.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}lessons/${l.id}/`, name: l.title })) },
  body: `${nav(1)}<h1>All lessons</h1>${pathDefs.map((p) => `<section id="${slug(p.track)}"><h2>${esc(p.track)}</h2><p>${esc(p.blurb)}</p>${p.modules.map((m, i) => `<h3>Module ${String(i + 1).padStart(2, '0')}: ${esc(m.title)}</h3><ul>${m.ids.filter((id) => all.has(id)).map((id) => `<li><a href="${id}/">${esc(all.get(id).title)}</a>: ${esc(plain(all.get(id).summary))}</li>`).join('')}</ul>`).join('')}</section>`).join('\n')}`,
}));

// ---- about ----
write('about', page({
  depth: 1, path: 'about/', title: 'About Flowbook', image: 'flowbook.jpg',
  description: `Why Flowbook exists, who makes it (${AUTHOR}), how lessons are written and checked, and how your privacy is protected.`,
  jsonld: { '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About Flowbook', url: `${SITE}about/`, author: authorLd, publisher: publisherLd },
  body: `${nav(1)}<h1>About Flowbook</h1><p>Flowbook shows how software and AI systems work by animating them, one narrated scene at a time. It is designed and built by ${esc(AUTHOR)} (${BRAND}).</p><p>No accounts, no tracking: progress stays in your browser.</p>${LINKEDIN ? `<p><a href="${esc(LINKEDIN)}">${esc(AUTHOR)} on LinkedIn</a></p>` : ''}<p><a href="${esc(REPO)}">Source code on GitHub</a></p>`,
}));


// ---- interview prep ----
const ivDir = join(root, 'interview');
const fields = readdirSync(ivDir).filter((f) => f.endsWith('.json')).map((f) => ({ slug: f.replace(/\.json$/, ''), ...JSON.parse(readFileSync(join(ivDir, f), 'utf8')) }))
  .sort((a, b) => pathDefs.findIndex((p) => p.track === a.track) - pathDefs.findIndex((p) => p.track === b.track));
const LV = { junior: 'Junior', mid: 'Mid-level', senior: 'Senior' };
const ivNav = (depth) => `${nav(depth)}<p><a href="${'../'.repeat(depth)}interview/">Interview prep</a> · <a href="${'../'.repeat(depth)}glossary/">Glossary</a></p>`;
for (const f of fields) {
  const body = `${ivNav(2)}<article><h1>${esc(f.track)} interview questions</h1><p class="static-lede">${esc(f.intro)}</p>
<p><a class="static-cta" href="../../#/interview/${f.slug}/mock">Start a mock interview</a></p>
${f.questions.map((q) => `<section id="${q.id}"><h2>${esc(q.q)}</h2><p><em>${LV[q.level]}</em></p>${q.a.map((p) => `<p>${rich(p)}</p>`).join('')}<h3>A strong answer covers</h3><ul>${q.covers.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>${q.lessons.length ? `<p>See it work: ${q.lessons.filter((id) => all.has(id)).map((id) => `<a href="../../lessons/${id}/">${esc(all.get(id).title)}</a>`).join(', ')}</p>` : ''}<p>Sources: ${q.sources.map((s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> (${esc(s.publisher)})`).join('; ')}</p></section>`).join('\n')}
</article>`;
  write(`interview/${f.slug}`, page({
    depth: 2, path: `interview/${f.slug}/`, title: `${f.track} interview questions and answers · Flowbook`, image: `${f.slug}.jpg`,
    description: clip(`${f.questions.length} ${f.track} interview questions with written answers, what a strong answer covers, sources and animated lessons. Free.`, 158),
    jsonld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: f.questions.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a.map(plain).join(' ') } })) },
    body,
  }));
}
const ivCount = fields.reduce((n, f) => n + f.questions.length, 0);
write('interview', page({
  depth: 1, path: 'interview/', title: 'Interview prep · Flowbook', image: 'flowbook.jpg',
  description: clip(`${ivCount} interview questions in ${fields.length} fields, from system design to AI agents, with written answers, sources, mock interviews and exams.`, 158),
  jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Flowbook interview prep', url: `${SITE}interview/` },
  body: `${ivNav(1)}<h1>Interview prep</h1><p>${ivCount} questions with written answers, a checklist of what a strong answer covers, sources and links to animated lessons.</p><ul>${fields.map((f) => `<li><a href="${f.slug}/">${esc(f.track)}</a>: ${f.questions.length} questions. ${esc(f.intro)}</li>`).join('')}</ul>`,
}));

// ---- glossary ----
const terms = JSON.parse(readFileSync(join(root, 'src', 'glossary.json'), 'utf8'));
const termSlug = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
write('glossary', page({
  depth: 1, path: 'glossary/', title: 'Glossary of software and AI terms · Flowbook', image: 'flowbook.jpg',
  description: clip(`${terms.length} software, cloud, security and AI terms in plain words, each linked to an animated lesson.`, 158),
  jsonld: { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'Flowbook glossary', url: `${SITE}glossary/`, hasDefinedTerm: terms.map((t) => ({ '@type': 'DefinedTerm', name: t.term, description: t.def, url: `${SITE}glossary/#${termSlug(t.term)}` })) },
  body: `${ivNav(1)}<h1>Glossary</h1><dl>${terms.map((t) => `<dt id="${termSlug(t.term)}">${esc(t.term)}</dt><dd>${esc(t.def)}${all.has(t.lesson) ? ` <a href="../lessons/${t.lesson}/">See it in: ${esc(all.get(t.lesson).title)}</a>` : ''}</dd>`).join('')}</dl>`,
}));

// ---- home page: absolute share tags, canonical and structured data ----
const homeHead = `<link rel="canonical" href="${SITE}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${SITE}" />
<meta property="og:image" content="${SITE}og/flowbook.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${SITE}og/flowbook.jpg" />
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Flowbook', url: SITE, description: 'Animated, narrated lessons on how software and AI systems really work.', author: authorLd, publisher: publisherLd })}</script>`;
const home = shell.replace(/<meta property="og:image"[^>]*>\n?/, '').replace('</head>', `${homeHead}\n</head>`);
writeFileSync(join(dist, 'index.html'), home);

// ---- sitemap and robots ----
const urls = [['', '1.0'], ['lessons/', '0.9'], ['interview/', '0.8'], ['glossary/', '0.7'], ['about/', '0.5'], ...fields.map((f) => [`interview/${f.slug}/`, '0.7']), ...lessons.map((l) => [`lessons/${l.id}/`, '0.8'])];
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, pr]) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);
console.log(`✓ pre-rendered ${lessons.length} lesson pages, the lessons index, ${fields.length} interview pages, the glossary, About, sitemap.xml (${urls.length} URLs) and robots.txt`);
