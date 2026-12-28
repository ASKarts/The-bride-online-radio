---
name: transitions-dev
description: Page and component transition patterns
---

# Page and component transition patterns

Design transitions between routes, overlays, tabs, and component states. Preserve spatial continuity, prevent layout jumps, and keep transitions short. Use opacity/transform where possible; avoid animating layout-heavy properties. Ensure route changes remain accessible, focus moves correctly, and reduced-motion users receive instant or minimal transitions.

## Project constraints
- Preserve existing product requirements and established brand decisions.
- Prioritize mobile-first usability, accessibility, and performance on mid-range Android devices and slower networks.
- Use the project's existing stack and conventions; do not add dependencies without a clear need.
- Keep changes scoped, testable, and consistent with the surrounding codebase.
