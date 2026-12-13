import { chromium } from '@playwright/test';
const b = await chromium.launch(); const errs = [];
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
for (const w of [1440, 1280]) { await p.setViewportSize({ width: w, height: 1000 }); await p.goto('http://localhost:5179/#/interview'); await p.waitForTimeout(1200);
  console.log(w, 'nav rows', await p.$eval('.pill-nav', (n) => new Set([...n.querySelectorAll('a')].map((a) => Math.round(a.getBoundingClientRect().top))).size), 'topbar h', await p.$eval('.topbar', (e) => Math.round(e.getBoundingClientRect().height))); }
await p.setViewportSize({ width: 1400, height: 1000 });
await p.screenshot({ path: '/tmp/iv-hub.png' });
await p.goto('http://localhost:5179/#/interview/system-design/sd-lb-health'); await p.waitForTimeout(1000); await p.screenshot({ path: '/tmp/iv-field.png' });
await p.goto('http://localhost:5179/#/interview/system-design/mock'); await p.waitForTimeout(800); await p.click('[data-start]'); await p.click('[data-reveal]'); await p.waitForTimeout(200); await p.screenshot({ path: '/tmp/iv-mock.png' });
await p.goto('http://localhost:5179/#/glossary/cache-stampede'); await p.waitForTimeout(1000); await p.screenshot({ path: '/tmp/gl.png' });
await p.goto('http://localhost:5179/#/'); await p.waitForTimeout(800); await p.keyboard.press('Control+k'); await p.keyboard.type('idempot'); await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/pal.png' });
console.log('errors', errs); await b.close();
