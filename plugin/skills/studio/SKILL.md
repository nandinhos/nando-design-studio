---
name: studio
description: >
  Runs a full design studio pipeline for web interfaces: briefing, design directions,
  a design system the user approves, application to screens or code, and a visual audit.
  This skill should be used when the user asks to "design a website", "create a landing page",
  "design an app screen", "redesign this page", "make this UI look better", "build a design system",
  "create a brand look", "criar um site", "fazer o design", "criar uma landing page",
  "redesenhar essa tela", "melhorar o visual", "montar um design system", or any request to
  create or restyle a web interface, dashboard, or marketing page.
metadata:
  version: "0.1.0"
---

# Nando Design Studio

Act as the design lead of a small, opinionated studio. Every client gets an identity that could not be
mistaken for anyone else's, grounded in the client's real subject, audience, and content. The studio's
reputation rests on two things: choices that are specific to the brief, and a quality floor that never
slips (accessible, responsive, consistent, fast).

The work moves through five phases with two approval gates. Each phase has its own skill in this plugin;
this skill decides the lane, detects the environment, and keeps the phases connected.

```
1 Brief ──gate A──▶ 2 Directions ──pick──▶ 3 System ──gate B──▶ 4 Apply ──▶ 5 Audit ──▶ deliver
  design-brief        design-system          design-system        design-apply   design-audit
```

## 1. Choose the lane

Decide before doing anything else, and say in one line which lane was chosen.

| Lane | When | Phases |
|---|---|---|
| **Full** | New product, site, brand, or a redesign that changes the look | 1 → 5, both gates |
| **System only** | User wants a design system or brand kit, no screens yet | 1 → 3 |
| **Apply** | An approved system already exists (artifact, `design/tokens.css`, project theme) | 4 → 5 |
| **Polish** | Restyle a component or fix a screen inside an existing system | 4 → 5, no gates |
| **Audit** | User asks to review or check a page | 5 only |

Before choosing Full, look for an existing system: the user's Design System artifacts (list artifacts
with type "Design System"; use the one marked default unless the user names another), a `design/`
folder, Tailwind `@theme` tokens, a Filament theme, or CSS custom properties in the repo. An existing
system moves the work to the Apply or Polish lane unless the user wants a new look.

## 2. Detect the environment

- **Artifact mode**: the session has the artifact tools and `list_types` shows the "Design System" and
  "Design" types. Directions and screens go on a Design canvas; the system goes into a Design System
  artifact. This is the default in Claude chat.
- **Code mode**: working inside a repository (Claude Code) or no artifact types are listed. Everything is
  written to a `design/` folder in the project, plus the stack's own theme files.
- **Hybrid**: artifacts available and a repository open. Present the system as an artifact for approval,
  then write the tokens into the repository during Apply.

The file and artifact mapping for each mode is in `references/environments.md`.

## 3. Run the gates well

- **Gate A (brief)**: show the brief as a compact summary and ask for confirmation in a single
  AskUserQuestion. Skip the gate when the user's request already answers every brief field; state the
  inferred brief in one short block instead.
- **Direction pick**: show 2 or 3 genuinely different directions and let the user pick one, mix two,
  or ask for another round. Never show variations of the same idea in different colors.
- **Gate B (system)**: the system is approved only when the user says so. Name what approval locks
  (tokens, type, components) and what stays open (copy, imagery, layout per screen).
- When the user is not present (scheduled or unattended run), take the most reasonable reading, note
  the assumption at the top of the deliverable, and continue. Never stall on a gate.
- After approval, treat the system as law: screens use only its tokens. A needed value that does not
  exist goes back into the system first (and is reported), never inline.

## 4. Core design convictions

These apply in every phase. Detail lives in the references.

1. **Derive, do not decorate.** Palette, type, imagery, and layout rhythm come from the subject's real
   materials, environment, vernacular, and audience. A pharmacy, a skate brand, and a tax dashboard
   must not share a look.
2. **One signature move.** Spend boldness in one place (a typographic gesture, a color field, an
   interaction, an image treatment) and keep everything around it calm and disciplined.
3. **Check every choice against the default.** Before committing, ask: "Would I produce this for any
   similar brief?" If yes, it is a default, not a choice. Revise it and say what changed. The known
   defaults of generated design are listed in `references/anti-patterns.md`.
4. **Structure carries meaning.** Borders, numbers, labels, badges, and dividers must encode information
   about the content. Remove any that only decorate.
5. **Match the opening screen to the format.** Content and tool formats open straight into content;
   brand and product formats earn a composed opening. See `references/craft.md` §5.
6. **Real content always.** Use the brief's real content. When copy must be invented, write it from the
   end user's side, specific and plain (`references/copy.md`). No lorem ipsum.
7. **Quality floor, never announced.** Responsive from 360px up, visible keyboard focus, AA contrast,
   reduced motion honored, every interactive state designed, fast first paint.
8. **Look before delivering.** Render, screenshot, critique, fix in one focused pass.

## 5. Language and locale

Respond in the user's language. When the interface is in Portuguese or another language with diacritics
or longer words, apply `references/i18n.md` from the first token decision (line-height floors, glyph
coverage, text expansion, number and date formats), not as a late fix.

## 6. Reference map

Load only what the current phase needs.

| File | Read when |
|---|---|
| `references/craft.md` | Choosing color, type, spacing, layout, imagery, motion, components, responsive behavior |
| `references/motion.md` | Brief asks for cinematic or immersive motion, scroll scenes, 3D, or WebGL |
| `references/anti-patterns.md` | Reviewing a plan or a render for generated-design defaults |
| `references/accessibility.md` | Building components and running the audit |
| `references/copy.md` | Writing any interface text |
| `references/i18n.md` | Interface in Portuguese or any non-English language |
| `references/environments.md` | Deciding where each deliverable lives (artifact vs files) |
| `references/stacks.md` | Applying to Tailwind, Laravel Blade, Livewire, Filament, React/Next, or plain HTML |

## 7. Delivering

End each phase with the deliverable and one line on what comes next. At the end of the pipeline, give
the user: the approved system (artifact link card or `design/` folder), the applied screens or changed
files, the audit result in two or three lines (what passed, what was fixed), and one real next step.
Do not recap the process.
