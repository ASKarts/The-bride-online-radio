# The Bride Online Radio — Design and Interaction System

This document is the durable design contract for the existing application. It extends the complete monochrome redesign; it does not authorize a rewrite of routes, data contracts, authentication, Supabase, or radio playback.

## Product and visual direction

- Product: The Bride Online Radio. The live station is **In His Presence**.
- Preserve the current product journeys, content truth, routes, permissions, Supabase contracts, and audio state.
- Art direction: premium editorial broadcast identity; confident typography, real photography, asymmetric composition, deliberate negative space, and restrained depth. Do not produce generic dashboard/card-grid layouts or AI-looking gradient treatments.
- Palette: monochrome only. Dark theme uses black/charcoal, white, and neutral greys. Light theme uses white, near-black, and neutral greys. No purple, violet, lavender, gold, champagne, bronze, or green brand accents. Semantic status colours may appear only when they communicate a real status and must never become brand decoration.
- Typography: current system pairs Playfair Display for expressive display moments with DM Sans for functional UI. Maintain a clear type scale, size-specific tracking, tight display leading, and comfortable body leading. Do not add fonts without a clear improvement and loading/performance check.
- Layout: 8-point spacing rhythm; 12-column desktop grid; content-first responsive collapse on smaller screens. Use full-bleed photography where it carries the ministry story. A hero may be cinematic; utility screens should remain quiet and efficient.
- Surfaces: glass and blur are reserved for functional floating layers (navigation, drawers, search, player). Avoid stacking translucent surfaces. Provide solid fallbacks for reduced transparency and high contrast.
- WebGL is progressive enhancement for the hero only. Keep a static fallback, cap rendering cost, respect reduced motion, and avoid adding Three.js/HDRI assets unless a real product need justifies their cost.

## UX principles

1. **Visual hierarchy and staging:** one dominant message or action per view; secondary actions are visually quieter.
2. **Fitts's law:** primary touch targets should be at least 44 × 44 CSS px where layout permits. Keep hit areas larger than the visible icon.
3. **Hick's law:** expose the common path first; move secondary and infrequent actions into contextual menus.
4. **Working memory:** group related choices into small chunks; avoid presenting more than four competing primary choices at once.
5. **Postel's law:** accept reasonable input variations, validate clearly, and return actionable errors without discarding user work.
6. **Jakob's law:** preserve familiar navigation, form, search, player, and dialog conventions unless a tested improvement justifies a change.
7. **Frequency of use:** high-frequency controls stay immediate. Do not make users wait for decoration.
8. **Agency and forgiveness:** provide cancel, Escape, and undo where appropriate. Destructive actions must have deliberate confirmation and a recoverable window when possible.
9. **Recognition over recall:** label icon-only controls accessibly; show active route and player state; keep the next step discoverable.
10. **Accessibility:** visible keyboard focus, logical tab order, semantic controls, sufficient contrast, zoom-safe layouts, reduced-motion and reduced-transparency support.

## Motion decision framework

Every animation must serve one purpose: feedback, state indication, spatial consistency, preventing a jarring change, explanation, or rare delight. If it has no purpose, remove it.

- Keyboard-triggered and very high-frequency actions: no animation.
- Frequent navigation and list actions: near-instant feedback only.
- Buttons: press feedback around 100–160 ms; use a subtle scale near 0.97 and restore immediately on release.
- Small popovers and tooltips: 125–200 ms.
- Dropdowns and selects: 150–250 ms.
- Drawers and sheets: 200–500 ms, anchored to their trigger or physical origin.
- Keep ordinary UI motion below 300 ms. Longer motion needs a specific reason.
- Use CSS transitions for hover, press, colour and simple state changes. Use springs only for gestures or motion that must inherit velocity and be interrupted.
- Animate transform and opacity by default. Avoid animating layout properties. Never use `transition: all`, `ease-in` for UI entrances, or `scale(0)` entrances.
- Hover-only effects must be gated by `(hover: hover) and (pointer: fine)`. Touch must not retain sticky hover states.
- Reduced motion removes travel, parallax, elastic movement, and looping decoration while retaining useful opacity/colour feedback.
- Reduced transparency and high-contrast preferences replace glass with solid, clearly bordered surfaces.
- Entry and exit follow the same spatial path. A surface should grow from the control that opened it, not from an arbitrary point.
- State changes happen immediately; motion never blocks input or determines when the action takes effect.

## Interaction patterns and when to use them

| Pattern | Application rule |
| --- | --- |
| Squash and stretch / button press | Subtle press feedback only; never distort text enough to reduce legibility. |
| Anticipation and wind-up | Use only for rare, deliberate actions where it improves prediction; never delay common actions. |
| Pose-to-pose, follow-through, arcs | Reserve for the hero or explanatory motion, not everyday controls. |
| Tab indicator glide | Keep the active destination obvious; avoid movement that delays navigation. |
| Number odometer | Animate only a value that changed because of a user action; use tabular numerals. |
| Expanding cards | Use only when the card contains a real secondary state; ordinary navigation cards should navigate. |
| Magnetic buttons / mouse spotlight | Desktop pointer enhancement only; disable on touch and reduced motion. |
| Icon morphing | Communicate a real state change (for example, menu ↔ close). |
| Expanding buttons / button-to-progress | Use for a real asynchronous operation; expose `aria-busy`, progress, and completion. |
| Slide direction / origin-aware menus | Enter and exit along the same path, anchored to the trigger. |
| Animated sorting / drag and drop | Only for a genuine reorder task; provide keyboard and touch alternatives and announce the new order. |
| Interruptible animations | Re-target from the current visible state; never disable controls while a transition runs. |
| Animated undo / delete collapse | Use only when the action is recoverable; preserve item position and offer a clear Undo action. |
| Search sheet | On mobile, open from the bottom with a visible close affordance, Escape support, and focus placed in the search field. |
| Hold to confirm | Use only for genuinely destructive actions; support keyboard operation, cancellation, and clear progress feedback. |
| Dark-mode wipe | Optional progressive enhancement; theme must change immediately and persist even when View Transitions are unavailable. |
| Text decode / staggered reveal | One authored moment per relevant surface, never repeated on every section or used to delay content. |
| Scroll-linked motion / parallax | Progressive enhancement only; never hijack scroll or hide content from reduced-motion users. |
| Carousel depth / avatar fan-out / liquid effects | Do not add unless the product has the corresponding content and the effect improves comprehension. |

## Button system

- Primary: one clear action, high contrast, pill shape, consistent label, and no competing primary buttons in the same action group.
- Secondary: neutral surface and border; visually subordinate to the primary action.
- Tertiary: text or icon-only when the action is familiar and has an accessible name.
- Icon controls: consistent circular geometry, at least 44 × 44 px target where possible, centered icon, visible focus ring.
- Tabs: persistent selected state, readable labels, and keyboard access.
- Every control needs default, hover (fine pointer only), focus, active, disabled, loading, success, and error states where applicable.
- Labels describe the result of the action ("Retry connection", "Save changes", "Close search"), not vague verbs ("Go", "Okay") where specificity helps.

## Responsive and QA contract

Test phone, tablet, laptop, and TV/large desktop widths; both themes; keyboard, touch, and mouse; reduced motion; reduced transparency; long labels; empty/loading/error states; and player/navigation coexistence.

Required automated checks:
- Design contract and forbidden-palette checks.
- Button geometry, visible labels, focus, and viewport containment on every public route.
- Search open/filter/close and bottom-sheet placement.
- Theme toggle and persistence.
- Drawer navigation, Escape close, active route, and hold shortcuts.
- Radio player state transitions with a mocked stream in tests; never rely on an external stream for deterministic CI.
- No server errors or horizontal overflow on public routes.
- Run lint, typecheck/build, and the full Playwright suite before a preview is considered verified.

A green build is not visual approval. If a real browser screenshot or physical-device feel check is unavailable, record that limitation rather than claiming it passed.

## Reference skills and tools

These are design references, not production runtime dependencies:

- [Apple Design](https://github.com/emilkowalski/skills/tree/main/skills/apple-design) — direct manipulation, spatial consistency, materials, typography, accessibility, and interruptible motion.
- [Emil Design Engineering](https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng) — animation purpose, frequency, properties, easing, duration, exits, and component craft.
- [Improve Animations](https://github.com/emilkowalski/skills/tree/main/skills/improve-animations) — audit, remove, interruptibility, performance, and motion review.
- [Impeccable](https://github.com/pbakaus/impeccable) — interface critique, responsive/accessibility hardening, typography, layout, polish, and anti-template discipline.
- [Transitions.dev](https://transitions.dev/) — transition and interaction pattern reference; adapt selectively and verify in the app.
- [DialKit](https://dialkit.dev/) — optional development-only tuning controls. Never expose a tuning panel in production.
- Better Interface / Interface Design / UI Skills — apply as review lenses for hierarchy, consistency, responsive behavior, accessibility, and implementation quality; do not add redundant runtime packages for these disciplines.
