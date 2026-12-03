# Token schema

Every system uses these names so apply, audit, and stack adapters work without guessing. Add brand-
specific tokens with the same prefixes; never rename the core ones.

## Primitives (raw values, not used by components directly)

```
--neutral-0 … --neutral-1000     9–11 steps, tinted toward the brand hue
--accent-100 … --accent-900      accent ramp
--{second}-100 … --{second}-900  optional second brand color
--success-500 --warning-500 --danger-500 --info-500 (+ -100 subtle, -700 strong)
```

## Color roles (what components use; redefined under [data-theme="dark"])

```
--color-bg               page background
--color-surface          subtle secondary surface (sections, sidebars)
--color-surface-raised   cards, popovers, inputs
--color-border           dividers and input borders (≥ 3:1 for input borders)
--color-text             primary text
--color-text-muted       secondary text (≥ 4.5:1 on bg, surface, surface-raised)
--color-accent           primary actions, key highlights
--color-accent-hover
--color-accent-subtle    selected rows, tinted backgrounds
--color-on-accent        text on accent (≥ 4.5:1)
--color-focus-ring       focus outline (≥ 3:1 on all surfaces)
--color-success --color-warning --color-danger --color-info (+ -subtle variants)
```

## Typography

```
--font-display  --font-body  (--font-code only for developer tools)
--text-display   clamp() fluid, hero/page title only
--text-heading   section headings
--text-body      all running text, inputs, buttons
--text-small     captions, helper text (≥ 0.8125rem)
--text-compact   optional, dense tables only
--leading-display --leading-heading --leading-body
--tracking-display --tracking-caps
--weight-regular --weight-medium --weight-bold (+ --weight-display)
--measure        e.g. 65ch
```

## Space, layout, shape, depth

```
--space-1 … --space-10           4 8 12 16 24 32 48 64 96 128 (px, expressed in rem)
--section-y                      fluid section padding
--container-prose --container-content --container-wide
--radius-sm --radius-md --radius-lg --radius-full
--border-thin --border-thick
--shadow-raised --shadow-overlay --shadow-modal   tinted with the background hue
```

## Motion

```
--duration-fast (120ms) --duration-base (200ms) --duration-slow (320ms) --duration-entrance
--ease-out  cubic-bezier(0.22, 1, 0.36, 1)
--ease-in-out

/* cinematic and immersive only */
--duration-scene (900ms)  --stagger (60ms)
--scene-*                 scene colors, read by the WebGL code from CSS so both themes stay in sync
```

## Exporting

From `tokens.css`, derive on demand: Tailwind `@theme` mapping, Filament `Color::hex()` values,
shadcn variables, or a W3C design-tokens JSON (`$value`, `$type`) for design tools. The CSS file stays
the source of truth.
