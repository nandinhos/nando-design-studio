# Craft reference

The working rules of the studio. Each rule has a reason; when the brief gives a reason to break one,
break it on purpose and say why.

## 1. Color

**Source the palette from the subject.** List three to five real materials, places, or objects from
the subject's world (a bakery: oven steel, flour, burnt crust, enamel tins). Sample hues from them.
That list is the justification for the palette and goes into the system's README.

**Range beyond the reflexes.** Generated design gravitates to cream with terracotta, near-black with
one acid accent, and slate with neon violet glow. Unless the brief asks for those, consider the wider
field: saturated color blocking, deep greens/inks/oxbloods/marines as the dark, cool stone and
metal neutrals, sun-washed pastels, clean gallery white with one strong hue, duotones.

**Build the palette as roles, not swatches.**
- Neutral ramp of 9 to 11 steps, slightly tinted toward the brand hue (pure grey reads as unfinished).
- One primary accent with a 3-step mini ramp (base, hover, subtle background).
- Optional second accent only if the brand genuinely has two colors.
- Semantic set (success, warning, danger, info) tuned to sit inside the palette, used only for state.
- Generate ramps in OKLCH so lightness steps are perceptually even; output hex alongside.

**Role tokens** the system must define: `bg`, `surface`, `surface-raised`, `border`, `text`,
`text-muted`, `accent`, `accent-hover`, `accent-subtle`, `on-accent`, `focus-ring`, plus the semantic
set. Components reference roles, never raw ramp steps.

**Contrast targets.** Body and muted text ≥ 4.5:1 on every surface they sit on. Large text (≥ 24px, or
≥ 18.66px bold) and UI component boundaries ≥ 3:1. Check muted text on `surface-raised`, the most common
failure.

**Dark theme is a redesign, not an inversion.** Surfaces get lighter as they rise (elevation by
lightness, not shadow). Desaturate and lighten the accent slightly so it does not vibrate. Avoid pure
#000 backgrounds unless the brand is built on it; avoid tinted near-black used only because it is the
default.

## 2. Typography

**Families.** One versatile family across weights, or two clearly different families with distinct
jobs. A third family only for code in developer tools. For numbers in prices, tables, timers, and
counters use `font-variant-numeric: tabular-nums` on the body face instead of a monospace label font.

**Selection.** Pick faces for the subject's character, not by category reflex. Display serif plus
neutral sans is the default pairing for anything "creative"; geometric, grotesk, humanist, condensed,
rounded, or slab faces are often the more specific answer. Confirm the face has the weights, the
language glyphs (see `i18n.md`), and tabular figures before choosing it.

**Scale by role.** Define the type scale as roles:

| Role | Use | Notes |
|---|---|---|
| `display` | Hero headline, page title of a marketing page, brand wordmark | Exempt from the body limit; fluid with `clamp()` |
| `heading` | Section headings (h2) | |
| `body` | Paragraphs, lists, inputs, buttons | One size for all running text |
| `small` | Captions, helper text, meta | ≥ 13px; never above the fold as primary content |

Below the opening screen use at most these three sizes (`heading`, `body`, `small`). Differentiate h3,
card titles, labels, and buttons with weight, family, color, or case, not with new in-between sizes.
Dense data interfaces may add one compact step (`compact`) for tables.

Derive sizes from a modular ratio (1.2 for dense apps, 1.25 to 1.333 for content, larger jumps for
display). Display: `clamp(2.75rem, 6vw + 1rem, 7.5rem)` as a starting point, tuned to word count.

**Setting.**
- Measure: 45 to 75 characters for running text (`max-width: 65ch` is a good default).
- Line-height: body 1.5 to 1.65 (serif slightly more), headings 1.15 to 1.3, display 0.95 to 1.1.
  Raise the display floor to 1.05+ for languages with accents on capitals.
- Tracking: tighten display (−0.01em to −0.04em); never track body text; if a label is set in caps,
  track it +0.04em to +0.08em (and prefer sentence case anyway).
- Keep all paragraphs and lists in a section at the same size. No oversized "lead" paragraph followed
  by smaller ones.
- Use the type itself as a design element in the signature moment: scale, weight contrast, width axis,
  placement, or a path. Avoid accenting one word in a headline with italics or a color.

**Loading.** Self-host or preconnect, `font-display: swap`, subset to the needed scripts, prefer a
single variable font file over many static weights, preload only the face used above the fold.

## 3. Space and layout

**Spacing scale (4px base):** 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Tokens `space-1` … `space-10`.
Every margin, padding, and gap comes from the scale.

**Proximity drives grouping.** Space inside a group < space between groups < space between sections.
Use roughly 1 : 2 : 4 ratios. Group with whitespace first, a 1px divider or surface tint second, a
bordered container last.

**Containers.** `prose` 65ch, `content` ~1200px, `wide` ~1440px, `full` bleed. Section padding fluid:
`clamp(4rem, 8vw, 8rem)` vertical for marketing pages, much tighter for apps.

**Grid.** 12 columns desktop, 8 tablet, 4 mobile, gutters from the scale. Break the grid deliberately
for the signature moment, not everywhere.

**Alignment.** Decide it per page and write it in the system: left-aligned text for anything longer
than two lines; centered only for short display moments.

**Radius has hierarchy.** Small for inputs and chips, medium for cards, large for sheets and media.
Nested corners: inner radius = outer radius − padding. Zero radius everywhere is as much a default as
one radius everywhere.

**Elevation has meaning.** 2 or 3 shadow levels tied to layering (raised, overlay, modal). Shadows tinted
with the background hue, not neutral black at 10%.

## 4. Composition below the fold

Vary pacing: full-bleed moments, asymmetric splits, focused reading columns, interactive tools,
quiet lists. Avoid falling into rows of identical three-card grids after the first screen. The last
section and the footer get the same care as the first screen.

## 5. Opening screen

**Content formats open into content.** News fronts, blogs, docs, dashboards, admin panels, search
results, directories, tools, and résumés start with the masthead or app chrome and real content in the
first viewport. Never push data or articles under a full-height banner.

**Brand formats earn a composed opening.** Products, brands, shops, events, portfolios, long-form
stories. Avoid the half-width headline beside a media box with a stat row underneath. Starting points
(combine, adapt, or invent):
- **Monumental center**: a wide display headline across most of the viewport, a short line, one action,
  and a live product view or interactive stage rising beneath it.
- **Full-bleed takeover**: edge-to-edge image, video, or canvas from `y = 0` behind a borderless header,
  type placed in a clean area of the image (composed for contrast, no muddy full-screen scrim).
- **Depth layering**: giant type behind a cut-out subject or object, action anchored low.
- **Poster**: tightly stacked display type over color blocks or shapes running off the edges.
- **Tool-first**: the product's main interaction itself as the opening (a calculator, a configurator,
  a search, a demo).

**Copy budget for the opening:** headline, at most two short supporting lines (~25 words), one primary
action. No stat strip, no divider row, no secondary ghost button by reflex.

**Header.** Single line on desktop; the brand mark visibly stronger than nav links; on hero pages let
the hero reach the top edge behind the header, and give a sticky header a surface once scrolled.

## 6. Imagery

- Imagery must earn its place; skip decorative photos inside dense tools.
- With an image generation tool: one unique image per slot, aspect ratio matched to the container,
  consistent lighting and palette across the set, prompts grounded in the real subject.
- Without one (the usual case in Claude): build visuals with SVG, CSS, or canvas (illustration,
  pattern, data-driven graphics, type as image), or use assets the user provides. Never guess remote
  image URLs; never reference local machine paths.
- Always set `width`/`height` (or `aspect-ratio`), meaningful `alt`, lazy load below the fold,
  modern formats (AVIF/WebP) when exporting rasters.

## 7. Motion

These are the rules of the **calm** level. For **cinematic** or **immersive** briefs, read `motion.md`: it
replaces the one-moment limit and adds choreography, WebGL, and fallback rules.

- **Reactive motion** (responds to user action: open, expand, confirm, drag) is welcome when it shows
  what changed. 120 to 240ms, ease-out such as `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Ambient motion** (not user-triggered) is spent once: one orchestrated load sequence or one scroll
  moment. Fade-and-rise on every section is a default; avoid it.
- Animate `transform`, `opacity`, `clip-path`. Name properties in `transition`; never `transition: all`.
- No idle bobbing or pulsing loops. Content must be legible at rest (never stuck at `opacity: 0` if JS
  fails).
- Honor `prefers-reduced-motion: reduce` by removing movement, keeping instant state changes.
- Scroll-driven stages only where they explain something (a product stepping through states); keep
  scrolling native in tools, feeds, docs, and data views.

## 8. Components and states

Design every interactive element in all its states: default, hover, focus-visible, active/pressed,
disabled, loading, and selected where relevant. Data views need empty, loading (skeleton), error, and
partial states. Forms need visible labels, helper text, inline validation, and error messages that
say how to fix the problem.

Choice controls: for modes, sizes, filters, and settings use segmented controls, tabs, radios,
switches, or selects, not clusters of separate bordered buttons. At most one primary action per
section; a second action only when the workflow truly has two.

## 9. Responsive behavior

- Mobile-first CSS; breakpoints where the content breaks, typically around 640, 768, 1024, 1280.
- Use container queries for components that live in different column widths.
- Navigation: define the collapsed pattern in the system (drawer, bottom bar, or condensed bar).
- Touch targets ≥ 44×44px on touch layouts; spacing between adjacent targets.
- No horizontal overflow at 360px; long words and URLs wrap (`overflow-wrap: anywhere` on user content).
- Test viewports: 390×844, 768×1024, 1440×900 (opening and scrolled).
