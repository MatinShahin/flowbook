// Captures the README screenshots from the built site.
// Usage: npm run build && node scripts/screenshots.mjs
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';

const PORT = 4178;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));
const base = `http://localhost:${PORT}/`;
const browser = await chromium.launch();

async function shot(name, url, { theme = 'light', prefs = {}, steps = [], settle = 1400 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();
  await page.addInitScript(([theme, prefs]) => {
    localStorage.setItem('flowbook:prefs:v1', JSON.stringify({ theme, voice: false, ...prefs }));
    document.addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style');
      s.textContent = '.toasts{display:none!important}';
      document.head.append(s);
    });
  }, [theme, prefs]);
  await page.goto(base + url);
  await page.waitForLoadState('networkidle');
  for (const step of steps) await step(page);
  await page.waitForTimeout(settle);
  await page.screenshot({ path: `docs/screenshots/${name}.jpg`, type: 'jpeg', quality: 86 });
  await ctx.close();
}
const press = (key, wait = 700) => async (p) => { await p.keyboard.press(key); await p.waitForTimeout(wait); };

try {
  await shot('home', '');
  await shot('lesson', '#/l/cache-aside', { steps: [press('ArrowRight'), press('ArrowRight'), press('ArrowRight')], settle: 1700 });
  await shot('lesson-3d', '#/l/rag-pipeline', { theme: 'dark', steps: [press('ArrowRight'), press('ArrowRight'), press('ArrowRight'), press('3', 1200)], settle: 1800 });
  await shot('predict', '#/l/load-balancing', { prefs: { predict: true }, steps: [press('ArrowRight'), press('ArrowRight'), press('ArrowRight')], settle: 900 });
  await shot('blueprint-lab', '#/playground/challenges', { theme: 'dark' });
  await shot('exam', '#/test/practice/Machine%20Learning/10');
  await shot('path', '#/path/System%20Design');
  await shot('interview', '#/interview/system-design', { steps: [async (p) => { await p.locator('.iv-q summary').first().click(); }] });
  await shot('glossary', '#/glossary');
} finally {
  await browser.close();
  server.kill();
}
console.log('✓ docs/screenshots');
