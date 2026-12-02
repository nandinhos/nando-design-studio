# Accessibility floor

Meet WCAG 2.2 AA without announcing it. The audit script checks the items marked (auto).

## Structure
- `<html lang="…">` set to the interface language (auto).
- Landmarks: one `header`, `nav`, `main`, `footer`; one `h1` per page; headings in order, no skipped
  levels for styling (auto for h1 count).
- A "skip to content" link as the first focusable element on content-heavy pages.
- Buttons are `<button>`, links are `<a href>`. No clickable `div`s.

## Color and contrast
- Text ≥ 4.5:1; large text ≥ 3:1 (auto, approximated against the effective background).
- Input borders, focus rings, icons that carry meaning ≥ 3:1 against adjacent colors.
- Color is never the only signal: errors also get an icon or text, links in prose get underline or
  weight, chart series get labels or patterns.

## Keyboard and focus
- Every interactive element reachable and operable by keyboard in visual order.
- Visible `:focus-visible` style on every interactive element: a 2px+ ring using `focus-ring`, offset
  from the element, ≥ 3:1 against the background. Never remove outlines without a replacement.
- Focus is trapped inside open modals and returns to the trigger on close; Escape closes overlays.

## Names and labels
- Every image has `alt` (empty `alt=""` for purely decorative) (auto).
- Every button and link has an accessible name; icon-only buttons get `aria-label` (auto).
- Every input has a visible `<label>` (placeholder is not a label) (auto).
- Errors are linked with `aria-describedby` and announced (`aria-live="polite"` region for async).

## Touch and motion
- Targets ≥ 44×44px on touch layouts, 24×24px minimum anywhere (auto at 390px).
- `prefers-reduced-motion: reduce` removes non-essential movement (auto: rule present).
- Nothing flashes more than three times per second; auto-playing media can be paused.

## Content
- Text resizes to 200% without loss; layout reflows at 320 CSS px without horizontal scroll (auto at 390).
- Line-height ≥ 1.5 for body text; paragraph spacing ≥ 1.5× font size.
- Time limits are adjustable; session expiry warns the user.
