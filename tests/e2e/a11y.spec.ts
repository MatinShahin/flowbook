import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// WCAG 2.2 level A and AA rules, checked in light and dark themes.
const PAGES: [string, string][] = [
  ['home', '/#/'],
  ['lesson', '/#/l/cache-aside/3'],
  ['lesson finish', '/#/l/binary-search/99'],
  ['practice', '/#/test'],
  ['credentials', '/#/certification'],
  ['blueprint lab', '/#/playground'],
  ['challenges', '/#/playground/challenges'],
  ['outage drills', '/#/playground/outages'],
  ['interview prep', '/#/interview'],
  ['interview field', '/#/interview/cybersecurity/cy-pki'],
  ['glossary', '/#/glossary'],
  ['learning path', '/#/path/System%20Design'],
  ['outage drill', '/#/playground/outage/cache-stampede'],
  ['lesson with data card', '/#/l/lora-fine-tuning/4'],
  ['studio', '/#/studio'],
  ['about', '/#/about'],
  ['static lesson page', '/lessons/tcp-handshake/'],
];

for (const theme of ['light', 'dark']) {
  for (const [name, url] of PAGES) {
    test(`${theme}: ${name} has no WCAG 2.2 AA violations`, async ({ page }) => {
      await page.goto('/');
      await page.evaluate((t) => localStorage.setItem('flowbook:prefs:v1', JSON.stringify({ theme: t })), theme);
      await page.goto(url);
      await page.reload();
      await page.waitForTimeout(600);
      if (name === 'lesson finish') await page.keyboard.press('ArrowRight');
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .exclude('.hero-svg') // decorative animation, described by its caption
        .analyze();
      const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n    ')}`);
      expect(summary, summary.join('\n')).toEqual([]);
    });
  }
}

test('every page has exactly one main landmark', async ({ page }) => {
  for (const route of ['#/', '#/l/cache-aside', '#/playground', '#/playground/challenges', '#/test', '#/certification', '#/studio', '#/about']) {
    await page.goto('/' + route);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('main, [role="main"]'), route).toHaveCount(1);
  }
});
