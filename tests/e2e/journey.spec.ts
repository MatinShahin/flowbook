import { test, expect } from '@playwright/test';
import { allLessons } from './helpers';

test.describe('Journey: XP, badges and the daily challenge', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('watching scenes earns XP and the First spark badge', async ({ page }) => {
    await page.goto('/#/l/agent-loop/1');
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.toast.badge')).toContainText('First spark');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.goto('/');
    const xp = Number(await page.locator('.journey [data-xp]').getAttribute('data-xp'));
    expect(xp).toBeGreaterThanOrEqual(15);
    await expect(page.locator('.badges li[data-badge="spark"]')).toHaveClass(/got/);
    await expect(page.locator('.streak')).toContainText('1-day streak');
  });

  test('finishing a lesson and its quiz levels you up', async ({ page }) => {
    const l = allLessons.find((x) => x.id === 'agent-loop')!;
    await page.goto(`/#/l/${l.id}/${l.steps.length}`);
    await page.locator('.lesson').waitFor();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.finish')).toBeVisible();
    for (const [i, q] of (l.quiz ?? []).entries()) {
      await page.locator('.quiz').nth(i).locator('.opt').nth(q.answer).click();
    }
    await page.goto('/');
    await expect(page.locator('.badges li[data-badge="lesson1"]')).toHaveClass(/got/);
    const xp = Number(await page.locator('.journey [data-xp]').getAttribute('data-xp'));
    expect(xp).toBeGreaterThanOrEqual(55 + 10 * (l.quiz?.length ?? 0));
  });

  test('the daily challenge can be answered once a day', async ({ page }) => {
    const daily = page.locator('.daily');
    await expect(daily.locator('.daily-q')).not.toBeEmpty();
    await daily.locator('.opt').first().click();
    await expect(daily.locator('.daily-feedback')).toContainText(/Nailed it|Not this time/);
    await expect(daily.locator('.opt.correct')).toHaveCount(1);
    await page.reload();
    await expect(daily.locator('.opt').first()).toBeDisabled();
    await expect(daily.locator('.daily-feedback')).toContainText('Come back tomorrow');
  });
});

test('licence notices are linked from the footer', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('.site-footer');
  await expect(footer.getByRole('link', { name: 'Code MIT' })).toHaveAttribute('href', /LICENSE$/);
  await expect(footer.getByRole('link', { name: 'Lessons CC BY-NC-SA 4.0' })).toHaveAttribute('href', /LICENSE-CONTENT\.md$/);
  await expect(footer.getByRole('link', { name: /Notice/ })).toHaveAttribute('href', /NOTICE\.md$/);
});

test('prediction prompts pause the scene, check the answer and then play it', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('flowbook:prefs:v1', JSON.stringify({ predict: true })); });
  await page.goto('/#/l/cache-aside/1');
  await page.reload();
  await page.locator('.lesson').waitFor();
  const box = page.locator('.predict');
  for (let k = 0; k < 8 && !(await box.isVisible()); k++) await page.keyboard.press('ArrowRight');
  await expect(box).toBeVisible();
  await expect(box.locator('.opt')).toHaveCount(3);
  await page.keyboard.press('2');
  await expect(box.locator('.opt.correct')).toHaveCount(1);
  await expect(box.locator('.predict-feedback')).toContainText('It goes to');
  await box.getByRole('button', { name: /Watch it happen/ }).click();
  await expect(box).toBeHidden();
  // jumping straight to a scene never asks
  await page.locator('.stepper button[data-step="5"]').click();
  await expect(box).toBeHidden();
});
