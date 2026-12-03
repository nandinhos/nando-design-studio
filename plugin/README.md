# nando-design-studio

A design studio pipeline for web interfaces, from brief to audited result.

## Install

Claude Code:

```
/plugin marketplace add nandinhos/nando-design-studio
/plugin install nando-design-studio@nando-design-studio
```

Claude (app): download the `.plugin` file from the releases page and add it in the plugins settings.

```
Brief ──approve──▶ Directions ──pick──▶ Design system ──approve──▶ Apply ──▶ Audit
```

## Skills

| Skill | What it does |
|---|---|
| `studio` | Entry point. Picks the lane (full, system only, apply, polish, audit), detects artifact vs code mode, holds the core design convictions and the shared references. Triggers on any request to design or restyle a web interface. |
| `design-brief` | Infers what it can, asks only what is missing (one round), confirms the brief. |
| `design-system` | 2–3 genuinely different directions reviewed against generated-design defaults, then the chosen one built into a full system (tokens light/dark, type roles, spacing, shape, motion, components with all states, voice, do/don't) for approval. |
| `design-apply` | Builds screens or code using only the approved tokens and components; adapters for Tailwind v3/v4, Blade, Livewire, Filament, React/Next, plain HTML. |
| `design-audit` | Renders desktop/tablet/mobile, runs automated checks, critiques screenshots, one fix pass. |

## Where things go

- **Claude (artifacts)**: directions and screens on a Design canvas artifact; the system in a Design
  System artifact the user reviews and approves.
- **Claude Code (repo)**: `design/BRIEF.md`, `DIRECTIONS.html`, `DESIGN.md`, `tokens.css` (source of
  truth), `system.html` (live preview template), `audit/`.

## Audit script

`skills/design-audit/scripts/audit.cjs` (Node + Playwright, optional axe-core) checks: font families,
body size discipline, tiny text above the fold, horizontal overflow, AA contrast, `transition: all`,
reduced motion, alt text, accessible names, form labels, `lang`, h1 count, touch targets, off-token
colors, and generated-design tells (eyebrows, decorative numbering, `<br>`+italic headlines,
middle-dot meta strings, dashes). Mark specimen areas with `data-audit-ignore` and display elements
with `data-display` to exempt them from the size rule.

```
npm i -g playwright axe-core && playwright install chromium
node skills/design-audit/scripts/audit.cjs http://localhost:8000 --out design/audit
```

Dependencies come from next to the script or the global install. `--use-project-deps` also loads them from
the current folder's `node_modules`, which runs that project's code: use it only on projects you trust.

## Locale

Portuguese (pt-BR) is a first-class case: glyph coverage, accent-safe display line-heights, text
expansion, `Intl` formats, and pt-BR writing conventions are part of the system phase.
