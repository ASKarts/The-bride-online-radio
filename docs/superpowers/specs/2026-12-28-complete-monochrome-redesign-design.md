# The Bride Online Radio — Complete Monochrome Redesign

**Date:** 2026-12-28
**Target branch:** `redesign/complete-monochrome-2026-12-28`
**Base:** `refine/taste-unslop-pass-01`

## Intent

Re-art-direct the existing The Bride Online Radio application into a distinctive, premium, responsive digital ministry experience. The product remains a place to listen to In His Presence, discover published sermons and programme schedules, submit prayer requests, participate in community, view ministry events and announcements, learn about the ministry, and access giving and account features.

This is a complete design-system and interface redesign, not a product rewrite. Preserve existing routes, Supabase data contracts, authentication, radio playback, published content, admin capabilities, and existing user journeys unless a concrete defect requires a minimal correction.

## Goals

- Establish one coherent design language across public pages, account flows, admin, navigation, search, and the radio player.
- Use a strict monochrome palette: black, white, and tonal neutrals only. No purple, violet, lavender, gold, bronze, green, or arbitrary accent hues in brand surfaces or controls.
- Build strong visual hierarchy, editorial typography, disciplined 8-point spacing, deliberate negative space, asymmetrical composition, and full-bleed photography where it supports the ministry story.
- Use interactive gradients as monochrome light/shadow fields, not coloured accent gradients.
- Make the experience feel responsive and tactile through purposeful transitions, progressive disclosure, clear state feedback, and meaningful micro-interactions.
- Provide excellent layouts for phones, tablets, laptops/desktops, and large TV displays.
- Ensure readable contrast, visible focus, accessible touch targets, keyboard operation, and reduced-motion support.
- Reduce visual noise, repeated card grids, unnecessary borders, decorative labels, and generic template patterns.

## Non-goals

- No re-platforming, route replacement, database/schema changes, authentication redesign, new product features, or new ministry content.
- Do not invent sermons, testimonials, events, scripture, statistics, schedules, or broadcast metadata.
- Do not add a new accent colour.
- Do not add decorative 3D/WebGL effects unless a real interaction or content need justifies the cost.
- Do not add motion that delays access to content or creates persistent distraction.

## Constraints

- Existing stack remains Next.js, React, TypeScript, CSS, Supabase, and Vercel.
- Preserve the current application shell and RadioProvider contracts; refine their presentation without breaking playback state.
- Keep Bible integration paused.
- Preserve working search, theme switching, mobile navigation, desktop navigation, account entry points, live player expansion, and existing route links.
- Retain a clear light theme and dark theme, both monochrome, with photography and overlays adapted for legibility in each.
- Avoid heavy effects on lower-powered Android devices. Prefer CSS and native browser primitives; use progressive enhancement.
- Respect `prefers-reduced-motion`; avoid flashing and uncontrolled auto-running animation.
- Keep all secret keys server-side.

## Approaches considered

1. **CSS-only reskin:** fast and low risk, but the existing layered stylesheets and layout decisions would continue to fight each other. It cannot deliver a coherent full redesign.
2. **Unified design-system and screen redesign in place (selected):** consolidate tokens and shared shell behaviour, then redesign the home, listening, content, community, account, and admin surfaces while retaining existing data and application logic. This balances visual ambition with product continuity.
3. **Rewrite the application:** rejected because it needlessly risks Supabase, authentication, radio playback, and existing routes.

## Design direction

- **Art direction:** contemporary editorial broadcast identity; high-contrast monochrome, cinematic but restrained photography, oversized confident display type, quiet functional typography, generous negative space, and precise alignment.
- **Surfaces:** predominantly solid, calm surfaces. Use layered glass only for floating controls, navigation overlays, and the expanded player when it improves separation. Provide opaque fallbacks and ensure text contrast over imagery.
- **Interactive light:** use subtle pointer-responsive monochrome radial light and restrained edge highlights on selected interactive surfaces. Disable pointer-follow effects on coarse pointers and for reduced-motion preferences.
- **Motion:** small state feedback around 100–180ms; surface transitions around 180–280ms; use transform/opacity for compositor-friendly motion. Use trigger-origin expansion for search, drawers, player, and menus; tab/active indicators glide rather than jump; button feedback confirms action. Avoid unnecessary parallax, scroll-jacking, long intro loaders, and persistent ambient animation.
- **Navigation:** mobile bottom navigation remains reachable and never collides with the expanded player or device safe areas. Desktop navigation sits beside the Bride identity in the header. Tablet layout adapts without cramped desktop navigation. TV layout uses larger type, focus targets, and readable viewing distances.
- **Player:** mini-player appears only when relevant to active playback/live state; expands in place into a clear player surface; controls retain accessible labels and do not obscure navigation or content.
- **Imagery:** retain legitimate ministry and existing stock photography; use consistent crops and overlays. Light mode must use images/overlays that remain readable and visually coherent rather than merely inverting text.
- **Composition:** avoid default centered stacks and repetitive equal cards. Use editorial rails, split compositions, asymmetric grids, full-bleed hero, and varied section rhythm where appropriate.

## Quality bar

A screen is not complete because its CSS compiles. Review the actual rendered experience at phone (390px), tablet (768px), laptop (1440px), and TV/large desktop (1920px). Check dark and light themes, keyboard focus, touch targets, overflow, player/navigation collisions, readable text over images, and reduced-motion behaviour. Run build, lint, and available tests. Record any unavailable visual QA honestly. Do not promote to production as part of this branch; deliver a preview for review.

## Research references

- Google Chrome Modern Web Guidance — Motion: compositor-friendly transforms/opacity, View Transitions, scroll-driven animation as enhancement, focus-outline and reduced-motion guidance.
- Google Chrome Modern Web Guidance — interaction and responsive patterns: content-first noise reduction, form-factor adaptation, and natural interaction feedback.
- Research used to inform this direction: current UI patterns favour restrained, intentional interaction over indiscriminate visual effects; gradients, glass, and 3D are only used where they improve hierarchy or interaction.
