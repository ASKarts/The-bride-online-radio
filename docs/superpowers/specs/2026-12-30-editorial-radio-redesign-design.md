# The Bride Online Radio — Editorial Radio Redesign

## Intent
Replace the accumulated visual and navigation structure with a coherent, listening-first digital radio experience. The primary user outcome is to reach the live broadcast quickly, understand what is on air, and discover ministry content without navigating a crowded interface.

## Goals
- Make listening the dominant and most obvious action.
- Establish clear information architecture across radio, discovery, community, and secondary ministry functions.
- Use distinctive editorial visual language: strong typography, deliberate whitespace, disciplined grids, restrained monochrome palette, real photography, purposeful motion.
- Deliver responsive behavior across mobile, tablet, desktop, and large displays.
- Preserve existing business logic and integrations.

## Non-goals
- No backend or database redesign.
- No new Bible integration.
- No rewrite of authentication, broadcast configuration, admin workflows, or existing data models.
- No gratuitous WebGL, parallax, glass effects, or animation.

## Anti-goals
- Generic AI-generated dashboard styling.
- Decorative cards for every item.
- Excessive gradients, glowing borders, purple/violet, gold/champagne, or random accent colors.
- Navigation that hides core destinations behind ambiguous labels.
- Motion that delays playback or harms low-powered devices.

## Approaches considered
1. Editorial radio experience with selected cinematic moments — selected. It makes the live broadcast the clear product center while allowing photography and motion to create atmosphere.
2. Fully cinematic ministry experience — rejected as the primary direction because it risks making content discovery and playback less immediate.
3. Content-led community platform — rejected as the primary direction because it weakens the radio identity.

## Information architecture
- Home: broadcast status, primary listen action, relevant programme information, selected sermons, and a small number of ministry destinations.
- Listen: dedicated player, broadcast status, playback controls, volume, sleep timer, and share.
- Discover: sermons, programme schedule, and events.
- Community: prayer and community.
- More: profile, announcements, about, giving, and other secondary destinations.
Existing URLs remain valid. Navigation labels and grouping may change, but routes and permissions must not be broken.

## Visual direction
- Monochrome foundation with neutral surfaces and one restrained neutral accent.
- Editorial type scale with clear contrast between display headlines, section titles, metadata, and body copy.
- 12-column desktop grid, 8-point spacing rhythm, generous negative space, and asymmetrical composition only where it improves hierarchy.
- Use real, relevant photography with intentional crops. Do not fabricate ministry imagery or content.
- Prefer flat or subtly layered surfaces; glass is reserved for controls that benefit from separation from imagery.
- Responsive navigation: clear desktop navigation and compact mobile navigation with no hidden essential actions.

## Interaction and motion
- Playback is immediate and never gated behind animation.
- Use short, interruptible transitions with clear state feedback.
- Apply anticipation, follow-through, easing, and secondary motion selectively to meaningful controls and navigation.
- Respect prefers-reduced-motion and reduce effects on low-powered/mobile devices.
- Maintain 44px minimum interactive targets, visible keyboard focus, semantic controls, and accessible labels.

## Architecture and constraints
- Keep Next.js App Router, React, TypeScript, Supabase, RadioProvider, and existing route handlers.
- Preserve current stream configuration and audio session behavior.
- Replace layered CSS cascade with a small set of owned design tokens and focused component styles. Remove obsolete stylesheet imports only after their selectors have been migrated or confirmed unused.
- Preserve current data fetching and content moderation boundaries.
- Do not deploy to production as part of this redesign without explicit release approval.

## Acceptance criteria
- A user can identify and start the live radio from the home screen without ambiguity.
- Every existing public destination remains reachable from the new information architecture.
- Existing authentication, playback, search, theme, admin, and data-backed content behavior remain functional.
- Layouts work at mobile, tablet, desktop, and TV viewport sizes.
- Keyboard navigation, reduced motion, focus management, contrast, and target sizing are verified.
- Lint, typecheck, build, design-contract checks, and browser tests pass before a preview is presented as verified.
