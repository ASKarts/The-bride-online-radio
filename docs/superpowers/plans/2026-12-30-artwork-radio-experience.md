# Artwork-Led Radio Experience Implementation Plan

> For agentic workers: use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** Replace the current visual structure with a distinctive artwork-led radio experience while preserving all existing app services and routes.

**Architecture:** Keep the existing Next.js App Router, Supabase queries, RadioProvider, auth and route handlers. Replace the homepage composition and app-shell presentation, then introduce a dedicated visual system loaded after existing styles so legacy styles no longer dictate the experience. Restyle existing feature routes through shared tokens and page-specific layout rules.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS, Lucide icons, existing Supabase integration and Playwright.

**Spec:** docs/superpowers/specs/2026-12-30-artwork-radio-experience.md

## Global Constraints
- Preserve current routes, auth, database access, streaming and admin behavior.
- No Bible integration changes; no production promotion.
- Respect reduced motion and 44px touch targets.
- No fabricated ministry content.

## Review Focus
- Audio remains playable while navigating between pages.
- Missing optional Supabase content produces intentional empty states.
- Mobile layouts do not clip the hero, controls or navigation.
- Existing authenticated and admin-only routes retain their access rules.
- Motion does not block focus, input, playback or page transitions.

## Tasks

### Task 1 — Establish a verifiable visual contract
- Add Playwright assertions for artwork-led home landmarks, dedicated listening room, navigation accessibility and reduced-motion behavior.
- Run the focused test and confirm expected failures against the current UI.

### Task 2 — Recompose the homepage
- Replace the existing editorial hero/shortcut/section sequence with the Listening Room composition.
- Retain existing server-side Supabase queries and honest empty states.
- Add an original SVG/CSS sonic artwork motif, responsive image composition, and a clear live/listen control.

### Task 3 — Replace the app-shell presentation
- Recompose the header, navigation, drawer, search overlay, and persistent mini-player into a coherent art-directed shell.
- Preserve auth lookup, route mapping, search destinations, focus trap, theme persistence and player actions.
- Add restrained interaction states and reduced-motion fallbacks.

### Task 4 — Redesign the listening room
- Give /listen a distinct immersive composition while preserving all existing playback, retry, volume, sleep timer and share behavior.
- Keep playback controls immediately available and keyboard-operable.

### Task 5 — Unify remaining route surfaces
- Apply shared typography, spacing, surfaces, form, button, list and media treatments to sermons, schedule, events, prayer, community, profile, announcements, about and giving.
- Keep admin and PHOS functionally stable; do not weaken permissions.

### Task 6 — Verify and review
- Run lint, design contract, typecheck/build, focused Playwright, then the full available smoke suite.
- Test dark/light themes, mobile/tablet/desktop, reduced motion, keyboard operation, empty states and persistent playback.
- Inspect screenshots and repair visual defects before committing.
- Deploy a protected preview only; no production promotion.
