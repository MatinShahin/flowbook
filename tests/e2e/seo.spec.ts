import { test, expect } from '@playwright/test';
import { allLessons } from './helpers';

test('every lesson has its own pre-rendered page with title, description, canonical and share image', async ({ request }) => {
  for (const l of allLessons) {
    const res = await request.get(`/lessons/${l.id}/`);
    expect(res.status(), l.id).toBe(200);
    const html = await res.text();
    expect(html).toContain(`<title>${l.title.replace(/&/g, '&amp;')} · `);
    expect(html).toMatch(/<meta name="description" content="[^"]{40,}"/);
    expect(html).toContain(`/lessons/${l.id}/" />`);
    expect(html).toMatch(/<meta property="og:image" content="[^"]+\/og\/[a-z0-9-]+\.jpg"/);
    expect(html).toContain('"@type":"LearningResource"');
    expect(html.match(/<li><h3>/g)?.length).toBe(l.steps.length);
  }
});

test('sitemap lists every lesson and robots points to it', async ({ request }) => {
  const map = await (await request.get('/sitemap.xml')).text();
  for (const l of allLessons) expect(map).toContain(`/lessons/${l.id}/</loc>`);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
});

test('a real lesson address opens the interactive player', async ({ page }) => {
  await page.goto('/lessons/cache-aside/');
  await expect(page.locator('.lesson .stage')).toBeVisible();
  const ok = await page.locator('.brand-mark').first().evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0);
  expect(ok).toBe(true);
});

test('About page', async ({ page }) => {
  await page.goto('/#/about');
  await expect(page.locator('.about-page h1')).toContainText('Why Flowbook exists');
  await expect(page.locator('.about-privacy').first()).toContainText('No accounts, no tracking');
});

test('every lesson shows further reading, an updated date and a report link', async ({ page }) => {
  await page.goto('/#/l/tls-13-handshake/2');
  await page.locator('.lesson').waitFor();
  const src = page.locator('.sources');
  await expect(src.locator('li a').first()).toHaveAttribute('href', /^https:\/\//);
  await expect(src).toContainText('Updated');
  await src.locator('.report-link').hover();
  await src.locator('.report-link').dispatchEvent('click');
  await expect(src.locator('.report-link')).toHaveAttribute('href', /issues\/new\?title=Correction/);
});

test('interview and glossary have real addresses that open the app page', async ({ page }) => {
  await page.goto('/interview/cybersecurity/');
  await expect(page.locator('.iv-q').first()).toBeVisible();
  await expect(page).toHaveTitle(/Cybersecurity interview questions/);
  await page.goto('/glossary/');
  await expect(page.locator('.gl-search')).toBeVisible();
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/interview/system-design/');
  expect(sitemap).toContain('/glossary/');
});
