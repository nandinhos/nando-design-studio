# Motion

Motion has an intensity level, set in the brief. The level decides the budget; the rules in "Always"
apply to every level. When the brief says nothing, use **calm**.

| Level | What it means | Use when |
|---|---|---|
| **Calm** | Reactive motion plus one ambient moment | Tools, dashboards, docs, shops, most sites |
| **Cinematic** | A choreographed opening, scroll-driven scenes, continuous transitions between states | Launches, portfolios, brand stories |
| **Immersive** | A real-time scene (WebGL) is the main visual and explains the subject | The brief explicitly asks for it, and the subject has a structure or process worth staging |

## Concept before technique

1. **Find what moves in the subject.** List the real processes: what enters, what is tested, what is
   blocked, what returns. The scene stages one of them. If the same scene would fit another client,
   discard it.
2. **Write the motion concept** in one sentence: object, force, meaning ("a beam is split in two because
   two versions are compared").
3. **Write the storyboard**: 3 to 6 beats. For each: trigger (load, scroll range, click, pointer), what
   changes, what the viewer learns, duration. A beat that teaches nothing is cut.
4. **Pick the physics once**: mass, friction, light, or cut. Every movement in the project obeys it.

## Choreography

- One lead per beat. Supporting elements follow by 40 to 90ms; a full sequence stays under 1.6s.
- The first text and the main action are readable and usable from the first frame. No intro blocks them.
- Large objects move slower than small ones. Exits are about 30% shorter than entrances.
- Moves are interruptible: a new target starts from the current position (spring or damping).
- Continuity over fades: an object that persists between states travels, it does not vanish and return.
- Scroll stays native. Scenes read scroll position (`position: sticky` + progress); they never capture
  the wheel, snap by force, or lengthen the page beyond what the content needs.
- Pointer response is a change of view or light of a few degrees, never required to understand.

## Immersive scenes (WebGL)

- **Camera, light, material** come from the direction: name the lens (wide, long, orthographic), the key
  light and where it comes from, and the materials. Default lighting and grey plastic read as a demo.
- **Labels are HTML**, positioned from projected 3D points, so they stay sharp, selectable, translated.
- **Text sits on a calm area or a solid surface.** The worst frame must meet AA, not the best one.
- **Every state is reachable without scroll or pointer**: real buttons or links drive the same beats.
- **Deterministic time**: support a `?t=` parameter (seconds) that freezes the scene, for screenshots.
- **Budget**: device pixel ratio capped at 2 (1.5 on small screens), under 200 draw calls, scene code and
  library under 250 KB gzip, loaded after the first text paints. Vendor the library; no CDN.
- **Lifecycle**: render only while visible (`IntersectionObserver` + `visibilitychange`), stop the loop when
  nothing moves, handle `webglcontextlost`.

| Condition | The page shows |
|---|---|
| `prefers-reduced-motion: reduce` | A composed still frame; state changes are instant |
| No WebGL or context lost | An SVG or CSS drawing of the same structure |
| No JavaScript | All text and the same static drawing |
| Frames above 24ms for one second | Lower pixel ratio first, then no shadows |

The canvas is `aria-hidden="true"`; the structure it shows also exists as text (list, steps, or table).

## Always

- Animate `transform`, `opacity`, `clip-path`. Name properties in `transition`; never `transition: all`.
- Honor `prefers-reduced-motion` in CSS **and** in JavaScript (`matchMedia`, including live changes).
- Anything that moves by itself for more than 5 seconds has a visible pause control (WCAG 2.2.2).
- Nothing flashes more than three times per second.
- No idle loop without meaning: if it repeats, it represents something that repeats.

## Defaults to refuse

Listed in `anti-patterns.md` under "Motion and 3D". "Premium" is not a look: it is precise timing,
consistent physics, specific materials, and nothing extra.
