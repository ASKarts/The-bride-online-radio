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

for (const route of publicRoutes) {
  test(`layout has no horizontal overflow on ${route}`, async ({ page }) => {
    await page.goto(route);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  });
}

test('page canvas renders black', async ({ page }) => {
  await page.goto('/');
  const canvas = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(canvas).toBe('rgb(0, 0, 0)');
});

test('light mode uses a pure white canvas and matching browser chrome', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const canvas = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(canvas).toBe('rgb(255, 255, 255)');
  const themeColor = await page.locator('meta[name="theme-color"]').getAttribute('content');
  expect(themeColor).toBe('#ffffff');
});

test('home page publishes Revelation 22:17 with its translation identified', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Revelation 22:17')).toBeVisible();
  await expect(page.getByText(/And the Spirit and the bride say, Come\./)).toBeVisible();
  await expect(page.getByText('King James Version')).toBeVisible();
});

test('shows and dismisses the branded app loading screen', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const loader = page.getByRole('status', { name: 'The Bride Online Radio loading' });
  await expect(loader).toBeVisible();
  await expect(loader).toBeHidden({ timeout: 5000 });
});


test('light theme persists on the live player and keeps its canvas white', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bride-theme'))).toBe('light');
  await page.goto('/listen');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.player-screen')).toBeVisible();
  const background = await page.locator('.player-screen').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(background).toBe('rgb(255, 255, 255)');
});

test('light theme uses its paired hero photography and neutral overlay', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const hero = page.locator('.home-hero');
  const background = await hero.evaluate(el => getComputedStyle(el).backgroundImage);
  expect(background).toContain('photo-1500530855697-b586d89ba3ee');
  const overlay = await hero.evaluate(el => getComputedStyle(el, '::before').backgroundImage);
  expect(overlay).not.toMatch(/violet|purple/i);
  const headingColor = await hero.locator('h1').evaluate(el => getComputedStyle(el).color);
  expect(headingColor).toBe('rgb(8, 8, 8)');
});


test('inner pages keep the monochrome canvas in both themes', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  let background = await page.locator('.br-inner-page').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(background).toBe('rgb(0, 0, 0)');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  background = await page.locator('.br-inner-page').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(background).toBe('rgb(255, 255, 255)');
});

test('login screen follows the active monochrome theme', async ({ page }) => {
  await page.goto('/login');
  const login = page.locator('.br-auth-page');
  expect(await login.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 0, 0)');
  await page.evaluate(() => localStorage.setItem('bride-theme', 'light'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await login.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)');
});

test('unauthenticated admin access is redirected to sign in', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/login\?next=\/admin/);
});
