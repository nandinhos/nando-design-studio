---
name: design-apply
description: >
  Applies an approved design system to real screens: pages, landing pages, app screens, dashboards,
  or an existing codebase (HTML, Tailwind, Laravel Blade, Livewire, Filament, React/Next), using only
  the system's tokens and components. This skill should be used when the user says "apply the design
  system", "build the page with our system", "design the screens", "restyle this page", "aplicar o
  design system", "montar as telas", "aplicar o visual no projeto", "/design-apply", or when the
  studio skill reaches phase 4.
metadata:
  version: "0.1.0"
---

# Apply the system

Shared craft rules live in the studio skill's references (`../studio/references/` relative to this
skill's base directory). Read `craft.md` §4–9, `copy.md`, and `stacks.md` for code work; `i18n.md` for
non-English interfaces.

## 1. Load the system
Find the approved system: the Design System artifact from this project (or the user's default one), or
`design/tokens.css` + `design/DESIGN.md` in the repo. Read its README principles and the signature
move. If no approved system exists and the change is more than a polish, go back to the design-system
skill; for a polish, derive tokens from the existing code and stay inside them.

## 2. Plan each screen before building
For every screen, write a short plan:
- the screen's primary job and the one action that matters;
- the opening screen pattern (content-first or composed, per `craft.md` §5);
- section list with pacing (which section is the full-bleed moment, which is quiet);
- for cinematic and immersive systems, the storyboard mapped to sections and the fallback of each scene
  (`motion.md`);
- where the signature move appears (once per page, usually in the opening or the key moment);
- the states to build (empty, loading, error) for any data or form.

Check the plan against `anti-patterns.md`; fix defaults before writing code.

## 3. Build
- **Only system values.** Colors, sizes, spaces, radii, shadows, durations come from tokens. If a
  needed value is missing, add it to the system (artifact or `tokens.css`), mention it in the
  delivery, then use it. No inline hex, no arbitrary Tailwind values, no in-between font sizes.
- **Only system components.** Compose screens from the system's components and patterns. New
  components follow the system's shape, density, and state rules and are added back to the system.
- **Real content** from the brief, in the interface language, formatted per locale.
- **All states**: hover, focus-visible, active, disabled, loading; empty, error, skeleton for data.
- **Responsive from 360px**, nav collapse as defined in the system, no horizontal overflow.
- **Performance**: font loading per the system, explicit image dimensions, lazy media below the fold,
  no heavy JS for decoration.
- Keep CSS specificity flat; avoid element selectors that fight component classes on spacing.

### Artifact mode
Add the screens as new artboards on the project's Design canvas (desktop 1440 and mobile 390 for each
key screen), following the Design type's instructions. Reference the Design System artifact as the
system.

### Code mode
Detect the stack and follow `stacks.md`: wire `tokens.css` into the build, map tokens to the
framework's theme, create or update reusable components first, then pages. Run the dev server or a
static server so the audit can render the result.

## 4. Hand off to the audit
After building, always run the design-audit skill on the result before delivering. Deliver only after
its fix pass.
