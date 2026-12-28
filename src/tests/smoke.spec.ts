import { test, expect } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000';
const deploymentOrigin = new URL(baseURL).origin;

test.beforeEach(async ({ page }) => {
  const oidcToken = process.env.VERCEL_OIDC_TOKEN;
  if (!oidcToken) return;

  // Scope the short-lived Vercel Trusted Sources token to this deployment origin only.
  await page.route(`${deploymentOrigin}/**`, route =>
    route.continue({
      headers: {
        ...route.request().headers(),
        'x-vercel-trusted-oidc-idp-token': oidcToken,
      },
    }),
  );
});

const publicRoutes = ['/', '/about', '/listen', '/login', '/more'];

for (const route of publicRoutes) {
  test(`loads ${route} without a server error`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response, `No document response for ${route}`).not.toBeNull();
    expect(response!.status(), `HTTP status for ${route}`).toBeLessThan(500);
    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('body')).not.toContainText('Authentication Required');
  });
}

test('layout has no horizontal overflow at the active viewport', async ({ page }) => {
  await page.goto('/');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

test('page canvas renders black', async ({ page }) => {
  await page.goto('/');
  const canvas = await page.locator('html').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(canvas).toBe('rgb(0, 0, 0)');
});
