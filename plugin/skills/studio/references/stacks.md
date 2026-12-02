# Applying the system to a stack

Respect what the project already uses. Detect the stack before writing anything: `package.json`,
`composer.json`/`composer.lock`, `tailwind.config.*`, CSS entry files, `app/Providers/Filament/*`.
Check versions in the lockfiles and follow the installed major version's conventions.

The source of truth is always `design/tokens.css` (CSS custom properties). Every stack adapter maps to
those variables instead of duplicating values.

## Plain HTML / CSS
- Import `tokens.css` first; write components against role variables (`var(--color-accent)`).
- One stylesheet, low-specificity class names; avoid type selectors fighting class selectors on
  margins and padding (a common cause of spacing that "won't change").

## Tailwind CSS v4
Map tokens in the CSS entry with `@theme`, referencing the custom properties so dark mode flips with
one attribute:

```css
@import "tailwindcss";
@import "../design/tokens.css";

@theme inline {
  --color-bg: var(--color-bg);
  --color-surface: var(--color-surface);
  --color-text: var(--color-text);
  --color-muted: var(--color-text-muted);
  --color-accent: var(--color-accent);
  --font-sans: var(--font-body);
  --font-display: var(--font-display);
  --text-heading: var(--text-heading);
  --text-body: var(--text-body);
  --text-small: var(--text-small);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
  --radius-lg: var(--radius-lg);
}
```

Then forbid arbitrary values for color, size, and spacing in the build (`bg-[#…]`, `text-[17px]`); if
one is needed, it belongs in the system.

## Tailwind CSS v3
Extend `theme` in `tailwind.config.js` with `colors: { accent: 'var(--color-accent)', … }`, using
`rgb(var(--x) / <alpha-value>)` channels if opacity modifiers are needed.

## Laravel Blade
- Load `tokens.css` and fonts in the main layout `<head>`, via Vite.
- Build anonymous components (`resources/views/components/button.blade.php`, `input`, `card`,
  `field`, `empty-state`) that encode the system's variants and states with `@props` and
  `$attributes->class([...])`. Pages compose components; they do not restyle them.
- Put `lang` on `<html>` from `app()->getLocale()` (`str_replace('_', '-', …)`).

## Livewire
- Loading states: `wire:loading` with the system's skeleton or spinner component, `wire:loading.attr="disabled"`
  on submit buttons; dirty and error states with the system's field component.
- Keep transitions on Alpine (`x-transition`) within the system's durations and easing.

## Filament (admin panels)
Filament has its own component system; theme it, do not fight it.
- Panel colors in the panel provider: `->colors(['primary' => Color::hex('#…'), 'gray' => Color::…, …])`,
  using the system's accent and neutral hues. Font with `->font('Family')`.
- Deeper styling needs a custom theme: `php artisan make:filament-theme`, then register it with
  `->viteTheme('resources/css/filament/admin/theme.css')`.
- Filament v4 themes are Tailwind v4: the theme file imports Filament's base theme and declares
  `@source` paths for app views; add the `@theme` mapping and token import there. Filament v3 themes
  use Tailwind v3 and a `tailwind.config.js` preset. Check the installed version first.
- Apply the system to the frontend (public site) fully; in the panel, limit changes to color, font,
  radius, density, and the login/brand area, so upgrades stay painless.

## React / Next.js
- Import `tokens.css` in the root layout. With Next, load fonts with `next/font` and expose them as
  `--font-body` and `--font-display` variables.
- Components get variants via a small `cva`-style map or data attributes, never ad hoc class strings
  per page.
- With shadcn/ui, map its CSS variables (`--background`, `--foreground`, `--primary`, `--radius`, …)
  to the system's role tokens instead of editing component files.

## Dark mode switch
Use `[data-theme="dark"]` on `<html>` (and `prefers-color-scheme` as the default when no choice is
stored). Set `color-scheme: light dark` so native controls follow.
