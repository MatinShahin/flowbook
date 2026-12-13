import { test, expect } from '@playwright/test';

// Regression checks for layout bugs found in review.
const luminance = (rgb: string) => {
  const [r, g, b] = (rgb.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map((v) => {
    const c = Number(v) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

for (const theme of ['light', 'dark']) {
  test(`${theme}: Studio editor text is readable`, async ({ page }) => {
    await page.goto('/');
    await page.evaluate((t) => localStorage.setItem('flowbook:prefs:v1', JSON.stringify({ theme: t })), theme);
    await page.goto('/#/studio');
    await page.reload();
    const ed = page.locator('.studio-editor');
    await expect(ed).not.toHaveValue('');
    const [fg, bg] = await ed.evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
    expect(contrast(fg, bg)).toBeGreaterThan(7);
  });
}

test('Practice start button text is centred', async ({ page }) => {
  await page.goto('/#/test');
  const btn = page.locator('.exam-start');
  const jc = await btn.evaluate((el) => getComputedStyle(el).justifyContent);
  expect(jc).toBe('center');
});

test('phones keep the page links visible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/certification');
  for (const name of ['Learn', 'Blueprint Lab', 'Practice', 'Credentials', 'Studio']) {
    await expect(page.locator('.topbar-nav a', { hasText: name })).toBeVisible();
  }
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  expect(sideways).toBe(false);
});

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{23E9}-\u{23FF}]/u;

test('interface chrome uses line icons, not emoji', async ({ page }) => {
  for (const route of ['/#/', '/#/l/agent-loop/3', '/#/playground', '/#/playground/challenges', '/#/certification', '/#/test', '/#/studio']) {
    await page.goto(route);
    const texts = await page.$$eval('.topbar, .lesson-header, .controls, .stepper, .pg-toolbar, .pg-palette, .lab-tabs, .cert-actions, .explore, .journey, .site-footer, .studio-head, .exam-card',
      (els) => els.map((e) => e.textContent ?? ''));
    for (const t of texts) expect(t, `emoji found on ${route}: ${t.match(EMOJI)?.[0]}`).not.toMatch(EMOJI);
  }
  await page.goto('/');
  await expect(page.locator('.topbar-nav a .ico')).toHaveCount(6);
});

test('gradient buttons are flat: no drop shadow, gradient starts at the border', async ({ page }) => {
  for (const [route, sel] of [['/#/certification', '.cert-actions .btn.primary'], ['/#/test', '.exam-start'], ['/#/playground', '.pg-toolbar .btn.primary'], ['/#/l/agent-loop/1', '.ctl.play']] as const) {
    await page.goto(route);
    const el = page.locator(sel).first();
    const [shadow, origin] = await el.evaluate((e) => [getComputedStyle(e).boxShadow, getComputedStyle(e).backgroundOrigin]);
    expect(shadow, sel).toBe('none');
    expect(origin, sel).toContain('border-box');
  }
});
