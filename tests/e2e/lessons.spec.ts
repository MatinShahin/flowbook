import { test, expect } from '@playwright/test';
import { allLessons, trackErrors } from './helpers';

// Plays every scene of every lesson (and every mode of lessons that have modes),
// checking that the right scene is shown, messages animate, and nothing throws.
for (const lesson of allLessons) {
  const modes = lesson.modes?.map((m) => m.id) ?? [undefined];

  for (const [mi, mode] of modes.entries()) {
    test(`${lesson.id}${mode ? ` [${mode}]` : ''}: every scene plays`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(`/#/l/${lesson.id}/1`);
    await page.locator('.lesson').waitFor();
      await expect(page.locator('.lesson-heading h1')).toHaveText(lesson.title);
      if (mode && mi > 0) await page.click(`.mode[data-mode="${mode}"]`);

      for (const [i, step] of lesson.steps.entries()) {
        await page.click(`.stepper button[data-step="${i}"]`);
        const eff = { ...step, ...(mode ? step.variants?.[mode] ?? {} : {}) };
        await expect(page.locator('.panel .step-title')).toHaveText(eff.title);
        await expect(page.locator('.scene-count').first()).toHaveText(`Scene ${i + 1} of ${lesson.steps.length}`);
        if (eff.flows?.length) {
          await expect(page.locator('.packet').first()).toBeAttached();
        }
        expect(page.url()).toContain(`#/l/${lesson.id}/${i + 1}`);
      }

      // past the last scene: completion + quiz
      await page.keyboard.press('ArrowRight');
      await expect(page.locator('.finish')).toBeVisible();
      await expect(page.locator('.quiz')).toHaveCount(lesson.quiz?.length ?? 0);
      expect(errors).toEqual([]);
    });
  }
}

test('quiz marks right and wrong answers', async ({ page }) => {
  const lesson = allLessons.find((l) => l.quiz?.length)!;
  const q = lesson.quiz![0];
  await page.goto(`/#/l/${lesson.id}/${lesson.steps.length}`);
    await page.locator('.lesson').waitFor();
  await page.keyboard.press('ArrowRight');
  const wrong = q.answer === 0 ? 1 : 0;
  const first = page.locator('.quiz').first();
  await first.locator('.opt').nth(wrong).click();
  await expect(first.locator('.opt').nth(wrong)).toHaveClass(/wrong/);
  await expect(first.locator('.opt').nth(q.answer)).toHaveClass(/correct/);
  await expect(first.locator('.feedback')).toContainText('Not quite.');
});

test('progress is remembered on the home page', async ({ page }) => {
  const lesson = allLessons[0];
  await page.goto(`/#/l/${lesson.id}/${lesson.steps.length}`);
    await page.locator('.lesson').waitFor();
  await page.keyboard.press('ArrowRight'); // finish
  await page.goto('/#/');
  await expect(page.locator(`a.card[href^="#/l/${lesson.id}"] .done-tag`)).toBeVisible();
});

test('metric cards update as scenes change', async ({ page }) => {
  const lesson = allLessons.find((l) => l.metrics?.length && l.steps.filter((s) => s.metrics).length > 1)!;
  await page.goto(`/#/l/${lesson.id}/1`);
    await page.locator('.lesson').waitFor();
  const firstVal = await page.locator('.metric-val').first().textContent();
  const later = lesson.steps.findIndex((s, i) => i > 0 && s.metrics?.[lesson.metrics![0].id]);
  await page.click(`.stepper button[data-step="${later}"]`);
  await expect(page.locator('.metric-val').first()).not.toHaveText(firstVal ?? '');
});

test('modes switch the story', async ({ page }) => {
  const lesson = allLessons.find((l) => l.modes?.length)!;
  const i = lesson.steps.findIndex((s) => s.variants);
  const [m1, m2] = lesson.modes!;
  await page.goto(`/#/l/${lesson.id}/${i + 1}`);
    await page.locator('.lesson').waitFor();
  const before = await page.locator('.narration').textContent();
  await page.click(`.mode[data-mode="${m2.id}"]`);
  await expect(page.locator('.narration')).not.toHaveText(before ?? '');
  await page.click(`.mode[data-mode="${m1.id}"]`);
  await expect(page.locator('.narration')).toHaveText(before ?? '');
});

test('keyboard shortcuts move between scenes', async ({ page }) => {
  const lesson = allLessons[0];
  await page.goto(`/#/l/${lesson.id}/1`);
    await page.locator('.lesson').waitFor();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(new RegExp(`#/l/${lesson.id}/2$`));
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(new RegExp(`#/l/${lesson.id}/1$`));
  await page.keyboard.press('Escape');
  await expect(page.locator('.hero')).toBeVisible();
});
