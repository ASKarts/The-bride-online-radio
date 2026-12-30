import { test, expect } from '@playwright/test';

const publicRoutes = ['/', '/about', '/announcements', '/community', '/events', '/giving', '/listen', '/login', '/more', '/prayer', '/schedule', '/sermons'];

test.beforeEach(async ({ page }) => {
  const oidcToken = process.env.VERCEL_OIDC_TOKEN;
  if (!oidcToken) return;
  const origin = new URL(process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000').origin;
  await page.route(`${origin}/**`, route => route.continue({
    headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token': oidcToken },
  }));
});

for (const route of publicRoutes) {
  test(`loads ${route} without a server error`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response).not.toBeNull();
    expect(response!.status()).toBeLessThan(500);
    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('body')).not.toContainText('Authentication Required');
  });

  test(`has no horizontal overflow on ${route}`, async ({ page }) => {
    await page.goto(route);
    const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  });
}

test('dark and light themes retain neutral page canvases', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('body').evaluate(node => getComputedStyle(node).backgroundColor)).toBe('rgb(9, 9, 9)');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.locator('body').evaluate(node => getComputedStyle(node).backgroundColor)).toBe('rgb(247, 247, 244)');
  await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
});

test('skip link moves keyboard users to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeInViewport();
});

test('editorial home has a clear listening action and no decorative WebGL canvas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.editorial-hero')).toBeVisible();
  await expect(page.getByRole('link', { name: /Listen to the radio/ })).toHaveAttribute('href', '/listen');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('.editorial-shortcuts a')).toHaveCount(4);
});

test('desktop navigation exposes the five primary destinations and dropdowns', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const nav = page.locator('.redesign-desktop-nav');
  for (const label of ['Home', 'Listen', 'Discover', 'Community', 'More']) await expect(nav.getByText(label, { exact: true })).toBeVisible();
  await nav.getByRole('button', { name: /Discover/ }).click();
  await expect(page.getByRole('link', { name: /Programme schedule/ })).toBeVisible();
});

test('mobile navigation stays visible and its drawer exposes secondary destinations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.redesign-bottom-nav')).toBeVisible();
  await expect(page.locator('.redesign-desktop-nav')).toBeHidden();
  await page.getByRole('button', { name: 'Open navigation drawer' }).click();
  const drawer = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('link', { name: /Announcements/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
});

test('keyboard navigation can open and close search with focus restored', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Search the site' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Search the app' });
  await expect(dialog).toBeVisible();
  const input = dialog.getByPlaceholder('Search sermons, pages, prayer...');
  await expect(input).toBeFocused();
  await input.fill('prayer');
  await expect(dialog.getByRole('link', { name: /Prayer requests/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('mobile and desktop layouts do not overflow', async ({ page }) => {
  for (const viewport of [{ width: 320, height: 740 }, { width: 360, height: 800 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
    expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width);
  }
});

test('unauthenticated admin access redirects to sign in', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/login/);
  expect(new URL(page.url()).searchParams.get('next')).toBe('/admin');
});
