---
name: design-audit
description: >
  Audits a rendered web page or screen against the studio's design rules: renders desktop, tablet,
  and mobile, takes screenshots, runs automated checks (type discipline, contrast, overflow, touch
  targets, labels, motion, off-token colors, generated-design tells, console errors), then does a visual critique and
  one focused fix pass. This skill should be used when the user asks to "audit this page", "review
  the design", "check the UI", "does this look generic", "revisar o design", "auditar a página",
  "conferir o visual", "/design-audit", or after the design-apply skill finishes.
metadata:
  version: "0.1.0"
---

# Design audit

Shared rules: `../studio/references/` relative to this skill's base directory (`anti-patterns.md`,
`accessibility.md`, `craft.md`, `i18n.md`).

## 1. Render
- **Code mode**: start the project's dev server, or serve static files (`npx serve <dir>` or
  `python3 -m http.server`) so fonts and assets load. A `file://` URL works for a single
  self-contained page, but stylesheets may not be inspectable.
- **Artifact mode**: use the artifact viewer or emulator skill when available to screenshot the
  published artifact; otherwise audit the local HTML before publishing.

## 2. Run the automated checks
```
node <this skill's base directory>/scripts/audit.cjs <url> --out design/audit
```
Options: `--max-sizes 4` for dense data interfaces, `--wait 1500` for slow loads. The script needs
Playwright (`npm i -g playwright && playwright install chromium`); it adds an axe-core WCAG pass
when `axe-core` is installed, and any axe violation counts as a fail. Every viewport also records
`console-errors` (`console.error` messages, uncaught `pageerror` exceptions, and navigation errors),
which fails if any error occurs. Dependencies are
looked up next to the script, then globally. It writes screenshots for desktop (top and full), tablet,
and mobile, plus `audit.json`, and prints a pass/warn/fail summary.

`--use-project-deps` also loads Playwright and axe-core from the current folder's `node_modules`, which
runs that project's code on the user's machine. Never add it on your own: ask the user to confirm that
they trust the project first. A project script that already passes it (such as `npm run audit`) runs
project code too, so the same confirmation applies.

On pages with a `<canvas>`, two more checks run: `canvas-contrast` samples the rendered pixels behind each
text that overlaps a canvas (one frame, so also look at the other states), and `canvas-reduced-motion`
fails when a canvas keeps moving under `prefers-reduced-motion`.

If the script cannot run (no Node, no browser), do the same checks by reading the code and say which
checks were manual.

## 3. Look at the screenshots
Open the screenshots with the Read tool and critique like a design lead, in this order:
1. **Identity**: is the signature move present and is the page specific to the brief? Would this page
   pass for a different client? Run the test from `anti-patterns.md`.
2. **Opening screen**: right format (content-first or composed)? Headline whole, not clipped, accents
   intact? One clear action?
3. **Hierarchy and rhythm**: one focal point per section, grouping by proximity, pacing varies, the
   bottom half as crafted as the top.
4. **Consistency with the system**: only system components and values; radii, shadows, and spacing on
   the scale.
5. **Mobile**: nav collapse works, nothing cramped or overflowing, readable sizes, targets reachable.
6. **States**: hover/focus visible (take a focused-state screenshot if unsure), empty and error states
   exist for data and forms.
7. **Copy**: plain, user-side, no hype words, consistent action names, locale formats.

## 4. Fix in one focused pass
Fix every fail and every warning that is a real problem, in the system first when the cause is a
token (contrast, sizes), in components second, in pages last. Re-run the script once to confirm.
Do not loop indefinitely: after one fix pass and one re-run, report what remains and why.

Warnings that are deliberate (a dash in user-supplied text, a pt-BR travessão, an intentional fourth
size in a data table) are kept and noted.

## 5. Report
Two or three lines to the user: what passed, what was fixed, anything left for their decision. Send the
key screenshots (desktop top and mobile) when the user is not watching the build live.
