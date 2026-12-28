# Complete Monochrome Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver a coherent, premium, monochrome redesign of The Bride Online Radio across public, listening, account, community, and admin experiences while preserving all existing product behaviour.

**Architecture:** Keep Next.js App Router, Supabase, RadioProvider, routes, and existing content contracts. Replace conflicting visual layering with one documented design foundation, then update the shared shell and route surfaces in controlled groups. Use CSS/native browser transitions with progressive enhancement and accessible fallbacks.

**Tech Stack:** Next.js, React, TypeScript, CSS, Supabase, Vercel.

**Spec:** `docs/superpowers/specs/2026-12-28-complete-monochrome-redesign-design.md`

## Global Constraints

- Preserve all existing route paths, Supabase queries, auth flows, and radio state contracts.
- No purple, violet, lavender, gold, bronze, green, or other coloured brand accent; use black, white, and neutral grey only.
- Do not invent ministry content or add Bible integration.
- Keep mobile bottom navigation, desktop inline navigation, and the expandable live player functional.
- Support 390px, 768px, 1440px, and 1920px widths.
- Respect reduced-motion preferences and keyboard focus visibility.
- Do not deploy to production; create a preview only after code verification.

## Review Focus

- Existing page classes and CSS cascade: every route remains styled after consolidation.
- Radio states (idle, connecting, playing, buffering, offline, failed): player controls and labels remain accurate.
- Theme persistence and image overlays: dark/light theme remains readable without a flash or low-contrast text.
- Navigation/player coexistence: mobile safe areas, drawers, expanded player, and desktop nav do not overlap.
- Touch/keyboard/reduced-motion: controls remain reachable and understandable without hover or animation.

---

### Task 1: Audit existing route and style contracts

**Files:**
- Read: `src/app/layout.tsx`, `src/components/AppShell.tsx`, `src/components/RadioProvider.tsx`
- Read: `src/app/page.tsx` and route pages under `src/app/{listen,sermons,prayer,community,events,announcements,schedule,giving,about,more,login,profile,admin}/`
- Read: all imported global stylesheets in `src/app/layout.tsx`

**Interfaces:**
- Consumes: existing route markup, CSS class names, theme data attribute, RadioProvider context.
- Produces: an inventory of route classes, shared controls, responsive breakpoints, and CSS collisions to guide the following tasks.

- [ ] **Step 1: Fetch and inventory each route page and imported stylesheet.**
  Expected: route paths and class contracts are listed; no route is silently omitted.
- [ ] **Step 2: Identify duplicate/conflicting declarations and existing semantic colour use.**
  Expected: brand accent conflicts are distinguished from semantic success/error/warning states.
- [ ] **Step 3: Record the route/style inventory in the plan ledger.**
  Expected: each following task has a verified list of affected surfaces.

### Task 2: Establish the unified monochrome design foundation

**Files:**
- Create: `src/app/complete-redesign.css`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`
- Test: existing build/lint and stylesheet-level assertions where test infrastructure exists.

**Interfaces:**
- Consumes: route classes and shared shell class names from Task 1.
- Produces: design tokens and shared primitives for theme surfaces, typography, spacing, focus, controls, surfaces, responsive containers, motion, and monochrome interactive light.

- [ ] **Step 1: Add assertions or focused checks for forbidden purple-family brand tokens and required reduced-motion/focus rules.**
  Expected: checks fail against the current inconsistent styling.
- [ ] **Step 2: Define neutral design tokens and semantic surface/text/border roles for dark and light themes.**
  Expected: both themes use only black, white, and neutral grey for brand presentation; semantic status colours remain reserved for status meaning.
- [ ] **Step 3: Implement type scale, 8-point spacing rhythm, grid/container primitives, button/input states, accessible focus, image overlays, monochrome ambient gradients, and motion tokens.**
  Expected: reusable primitives replace repeated ad-hoc accent values.
- [ ] **Step 4: Consolidate the imported stylesheet order without dropping route-specific styling.**
  Expected: all route styles remain present; visual overrides no longer depend on an ever-growing chain of unrelated late overrides.
- [ ] **Step 5: Run build, lint, and focused token/accessibility checks.**
  Expected: no TypeScript/CSS build errors; forbidden brand accent tokens absent from active design tokens; focus and reduced-motion rules present.

### Task 3: Redesign the shared shell, navigation, search, and player

**Files:**
- Modify: `src/components/AppShell.tsx`
- Modify: `src/components/RadioProvider.tsx` only if an existing UI contract requires a non-breaking correction.
- Modify: `src/app/complete-redesign.css`
- Test: component/unit tests if present; otherwise typecheck/build plus focused route assertions.

**Interfaces:**
- Consumes: unified design tokens from Task 2 and existing RadioProvider API.
- Produces: responsive header, bottom navigation, drawer, search surface, theme transition, and player expansion with preserved callbacks and routes.

- [ ] **Step 1: Add checks for active route labels, safe-area spacing, and player visibility/expansion states.**
  Expected: checks identify the existing mobile/desktop player-navigation collision risks.
- [ ] **Step 2: Refine header and navigation hierarchy for phone, tablet, desktop, and TV widths.**
  Expected: desktop links sit beside THE BRIDE identity; mobile retains bottom navigation; tablet avoids squeezed desktop links.
- [ ] **Step 3: Refine drawer/search interactions, focus management, Escape/light-dismiss behaviour, and origin-aware transitions.**
  Expected: keyboard and touch users can open, use, and close each surface predictably.
- [ ] **Step 4: Redesign mini-player and expanded-player presentation without changing playback state semantics.**
  Expected: player appears only when applicable, expands in place, and does not obscure navigation or device safe areas.
- [ ] **Step 5: Verify all RadioProvider states and navigation routes through tests/build.**
  Expected: no playback/auth/router contract changes; controls have clear labels and visible states.

### Task 4: Redesign page compositions and responsive behaviour

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/listen/page.tsx`
- Modify: `src/app/sermons/page.tsx`
- Modify: `src/app/prayer/page.tsx`
- Modify: `src/app/community/page.tsx`
- Modify: `src/app/events/page.tsx`
- Modify: `src/app/announcements/page.tsx`
- Modify: `src/app/schedule/page.tsx`
- Modify: `src/app/giving/page.tsx`
- Modify: `src/app/about/page.tsx`
- Modify: `src/app/more/page.tsx`
- Modify: `src/app/login/page.tsx`
- Modify: `src/app/profile/page.tsx`
- Modify: `src/app/admin/page.tsx` and existing admin CSS/components as required
- Modify: `src/app/complete-redesign.css`

**Interfaces:**
- Consumes: shared design foundation and shell from Tasks 2–3; current data/query and form contracts.
- Produces: consistent editorial page system with route-specific composition and no invented content.

- [ ] **Step 1: Redesign the homepage hero, discovery actions, sermon rail, schedule, scripture feature, ministry introduction, and footer using existing data only.**
  Expected: clear first-screen hierarchy and no placeholder ministry content.
- [ ] **Step 2: Redesign listening and content-library routes with image-led editorial layouts and functional playback/content controls.**
  Expected: published content and actual player controls remain reachable.
- [ ] **Step 3: Redesign prayer, community, events, announcements, schedule, giving, about, and more pages with distinct layouts appropriate to their tasks.**
  Expected: no repetitive generic card grid; existing forms/links/data remain intact.
- [ ] **Step 4: Redesign login, profile, and admin surfaces with readable form states, data tables, actions, and responsive layouts.**
  Expected: auth/profile/admin functionality and permissions remain unchanged.
- [ ] **Step 5: Verify page-specific empty, loading, error, and populated states.**
  Expected: no invented content; each state remains legible in both themes.

### Task 5: Motion, accessibility, performance, and release verification

**Files:**
- Modify: `src/app/complete-redesign.css`
- Modify: affected TSX files only for accessibility and interaction wiring.
- Test: repository test/build/lint scripts and deployment preview.

**Interfaces:**
- Consumes: completed route and shell redesign.
- Produces: release candidate preview and evidence report.

- [ ] **Step 1: Add motion checks for reduced-motion, focus visibility, hover-independent actions, and no layout-shifting animation.**
  Expected: motion is optional enhancement and no action depends on animation completion.
- [ ] **Step 2: Run lint, typecheck, tests, and production build.**
  Expected: all available checks pass; any unavailable script or failure is reported precisely.
- [ ] **Step 3: Deploy the exact verified branch commit to a Vercel preview.**
  Expected: deployment reports READY and preview URL; no production alias is changed.
- [ ] **Step 4: Perform available route/viewport/theme smoke checks and report any visual QA limitations.**
  Expected: evidence is separated into verified automated checks and unverified visual checks.
