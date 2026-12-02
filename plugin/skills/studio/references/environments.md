# Where each deliverable lives

## Artifact mode (Claude chat with artifact types)

| Phase | Deliverable | Where |
|---|---|---|
| Brief | Brief summary | Reply in chat; becomes the README intro of the system |
| Directions | 2–3 direction boards | A Design canvas artifact, one artboard per direction (or inline visual if no Design type) |
| System | Tokens, type, spacing, components, guidelines, voice | A Design System artifact |
| Apply | Screens, pages, mockups | The same Design canvas, new artboards per screen and viewport |
| Audit | Findings and fixes | Short reply; fixes published to the artifact |

Rules:
- Before creating, list the artifact types; create from the "Design System" and "Design" types and
  follow the instructions their creation returns (they define the file layout to publish).
- Before creating a new system, list the user's existing Design System artifacts; reuse the default
  one when the user wants their own brand.
- Create each artifact once, when the material for it is ready. Revise by publishing changed files
  to the same artifact, never by making a new one per revision.
- If the type list is empty or the tools are missing, fall back to a single self-contained HTML page
  per deliverable published as a hand-built artifact.

## Code mode (Claude Code, a repository)

```
design/
  BRIEF.md            # the confirmed brief
  DIRECTIONS.html     # 2–3 direction boards side by side (open in browser)
  DESIGN.md           # the approved system: rationale, rules, component guidance, voice
  tokens.css          # source of truth: CSS custom properties, light + dark
  system.html         # live preview page of tokens and components (template provided)
  audit/              # screenshots and audit.json from the audit script
```

Rules:
- `tokens.css` is the only place raw values live. Stack adapters (Tailwind `@theme`, Filament colors,
  shadcn variables) reference it; see `stacks.md`.
- Render `DIRECTIONS.html` and `system.html` with a local server and screenshot them for the user when a
  browser is available; otherwise tell the user which file to open.
- Do not overwrite an existing `design/` folder without reading it; extend or version it
  (`DESIGN.md` gets a changelog section).

## Hybrid (artifacts available and a repository open)

Approve in artifacts (users comment and review there), then write the approved values to
`design/tokens.css` and `design/DESIGN.md` in the repo during Apply, noting the artifact link at the
top of `DESIGN.md` as the visual reference.
