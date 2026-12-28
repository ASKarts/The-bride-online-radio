# Agent instructions — The Bride Online Radio

## Product guardrails
- Preserve the current charcoal/chalk/champagne product identity. Do not reintroduce the former purple identity unless the user explicitly requests it.
- Keep the experience responsive across phones, tablets, laptops, desktops, and TV-sized displays.
- Do not invent sermons, events, testimonials, verses, statistics, or church announcements. Use approved content only.
- Keep Bible integration paused unless explicitly requested.
- Never expose secrets or place server-only credentials in `NEXT_PUBLIC_*` variables.
- Respect accessibility: keyboard support, visible focus, reduced-motion preferences, semantic controls, and sufficient contrast.
- Prefer purposeful motion and clear hierarchy over decorative animation or generic dashboard patterns.
- Do not add temporary design-tuning tools to production bundles or expose them to visitors.

## Design and interface skills reference
Use these upstream agent skills as focused references when the task calls for them. Read the source skill and any companion references before applying it; do not assume a skill is installed globally.

- **Unslop** — remove generic, repetitive, AI-looking UI patterns; retain product-specific design decisions.
  Source: https://github.com/heydamir/unslop
- **Emil Kowalski — design engineering** — component craft, interaction details, motion quality, and implementation judgement.
  Source: https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng
- **Emil Kowalski — improve animations** — audit, refine, remove, and performance-check motion.
  Source: https://github.com/emilkowalski/skills/tree/main/skills/improve-animations
- **Transitions.dev** — product-motion patterns, transition tokens, and motion-system guidance. Select the free skills relevant to the task; do not assume paid library content is available.
  Source: https://transitions.dev/skill
- **Impeccable** — UI critique, redesign, polish, and visual quality checks.
  Source: https://github.com/pbakaus/impeccable
- **Better Interface** — structured interface review and actionable findings.
  Source: https://github.com/jakubkrehel/skills/tree/main/skills/better-interface
- **Better UI** — detailed surface, icon, and micro-interaction polish.
  Source: https://github.com/jakubkrehel/skills/tree/main/skills/better-ui
- **Interface Design** — deliberate product UI direction, design-system consistency, and admin/dashboard craft.
  Source: https://github.com/Dammyjay93/interface-design

## DialKit
DialKit is an optional development-time tuning tool, not a production feature. Before adding it:
1. Inspect the current framework, package manager, and Next.js version.
2. Read the official agent guide and API reference for the version being installed.
3. Keep its panel and helper development-only; do not expose controls to normal visitors.
4. Use it only for a concrete tuning task, then copy selected values into production component defaults and remove temporary tuning UI/dependencies if no longer needed.
5. Run the production build and relevant checks after changes.

Official guide: https://www.dialkit.dev/agent
Source: https://github.com/joshpuckett/dialkit

## Design review checklist
For interface changes, review:
- Information hierarchy and task flow; remove duplicate or low-value controls.
- Responsive behavior at narrow, medium, wide, and TV-sized viewports.
- Light and dark themes, including imagery that suits each theme.
- Loading, empty, error, disabled, hover, focus, and success states.
- Keyboard navigation, touch target size, screen-reader semantics, and reduced motion.
- Animation purpose, duration, easing, interruption, and performance.
- Real church content only; do not add fabricated content to fill visual gaps.

## Verification
- Run the package manager's existing lint, type-check, tests, and production build scripts where available.
- Report exactly what was run and what was not verified. Do not claim physical-device or browser QA unless actually performed.
- Avoid broad dependency changes for visual-only work.


## Additional design references
- **Taste Skill** — distinctive art direction, image selection, responsive composition, and browser-check methodology. Local guide: `.agents/skills/design-taste-frontend/SKILL.md`. Its companion scripts/assets are not vendored.
- **UI/UX Pro Max** — design-system reasoning, responsive patterns, accessibility, and stack-specific UI guidance. Local guide: `.agents/skills/ui-ux-pro-max/SKILL.md`. Search datasets/scripts are not vendored.
- **Design Motion Principles** — purposeful motion creation and reduced-motion/performance safeguards. Local guide: `.agents/skills/design-motion-principles/SKILL.md`.
- **Design MD Chrome** — use its `.agents/skills/design-md-chrome/DESIGN.md` blueprint when authoring or updating this repository's design-system documentation. The Chrome extension itself is not part of this app.
