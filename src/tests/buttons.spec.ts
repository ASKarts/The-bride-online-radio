import { test, expect } from '@playwright/test';

const routes = ['/', '/about', '/announcements', '/community', '/events', '/giving', '/listen', '/login', '/more', '/phos', '/prayer', '/profile', '/schedule', '/sermons', '/admin', '/admin/content'];

test.describe.configure({ timeout: 15_000, retries: 0 });

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => console.error(`[browser pageerror] ${error.stack || error.message}`));
  page.on('console', message => {
    if (message.type() === 'error') console.error(`[browser console] ${message.text()}`);
  });
  const oidcToken = process.env.VERCEL_OIDC_TOKEN;
  if (!oidcToken) return;
  const origin = new URL(process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3000').origin;
  await page.route(`${origin}/**`, route => route.continue({
    headers: { ...route.request().headers(), 'x-vercel-trusted-oidc-idp-token': oidcToken },
  }));
});

async function waitForInteractiveShell(page: import('@playwright/test').Page, route: string) {
  await page.goto(route, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Application error/i })).toHaveCount(0);
  await expect(page.locator('.br-app-shell')).toBeVisible();
  await expect(page.locator('.br-boot-screen')).toBeHidden({ timeout: 5000 });
  const primaryControl = route === '/login'
    ? page.locator('.br-app-shell .br-auth-submit')
    : page.getByRole('button', { name: 'Search the site' });
  await expect(primaryControl).toBeVisible({ timeout: 5000 });
}

for (const route of routes) {
  test(`buttons on ${route} have usable geometry and visible text`, async ({ page }) => {
    await waitForInteractiveShell(page, route);
    const controls = await page.locator('.br-app-shell button').evaluateAll(nodes =>
      nodes.flatMap(node => {
        const element = node as HTMLButtonElement;
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        const visible = rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
        if (!visible) return [];
        return [{
          label: (element.innerText || element.getAttribute('aria-label') || element.title || '').trim(),
          width: rect.width,
          height: rect.height,
          left: rect.left,
          right: rect.right,
          color: style.color,
          fontSize: parseFloat(style.fontSize),
          className: element.className.toString(),
        }];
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
  await waitForInteractiveShell(page, '/');
  const searchButton = page.getByRole('button', { name: 'Search the site' });
  for (let index = 0; index < 16; index++) {
    await page.keyboard.press('Tab');
    if (await searchButton.evaluate(node => node === document.activeElement)) break;
  }
  await expect(searchButton).toBeFocused();
  const focusStyle = await searchButton.evaluate(node => ({
    outlineStyle: getComputedStyle(node).outlineStyle,
    outlineWidth: getComputedStyle(node).outlineWidth,
    boxShadow: getComputedStyle(node).boxShadow,
  }));
  expect(focusStyle.outlineStyle).not.toBe('none');
  expect(focusStyle.outlineWidth).not.toBe('0px');
});


test('More page options open their own destinations', async ({ page }) => {
  const destinations = [
    ['Programme schedule', '/schedule'],
    ['Ministry events', '/events'],
    ['News & announcements', '/announcements'],
    ['Community & testimonies', '/community'],
    ['Prayer request', '/prayer'],
    ['About the ministry', '/about'],
    ['Giving', '/giving'],
    ['Your profile', '/login?next=/profile'],
  ] as const;

  for (const [label, destination] of destinations) {
    await page.goto('/more', { waitUntil: 'domcontentloaded' });
    const option = page.getByRole('link', { name: new RegExp(label, 'i') }).first();
    await expect(option).toBeVisible();
    await expect(option).toHaveAttribute('href', destination.startsWith('/login') ? '/profile' : destination);
    await option.click();
    await expect(page).toHaveURL(new RegExp(destination.replace(/[.*+?^${}()|[\\]\\]/g, '\\\\$&')));
    await expect(page.locator('.br-app-shell')).toBeVisible();
  }
});
