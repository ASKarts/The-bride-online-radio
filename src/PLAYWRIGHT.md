# Playwright browser testing

Playwright is installed as a project development dependency. The test suite runs in Chromium at desktop, phone, tablet, and 1080p TV viewport sizes. It checks the public routes, horizontal overflow, light/dark canvas behavior, the theme-paired hero, the live-player canvas, the Revelation 22:17 citation, and the branded loading screen.

## First-time setup

```bash
cd src
npm install
npx playwright install chromium
npm run test:e2e
```

The test command starts the local Next.js development server automatically.

## Test a Vercel preview

Link this checkout to the existing Vercel project if it is not already linked:

```bash
npx vercel link
```

Then run the tests through Vercel's local environment runner. This supplies the short-lived `VERCEL_OIDC_TOKEN` used to access a protected Preview deployment. The test config attaches it only to requests sent to the selected deployment origin.

```bash
PLAYWRIGHT_BASE_URL=https://YOUR-PREVIEW-URL npx vercel env run -- npx playwright test
```

Do not paste the OIDC token into source files, test configuration, or committed environment files. Do not disable Vercel Deployment Protection to make browser tests pass.

## Useful commands

- `npm run test:e2e` — run all browser smoke tests.
- `npm run test:e2e:ui` — open Playwright's interactive test UI.
- `npm run test:e2e:report` — open the HTML report from the last run.
- `npx playwright test --project=chromium-mobile` — test phone layout only.
- `npx playwright test --project=chromium-tablet` — test tablet layout only.
- `npx playwright test --project=chromium-tv` — test 1080p TV layout only.
