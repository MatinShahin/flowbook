import { test, expect } from '@playwright/test';
import { allLessons, trackErrors } from './helpers';

test.describe('Learning paths and modules', () => {
  test('sidebar groups lessons into numbered modules and opens the current one', async ({ page }) => {
    await page.goto('/#/l/lora-fine-tuning/1');
    await page.locator('.lesson').waitFor();
    const side = page.locator('.sidebar');
    await side.waitFor();
    if (!(await side.isVisible())) await page.locator('.side-toggle').click();
    const mod = page.locator('.side-module.open');
    await expect(mod).toHaveCount(1);
    await expect(mod.locator('.mod-num')).toHaveText('01');
    await expect(mod.locator('.side-lesson.current')).toContainText('LoRA');
    await page.locator('.side-module-head', { hasText: 'Serving at scale' }).click();
    await expect(page.locator('.side-module.open')).toHaveCount(2);
  });

  test('lesson header shows a breadcrumb with the module position', async ({ page }) => {
    await page.goto('/#/l/cache-aside/1');
    await page.locator('.lesson').waitFor();
    const crumbs = page.locator('.crumbs');
    await expect(crumbs).toContainText('System Design');
    await expect(crumbs).toContainText(/Scaling reads · lesson \d+ of \d+/);
    await crumbs.getByRole('link', { name: 'System Design' }).click();
    await expect(page).toHaveURL(/#\/track\/System%20Design/);
  });

  test('home path cards show blurbs and module counts; Beyond the lessons links work', async ({ page }) => {
    await page.goto('/');
    const tile = page.locator('.track-tile[data-track="System Design"]');
    await expect(tile.locator('.tile-blurb')).not.toBeEmpty();
    await expect(tile.locator('.tile-meta')).toContainText(/\d+ modules · \d+ lessons/);
    await expect(page.locator('.module-head').first()).toBeAttached();
    await expect(page.locator('.explore-card')).toHaveCount(5);
    await page.locator('.explore-card[href="#/playground"]').click();
    await expect(page.locator('.pg-canvas')).toBeVisible();
  });

  test('every lesson belongs to exactly one module', async ({ page }) => {
    await page.goto('/#/l/agent-loop/1');
    await page.locator('.lesson').waitFor();
    const side = page.locator('.sidebar');
    if (!(await side.isVisible())) await page.locator('.side-toggle').click();
    await page.locator('.side-search').fill('a'); // search opens every path and module
    const count = await page.locator('.side-lesson').count();
    const withA = allLessons.filter((l) => [l.title, l.summary, ...(l.tags ?? [])].join(' ').toLowerCase().includes('a')).length;
    expect(count).toBe(withA);
  });
});

test.describe('Lesson panel and controls', () => {
  test('explain panel shows what changed, up next, and takeaways on the last scene', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/#/l/lora-fine-tuning/3');
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.changes li').first()).toBeVisible();
    await expect(page.locator('.up-next')).toContainText('Coming up');
    const last = allLessons.find((l) => l.id === 'lora-fine-tuning')!.steps.length;
    await page.goto(`/#/l/lora-fine-tuning/${last}`);
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.takeaways li').first()).toBeVisible();
    await expect(page.locator('.up-next')).toContainText('Next lesson');
    expect(errors).toEqual([]);
  });

  test('watch-out scenes use the amber callout', async ({ page }) => {
    const l = allLessons.find((x) => x.steps.some((s) => s.phase === 'watch-out' && s.keyIdea))!;
    const i = l.steps.findIndex((s) => s.phase === 'watch-out' && s.keyIdea);
    await page.goto(`/#/l/${l.id}/${i + 1}`);
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.key-idea.is-warn')).toContainText('Pitfall');
  });

  test('captions toggle, replay and guided mode', async ({ page }) => {
    await page.goto('/#/l/agent-loop/2');
    await page.locator('.lesson').waitFor();
    const cc = page.locator('.ctl.cc');
    await expect(cc).toHaveAttribute('aria-pressed', 'true');
    await cc.click();
    await expect(cc).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.caption')).toBeHidden();
    await page.locator('.ctl.replay').click();
    await expect(page).toHaveURL(/agent-loop\/2$/);
    const guided = page.locator('.guided-switch');
    await guided.click();
    await expect(guided).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.ctl.play')).toHaveAttribute('aria-label', /^Pause/);
    await page.keyboard.press('g');
    await expect(guided).toHaveAttribute('aria-checked', 'false');
  });
});

test.describe('Make it yours panel', () => {
  test('palette, font, text size and diagram style apply and persist', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('c');
    const panel = page.locator('.cz-panel');
    await expect(panel).toBeVisible();
    await panel.locator('[data-palette="sunset"]').click();
    await panel.locator('[data-font="serif"]').click();
    await panel.locator('[data-size="l"]').click();
    await panel.locator('[data-style="iso"]').click();
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-palette', 'sunset');
    await expect(html).toHaveAttribute('data-size', 'l');
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await page.goto('/#/l/agent-loop/1');
    await page.locator('.lesson').waitFor();
    await expect(html).toHaveAttribute('data-palette', 'sunset');
    await expect(page.locator('.stage-svg')).toHaveClass(/iso/);
    const font = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--font'));
    expect(font).toContain('Source Serif');
  });
});

test.describe('Credentials', () => {
  test('shows an exam card per path and starts a track exam directly', async ({ page }) => {
    await page.goto('/#/certification');
    await expect(page.locator('.cert-card[data-cert="all"]')).toBeVisible();
    const pathsWithQuiz = new Set(allLessons.filter((l) => l.quiz?.length).map((l) => l.track));
    await expect(page.locator('.cert-grid:not(.featured-row) .cert-card')).toHaveCount(pathsWithQuiz.size);
    await page.locator('.cert-card[data-cert="Algorithms"]').getByRole('link', { name: /Practice/ }).click();
    await expect(page).toHaveURL(/#\/test\/practice\/Algorithms\/10/);
    await expect(page.locator('.exam-card.running')).toBeVisible();
    await expect(page.locator('.exam-counter')).toContainText(/of 10/);
  });
});

test.describe('Blueprint Lab', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#/playground');
    await page.evaluate(() => localStorage.removeItem('flowbook:playground:v1'));
    await page.reload();
  });

  test('loads a template, reviews it and simulates a request', async ({ page }) => {
    const errors = trackErrors(page);
    await expect(page.locator('.pg-node')).toHaveCount(6);
    await expect(page.locator('.rv.warn')).toContainText('Single point of failure');
    await page.getByRole('button', { name: /Simulate request/ }).click();
    await expect(page.locator('.pg-status')).toContainText(/Simulating|Round trip/);
    await page.locator('.pg-template').selectOption('rag');
    await expect(page.locator('.pg-node')).toHaveCount(7);
    expect(errors).toEqual([]);
  });

  test('every part, label and halo stays inside the canvas in every template', async ({ page }) => {
    for (const tpl of ['web', 'rag', 'events']) {
      await page.locator('.pg-template').selectOption(tpl);
      const box = (await page.locator('.pg-canvas').boundingBox())!;
      const nodes = await page.locator('.pg-node').all();
      for (const n of nodes) {
        const b = (await n.boundingBox())!;
        expect(b.y, `${tpl} top`).toBeGreaterThanOrEqual(box.y);
        expect(b.y + b.height, `${tpl} bottom`).toBeLessThanOrEqual(box.y + box.height);
        expect(b.x, `${tpl} left`).toBeGreaterThanOrEqual(box.x);
        expect(b.x + b.width, `${tpl} right`).toBeLessThanOrEqual(box.x + box.width);
      }
    }
  });

  test('availability never rounds up past the target', async ({ page }) => {
    await page.locator('.pg-template').selectOption('events');
    await expect(page.locator('.pg-stats .metric').nth(2)).toContainText('99.899%');
  });

  test('add parts, connect them, edit replicas and fix a review finding', async ({ page }) => {
    await page.locator('.pg-template').selectOption('blank');
    await expect(page.locator('.pg-node')).toHaveCount(0);
    await page.locator('.pg-part[data-part="user"]').click();
    await page.locator('.pg-part[data-part="api"]').click();
    await page.locator('.pg-part[data-part="sql"]').click();
    await expect(page.locator('.pg-node')).toHaveCount(3);
    await page.getByRole('button', { name: /Connect/ }).click();
    const node = (id: string) => page.locator(`.pg-node[data-node="${id}"]`);
    await node('user1').click();
    await node('api1').click();
    await node('api1').click();
    await node('sql1').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('.pg-edge')).toHaveCount(2);
    await expect(page.locator('.pg-review')).toContainText('Single point of failure');
    await node('sql1').click();
    await page.getByRole('button', { name: 'More replicas' }).click();
    await node('api1').click();
    await page.getByRole('button', { name: 'More replicas' }).click();
    await expect(page.locator('.pg-review')).not.toContainText('Single point of failure');
    // persists across reloads
    await page.reload();
    await expect(page.locator('.pg-edge')).toHaveCount(2);
  });

  test("turns the design into a valid Studio lesson", async ({ page }) => {
    await page.getByRole('button', { name: /Make it a lesson/ }).click();
    await expect(page).toHaveURL(/#\/studio/);
    await expect(page.locator('.studio')).toBeVisible();
    const draft = await page.evaluate(() => JSON.parse(localStorage.getItem('flowbook:draft:v1') ?? 'null'));
    expect(draft.track).toBe('Blueprint Lab');
    expect(draft.steps.length).toBeGreaterThanOrEqual(3);
    for (const tpl of ['web', 'rag', 'events']) {
      await page.goto('/#/playground');
      await page.locator('.pg-template').selectOption(tpl);
      await page.getByRole('button', { name: /Make it a lesson/ }).click();
      await expect(page.locator('.studio-status')).toHaveClass(/good/);
    }
  });

  test('sends the design to the Studio even if the Studio was opened earlier', async ({ page }) => {
    await page.goto('/#/studio');
    await expect(page.locator('.studio textarea')).toBeVisible();
    await page.goto('/#/playground');
    await page.locator('.pg-template').selectOption('rag');
    await page.getByRole('button', { name: /Make it a lesson/ }).click();
    await expect(page).toHaveURL(/#\/studio/);
    await expect(page.locator('.studio textarea')).toHaveValue(/"track": "Blueprint Lab"/);
  });
});
