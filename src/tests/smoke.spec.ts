import { test, expect } from '@playwright/test';

const publicRoutes = ['/', '/about', '/listen', '/login', '/more'];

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
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
  });
}

test('dark mode retains the black canvas', async ({ page }) => {
  await page.goto('/');
  const canvas = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(canvas).toBe('rgb(0, 0, 0)');
});

test('light mode uses a white canvas and matching browser chrome', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)');
  expect(await page.locator('meta[name="theme-color"]').getAttribute('content')).toBe('#ffffff');
});

test('light mode has no black structural canvases', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('bride-theme', 'light'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const selectors = 'body, .br-app-shell, .br-page-content, .home-redesign, .quick-actions, .home-section, .daily-verse, .founder-banner, .home-bottom-cards';
  const backgrounds = await page.locator(selectors).evaluateAll(nodes => nodes.map(node => getComputedStyle(node).backgroundColor));
  expect(backgrounds.every(value => value !== 'rgb(0, 0, 0)')).toBeTruthy();
});

test('homepage displays Revelation 22:16 in the King James Version', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Revelation 22:16')).toBeVisible();
  await expect(page.getByText(/I Jesus have sent mine angel to testify unto you these things in the churches./)).toBeVisible();
  await expect(page.getByText('King James Version')).toBeVisible();
});

test('branded loading screen appears and dismisses', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const loader = page.getByRole('status', { name: 'The Bride Online Radio loading' });
  await expect(loader).toBeVisible();
  await expect(loader).toBeHidden({ timeout: 5000 });
});

test('light theme persists on the live player', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('bride-theme'))).toBe('light');
  await page.goto('/listen', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('.player-screen')).toBeVisible();
  expect(await page.locator('.player-screen').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)');
});

test('light theme uses its paired homepage photography', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  const hero = page.locator('.home-hero');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await hero.evaluate(el => getComputedStyle(el).backgroundImage)).toContain('photo-1507692049790-de58290a4334');
  expect(await hero.locator('h1').evaluate(el => getComputedStyle(el).color)).not.toBe('rgb(255, 255, 255)');
});

test('inner pages use monochrome canvases in both themes', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  expect(await page.locator('.br-inner-page').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 0, 0)');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.locator('.br-inner-page').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)');
});

test('login screen follows the active theme', async ({ page }) => {
  await page.goto('/login');
  const login = page.locator('.br-auth-page');
  expect(await login.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 0, 0)');
  await page.evaluate(() => localStorage.setItem('bride-theme', 'light'));
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await login.evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)');
});

test('unauthenticated admin access redirects to sign in', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/login/);
  expect(new URL(page.url()).searchParams.get('next')).toBe('/admin');
});

test('desktop navigation is positioned at the top below the header', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const nav = page.locator('.redesign-desktop-nav');
  const header = page.locator('.redesign-header');
  const navBox = await nav.boundingBox();
  const headerBox = await header.boundingBox();
  expect(navBox).not.toBeNull();
  expect(headerBox).not.toBeNull();
  expect(navBox!.y).toBeGreaterThanOrEqual(headerBox!.y);
  expect(navBox!.y + navBox!.height).toBeLessThanOrEqual(headerBox!.y + headerBox!.height);
  expect(await nav.evaluate(el => getComputedStyle(el).display)).toBe('flex');
  await expect(page.locator('.redesign-bottom-nav')).toBeHidden();
});

test('More menu items are stacked one per row', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/more');
  const cards = page.locator('.br-more-card');
  await expect(cards.first()).toBeVisible();
  const boxes = await cards.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().y));
  for (let index = 1; index < boxes.length; index++) {
    expect(boxes[index]!).toBeGreaterThan(boxes[index - 1]!);
  }
});

test('desktop homepage hero spans the viewport and images use cover sizing', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  const hero = page.locator('.home-hero');
  const box = await hero.boundingBox();
  expect(box).not.toBeNull();
  expect(Math.abs(box!.width - 1920)).toBeLessThanOrEqual(2);
  expect(box!.height).toBeGreaterThan(800);
  expect(await hero.evaluate(el => getComputedStyle(el).backgroundSize)).toContain('cover');
  const imageFits = await page.locator('img').evaluateAll(nodes => nodes.map(el => getComputedStyle(el).objectFit));
  expect(imageFits.every(fit => fit === 'cover')).toBeTruthy();
});

test('mobile navigation replaces desktop navigation and stays within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const mobileNav = page.locator('.redesign-bottom-nav');
  await expect(mobileNav).toBeVisible();
  await expect(page.locator('.redesign-desktop-nav')).toBeHidden();
  const bounds = await mobileNav.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
  await expect(page.getByRole('button', { name: 'Open navigation drawer' })).toBeVisible();
});

test('mobile navigation drawer opens, navigates, and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 5000 });
  await page.getByRole('button', { name: 'Open navigation drawer' }).click();
  const drawer = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('link', { name: /Programme schedule/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await page.getByRole('button', { name: 'Open navigation drawer' }).click();
  await drawer.getByRole('link', { name: /Programme schedule/ }).click();
  await expect(page).toHaveURL(/\/schedule$/);
});

test('shortcut routes retain the parent navigation active state', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/announcements');
  await expect(page.locator('.redesign-bottom-nav a[href="/"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.redesign-bottom-nav a[href="/listen"]')).not.toHaveAttribute('aria-current', 'page');
});
