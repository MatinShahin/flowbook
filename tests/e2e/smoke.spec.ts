import { test, expect } from '@playwright/test';
import { allLessons, trackErrors } from './helpers';

// Fast checks of each page. Also runs on a phone-sized screen (see playwright.config.ts).

test('home lists every lesson and search filters them', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page.locator('a.card')).toHaveCount(allLessons.length);
  await page.fill('.search', 'kafka');
  await expect(page.locator('a.card')).toHaveCount(allLessons.filter((l) => /kafka/i.test([l.title, l.summary, l.track, ...(l.tags ?? [])].join(' '))).length);
  await page.fill('.search', 'zzzz-no-such-thing');
  await expect(page.locator('.empty')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a lesson page renders and plays', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto(`/#/l/${allLessons[0].id}/1`);
    await page.locator('.lesson').waitFor();
  await expect(page.locator('.stage-svg')).toBeVisible();
  await page.click('.ctl.play');
  await expect(page.locator('.ctl.play')).toHaveAttribute('aria-label', /^Pause/);
  expect(errors).toEqual([]);
});

test('page does not scroll sideways', async ({ page }) => {
  for (const url of ['/', `/#/l/${allLessons[0].id}/2`, '/#/test', '/#/studio']) {
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(400); // let lazy pages, toasts and the scene bar settle
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, url).toBeLessThanOrEqual(1);
  }
});
