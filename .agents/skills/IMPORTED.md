# Imported UI and motion skills

Project-local agent guidance for The Bride Online Radio. These files are available to coding agents that read the repository's `.agents/skills/` directory.

## Imported skills

| Skill | Local file | Upstream source |
|---|---|---|
| Unslop | `unslop/SKILL.md` | https://github.com/heydamir/unslop |
| Emil design engineering | `emil-design-eng/SKILL.md` | https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng |
| Emil animation improvement | `improve-animations/SKILL.md` | https://github.com/emilkowalski/skills/tree/main/skills/improve-animations |
| Impeccable | `impeccable/SKILL.md` | https://github.com/pbakaus/impeccable |
| Better Interface | `better-interface/SKILL.md` | https://github.com/jakubkrehel/skills/tree/main/skills/better-interface |
| Better UI | `better-ui/SKILL.md` | https://github.com/jakubkrehel/skills/tree/main/skills/better-ui |
| Interface Design | `interface-design/SKILL.md` | https://github.com/Dammyjay93/interface-design |
| Design Review | `design-review/SKILL.md` | https://github.com/Dammyjay93/interface-design (design-review command) |
| Transitions.dev core | `transitions-dev/SKILL.md` | https://github.com/Jakubantalik/transitions.dev/tree/main/skills/transitions-dev |
| Transitions Polish | `transitions-polish/SKILL.md` | https://github.com/Jakubantalik/transitions.dev/tree/main/skills/transitions-polish |
| Transitions Design System | `transitions-ds/SKILL.md` | https://github.com/Jakubantalik/transitions.dev |

## Newly added references


| Taste Skill | `design-taste-frontend/SKILL.md` | https://github.com/Leonxlnx/taste-skill |
| UI/UX Pro Max | `ui-ux-pro-max/SKILL.md` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill |
| Design Motion Principles | `design-motion-principles/SKILL.md` plus workflows and core references | https://github.com/kylezantos/design-motion-principles |
| Design MD Chrome blueprint | `design-md-chrome/DESIGN.md` | https://github.com/bergside/design-md-chrome |

### Import scope and limitations

- Taste Skill: the main skill instructions are vendored. Its Node-based scripts, browser-check gate, style reference library, and supporting assets are not included, so the complete Taste Skill toolkit is not installed in this repository.
- UI/UX Pro Max: the main skill instructions are vendored. Its searchable datasets and Python search scripts are not included; use the upstream repository for those resources before relying on its data-driven search workflow.
- Design Motion Principles: the main instructions, Create workflow, motion cookbook, accessibility guide, and creation-gotchas checklist are vendored. Audit workflow and other designer/performance references remain upstream.
- Design MD Chrome is a Chrome extension, not an agent skill. Only its reusable DESIGN.md skill-authoring blueprint is copied here; the browser extension itself is not installed or bundled.

## DialKit reference

DialKit is a development-time tuning library, not an agent skill. Its upstream README and API reference are copied into `dialkit/`. It has **not** been installed as an app dependency or wired into the UI.

- Agent guide: https://www.dialkit.dev/agent
- Source: https://github.com/joshpuckett/dialkit
- Package: `dialkit` (npm)

## Attribution and licensing

The imported source files remain attributed to their original authors and repositories. Upstream repositories identify these licenses:

- Unslop: CC BY 4.0 — https://github.com/heydamir/unslop/blob/main/LICENSE
- Emil Kowalski skills: MIT — https://github.com/emilkowalski/skills/blob/main/LICENSE
- Impeccable: Apache 2.0 — https://github.com/pbakaus/impeccable/blob/main/LICENSE
- Better Interface / Better UI: MIT — https://github.com/jakubkrehel/skills/blob/main/LICENSE
- Interface Design: MIT — https://github.com/Dammyjay93/interface-design/blob/main/LICENSE
- Transitions.dev skills: follow the skill-specific terms and license shipped by the upstream project — https://github.com/Jakubantalik/transitions.dev

This import contains the main skill instruction files only. Some upstream companion reference files, recipes, scripts, and assets have not been vendored; follow the source links when a skill points to material not present locally. Do not claim that these are globally installed in ChatGPT.

## Project guardrails

Before applying any imported skill, read the root `AGENTS.md`. Preserve the product's existing design direction, use real church-approved content only, maintain responsive/accessibility behavior, and keep temporary tuning tools out of production.
