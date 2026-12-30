# The Bride Online Radio — Artwork-Led Hybrid Redesign

## Product intent
Transform The Bride Online Radio into an art-directed digital listening experience. It should feel like a contemporary artwork and sound environment, not a conventional church website, template, dashboard, or restyled version of the existing UI.

## Approved direction
Cinematic editorial hybrid: an expressive, image-led home composition; a dedicated listening room; editorial discovery for messages and programmes; and a restrained, highly legible app shell.

## Visual concept
Working art direction: The Listening Room. Treat sound as a physical material. Use monumental typography, deliberate negative space, carefully cropped documentary imagery, an abstract sound sculpture/sonic halo motif, and an expressive but disciplined colour system. Choose one vivid signature accent against deep ink and warm mineral neutrals. Avoid default gradients, generic glass dashboards, card grids as the primary layout, and decorative animation without narrative purpose.

## Experience architecture
- Home: immersive visual composition, clear live/listen action, then editorial programme and message discovery.
- Listen: distinct listening room with persistent audio state, playback, volume, timer, share, and status.
- Discover: sermons, programme schedule, and events presented as editorial content.
- Community: prayer and community remain easy to reach.
- More: account, announcements, about, giving, and secondary destinations.
- Existing route URLs, Supabase data contracts, authentication, RadioProvider, broadcast APIs, admin permissions, and stored content remain intact.

## Motion language
Use motion as art direction and feedback: restrained page reveals, origin-aware menus, tab transitions, press compression, morphing controls, responsive sound visualization, and staged image/text transitions. Motion must be interruptible, performant on mobile, and respect prefers-reduced-motion. No interaction may delay audio playback or navigation.

## Quality requirements
- Rebuild the visual composition, not just colours or CSS overrides.
- Consistent type scale and 8-point spacing rhythm; 12-column desktop composition where useful.
- Responsive phone, tablet, desktop, and large-screen layouts.
- Semantic HTML, keyboard navigation, visible focus, accessible names, and 44px minimum touch targets.
- Preserve real ministry data; do not invent programme names, sermons, testimonials, metrics, or scripture.
- Avoid unnecessary dependencies and heavy WebGL; use CSS/SVG/canvas only where the result earns its cost.
- Do not promote to production without explicit release approval.
