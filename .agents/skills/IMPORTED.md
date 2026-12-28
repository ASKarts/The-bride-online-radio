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
