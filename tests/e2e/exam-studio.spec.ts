import { test, expect } from '@playwright/test';
import { allLessons, trackErrors } from './helpers';

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Matches an option button whose text is exactly "<n> <option>". */
const exactly = (option: string) => new RegExp(`^\\s*\\d\\s+${esc(option)}\\s*$`);

const answerOf = (question: string) => {
  for (const l of allLessons) for (const q of l.quiz ?? []) if (q.question === question) return q.options[q.answer];
  throw new Error(`question not found: ${question}`);
};

test.describe('Test yourself', () => {
  test('practice: answering everything correctly scores 100%', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/#/test');
    await page.getByRole('button', { name: '10 questions' }).click();
    await page.getByRole('button', { name: /Start 10-question practice/ }).click();
    for (let i = 0; i < 10; i++) {
      const question = (await page.locator('.exam-q h2').textContent())!;
      const right = answerOf(question);
      await page.locator('.exam-opts .opt').filter({ hasText: exactly(right) }).first().click();
      await expect(page.locator('.exam-feedback')).toContainText('Correct');
      await page.locator('.exam-q .btn.primary').click();
    }
    await expect(page.locator('.big-score')).toHaveText('100%');
    await expect(page.locator('.review li.ok')).toHaveCount(10);
    expect(errors).toEqual([]);
  });

  test('exam: wrong answers fail and can be practised again', async ({ page }) => {
    await page.goto('/#/test');
    await page.getByRole('button', { name: '10 questions' }).click();
    await page.getByRole('button', { name: /Exam/ }).click();
    await page.getByRole('button', { name: /Start 10-question exam/ }).click();
    await expect(page.locator('.exam-timer')).toContainText('s');
    for (let i = 0; i < 10; i++) {
      const question = (await page.locator('.exam-q h2').textContent())!;
      const right = answerOf(question);
      await page.locator('.exam-opts .opt').filter({ hasNotText: exactly(right) }).first().click();
      if (i < 9) await expect(page.locator('.exam-counter')).toHaveText(`Question ${i + 2} of 10`);
    }
    await expect(page.locator('.big-score')).toHaveText('0%');
    await expect(page.locator('.big-score')).toHaveClass(/fail/);
    await page.getByRole('button', { name: /Practise the 10 I missed/ }).click();
    await expect(page.locator('.exam-counter')).toHaveText('Question 1 of 10');
  });

  test('history shows previous attempts', async ({ page }) => {
    await page.goto('/#/test');
    await page.getByRole('button', { name: '10 questions' }).click();
    await page.getByRole('button', { name: /Start/ }).click();
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('1');
      await page.keyboard.press('Enter');
    }
    await expect(page.locator('.big-score')).toBeVisible();
    await page.getByRole('button', { name: 'Change settings' }).click();
    await expect(page.locator('.history li')).toHaveCount(1);
  });

  test('track filter limits questions', async ({ page }) => {
    const track = allLessons.find((l) => l.quiz?.length)!.track;
    await page.goto('/#/test');
    await page.getByRole('button', { name: 'All tracks' }).click(); // deselect all
    await expect(page.getByRole('button', { name: /Pick at least one track/ })).toBeDisabled();
    await page.getByRole('button', { name: new RegExp(`^${track.replace(/[()&]/g, '.')} \\(`) }).click();
    await page.getByRole('button', { name: /^All \(/ }).click();
    await page.getByRole('button', { name: /^Start/ }).click();
    await expect(page.locator('.exam-track')).toContainText(track);
  });
});

test.describe('Lesson Studio', () => {
  test('template is valid, and the draft plays', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/#/studio');
    await page.selectOption('.studio-select', '__template');
    await expect(page.locator('.studio-status')).toContainText('Valid');
    await expect(page.locator('.studio-preview svg .node')).toHaveCount(3);
    await page.getByRole('link', { name: /Play draft/ }).click();
    await expect(page.locator('.track-tag')).toContainText('Draft');
    await expect(page).toHaveURL(/#\/draft\/1$/);
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/#\/draft\/2$/);
    await page.getByRole('link', { name: /Back to Studio/ }).click();
    await expect(page.locator('.studio-editor')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('shows JSON syntax errors and rule errors', async ({ page }) => {
    await page.goto('/#/studio');
    await page.fill('.studio-editor', '{ "id": ');
    await expect(page.locator('.studio-status')).toContainText('JSON syntax error');
    await expect(page.getByRole('link', { name: /Play draft/ })).toHaveClass(/disabled/);

    await page.selectOption('.studio-select', '__template');
    const text = await page.inputValue('.studio-editor');
    const broken = JSON.parse(text);
    broken.steps[0].flows[0].to = 'nowhere';
    await page.fill('.studio-editor', JSON.stringify(broken, null, 2));
    await expect(page.locator('.studio-status')).toContainText('problem');
    await expect(page.locator('.studio-issues .error').first()).toContainText('unknown node "nowhere"');
  });

  test('loading a published lesson fills the editor', async ({ page }) => {
    const lesson = allLessons[0];
    await page.goto('/#/studio');
    await page.selectOption('.studio-select', lesson.id);
    await expect(page.locator('.studio-editor')).toHaveValue(new RegExp(`"id": "${lesson.id}"`));
    await expect(page.locator('.studio-preview svg .node')).toHaveCount(lesson.nodes.length);
  });

  test('draft survives a reload', async ({ page }) => {
    await page.goto('/#/studio');
    await page.selectOption('.studio-select', '__template');
    const text = (await page.inputValue('.studio-editor')).replace('My New Lesson', 'Persisted Title');
    await page.fill('.studio-editor', text);
    await page.waitForTimeout(400);
    await page.reload();
    await expect(page.locator('.studio-editor')).toHaveValue(/Persisted Title/);
  });
});
