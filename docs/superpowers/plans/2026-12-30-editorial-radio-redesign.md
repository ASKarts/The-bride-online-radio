# Editorial Radio Redesign Implementation Plan

> **For agentic workers:** Implement task-by-task and review the complete branch before release. Steps use checkbox syntax for tracking.

**Goal:** Replace the existing layered UI and navigation with a coherent, editorial, listening-first experience without replacing working services.

**Architecture:** Keep the Next.js App Router and existing React/Supabase providers. Rebuild the shared shell and page composition around a small token system, then migrate route layouts incrementally while preserving URLs and data contracts.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS, Supabase, Playwright.

**Spec:** docs/superpowers/specs/2026-12-30-editorial-radio-redesign-design.md

## Global Constraints
- Preserve authentication, Supabase, broadcast API, RadioProvider, route handlers, and admin permissions.
- Do not add Bible integration.
- Keep existing public URLs valid.
- Use a monochrome neutral palette; no purple/violet or gold/champagne.
- Keep playback available immediately and respect reduced motion.
- Do not promote to production without explicit approval.

## Review Focus
- Mobile navigation must expose core destinations without clipping or obscuring playback.
- Off-air and failed-stream states must remain understandable and actionable.
- Signed-in and signed-out account states must route correctly.
- Empty and populated content states must remain usable.
- Reduced-motion and keyboard-only use must not lose functionality.

---

### Task 1: Map current UI dependencies
**Files:** Inspect src/app/layout.tsx, imported stylesheets, src/components/AppShell.tsx, and route page components.
- [ ] Inventory shared selectors and stylesheet ownership.
- [ ] Map all current routes and navigation destinations.
- [ ] Record existing interaction and accessibility tests.
- [ ] Identify CSS that can be removed only after migration.

### Task 2: Establish the new design foundation
**Files:** Create focused token and base-style files under src/app/; modify src/app/layout.tsx.
- [ ] Define color, typography, spacing, grid, radius, shadow, and motion tokens.
- [ ] Define global typography, focus, selection, and reduced-motion behavior.
- [ ] Remove stylesheet imports only when responsibilities have been migrated.
- [ ] Add design-contract checks for palette, target size, and reduced-motion requirements.

### Task 3: Replace shared navigation and shell
**Files:** src/components/AppShell.tsx, focused navigation/player components, shell styles.
- [ ] Implement desktop navigation with Home, Listen, Discover, Community, and More.
- [ ] Implement mobile navigation with clear labels and safe-area support.
- [ ] Preserve account state, search, theme, overlays, focus trapping, and Escape handling.
- [ ] Preserve persistent player behavior and playback controls.
- [ ] Add tests for route reachability, active states, focus, and viewport fit.

### Task 4: Recompose the home experience
**Files:** src/app/page.tsx and home-specific components/styles.
- [ ] Build the editorial broadcast hero and prominent listen action.
- [ ] Surface only grounded, data-backed programme and sermon content.
- [ ] Add intentional loading, empty, and error states.
- [ ] Remove decorative or redundant sections that compete with listening.
- [ ] Test populated and empty content cases.

### Task 5: Refine listening and discovery pages
**Files:** src/app/listen/page.tsx, src/app/sermons/page.tsx, src/app/schedule/page.tsx, src/app/events/page.tsx.
- [ ] Make the listening screen focused and accessible.
- [ ] Group sermons, schedule, and events under Discover without breaking their routes.
- [ ] Preserve existing data queries and playback contracts.
- [ ] Verify responsive layouts and empty states.

### Task 6: Refine community and secondary destinations
**Files:** src/app/prayer/page.tsx, src/app/community/page.tsx, src/app/more/page.tsx, account and ministry pages as required.
- [ ] Group prayer and community clearly.
- [ ] Make More a deliberate index of secondary destinations.
- [ ] Preserve profile, giving, announcements, about, and auth behavior.
- [ ] Verify route permissions and content states.

### Task 7: Accessibility, motion, and responsive QA
**Files:** src/tests/buttons.spec.ts, src/tests/smoke.spec.ts, new focused Playwright specs as needed.
- [ ] Verify 44px minimum targets, focus visibility, semantic labels, and keyboard operation.
- [ ] Verify reduced-motion behavior and interruptible transitions.
- [ ] Test phone, tablet, desktop, and TV viewports.
- [ ] Run lint, design-contract, typecheck, production build, and full Playwright suite.
- [ ] Fix verified failures without changing paused Bible integration.

### Task 8: Preview review and release gate
**Files:** deployment configuration only if required.
- [ ] Create a preview deployment.
- [ ] Review key routes and mobile/desktop rendering.
- [ ] Verify playback, authentication, and data-backed flows.
- [ ] Report unresolved issues and test evidence.
- [ ] Do not promote to production without explicit release approval.
