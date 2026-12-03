// Shared runtime for the three scenes: lifecycle, camera, labels, pause, reduced motion, frozen time, quality.
import * as THREE from 'three';
import { field } from './field.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const frozen = new URLSearchParams(location.search).get('t');
export const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));

export function mount(section, build, opts = {}) {
  const canvas = section.querySelector('canvas');
  const opening = section.querySelector('.opening');
  const beats = [...section.querySelectorAll('[data-beat]')];
  const note = section.querySelector('[data-note]');
  const pause = section.querySelector('[data-pause]');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { return; } // the SVG drawing under the canvas stays visible

  const css = (name) => new THREE.Color(getComputedStyle(section).getPropertyValue(name).trim());
  // Scene colors live in CSS. Each tinted target is read again when the theme changes.
  const tinted = [];
  const tint = (target, name) => { tinted.push([target, name]); return target; };
  const recolor = () => { for (const [t, name] of tinted) { if (t.isColor) t.copy(css(name)); else { const o = parseFloat(getComputedStyle(section).getPropertyValue(name)); if (o) t.opacity = o; } } };
  const world = build({ THREE, renderer, css, tint });
  recolor();
  const { scene, camera, views } = world;
  // Optional particle field, drawn on its own canvas behind a transparent scene.
  let dots = null;
  if (opts.field) {
    const under = document.createElement('canvas'); under.className = 'field'; under.setAttribute('aria-hidden', 'true'); canvas.before(under); scene.background = null;
    dots = field(opening, under, [section.querySelector('.copy'), section.querySelector('.panel'), document.querySelector('header nav')]);
  }
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const eye = new THREE.Vector3(), look = new THREE.Vector3(), v = new THREE.Vector3();
  const state = { beat: 0, time: 0 };
  let W = 1, H = 1, narrow = false, visible = false, raf = 0, last = 0, slow = 0, paused = false, still = reduce.matches || frozen !== null;
  let ratio = Math.min(devicePixelRatio, innerWidth < 720 ? 1.5 : 2);

  const labels = (world.anchors || []).map((a) => {
    const el = document.createElement('span');
    el.className = 'tag'; el.textContent = a.text; el.setAttribute('aria-hidden', 'true');
    opening.append(el);
    return { ...a, el };
  });

  function view() {
    const d = views[state.beat];
    return narrow && d.narrow ? { ...d, ...d.narrow } : d;
  }
  function frameCamera(dt, snap) {
    const d = view();
    const k = snap ? 1 : 1 - Math.exp(-2.6 * dt);
    const sway = world.sway ?? 0.5;
    v.set(d.eye[0] + pointer.x * sway, d.eye[1] - pointer.y * sway * 0.6, d.eye[2]);
    eye.lerp(v, k); look.lerp(v.set(...d.look), k);
    camera.position.copy(eye); camera.lookAt(look);
    if (camera.isOrthographicCamera) {
      const span = d.span ?? 10; world.span = snap ? span : damp(world.span ?? span, span, 2.6, dt);
      const half = world.span / 2, aspect = W / H;
      camera.top = half; camera.bottom = -half; camera.left = -half * aspect; camera.right = half * aspect;
      camera.updateProjectionMatrix();
    }
  }
  function place() {
    for (const l of labels) {
      l.object ? l.object.getWorldPosition(v) : v.set(...l.at);
      if (l.offset) v.add(new THREE.Vector3(...l.offset));
      v.project(camera);
      const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
      const inside = x > 60 && x < W - 60 && y > 72 && y < H - 20;
      l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      l.el.dataset.on = String(inside && !narrow && (l.beats ? l.beats.includes(state.beat) : true));
    }
  }
  function step(dt, snap = false) {
    state.time += dt;
    pointer.x = damp(pointer.x, pointer.tx, 4, dt); pointer.y = damp(pointer.y, pointer.ty, 4, dt);
    world.update(dt, state, pointer);
    frameCamera(dt, snap);
  }
  function draw(dt = 0) { dots?.draw(state.time, dt); scene.updateMatrixWorld(); renderer.render(scene, camera); place(); }
  // A composed still frame: run the simulation ahead without drawing, then draw once.
  function settle(seconds) {
    for (let i = 0; i < seconds * 60; i++) step(1 / 60);
    frameCamera(0, true); draw();
  }
  function loop(now) {
    raf = 0;
    if (!visible || paused || still || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    slow = dt > 0.024 ? slow + dt : 0;
    if (slow > 1) {
      slow = 0;
      if (ratio > 1) { ratio = Math.max(1, ratio - 0.5); resize(); }
      else if (renderer.shadowMap.enabled) { renderer.shadowMap.autoUpdate = false; }
    }
    step(dt); draw(dt);
    raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && visible && !paused && !still && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; narrow = W < 900;
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false);
    if (camera.isPerspectiveCamera) { camera.aspect = W / H; camera.fov = world.fov * (narrow ? 1.35 : Math.max(1, 1.6 / camera.aspect)); camera.updateProjectionMatrix(); }
    dots?.resize(); frameCamera(0, true); draw();
  }
  function setBeat(i) {
    dots?.gust((state.beat - i) * 700, 0);
    state.beat = i; world.onBeat?.(i, state);
    beats.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    if (note) note.textContent = beats[i].dataset.beat;
    if (still) settle(4); else if (paused) { frameCamera(0, true); draw(); } else wake();
  }

  beats.forEach((b, i) => b.addEventListener('click', () => setBeat(i)));
  pause?.addEventListener('click', () => {
    paused = !paused; pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? 'Retomar movimento' : 'Pausar movimento'; wake();
  });
  opening.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = opening.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1; pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  opening.addEventListener('pointerleave', () => { pointer.tx = pointer.ty = 0; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { threshold: 0.05 }).observe(opening);
  document.addEventListener('visibilitychange', wake);
  const retheme = () => { recolor(); dots?.recolor(); draw(); };
  window.addEventListener('themechange', retheme);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);
  reduce.addEventListener('change', () => { still = reduce.matches || frozen !== null; pause.hidden = still; still ? settle(4) : wake(); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); section.classList.remove('has-scene'); visible = false; });
  canvas.addEventListener('webglcontextrestored', () => { section.classList.add('has-scene'); visible = true; resize(); wake(); });

  if (pause) pause.hidden = still;
  section.classList.add('has-scene');
  setBeatLabel();
  function setBeatLabel() { beats.forEach((b, n) => b.setAttribute('aria-pressed', String(n === 0))); if (note && beats[0]) note.textContent = beats[0].dataset.beat; }
  const b0 = Number(new URLSearchParams(location.search).get('beat') || 0);
  resize(); new ResizeObserver(resize).observe(opening);
  if (b0 && beats[b0]) setBeat(b0);
  if (still) settle(frozen !== null ? Number(frozen) : 6);
}
