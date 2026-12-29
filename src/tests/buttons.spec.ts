import { test, expect } from '@playwright/test';

const routes = ['/', '/listen', '/login', '/more'];

test.beforeEach(async ({ page }) => {
  const oidcToken = process.env.VERCEL_OIDC_TOKEN;
  if (!oidcToken) return;
  const origin = new URL(process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000').origin;
  await page.route(`${origin}/**`, route => route.continue({
    headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token': oidcToken },
  }));
});

for (const route of routes) {
  test(`buttons on ${route} have usable geometry and visible text`, async ({ page }) => {
    await page.goto(route);
    await expect(page.getByRole('heading', { name: /Application error/i })).toHaveCount(0);
    await expect(page.locator('.br-app-shell')).toBeVisible();
    await expect(page.getByRole('status', { name: 'The Bride Online Radio loading' })).toBeHidden({ timeout: 8000 }).catch(() => {});
    const controls = await page.locator('.br-app-shell button:visible').evaluateAll(nodes =>
      nodes.map(node => {
        const element = node as HTMLButtonElement;
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          label: (element.innerText || element.getAttribute('aria-label') || element.title || '').trim(),
          width: rect.width,
          height: rect.height,
          left: rect.left,
          right: rect.right,
          color: style.color,
          fontSize: parseFloat(style.fontSize),
          disabled: element.disabled,
          className: element.className.toString(),
        };
      }),
    );
    expect(controls.length, `Expected visible controls on ${route}`).toBeGreaterThan(0);
    for (const control of controls) {
      expect(control.width, control.label).toBeGreaterThanOrEqual(30);
      expect(control.height, control.label).toBeGreaterThanOrEqual(30);
      expect(control.left, control.label).toBeGreaterThanOrEqual(-1);
      expect(control.right, control.label).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
      expect(control.color, control.label).not.toBe('rgba(0, 0, 0, 0)');
      if (control.label && !control.className.includes('radio-mini-open')) {
        expect(control.height, control.label).toBeGreaterThanOrEqual(36);
        expect(control.fontSize, control.label).toBeGreaterThanOrEqual(9);
      }
    }
  });
}

test('button focus indicator is visible for keyboard navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Application error/i })).toHaveCount(0);
  await expect(page.locator('.br-app-shell')).toBeVisible();
  const first = page.locator('.br-app-shell button:visible').first();
  await first.focus();
  await expect(first).toBeFocused();
  const outline = await first.evaluate(node => getComputedStyle(node).outlineStyle);
  expect(outline).not.toBe('none');
});
