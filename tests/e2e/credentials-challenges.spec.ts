import { test, expect } from '@playwright/test';

const seedCert = async (page: import('@playwright/test').Page) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem('flowbook:certs:v1', JSON.stringify([{ name: 'Ada Lovelace', score: 34, total: 40, tracks: ['System Design', 'DevOps'], at: 1796900000000, id: '' }]));
  });
};

test.describe('Shareable credentials', () => {
  test('LinkedIn link carries the name, issuer, ID and verify URL', async ({ page }) => {
    await seedCert(page);
    await page.goto('/#/certification');
    await page.reload();
    const href = (await page.locator('[data-share="linkedin-add"]').first().getAttribute('href'))!;
    const u = new URL(href);
    expect(u.hostname).toBe('www.linkedin.com');
    expect(u.searchParams.get('startTask')).toBe('CERTIFICATION_NAME');
    expect(u.searchParams.get('name')).toBe('Flowbook Systems Navigator');
    expect(u.searchParams.get('organizationName')).toContain('Flowbook');
    expect(u.searchParams.get('certId')).toMatch(/^FB-/);
    expect(u.searchParams.get('certUrl')).toContain('#/verify/');
  });

  test('verify page shows the credential honestly and rejects broken links', async ({ page }) => {
    await seedCert(page);
    await page.goto('/#/certification');
    await page.reload();
    await page.locator('.my-cert a', { hasText: 'View' }).click();
    await expect(page.locator('.verify-badge')).toContainText('Meets the certificate rules');
    await expect(page.locator('.verify-note')).toContainText('cannot confirm who took the exam');
    // the shared link always uses the site's home address
    expect(page.url()).toMatch(/^http:\/\/localhost:\d+\/#\/verify\//);
    await expect(page.locator('.verify-page h1')).toContainText('Systems Navigator');
    await expect(page.locator('.verify-frame svg .cert-qr')).toBeAttached();
    await page.goto('/#/verify/not-a-real-credential');
    await expect(page.locator('.verify-badge')).toContainText('Not a valid credential');
  });

  test('share card downloads as a PNG', async ({ page }) => {
    await seedCert(page);
    await page.goto('/#/certification');
    await page.reload();
    const dl = page.waitForEvent('download');
    await page.locator('[data-share="card"]').first().click();
    expect((await dl).suggestedFilename()).toMatch(/^flowbook-credential-FB-.+\.png$/);
  });
});

test.describe('Interview challenges', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('list shows every challenge with stars', async ({ page }) => {
    await page.goto('/#/playground/challenges');
    await expect(page.locator('.ch-card')).toHaveCount(8);
    await expect(page.locator('.lab-tabs .tab-count')).toHaveText('0/8');
  });

  test('solving the warm-up ticks requirements live and earns stars and a badge', async ({ page }) => {
    await page.goto('/#/playground/challenge/blog-launch');
    await expect(page.locator('.reqs li.ok')).toHaveCount(0);
    for (const t of ['lb', 'api', 'sql']) await page.locator(`.pg-part[data-part="${t}"]`).click();
    await page.getByRole('button', { name: /Connect/ }).click();
    const n = (id: string) => page.locator(`.pg-node[data-node="${id}"]`);
    await n('user').click(); await n('lb1').click();
    await expect(page.locator('.reqs li[data-req="0"]')).toHaveClass(/ok/);
    await n('lb1').click(); await n('api1').click();
    await n('api1').click(); await n('sql1').click();
    await page.keyboard.press('Escape');
    await n('api1').click();
    await page.getByRole('button', { name: 'More replicas' }).click();
    await expect(page.locator('.reqs li.ok')).toHaveCount(4);
    await page.locator('[data-submit]').click();
    await expect(page.locator('.brief-result')).toContainText('Solved');
    await expect(page.locator('.toast.badge')).toContainText('Problem solver');
    await page.goto('/#/playground/challenges');
    await expect(page.locator('.lab-tabs .tab-count')).toHaveText('1/8');
    // the free sketch is untouched by challenge work
    await page.goto('/#/playground');
    await expect(page.locator('.pg-node')).toHaveCount(6);
  });

  test('hints open on demand', async ({ page }) => {
    await page.goto('/#/playground/challenge/url-shortener');
    await page.locator('.reqs li').first().locator('.hint-btn').click();
    await expect(page.locator('.req-hint').first()).toContainText('Cache');
  });
});
