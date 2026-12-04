// Living flowchart: HTML nodes on an SVG map, a camera that travels between stages, and candidates walking the paths.
import { field } from './field.js';
import { nodes, edges, stages, frame, routes, flowEn } from './flow-data.js';

const NS = 'http://www.w3.org/2000/svg', SPEED = 230, DWELL = 0.45;
const reduce = matchMedia('(prefers-reduced-motion: reduce)'), params = new URLSearchParams(location.search), frozen = params.get('t');
const el = (tag, cls, parent, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; parent.append(e); return e; };
const svg = (tag, cls, parent) => { const e = document.createElementNS(NS, tag); e.setAttribute('class', cls); parent.append(e); return e; };

export function mountFlow(section) {
  const $ = (s) => section.querySelector(s), opening = $('.opening'), copy = $('.copy'), panel = $('.panel'), note = $('[data-note]'), pause = $('[data-pause]');
  const en = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const beats = [...section.querySelectorAll('[data-beat]')];
  const view = el('div', 'view', opening), map = el('div', 'map', view); view.setAttribute('aria-hidden', 'true'); opening.insertBefore(view, copy);
  const lines = svg('svg', 'lines', map), home = el('div', 'home', map), homeName = el('span', 'small', home, en ? flowEn.frame : frame.t);
  const N = {}, E = {};
  for (const [a, , b, , stage, label] of edges) {
    const g = svg('g', 'edge', lines); g.dataset.stage = stage;
    const tagText = label ? (en ? (flowEn.labels[label] || label) : label) : '';
    E[a + b] = { stage, base: svg('path', 'way', g), walked: svg('path', 'walked', g), tag: tagText ? el('span', 'choice-tag small', map, tagText) : null };
  }
  const tokens = svg('g', 'tokens', lines);
  for (const [k, d] of Object.entries(nodes)) {
    const txt = en && flowEn.nodes[k] ? flowEn.nodes[k] : d;
    const e = el('div', `node ${d.kind || ''}`, map); el('b', '', e, txt.t); if (txt.s) el('span', 'small', e, txt.s);
    N[k] = { e, hit: 0, stage: [0, 1, 2, 3, 4].find((s) => s && inside(d.w, stages[s].w)) };
  }
  N.core.stage = N.enh.stage = 3;
  const names = stages.slice(1).map((s, i) => { const e = el('div', 'stage-name', map); el('span', '', e, en ? flowEn.stages[i + 1] : s.t); return e; });
  function inside([x, y], [a, b, c, d]) { return x >= a && x <= c && y >= b && y <= d; }

  const dots = field(opening, $('canvas'), [copy, panel]);
  const cam = { x: 0, y: 0, s: 1, vx: 0, vy: 0 };
  let beat = 0, time = 0, spawn = 0, turn = 0, W = 1, narrow = false, area = [0, 0, 1, 1], list = [], visible = false, paused = false, raf = 0, last = 0, still = reduce.matches || frozen !== null;

  function size(k) { const d = nodes[k], c = d.kind === 'choice'; return narrow ? [c ? 150 : 150, c ? 110 : d.s ? 88 : 60] : [c ? 172 : 176, c ? 130 : d.s ? 84 : 60]; }
  function port(k, side) { const [x, y] = nodes[k][narrow ? 'n' : 'w'], [w, h] = size(k); return { l: [x - w / 2, y], r: [x + w / 2, y], t: [x, y - h / 2], b: [x, y + h / 2] }[side]; }
  // Orthogonal path with round corners.
  function path(a, sa, b, sb) {
    const p = port(a, sa), q = port(b, sb), h = (s) => s === 'l' || s === 'r'; let pts;
    if (!narrow && a === 'rev') pts = [p, [p[0], 500], [q[0], 500], q];
    else if (!narrow && a === 'rej') pts = [p, [1520, p[1]], [1520, q[1]], q];
    else if (h(sa) && h(sb)) { const m = (p[0] + q[0]) / 2; pts = [p, [m, p[1]], [m, q[1]], q]; }
    else { const m = (p[1] + q[1]) / 2; pts = [p, [p[0], m], [q[0], m], q]; }
    let d = `M${p}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [u, v, w] = [pts[i - 1], pts[i], pts[i + 1]], A = Math.hypot(v[0] - u[0], v[1] - u[1]), B = Math.hypot(w[0] - v[0], w[1] - v[1]), r = Math.min(18, A / 2, B / 2);
      if (r < 1) continue;
      d += `L${v[0] + ((u[0] - v[0]) / A) * r} ${v[1] + ((u[1] - v[1]) / A) * r}Q${v} ${v[0] + ((w[0] - v[0]) / B) * r} ${v[1] + ((w[1] - v[1]) / B) * r}`;
    }
    return `${d}L${q}`;
  }
  function layout() {
    const L = narrow ? 'n' : 'w', box = stages[0][L]; lines.setAttribute('viewBox', `0 0 ${box[2]} ${box[3]}`); lines.style.width = box[2] + 'px'; lines.style.height = box[3] + 'px';
    for (const [a, sa, b, sb, , , alt] of edges) {
      const [u, v] = narrow && alt?.n ? alt.n : [sa, sb], e = E[a + b], d = path(a, u, b, v);
      e.base.setAttribute('d', d); e.walked.setAttribute('d', d); e.len = e.base.getTotalLength(); e.walked.style.strokeDasharray = e.len;
      if (e.tag) { const p = e.base.getPointAtLength(e.len / 2); e.tag.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; }
    }
    for (const k in N) { const [x, y] = nodes[k][L], [w, h] = size(k); Object.assign(N[k].e.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px' }); }
    const f = frame[L]; Object.assign(home.style, { left: f[0] + 'px', top: f[1] + 'px', width: f[2] - f[0] + 'px', height: f[3] - f[1] + 'px' });
    names.forEach((e, i) => { const b = stages[i + 1][L]; e.style.left = b[0] + 'px'; e.style.top = b[1] + 'px'; e.style.setProperty('--w', b[2] - b[0] + 'px'); e.style.setProperty('--h', b[3] - b[1] + 'px'); });
  }
  function target() {
    const b = stages[beat][narrow ? 'n' : 'w'], [l, t, r, d] = area, s = Math.min((r - l) / (b[2] - b[0]), (d - t) / (b[3] - b[1]), narrow ? 1.15 : 1.45);
    // Never show empty space past the ends of the map while the rest of it is out of view.
    const all = stages[0][narrow ? 'n' : 'w'][2] * s, x = (l + r) / 2 - ((b[0] + b[2]) / 2) * s;
    return { s, x: all > r - l ? Math.min(l, Math.max(r - all, x)) : x, y: (t + d) / 2 - ((b[1] + b[3]) / 2) * s };
  }
  function camera(dt, snap) {
    const g = target(), cx = (area[0] + area[2]) / 2, cy = (area[1] + area[3]) / 2;
    if (snap) Object.assign(cam, g, { vx: 0, vy: 0, vs: 0 });
    else {
      // Move the point the camera looks at, so zoom and travel stay one gesture.
      const look = (c) => [(cx - c.x) / c.s, (cy - c.y) / c.s], [ax, ay] = look(cam), [bx, by] = look(g), z = Math.log(g.s / cam.s), K = 22, D = 8.6;
      cam.vx += ((bx - ax) * K - cam.vx * D) * dt; cam.vy += ((by - ay) * K - cam.vy * D) * dt; cam.vs = (cam.vs || 0) + (z * K - (cam.vs || 0) * D) * dt;
      const x = ax + cam.vx * dt, y = ay + cam.vy * dt; cam.s *= Math.exp(cam.vs * dt); cam.x = cx - x * cam.s; cam.y = cy - y * cam.s;
    }
    map.style.transform = `translate(${cam.x.toFixed(2)}px, ${cam.y.toFixed(2)}px) scale(${cam.s.toFixed(4)})`;
    map.style.setProperty('--zoom', cam.s.toFixed(3)); map.dataset.far = String(cam.s * 17 < 11.9);
  }
  function walk(dt) {
    spawn -= dt; if (spawn <= 0) { spawn = 1.7; launch(routes[turn++ % routes.length], 'cand'); }
    const born = [];
    list = list.filter((k) => {
      if (k.wait > 0) { k.wait -= dt; k.e.style.visibility = 'hidden'; return true; }
      const id = k.route[k.i] + k.route[k.i + 1], e = E[id]; k.at += SPEED * dt; k.e.style.visibility = '';
      if (k.at >= e.len) {
        const here = k.route[k.i + 1]; N[here].hit = 0.6; k.i++; k.at = 0; k.wait = DWELL; k.e.style.visibility = 'hidden';
        if (here === 'hipo' && k.i === 1) born.push([['hipo', 'base', 'ab'], 'base', DWELL]);
        if (here === 'rej') k.e.setAttribute('class', 'token no'); if (here === 'core' || here === 'enh') k.e.setAttribute('class', 'token yes');
        if (k.i >= k.route.length - 1) { k.e.remove(); return false; }
        return true;
      }
      const p = e.base.getPointAtLength(k.at); k.e.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`); return true;
    });
    born.forEach((b) => launch(...b));
    for (const k in N) { const n = N[k]; n.hit = Math.max(0, n.hit - dt); const on = String(n.hit > 0); if (n.e.dataset.hit !== on) n.e.dataset.hit = on; }
  }
  function launch(route, kind, wait = 0) { const e = svg('g', `token ${kind}`, tokens); svg('circle', 'halo', e).setAttribute('r', 15); if (kind === 'base') { const r = svg('rect', '', e); for (const [a, v] of Object.entries({ x: -7, y: -7, width: 14, height: 14, rx: 2 })) r.setAttribute(a, v); } else svg('circle', '', e).setAttribute('r', 8); e.style.visibility = 'hidden'; list.push({ route, e, i: 0, at: 0, wait }); }
  function paint() {
    for (const k in E) { const e = E[k]; e.walked.style.strokeDashoffset = beat === 0 || e.stage <= beat ? 0 : e.len; }
    for (const k in N) N[k].e.dataset.on = String(beat === 0 || N[k].stage === beat);
    home.dataset.on = String(beat === 2); names.forEach((e, i) => { e.dataset.on = String(beat === i + 1); });
    beats.forEach((b, i) => b.setAttribute('aria-pressed', String(i === beat))); if (note.textContent !== beats[beat].dataset.beat) note.textContent = beats[beat].dataset.beat;
  }
  function draw(dt) { dots.draw(time, dt); }
  function step(dt) { time += dt; walk(dt); camera(dt); }
  function settle(sec) { for (let i = 0; i < sec * 60; i++) { time += 1 / 60; walk(1 / 60); } camera(0, true); aim(); draw(0); }
  function aim() { dots.aim((area[0] + area[2]) / 2, (area[1] + area[3]) / 2); }
  function loop(now) { raf = 0; if (!awake()) return; const dt = Math.min(0.04, (now - last) / 1000 || 0.016); last = now; step(dt); draw(dt); raf = requestAnimationFrame(loop); }
  const awake = () => visible && !paused && !still && !document.hidden;
  function wake() { if (!raf && awake()) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function go(i) {
    const from = target(); beat = i; const to = target(); paint();
    if (still || paused) { camera(0, true); draw(0); } else { dots.gust(Math.max(-2600, Math.min(2600, (to.x - from.x) * 2.4)), Math.max(-1600, Math.min(1600, (to.y - from.y) * 2.4))); wake(); }
  }
  function resize() {
    W = opening.clientWidth; narrow = W < 1100; const o = opening.getBoundingClientRect(), c = copy.getBoundingClientRect(), p = panel.getBoundingClientRect(), m = W < 700 ? 16 : 24;
    area = [m, c.bottom - o.top + 28, W - m, p.top - o.top - 24]; view.style.setProperty('--from', area[1] - 24 + 'px'); view.style.setProperty('--to', area[3] + 20 + 'px'); layout(); paint(); dots.resize(); aim(); camera(0, true); draw(0);
  }
  beats.forEach((b, i) => b.addEventListener('click', () => go(i)));
  pause.addEventListener('click', () => { paused = !paused; pause.setAttribute('aria-pressed', String(paused)); pause.textContent = en ? (paused ? 'Resume motion' : 'Pause motion') : (paused ? 'Retomar movimento' : 'Pausar movimento'); wake(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { threshold: 0.05 }).observe(opening);
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('themechange', () => { dots.recolor(); draw(0); });
  const calm = () => { still = reduce.matches || frozen !== null; pause.hidden = still; tokens.style.display = reduce.matches ? 'none' : ''; };
  reduce.addEventListener('change', () => { calm(); resize(); wake(); });
  section.classList.add('has-scene'); calm(); beat = Math.min(beats.length - 1, Number(params.get('beat') || 0));
  resize(); new ResizeObserver(resize).observe(opening); document.fonts?.ready.then(resize);
  settle(frozen !== null ? Number(frozen) + 8 : 9); // start with traffic already on the paths
}
