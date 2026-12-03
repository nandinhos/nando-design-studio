---
name: design-system
description: >
  Turns a confirmed brief into 2–3 design directions, then builds the chosen direction into a complete
  design system (color tokens for light and dark, type scale, spacing, radius, elevation, motion,
  components with all states, guidelines, and voice) presented for the user's approval. This skill
  should be used when the user asks to "create a design system", "generate design directions",
  "show me style options", "build the brand tokens", "criar o design system", "gerar direções de
  design", "opções de estilo", "/design-system", or when the studio skill reaches phases 2 and 3.
metadata:
  version: "0.1.0"
---

# Directions and design system

Shared craft rules live in the studio skill's references (the sibling folder `../studio/references/`
relative to this skill's base directory): read `craft.md` and `anti-patterns.md` before starting,
`i18n.md` when the interface is not in English, `environments.md` for where things go.

## Phase 2: Directions

### 2.1 Plan each direction on paper first
Write 2 or 3 directions (3 when the brief is open, 2 when it is narrow). Each direction:

- **Name** and a one-sentence idea tied to the subject ("Ledger: the calm precision of a well-kept
  account book").
- **Source materials**: 3 to 5 real things from the subject's world the look is drawn from.
- **Palette**: 5 or 6 named hex values with roles (background, surface, text, muted, accent, extra).
- **Type**: family or pair, with the role of each and why it fits.
- **Layout concept**: one sentence plus a small ASCII wireframe of the opening screen; alignment rule.
- **Signature move**: the one bold element.
- **Motion** (cinematic and immersive briefs): concept sentence, the physics, and a storyboard of 3 to 6
  beats, per `motion.md`. Directions must also differ in what moves and why.
- **Risk**: what could go wrong with it, honestly.

Directions must differ on at least three axes (palette temperature/value, type genre, layout
structure, signature move). Three colorways of one layout are one direction.

### 2.2 Review against the defaults
Run the test from `anti-patterns.md` on every element of every direction. If an element would appear
for any similar brief, replace it. In the presentation, list in one line per direction what was
changed and why. This review is mandatory and visible.

### 2.3 Render the boards
Each board shows: palette swatches with hex and contrast of text on background, a type specimen in the
real language (headline, paragraph, small text, numbers), the opening screen as a small but faithful
mock with real copy, and one component (primary button + input) in the direction's style. For cinematic
and immersive briefs the opening runs live with its signature motion; a still image cannot be judged.
Animate only the board in view.

- **Artifact mode**: create a Design canvas artifact with one artboard per direction, following the
  instructions the type returns. Keep this canvas for the Apply phase.
- **No Design type**: show the boards as an inline visual.
- **Code mode**: write `design/DIRECTIONS.html` (self-contained, side-by-side boards), screenshot it if
  a browser is available.

### 2.4 Let the user pick
One AskUserQuestion: each direction as an option (with its one-sentence idea), plus "Mix" (free text).
The user may also ask for a new round; then change the axes that did not land, not everything.

## Phase 3: The system

Build the chosen direction into a complete, coherent system. The token structure is in
`references/token-schema.md`; follow it so every downstream skill and stack adapter can rely on it.

### 3.1 Contents (all required)
1. **README**: brief summary, the direction's idea, source materials, the signature move, and five to
   eight principles specific to this brand ("Numbers are always the largest thing on a card").
2. **Color**: neutral ramp, accent ramp, semantic set, role tokens for light and dark, with contrast
   ratios for each text/background pair. Dark theme designed, not inverted.
3. **Typography**: families with loading strategy, the role scale (display, heading, body, small,
   optional compact), weights, line-heights, tracking, measure, numeral style; pangram in the
   interface language.
4. **Space and layout**: spacing scale, containers, grid, section rhythm, alignment rule.
5. **Shape and depth**: radius hierarchy, border widths, elevation levels.
6. **Motion**: level, durations, easing curves, reduced-motion behavior; the one ambient moment (calm) or
   the storyboard, physics, scene parameters, and fallbacks (cinematic, immersive).
7. **Components** with previews of every state (default, hover, focus-visible, active, disabled,
   loading, error where relevant): button (primary, secondary, quiet), text input, select, checkbox,
   radio, switch, segmented control, tabs, link, card or list item, table row, navigation (desktop and
   collapsed), alert, toast, modal, empty state, skeleton.
8. **Patterns**: the opening screen pattern for the format, a form layout, a data view layout.
9. **Voice**: five copy rules with do/don't examples in the interface language, button verb list,
   error and empty-state templates (see `copy.md`).
10. **Do / don't**: six visual pairs that guard the identity, including the defaults this brand must
    avoid.

### 3.2 Self-check before showing
- Every text/background pair in both themes meets its contrast target; fix tokens, not individual
  components.
- Body sizes below the opening screen limited to heading, body, small (+ compact for data UIs).
- All values on the scales; no orphan values.
- Language checks from `i18n.md` (accents at display size, expansion in buttons and nav).
- The signature move appears in the system as a documented pattern, so it survives application.

### 3.3 Deliver for approval (Gate B)
- **Artifact mode**: create a Design System artifact from the type and fill it following the
  instructions its creation returns (tokens, components with live previews, guidelines). Create it
  only once the content above is ready.
- **Code mode**: write `design/tokens.css` (start from `templates/tokens.css`), `design/DESIGN.md`
  (sections 1, 7–10 in prose with code samples), and `design/system.html` (copy
  `templates/system-preview.html`, which renders swatches, type, spacing, and components from
  `tokens.css` automatically; add brand-specific components). Screenshot it if a browser is available.

Ask for approval in one question: "Approve system", "Adjust" (free text). Name what approval locks:
tokens, type, components, voice. Iterate on feedback by editing the same artifact or files. After
approval, hand off to the design-apply skill.
