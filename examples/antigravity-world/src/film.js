// Opening film, rendered offline by scripts/record.cjs: physical glass is too heavy to draw live. Every frame is a pure
// function of film time. The page only plays the resulting video (src/player.js).
import * as THREE from 'three';
import { gallery } from './gallery.js';
import { field } from './field.js';

const END = 29;
const clamp = (x) => Math.max(0, Math.min(1, x)), seg = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - (1 - x) ** 3, io = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), mix = (a, b, k) => a + (b - a) * k;
const settle = (x) => (x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(x * 9));
const rand = (i) => { const s = Math.sin(i * 91.7) * 43758.5453; return s - Math.floor(s); };

// [id, title, role, color of the nucleus and tint of the glass, wide x y w h, narrow x y w h, when it appears]
const PIECES = [
  ['hub', 'Antigravity World', 'Hub de governança', '--glass-hub', 0.86, [0, 6.1, 5.9, 2.4], [0, 6.75, 5, 1.9], 0.2],
  ['core', 'Core', 'Base autônoma', '--glass-core', 0.62, [-3.6, 1.6, 3.2, 2.4], [0.55, 4.1, 3.9, 1.6], 5.2],
  ['bench', 'Benchmark', 'Laboratório de testes', '--glass-bench', 0.62, [0, 1.6, 3.2, 2.4], [0.55, 1.85, 3.9, 1.6], 5.9],
  ['enh', 'Enhancements', 'Extensões opcionais', '--glass-enh', 0.62, [3.6, 1.6, 3.2, 2.4], [0.55, -0.4, 3.9, 1.6], 6.6],
];
// What travels. [text, from, to, start, duration, dock offset (wide), dock offset (narrow)]
const CHIPS = [
  ['Prioridades e ADRs', 'hub', 'core', 10.4, 1.5, [0, -1.5], [0.7, -0.93]], ['Evidências', 'hub', 'bench', 11.5, 1.5, [0, -1.5], [0.7, -0.93]], ['Candidatos', 'hub', 'enh', 12.6, 1.5, [0, -1.5], [0.7, -0.93]],
  ['Drift-check 6 de 6', 'bench', 'hub', 19.4, 1.6, [-1.5, 1.2], [-1.1, 0.95]], ['76 de 76 testes', 'bench', 'core', 20.6, 1, [-0.45, 1.2], [-0.7, 0.8]],
];

export function mountFilm(section) {
  const opening = section.querySelector('.opening'), canvas = section.querySelector('canvas'), slim = new URLSearchParams(location.search).has('narrow');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  const css = (n) => new THREE.Color(getComputedStyle(section).getPropertyValue(n).trim()), tinted = [], tint = (o, n) => { tinted.push([o, n]); return o; };
  const recolor = () => tinted.forEach(([o, n]) => { if (o.isColor) o.copy(css(n)); else { const v = parseFloat(getComputedStyle(section).getPropertyValue(n)); if (v) o.opacity = v * 0.45; } });
  const { scene, camera, paint } = gallery({ THREE, renderer, css, tint }); 
  const under = document.createElement('canvas'); under.className = 'field'; under.setAttribute('aria-hidden', 'true'); canvas.before(under);
  const dots = field(opening, under, [], { paper: true });
  // The particle field is the backdrop of the 3D scene, so the glass really bends it.
  const back = new THREE.CanvasTexture(under); back.colorSpace = THREE.SRGBColorSpace; back.generateMipmaps = false; back.minFilter = THREE.LinearFilter; scene.background = back;
  // Studio made for this scene: a tall window on the left, a cool strip on the right, a soft ceiling.
  const pmrem = new THREE.PMREMGenerator(renderer);
  function studio() {
    const s = new THREE.Scene(), lamp = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = css('--scene-bg'); lamp('#ffffff', 9, -6, 4, 5, 2.2, 7); lamp('#9db8f5', 7, 7, 1, 3, 1, 8); lamp('#dfeaff', 3, 0, 8, 1, 9, 3); scene.environment?.dispose(); scene.environment = pmrem.fromScene(s, 0.02).texture;
    for (const m of mats) m.attenuationDistance = parseFloat(getComputedStyle(section).getPropertyValue('--glass-depth'));
  }
  let wall; scene.traverse((o) => { if (o.material?.isShadowMaterial) wall = o.material; });

  // Pieces ---------------------------------------------------------------
  const slab = (w, h, r, d) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: d * 0.3, bevelThickness: d * 0.3, bevelSegments: 8, curveSegments: 20 }); g.translate(0, 0, -d / 2); return g;
  };
  // Text is an unlit plane in front of the slab: light never lowers its contrast.
  function lettering(w, h, lines, color, left) {
    const k = 190, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'), gap = 0.14, total = lines.reduce((a, l) => a + l[1], 0) + gap * (lines.length - 1);
    g.fillStyle = color; g.textAlign = left ? 'left' : 'center'; g.textBaseline = 'middle'; let y = left ? h - total - 0.28 : (h - total) / 2;
    for (const [t, s, f] of lines) { let px = s * k; g.font = f.replace('$', px); const wide = g.measureText(t).width, max = (w - (left ? 0.56 : 0.3)) * k; if (wide > max) g.font = f.replace('$', (px *= max / wide)); g.fillText(t, left ? 0.28 * k : (w * k) / 2, (y + s / 2) * k); y += s + gap; }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false })); return m;
  }
  const SERIF = '400 $px "Young Serif", serif', SANS = '600 $px "Hanken Grotesk", sans-serif';
  const P = {}, links = [], chips = [], runs = []; let world = new THREE.Group(), narrow = null, box;
  const glowMat = new THREE.MeshBasicMaterial({ color: css('--color-accent'), toneMapped: false }); tint(glowMat.color, '--color-accent');
  const inkMat = new THREE.MeshBasicMaterial({ color: css('--color-text'), toneMapped: false }); tint(inkMat.color, '--color-text');
  const wire = new THREE.MeshStandardMaterial({ color: css('--scene-wire'), roughness: 0.4 }); tint(wire.color, '--scene-wire');
  const glass = (name) => { const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0, transmission: 1, thickness: 1, ior: 1.3, dispersion: 2, clearcoat: 0.8, clearcoatRoughness: 0.06, iridescence: 0.5, iridescenceIOR: 1.3, specularIntensity: 0.6 }); tint(m.attenuationColor, name); return m; };
  const gem = (name) => { const m = new THREE.MeshPhysicalMaterial({ roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, emissiveIntensity: 0.18 }); tint(m.color, name); tint(m.emissive, name); return m; };
  const rimMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, toneMapped: false }); tint(rimMat.color, '--glass-rim');
  const mats = PIECES.map((p) => glass(p[3])), gems = PIECES.map((p) => gem(p[3])), chipMat = paint('--color-surface-raised', 0.5);
  const DOTS = 220, bits = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.028, 0.11, 3, 6), glowMat, DOTS * 4); bits.frustumCulled = false; scene.add(bits, world);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);

  const slab2 = (w, h, r) => { const a = []; for (const [cx, cy, q] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]]) for (let n = 0; n <= 8; n++) { const t = ((q + n / 8) * Math.PI) / 2; a.push(new THREE.Vector3(cx + Math.cos(t) * r, cy + Math.sin(t) * r, 0)); } return a; };
  function build() {
    const ink = getComputedStyle(section).getPropertyValue('--color-text').trim();
    world.traverse((o) => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); scene.remove(world); world = new THREE.Group(); scene.add(world); links.length = chips.length = runs.length = 0;
    PIECES.forEach(([id, title, role, , color, wide, slim, at], i) => { const R = color * (narrow ? 0.7 : 0.86);
      const [x, y, w, h] = narrow ? slim : wide, g = new THREE.Group(), body = new THREE.Mesh(slab(w - 0.12, h - 0.12, 0.3, 0.24), mats[i]); body.castShadow = true;
      const big = id === 'hub', text = lettering(w, h, [[title, big ? 0.62 : 0.46, SERIF], [role, big ? 0.3 : 0.27, SANS]], ink, true); text.position.z = 0.22;
      // Lit edge of the glass, and the nucleus each repository carries: its own engine, seen through the glass.
      const e = new THREE.CatmullRomCurve3(slab2(w, h, 0.34), true, 'catmullrom', 0.02), rim = new THREE.Mesh(new THREE.TubeGeometry(e, 260, 0.011, 6, true), rimMat); rim.position.z = 0.16;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), gems[i]); orb.position.set(w / 2 - R * 1.25, big ? h / 2 + 0.06 : h / 2 - (narrow ? 0.02 : 0.5), -0.95); orb.castShadow = true; const moon = new THREE.Mesh(new THREE.SphereGeometry(R * 0.28, 32, 20), gems[(i + 1) % 4]); g.add(body, text, rim, orb, moon); g.position.set(x, y, 0); world.add(g);
      P[id] = { g, orb, moon, R, body, text, x, y, w, h, at, i };
    });
    const tube = (pts, r, mat) => { const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.12), m = new THREE.Mesh(new THREE.TubeGeometry(curve, 90, r, 8), mat); m.castShadow = true; world.add(m); return { curve, m, n: m.geometry.index.count }; };
    // Straight runs joined by round bends.
    const bend = (pts, r) => { const v = pts.map((p) => new THREE.Vector3(...p)), o = [v[0]]; for (let i = 1; i < v.length - 1; i++) { const d = (q) => q.clone().sub(v[i]), A = d(v[i - 1]), B = d(v[i + 1]), k = Math.min(r, A.length() / 2, B.length() / 2), s = v[i].clone().add(A.setLength(k)), e = v[i].clone().add(B.setLength(k)); o.push(...new THREE.QuadraticBezierCurve3(s, v[i], e).getPoints(10)); } o.push(v[v.length - 1]); return o.map((p) => p.toArray()); };
    const h = P.hub;
    for (const id of ['core', 'bench', 'enh']) {
      const p = P[id], a = h.y - h.h / 2, b = p.y + p.h / 2, m = (a + b) / 2;
      const pts = bend(narrow ? [[-2.1, a, 0], [-2.1, p.y, 0], [p.x - p.w / 2, p.y, 0]] : p.x ? [[0, a, 0], [0, m, 0], [p.x, m, 0], [p.x, b, 0]] : [[0, a, 0], [0, m, 0], [0, b, 0]], narrow ? 0.35 : 0.6);
      links.push({ id, ...tube(pts, 0.035, wire) });
    }
    // Test bench: the base (square) comes from the Core, the candidate (round) from Enhancements.
    for (const [id, geo, mat] of [['core', new THREE.BoxGeometry(0.26, 0.26, 0.26), inkMat], ['enh', new THREE.SphereGeometry(0.16, 20, 14), glowMat]]) {
      const p = P[id], b = P.bench, s = Math.sign(p.x - b.x), v = Math.sign(p.y - b.y);
      const pts = narrow ? new THREE.QuadraticBezierCurve3(new THREE.Vector3(p.x + p.w / 2, p.y, 0.1), new THREE.Vector3(p.x + p.w / 2 + 0.6, (p.y + b.y) / 2, 0.1), new THREE.Vector3(b.x + b.w / 2, b.y + v * 0.25, 0.1)).getPoints(16).map((q) => q.toArray()) : new THREE.CubicBezierCurve3(new THREE.Vector3(p.x, -0.12, 0.2), new THREE.Vector3(p.x, -1.45, 0.9), new THREE.Vector3(b.x + s * 0.5, -1.45, 0.9), new THREE.Vector3(b.x + s * 0.5, -0.12, 0.2)).getPoints(24).map((v) => v.toArray());
      const l = tube(pts, 0.025, glowMat); for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; world.add(m); runs.push({ l, m, at: 17 + k * 0.75 }); }
      links.push({ id: 'test', ...l });
    }
    for (const [t, from, to, at, dur, dw, dn] of CHIPS) {
      const w = t.length * 0.125 + 0.5, g = new THREE.Group(), body = new THREE.Mesh(slab(w, 0.44, 0.21, 0.06), chipMat), text = lettering(w, 0.46, [[t, 0.25, SANS]], getComputedStyle(section).getPropertyValue('--color-text').trim()); body.castShadow = true; text.position.z = 0.07; g.add(body, text); world.add(g);
      const dock = narrow ? dn : dw, e = P[to], end = new THREE.Vector3(e.x + dock[0], e.y + dock[1], 0.4), line = from === 'hub' ? links.find((l) => l.id === to).curve : null, s = P[from];
      const path = line || new THREE.CatmullRomCurve3(to === 'hub' && !narrow ? [new THREE.Vector3(s.x, s.y + 1.2, 0.4), new THREE.Vector3(-2.2, 4.2, 1.4), new THREE.Vector3(-4, 5.8, 1.2), new THREE.Vector3(-3.4, 7.6, 0.7), end] : to === 'hub' ? [new THREE.Vector3(end.x, end.y + 0.7, 0.4), end] : [new THREE.Vector3(s.x, s.y, 0.4), new THREE.Vector3((s.x + e.x) / 2, (s.y + e.y) / 2 + 0.6, 1.6), end]);
      chips.push({ g, path, end, at, dur, to, line });
    }
    box = narrow ? [-2.65, -1.5, 2.95, 8] : [-5.35, -1.35, 5.35, 8];
  }

  // Shots: [time, center x, center y, width to frame, yaw, pitch]. Wide screens only lean; narrow ones stay frontal.
  const SHOTS = [[0, 0, 6, 7.4, -0.5, 0.12], [3.6, 0, 6, 7, -0.22, 0.06], [6.6, 0, 3.3, 10.7, 0.16, 0.14], [10, 0, 3.3, 10.7, 0.3, 0.02], [15.6, 0, 3.3, 10.7, -0.2, 0.06], [18, 0, 3, 10.7, -0.12, -0.14], [22.4, 0, 3.3, 10.7, 0.22, 0.04], [25.5, 0, 3.3, 10.7, 0, 0], [END, 0, 3.3, 10.7, -0.12, 0.05]];
  let W = 1, H = 1, area = [0, 0, 1, 1], time = 0, clock = 0;

  function shoot(t) {
    let i = 0; while (i < SHOTS.length - 2 && t > SHOTS[i + 1][0]) i++; const a = SHOTS[i], b = SHOTS[i + 1], k = io(seg(t, a[0], b[0])), m = a.map((v, n) => mix(v, b[n], k));
    let [, cx, cy, w, yaw, pitch] = m; const [l, top, r, d] = area, aw = r - l, ah = d - top;
    if (narrow) { const z = (w - 7) / 3.5, q = clamp(z); cx = (box[0] + box[2]) / 2; cy = mix(6.3, (box[1] + box[3]) / 2, q); w = box[2] - box[0] + 0.2; yaw *= 0.45; }
    const tall = narrow ? mix(3, box[3] - box[1], clamp((m[3] - 7) / 3.5)) : mix(3, box[3] - box[1], clamp((m[3] - 7) / 3.5)), px = Math.min(aw / w, ah / tall), dist = H / (px * 2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.position.set(cx + Math.sin(yaw) * Math.cos(pitch) * dist, cy + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); camera.lookAt(cx, cy, 0);
    camera.setViewOffset(W, H, W / 2 - (l + r) / 2, H / 2 - (top + d) / 2, W, H);
  }
  function pose(t) {
    const leave = (i) => 1 - io(seg(t, 27.3 + (3 - i) * 0.12, 28.3 + (3 - i) * 0.12));
    for (const id in P) {
      const p = P[id], born = settle(seg(t, p.at + 0.9, p.at + 2.3)), on = clamp(seg(t, p.at + 0.9, p.at + 1.1)) * leave(p.i), k = Math.max(0.001, born * leave(p.i));
      let bump = 0; for (const c of chips) if (c.to === id) bump += Math.sin(Math.PI * seg(t, c.at + c.dur, c.at + c.dur + 0.5)); if (id === 'bench') for (const r of runs) bump += 0.5 * Math.sin(Math.PI * seg(t, r.at + 0.9, r.at + 1.3));
      const wave = Math.sin(Math.PI * seg(t, 23 + (id === 'hub' ? 0 : 0.8), 24 + (id === 'hub' ? 0 : 0.8)));
      p.g.visible = on > 0.01; p.g.scale.setScalar(k * (1 + bump * 0.035)); p.g.position.set(p.x, p.y + Math.sin(t * 0.9 + p.i * 1.4) * 0.035, (1 - born) * -1.5 + bump * 0.25 + wave * 0.6); p.g.rotation.y = (1 - born) * 1.1 + Math.sin(t * 0.5 + p.i * 2) * 0.03;
      p.orb.scale.setScalar(1 + bump * 0.12 + Math.sin(t * 1.3 + p.i) * 0.03); const o = t * 0.9 + p.i * 1.9; p.moon.position.set(p.orb.position.x + Math.cos(o) * p.R * 1.45, p.orb.position.y + p.R * 0.25 + Math.sin(o) * p.R * 0.4, -0.95 + Math.sin(o) * p.R * 0.6);
      // Strokes fly in from the field and build the piece.
      for (let n = 0; n < DOTS; n++) {
        const q = p.i * DOTS + n, r1 = rand(q), r2 = rand(q + 0.37), r3 = rand(q + 0.71), go = p.at - 0.2 + r3 * 0.9, kIn = io(seg(t, go, go + 1.1)), kOut = out(seg(t, 27.5 + (3 - p.i) * 0.12, 29)), k2 = kIn * (1 - kOut), a = r1 * 6.283, far = 5 + r2 * 7;
        V.set(mix((p.x + Math.cos(a + (1 - k2) * 1.4) * far), p.x + (r1 - 0.5) * p.w, k2), mix(Math.min(narrow ? 8 : 12, p.y + Math.sin(a + (1 - k2) * 1.4) * far * 0.8), p.y + (r2 - 0.5) * p.h, k2), mix((r3 - 0.5) * 5, 0.1, k2));
        const show = Math.max(Math.sin(Math.PI * clamp(seg(t, go - 0.3, go + 1.5))), Math.sin(Math.PI * kOut) * (t > 27 ? 1 : 0)); S.setScalar(show * (0.7 + r2 * 0.8)); Q.setFromAxisAngle(Z, a + Math.PI / 2 + (1 - k2) * 1.4); bits.setMatrixAt(q, M.compose(V, Q, S));
      }
    }
    bits.instanceMatrix.needsUpdate = true; bits.visible = t < 9.5 || t > 27;
    links.forEach((l, i) => { const a = l.id === 'test' ? 16.3 : 4.7 + i * 0.7, k = io(seg(t, a, a + 1)) * (l.id === 'test' ? 1 - io(seg(t, 26.6, 27.2)) : 1 - io(seg(t, 27, 27.7))); l.m.visible = k > 0.005; l.m.geometry.setDrawRange(0, Math.floor((l.n * k) / 48) * 48); });
    for (const r of runs) { const k = seg(t, r.at, r.at + 1.05); r.m.visible = k > 0 && k < 1; r.l.curve.getPointAt(io(k), r.m.position); r.m.rotation.set(t * 2, t * 3, 0); r.m.scale.setScalar(0.4 + 0.6 * Math.sin(Math.PI * k)); }
    for (const c of chips) {
      const k = io(seg(t, c.at, c.at + c.dur)), gone = 1 - io(seg(t, 26.7, 27.3)); c.g.visible = k > 0.001 && gone > 0.01;
      c.path.getPointAt(c.line ? Math.min(1, k * 1.15) : k, c.g.position); if (c.line) { c.g.position.z += 0.4 + Math.sin(Math.PI * k) * 0.5; c.g.position.lerp(c.end, io(seg(k, 0.72, 1))); } c.g.scale.setScalar(Math.max(0.001, gone * out(seg(t, c.at, c.at + 0.5)) * (1 + 0.06 * Math.sin(Math.PI * seg(t, c.at + c.dur, c.at + c.dur + 0.4)))));
    }
    // Upkeep: the hub keeps sending signals down every link.
    pulses.forEach((m, i) => { const l = links[i % 3], k = ((t - 23.2) * 0.75 + Math.floor(i / 3) * 0.5) % 1, on = t > 23.2 && t < 26.8; m.visible = on; if (on) { l.curve.getPointAt((k + 1) % 1, m.position); m.scale.setScalar(Math.sin(Math.PI * ((k + 1) % 1))); } });
  }
  const pulses = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), glowMat); scene.add(m); return m; });
  function render(dt) { shoot(time); pose(time); dots.draw(clock, dt); back.needsUpdate = true; renderer.render(scene, camera); }
  return Promise.all(['400 40px "Young Serif"', '600 40px "Hanken Grotesk"'].map((f) => document.fonts.load(f))).then(() => {
    W = innerWidth; H = innerHeight; narrow = slim; build(); recolor(); studio(); section.classList.add('has-scene');
    area = slim ? [W * 0.02, H * 0.03, W * 0.98, H * 0.98] : [W * 0.06, H * 0.05, W * 0.94, H * 0.96];
    renderer.setPixelRatio(devicePixelRatio); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); dots.resize(); dots.aim(W / 2, H / 2);
    // The ring follows the clock too, so frames rendered by different workers match.
    section.film = { length: END, seek(t) { time = t; clock = t; render(1e3); } };
  });
}
mountFilm(document.querySelector('[data-scene="film"]'));
