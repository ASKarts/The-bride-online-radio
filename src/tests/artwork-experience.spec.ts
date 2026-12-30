import { expect, test } from '@playwright/test';

test.describe('artwork-led radio experience', () => {
  test('home presents the Listening Room composition rather than the legacy editorial hero', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('main')).toHaveAttribute('data-experience', 'listening-room');
    await expect(page.getByRole('heading', { name: /sound becomes stillness/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /enter the listening room/i })).toBeVisible();
    await expect(page.locator('.art-sound-sculpture')).toBeVisible();
    await expect(page.getByRole('heading', { name: /the frequency today/i })).toBeVisible();
  });

  test('navigation and audio remain reachable on a narrow screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('.redesign-bottom-nav')).toBeVisible();
    await expect(page.getByRole('link', { name: /enter the listening room/i })).toBeVisible();
    const target = await page.getByRole('link', { name: /enter the listening room/i }).boundingBox();
    expect(target?.height).toBeGreaterThanOrEqual(44);
  });
});

test('listening room retains all core radio controls', async ({ page }) => {
  await page.goto('/listen');
  await expect(page.locator('main[data-experience="listening-room-player"]')).toBeVisible();
  await expect(page.getByRole('heading', { name: /in his presence/i })).toBeVisible();
  await expect(page.getByRole('slider', { name: /volume/i })).toBeVisible();
  await expect(page.getByLabel(/sleep timer/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /share/i })).toBeVisible();
});
