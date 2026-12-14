import { test, expect } from '@playwright/test';
import { allLessons, trackErrors } from './helpers';

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const exactly = (option: string) => new RegExp(`^\\s*\\d\\s+${esc(option)}\\s*$`);
const answerOf = (question: string) => {
  for (const l of allLessons) for (const q of l.quiz ?? []) if (q.question === question) return q.options[q.answer];
  throw new Error(`question not found: ${question}`);
};

test.describe('Branding', () => {
  test('logo, favicon and developer credit are present', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.topbar .brand-logo img').first()).toBeVisible();
    const ok = await page.locator('.topbar .brand-logo img.logo-light').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0);
    expect(ok).toBe(true);
    await expect(page.locator('.presents')).toContainText('AI Innovators presents');
    await expect(page.locator('.site-footer')).toContainText('Developed by Matin Shahin');
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /favicon\.png$/);
    await page.goto(`/#/l/${allLessons[0].id}/1`);
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.lesson-header .brand-mark')).toBeVisible();
  });
});

test.describe('Figures', () => {
  test('nodes with icons are drawn as illustrated figures, plain nodes as boxes', async ({ page }) => {
    await page.goto('/#/l/agent-loop/1');
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.stage-svg .fig-node .fig-person, .stage-svg .fig-node .fig-group').first()).toBeAttached();
    await expect(page.locator('.stage-svg .fig-robot, .stage-svg .fig-chip').first()).toBeAttached();
    await page.goto('/#/l/bst-search/1');
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.stage-svg .fig-node')).toHaveCount(0);
    await expect(page.locator('.stage-svg .node rect.body').first()).toBeAttached();
  });

  test('story lessons use walking couriers', async ({ page }) => {
    await page.goto('/#/l/story-api-journey/2');
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.packet.carried .carrier').first()).toBeAttached();
  });

  test('stepper keeps every scene dot and stage line on one baseline', async ({ page }) => {
    for (const id of ['cache-aside', 'lora-fine-tuning', 'agent-loop', 'binary-search']) {
      await page.goto(`/#/l/${id}/1`);
    await page.locator('.lesson').waitFor();
      const dots = await page.$$eval('.step-dot', (els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().top)))]);
      const lines = await page.$$eval('.phase-name', (els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().bottom)))]);
      expect(dots, `${id} dots`).toHaveLength(1);
      expect(lines, `${id} stage lines`).toHaveLength(1);
    }
  });

  test('stepper shows each stage name once', async ({ page }) => {
    const l = allLessons.find((x) => x.id === 'agent-loop')!;
    await page.goto(`/#/l/${l.id}/1`);
    await page.locator('.lesson').waitFor();
    const names = await page.locator('.phase-name').allTextContents();
    expect(new Set(names).size).toBe(names.length);
    await expect(page.locator('.stepper button[data-step]')).toHaveCount(l.steps.length);
  });
});

test.describe('3D view', () => {
  test('toggles, rotates by dragging, and keeps animating', async ({ page }) => {
    const errors = trackErrors(page);
    const lesson = allLessons.find((l) => l.id === 'kafka-partitions')!;
    await page.goto(`/#/l/${lesson.id}/2`);
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.stage-svg')).not.toHaveClass(/iso/);
    await page.locator('.view-toggle').click();
    await expect(page.locator('.stage-svg')).toHaveClass(/iso/);
    await expect(page.locator('.stage-svg .node')).toHaveCount(lesson.nodes.length);
    const first = page.locator('.stage-svg .node').first();
    const before = await first.getAttribute('transform');
    const box = (await page.locator('.stage-svg').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    await expect.poll(() => page.locator('.stage-svg .node').first().getAttribute('transform')).not.toBe(before);
    await page.click('.stepper button[data-step="2"]');
    await expect(page.locator('.packet').first()).toBeAttached();
    await page.keyboard.press('3'); // back to 2D
    await expect(page.locator('.stage-svg')).not.toHaveClass(/iso/);
    expect(errors).toEqual([]);
  });

  test('the 3D preference is remembered', async ({ page }) => {
    await page.goto(`/#/l/${allLessons[0].id}/1`);
    await page.locator('.lesson').waitFor();
    await page.keyboard.press('3');
    await page.goto(`/#/l/${allLessons[1].id}/1`);
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.stage-svg')).toHaveClass(/iso/);
  });
});

test.describe('Sharing, embed, presenter', () => {
  test('embed route shows a minimal player with a link back', async ({ page }) => {
    const errors = trackErrors(page);
    const l = allLessons[0];
    await page.goto(`/#/embed/${l.id}/2`);
    await page.locator('.lesson').waitFor();
    await expect(page.locator('.lesson.embed')).toBeVisible();
    await expect(page.locator('.sidebar')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Open in Flowbook/ })).toHaveAttribute('href', `#/l/${l.id}/2`);
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(new RegExp(`#/embed/${l.id}/3$`));
    expect(errors).toEqual([]);
  });

  test('share menu offers link and embed code', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    const l = allLessons[0];
    await page.goto(`/#/l/${l.id}/2`);
    await page.locator('.lesson').waitFor();
    await page.click('.share-wrap .icon-btn');
    await expect(page.locator('.share-menu')).toBeVisible();
    await page.getByRole('button', { name: /Copy embed code/ }).click();
    await expect(page.locator('.share-msg')).not.toBeEmpty();
  });

  test('presenter mode hides the side panels and Escape leaves it', async ({ page }) => {
    await page.goto(`/#/l/${allLessons[0].id}/1`);
    await page.locator('.lesson').waitFor();
    await page.keyboard.press('f');
    await expect(page.locator('.lesson')).toHaveClass(/present/);
    await expect(page.locator('.panel')).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(page.locator('.lesson')).not.toHaveClass(/present/);
  });

  test('? opens the shortcuts dialog', async ({ page }) => {
    await page.goto(`/#/l/${allLessons[0].id}/1`);
    await page.locator('.lesson').waitFor();
    await page.keyboard.press('?');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

test.describe('Home extras', () => {
  test('scene search finds text inside narration and deep-links to the scene', async ({ page }) => {
    await page.goto('/');
    await page.fill('.search', 'idempotent');
    const hit = page.locator('.scene-hits a').first();
    await expect(hit).toBeVisible();
    const href = (await hit.getAttribute('href'))!;
    const [, id, n] = /#\/l\/([^/]+)\/(\d+)/.exec(href)!;
    const lesson = allLessons.find((l) => l.id === id)!;
    const st = lesson.steps[Number(n) - 1] as { title: string; narration: string; detail?: string };
    expect(`${st.title} ${st.narration} ${st.detail ?? ''}`.toLowerCase()).toContain('idempotent');
    await hit.click();
    await expect(page).toHaveURL(new RegExp(`#/l/${id}/${n}$`));
  });

  test('theme button cycles auto → light → dark', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await page.click('.theme-btn');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.click('.theme-btn');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.click('.theme-btn');
    await expect(html).not.toHaveAttribute('data-theme', /.+/);
  });

  test('continue card and resume button appear after studying', async ({ page }) => {
    const l = allLessons[3];
    await page.goto(`/#/l/${l.id}/2`);
    await page.locator('.lesson').waitFor();
    await page.goto('/');
    await expect(page.locator('.continue-card')).toContainText(l.title);
    await expect(page.locator('.continue-card .btn.primary')).toHaveAttribute('href', `#/l/${l.id}/2`);
    await expect(page.locator('.hero-actions .btn.primary')).toHaveAttribute('href', `#/l/${l.id}/2`);
  });

  test('hero scene animates and topic tiles filter the lessons', async ({ page }) => {
    const errors = trackErrors(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await expect(page.locator('.hero-svg .fig-node')).toHaveCount(7);
    const head = page.locator('.hero-svg .hero-comet .t0');
    const c1 = await head.getAttribute('cx');
    await expect.poll(() => head.getAttribute('cx'), { timeout: 8000 }).not.toBe(c1);
    await expect(page.locator('.hero-caption .live-text')).not.toBeEmpty();
    const tracks = [...new Set(allLessons.map((l) => l.track))];
    await expect(page.locator('.track-tile')).toHaveCount(tracks.length);
    await page.locator('.fchip', { hasText: 'Algorithms' }).click();
    await expect(page.locator('.all-lessons .track h2')).toHaveCount(1);
    await expect(page.locator('.all-lessons a.card')).toHaveCount(allLessons.filter((l) => l.track === 'Algorithms').length);
    await expect(page.locator('.filter-note a')).toHaveAttribute('href', '#/path/Algorithms');
    await page.locator('.track-tile[data-track="Algorithms"]').click();
    await expect(page).toHaveURL(/#\/path\/Algorithms$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Algorithms');
    await expect(page.locator('.pp-lesson')).toHaveCount(allLessons.filter((l) => l.track === 'Algorithms').length);
    await expect(page.locator('.pp-module').first()).toContainText('Module 1');
    await page.locator('.pp-lesson').first().click();
    await expect(page.locator('.lesson')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('#/track/<name> opens the home page filtered to that track', async ({ page }) => {
    await page.goto('/#/track/Stories');
    await expect(page.locator('.all-lessons a.card')).toHaveCount(allLessons.filter((l) => l.track === 'Stories').length);
  });
});

test('certificate: pass a 20-question exam and generate it', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = trackErrors(page);
  await page.goto('/#/test');
  await page.getByRole('button', { name: '20 questions' }).click();
  await page.getByRole('button', { name: /Exam/ }).click();
  await page.getByRole('button', { name: /Start 20-question exam/ }).click();
  for (let i = 0; i < 20; i++) {
    const question = (await page.locator('.exam-q h2').textContent())!;
    await page.locator('.exam-opts .opt').filter({ hasText: exactly(answerOf(question)) }).first().click();
    if (i < 19) await expect(page.locator('.exam-counter')).toHaveText(`Question ${i + 2} of 20`);
  }
  await expect(page.locator('.big-score')).toHaveText('100%');
  await page.fill('.cert-name', 'Ada Lovelace');
  await page.getByRole('button', { name: 'Create certificate' }).click();
  const cert = page.locator('.cert-svg');
  await expect(cert).toBeVisible();
  await expect(cert).toContainText('Ada Lovelace');
  await expect(cert).toContainText('Matin Shahin');
  await expect(cert).toContainText(/FB-[0-9A-Z]{7}/);
  await page.goto('/');
  await expect(page.locator('.continue-card')).toContainText('1 certificate');
  expect(errors).toEqual([]);
});

test('reset view is only active after zooming, and restores the starting view', async ({ page }) => {
  await page.goto('/#/l/cache-aside/2');
  const svg = page.locator('.svg-wrap > svg');
  const reset = page.getByRole('button', { name: /Reset zoom and position/ });
  const start = await svg.getAttribute('viewBox');
  await expect(reset).toBeDisabled();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(reset).toBeEnabled();
  expect(await svg.getAttribute('viewBox')).not.toBe(start);
  await reset.click();
  await expect(svg).toHaveAttribute('viewBox', start!);
  await expect(reset).toBeDisabled();
});

test('scenes can show a data card, named zones and a deeper explanation', async ({ page }) => {
  await page.goto('/#/l/lora-fine-tuning/4');
  await expect(page.locator('.scene-card')).toBeVisible();
  await expect(page.locator('.scene-card-title')).toContainText('4096');
  await expect(page.locator('.scene-card-row')).toHaveCount(2);
  await expect(page.locator('svg .zone .zone-label')).toHaveCount(2);
  await expect(page.locator('.narration-detail')).toContainText('131,000');
  await expect(page.locator('.callout.practice')).toContainText('On Azure');
  // the card disappears on a scene without one
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.scene-card')).toBeHidden();
});

test.describe('Interview prep, glossary and search', () => {
  test('hub lists every field and a field page opens answers with lessons and sources', async ({ page }) => {
    await page.goto('/#/interview');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Prepare for the interview');
    await expect(page.locator('[data-field]')).toHaveCount(19);
    await page.locator('[data-field="system-design"]').click();
    await expect(page.locator('.iv-q')).toHaveCount(18);
    await page.getByRole('button', { name: /Senior \(/ }).click();
    await expect(page.locator('.iv-q')).toHaveCount(5);
    const q = page.locator('.iv-q').first();
    await q.locator('summary').click();
    await expect(q.locator('.iv-covers li').first()).toBeVisible();
    await expect(q.locator('.iv-see a').first()).toHaveAttribute('href', /#\/l\//);
    await q.locator('[data-known]').click();
    await expect(page.locator('.iv-q.known')).toHaveCount(1);
    await expect(page.locator('a[href^="#/test/exam/System%20Design"]')).toBeVisible();
  });

  test('a mock interview scores the ticked checklist items', async ({ page }) => {
    await page.goto('/#/interview/devops/mock');
    await page.getByRole('button', { name: '3', exact: true }).click();
    await page.locator('[data-start]').click();
    for (let i = 0; i < 3; i++) {
      await expect(page.locator('.iv-timer')).toBeVisible();
      await page.locator('[data-reveal]').click();
      if (i === 0) await page.locator('.iv-check input').first().check();
      await page.locator('[data-next]').click();
    }
    await expect(page.locator('.iv-result h2')).toContainText('% of key points covered');
    await expect(page.locator('.iv-result-list li')).toHaveCount(3);
    await page.goto('/#/interview');
    await expect(page.locator('[data-field="devops"] .iv-best')).toBeVisible();
  });

  test('glossary searches, links to lessons and opens a single term', async ({ page }) => {
    await page.goto('/#/glossary');
    const total = await page.locator('.gl-card').count();
    expect(total).toBeGreaterThan(200);
    await page.fill('.gl-search', 'stampede');
    await expect(page.locator('.gl-card h3')).toHaveText(['Cache stampede']);
    await expect(page.locator('.gl-see').first()).toHaveAttribute('href', '#/l/cache-stampede-invalidation/1');
    await page.goto('/#/glossary/raft');
    await expect(page.locator('.gl-card.focus h3')).toHaveText('Raft');
  });

  test('Ctrl+K searches lessons, terms and questions and opens the choice', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    await expect(page.locator('.pal')).toBeVisible();
    await page.keyboard.type('raft');
    await expect(page.locator('.pal-kind.k-term').first()).toBeVisible();
    await expect(page.locator('.pal-kind.k-lesson').first()).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('.pal')).toHaveCount(0);
    await expect(page).toHaveURL(/#\/(l|glossary)\//);
    await page.locator('.search-btn').click();
    await expect(page.locator('.pal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.pal')).toHaveCount(0);
  });
});
