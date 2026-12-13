// Renders the 1200×630 share-preview images in public/og/ (one per learning path, plus the home page).
// Run with `npm run og` after changing paths or branding; the PNGs are committed.
import { chromium } from '@playwright/test';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const src = (f) => readFileSync(join(root, f), 'utf8');
const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// learning paths and blurbs from src/paths.ts; icon names from src/config.ts; icon art from src/icons.ts
const paths = [...src('src/paths.ts').matchAll(/track: '([^']+)',\s*blurb: '([^']+)'/g)].map((m) => ({ track: m[1], blurb: m[2] }));
const iconOf = Object.fromEntries([...src('src/config.ts').split('TRACK_ICONS')[1].matchAll(/'?([^':\n]+?)'?: '([a-zA-Z]+)'/g)].map((m) => [m[1].trim(), m[2]]));
const art = Object.fromEntries([...src('src/icons.ts').matchAll(/^\s{2}(\w+): [`'](.+)[`'],$/gm)].map((m) => [m[1], m[2].replace(/\$\{F\}/g, 'fill="currentColor" stroke="none"')]));
const lessons = readdirSync(join(root, 'lessons')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(src(`lessons/${f}`)));
const logo = `data:image/png;base64,${readFileSync(join(root, 'public/brand/logo-full-900-dark.png')).toString('base64')}`;

const page = ({ eyebrow, title, blurb, meta, icon }) => `<!doctype html><html><head><style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@500;700;800&display=swap');
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; font-family: Inter, Arial, sans-serif; color: #eef1fb; overflow: hidden;
    background: radial-gradient(900px 500px at 92% -10%, #3b1d8f 0%, transparent 60%), radial-gradient(700px 420px at -5% 110%, #075985 0%, transparent 60%), #070912; }
  .grid { position: absolute; inset: 0; background-image: linear-gradient(#ffffff0a 1px, transparent 1px), linear-gradient(90deg, #ffffff0a 1px, transparent 1px); background-size: 48px 48px; mask-image: radial-gradient(ellipse at 70% 40%, #000 20%, transparent 75%); }
  .frame { position: absolute; inset: 18px; border-radius: 28px; border: 2px solid #ffffff22; }
  .wrap { position: absolute; inset: 0; padding: 70px 76px; display: flex; flex-direction: column; }
  img.logo { height: 64px; width: auto; align-self: flex-start; }
  .eyebrow { margin-top: 56px; font-size: 22px; font-weight: 700; letter-spacing: 5px; color: #a5b4fc; text-transform: uppercase; }
  h1 { margin-top: 16px; font-size: 76px; line-height: 1.02; font-weight: 800; letter-spacing: -2px; max-width: 820px;
    background: linear-gradient(100deg, #ffffff 30%, #c7d2fe 70%, #f0abfc); -webkit-background-clip: text; color: transparent; }
  p { margin-top: 22px; font-size: 28px; line-height: 1.4; color: #b8c1da; max-width: 760px; }
  .meta { margin-top: auto; font-size: 22px; color: #8e98b5; font-weight: 500; }
  .badge { position: absolute; right: 80px; top: 200px; width: 230px; height: 230px; border-radius: 56px; display: grid; place-items: center; color: #fff;
    background: linear-gradient(140deg, #22d3ee, #6366f1 55%, #c026d3); box-shadow: inset 0 2px 0 #ffffff40; }
  .badge svg { width: 120px; height: 120px; }
</style></head><body><div class="grid"></div><div class="frame"></div>
<div class="wrap"><img class="logo" src="${logo}"><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${blurb}</p><div class="meta">${meta}</div></div>
<div class="badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${art[icon] ?? art.compass}</svg></div>
</body></html>`;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const shoot = async (file, opts) => {
  await p.setContent(page(opts), { waitUntil: 'networkidle' });
  writeFileSync(join(root, 'public/og', file), await p.screenshot({ type: 'jpeg', quality: 86 }));
  console.log('✓', file);
};
const scenes = lessons.reduce((n, l) => n + l.steps.length, 0);
await shoot('flowbook.jpg', { eyebrow: 'Free and open source', title: 'Systems, explained in motion.', blurb: 'Animated, narrated lessons on AI agents, system design, cloud, security and algorithms.', meta: `${lessons.length} lessons · ${scenes} animated scenes · Flowbook by Matin Shahin`, icon: 'compass' });
for (const { track, blurb } of paths) {
  const ls = lessons.filter((l) => l.track === track);
  await shoot(`${slug(track)}.jpg`, { eyebrow: 'Flowbook · learning path', title: track, blurb, meta: `${ls.length} lessons · ${ls.reduce((n, l) => n + l.steps.length, 0)} animated scenes`, icon: iconOf[track] });
}
await b.close();
