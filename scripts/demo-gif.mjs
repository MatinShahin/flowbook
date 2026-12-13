// Records docs/demo.gif from the built site: the welcome page, then a lesson playing in 2D and 3D.
// Usage: npm run build && node scripts/demo-gif.mjs   (needs ffmpeg on PATH)
import { chromium } from '@playwright/test';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 4177;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));

const dir = mkdtempSync(join(tmpdir(), 'flowbook-gif-'));
let n = 0;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 720 }, deviceScaleFactor: 1 });
await page.addInitScript(() => {
  localStorage.setItem('flowbook:prefs:v1', JSON.stringify({ theme: 'light', voice: false }));
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    s.textContent = '.toasts{display:none!important}';
    document.head.append(s);
  });
});

async function film(ms, fps = 8) {
  const frames = Math.round((ms / 1000) * fps);
  for (let i = 0; i < frames; i++) {
    await page.screenshot({ path: join(dir, `f${String(n++).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 });
    await page.waitForTimeout(1000 / fps);
  }
}

try {
  await page.goto(`http://localhost:${PORT}/`);
  await page.waitForTimeout(800);
  await film(2500);
  await page.goto(`http://localhost:${PORT}/#/l/cache-aside`);
  await page.locator('.lesson').waitFor();
  await film(1500);
  for (let s = 0; s < 3; s++) {
    await page.keyboard.press('ArrowRight');
    await film(2200);
  }
  await page.keyboard.press('3');
  await film(2500);
} finally {
  await browser.close();
  server.kill();
}

execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '8', '-i', join(dir, 'f%04d.jpg'),
  '-vf', 'scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=192:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
  'docs/demo.gif']);
rmSync(dir, { recursive: true, force: true });
console.log(`✓ docs/demo.gif (${n} frames)`);
