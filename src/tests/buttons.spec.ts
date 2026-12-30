import { test, expect } from '@playwright/test';

const routes = ['/', '/about', '/announcements', '/community', '/events', '/giving', '/listen', '/login', '/more', '/phos', '/prayer', '/profile', '/schedule', '/sermons'];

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
  await expect(page.locator('.br-page-content main').first()).toBeVisible({ timeout: 5000 });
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
      expect(control.width, control.label).toBeGreaterThanOrEqual(44);
      expect(control.height, control.label).toBeGreaterThanOrEqual(44);
      expect(control.left, control.label).toBeGreaterThanOrEqual(-1);
      expect(control.right, control.label).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
      expect(control.color, control.label).not.toBe('rgba(0, 0, 0, 0)');
      if (control.label && !control.className.includes('radio-mini-open')) {
        expect(control.height, control.label).toBeGreaterThanOrEqual(44);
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


test('More page options navigate to the selected destination', async ({ page }) => {
  test.setTimeout(60_000);
  const destinations = [
    ['Programme schedule', '/schedule', '/schedule'],
    ['Ministry events', '/events', '/events'],
    ['News & announcements', '/announcements', '/announcements'],
    ['Community & testimonies', '/community', '/community'],
    ['Prayer request', '/prayer', '/prayer'],
    ['About the ministry', '/about', '/about'],
    ['Giving', '/giving', '/giving'],
    ['Your profile', '/profile', '/login'],
  ] as const;

  for (const [label, href, expectedPath] of destinations) {
    await waitForInteractiveShell(page, '/more');
    const option = page.getByRole('link', { name: new RegExp(label, 'i') }).first();
    await expect(option).toBeVisible();
    await expect(option).toHaveAttribute('href', href);
    await expect(option).toBeEnabled();
    await Promise.all([
      page.waitForURL(url => url.pathname === expectedPath, { waitUntil: 'domcontentloaded', timeout: 10000 }),
      option.click(),
    ]);
    await expect(page.locator('.br-app-shell')).toBeVisible();
    await expect(page.locator('.br-page-content main').first()).toBeVisible();
  }
});


test('icon and inline controls preserve 44px touch targets', async ({ page }) => {
  await waitForInteractiveShell(page, '/');
  const searchTrigger = page.getByRole('button', { name: 'Search the site' });
  const headerIconButtons = await page.locator('.br-app-shell .icon-action:visible').evaluateAll(nodes =>
    nodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { label: node.getAttribute('aria-label') || '', width: rect.width, height: rect.height };
    }),
  );
  expect(headerIconButtons.length).toBeGreaterThan(0);
  for (const control of headerIconButtons) {
    expect(control.width, control.label).toBeGreaterThanOrEqual(44);
    expect(control.height, control.label).toBeGreaterThanOrEqual(44);
  }

  await searchTrigger.click();
  const dialog = page.getByRole('dialog', { name: 'Search the app' });
  await expect(dialog).toBeVisible();
  const dialogButtons = await dialog.locator('button:visible').evaluateAll(nodes =>
    nodes.map(node => {
      const rect = node.getBoundingClientRect();
      return { label: node.getAttribute('aria-label') || '', width: rect.width, height: rect.height };
    }),
  );
  for (const control of dialogButtons) {
    expect(control.width, control.label).toBeGreaterThanOrEqual(44);
    expect(control.height, control.label).toBeGreaterThanOrEqual(44);
  }
});

test('search dialog traps keyboard focus and restores it on close', async ({ page }) => {
  await waitForInteractiveShell(page, '/');
  const trigger = page.getByRole('button', { name: 'Search the site' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Search the app' });
  const close = dialog.getByRole('button', { name: 'Close search' });
  await expect(dialog).toBeVisible();
  const lastResult = dialog.locator('.br-search-results a').last();
  await lastResult.focus();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('navigation drawer traps keyboard focus and restores it on close', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 1120, 'The mobile navigation drawer is replaced by desktop navigation at this width');
  await waitForInteractiveShell(page, '/');
  const trigger = page.getByRole('button', { name: 'Open navigation drawer' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  const close = dialog.getByRole('button', { name: 'Close menu' });
  const lastLink = dialog.getByRole('link').last();
  await expect(dialog).toBeVisible();
  await close.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(lastLink).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});


test('authentication tabs and password visibility controls are usable', async ({ page }) => {
  await waitForInteractiveShell(page, '/login');
  const tablist = page.getByRole('tablist', { name: 'Account access' });
  const tabs = tablist.getByRole('tab');
  await expect(tabs).toHaveCount(2);
  for (const tab of await tabs.all()) {
    const rect = await tab.boundingBox();
    expect(rect?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  const password = page.locator('input[autocomplete="current-password"]');
  await expect(password).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Hide password' }).click();
  await expect(password).toHaveAttribute('type', 'password');

  await tablist.getByRole('tab', { name: 'Create account' }).click();
  await expect(page.locator('input[autocomplete="name"]')).toBeVisible();
});

test('site search filters results, reports empty matches and clears', async ({ page }) => {
  await waitForInteractiveShell(page, '/');
  await page.getByRole('button', { name: 'Search the site' }).click();
  const dialog = page.getByRole('dialog', { name: 'Search the app' });
  const input = dialog.getByPlaceholder('Search sermons, pages, prayer...');
  await expect(input).toBeFocused();
  await input.fill('prayer');
  await expect(dialog.getByRole('link', { name: 'Prayer requests' })).toBeVisible();
  await input.fill('no-such-page');
  await expect(dialog.getByText('No matching pages. Try another search.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Clear search' }).click();
  await expect(dialog.getByRole('link', { name: 'Prayer requests' })).toBeVisible();
});

test('theme toggle persists the selected appearance', async ({ page }) => {
  await waitForInteractiveShell(page, '/');
  const root = page.locator('html');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect.poll(() => root.getAttribute('data-theme')).toBe('light');
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect.poll(() => root.getAttribute('data-theme')).toBe('dark');
});

test('capture home and listening layouts in both themes for visual review', async ({ page }, testInfo) => {
  await waitForInteractiveShell(page, '/');
  await page.screenshot({ path: testInfo.outputPath('home-dark.png'), fullPage: true });
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect.poll(() => page.locator('html').getAttribute('data-theme')).toBe('light');
  await page.screenshot({ path: testInfo.outputPath('home-light.png'), fullPage: true });
  await waitForInteractiveShell(page, '/listen');
  await page.screenshot({ path: testInfo.outputPath('listen-light.png'), fullPage: true });
});


test('live player mute, volume and sleep timer controls respond', async ({ page }) => {
  await waitForInteractiveShell(page, '/listen');
  const mute = page.getByRole('button', { name: /^(Mute|Unmute)$/ });
  const initialMuteLabel = await mute.getAttribute('aria-label');
  await mute.click();
  await expect(mute).toHaveAttribute('aria-label', initialMuteLabel === 'Mute' ? 'Unmute' : 'Mute');

  const volume = page.getByRole('slider', { name: 'Volume' });
  await volume.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowRight');
  await expect(volume).toHaveValue('0.05');

  const timer = page.getByRole('combobox', { name: 'Sleep timer' });
  await timer.selectOption('30');
  await expect(timer).toHaveValue('30');
  await timer.selectOption('');
  await expect(timer).toHaveValue('');
});
