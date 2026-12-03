// B · Contrapeso: a hanging mobile. Governance holds it; the Core hangs alone; the other two balance each other.
import { gallery } from './gallery.js';

export function mobile({ THREE, renderer, css, tint }) {
  const { scene, camera, paint, plate, arm, cord, pivot } = gallery({ THREE, renderer, css, tint });

  const root = pivot(scene, 2.7, 7.2);
  cord(root, 0, 3, -2.15);
  const crown = pivot(root, 0, -2.15);
  const world = plate([[-1.5, 0.05], [-0.8, 0.42], [0.3, 0.5], [1.4, 0.2], [1.1, -0.28], [0, -0.42], [-1.1, -0.3]], paint('--scene-plate-2')); world.castShadow = true; world.position.y = -0.42; crown.add(world);
  cord(crown, 0, -0.84, -1.55);
  const beam = pivot(crown, 0, -1.55); arm(beam, -2.2, 2.6, 0.2);
  const left = pivot(beam, -2.2, -0.2); cord(left, 0, 0, -0.7);
  const core = plate([[0, 1.35], [0.95, 0.95], [1.3, 0], [0.85, -1.05], [-0.15, -1.35], [-1.1, -0.75], [-1.2, 0.35], [-0.65, 1.15]], paint('--scene-plate-1', 0.38)); core.castShadow = true; core.position.y = -2.05; left.add(core);
  const right = pivot(beam, 2.6, -0.2); cord(right, 0, 0, -0.75);
  const sub = pivot(right, 0, -0.75); arm(sub, -1.15, 1.35, 0.14);
  const el = pivot(sub, -1.15, -0.14); cord(el, 0, 0, -0.55);
  const enh = plate([[0, 0.9], [0.6, 0.4], [0.62, -0.5], [0.1, -0.95], [-0.5, -0.55], [-0.6, 0.35]], paint('--scene-plate-3')); enh.castShadow = true; enh.position.y = -1.45; el.add(enh);
  const pr = pivot(sub, 1.35, -0.14); cord(pr, 0, 0, -1.35);
  const probe = plate([[0, 0.62], [0.62, 0.1], [0.5, -0.5], [-0.1, -0.66], [-0.62, -0.25], [-0.5, 0.4]], paint('--scene-plate-4')); probe.castShadow = true; probe.position.y = -1.98; pr.add(probe);

  // Torsion springs: [pivot, rest angle, stiffness, damping, wind response]
  const parts = [[crown, 0.1, 0.5, 0.5, 0.35], [beam, -0.12, 0.45, 0.42, 0.5], [left, 0.18, 0.8, 0.5, 0.8], [sub, 0.22, 0.6, 0.45, 0.9], [el, -0.3, 1, 0.5, 1.2], [pr, 0.3, 1.2, 0.5, 1.5]]
    .map(([g, rest, k, c, w], i) => ({ g, rest, k, c, w, a: rest + [0.9, -1.4, 1.2, 1.8, -1.6, 2][i], s: 0, i }));
  const tilt = { a: 0.16, s: 0, sub: -0.2, ss: 0 };
  let lastX = 0;
  return {
    scene, camera, fov: 24, sway: 0.9,
    views: [
      { eye: [-0.6, 2.6, 23], look: [0, 2.9, 0], narrow: { eye: [2.8, 3, 33], look: [2.8, 4.6, 0] } },
      { eye: [0.6, 4.1, 17.5], look: [0.6, 3.6, 0], narrow: { eye: [2.7, 4, 24], look: [2.7, 4.9, 0] } },
      { eye: [-3.2, 1, 16], look: [-1.8, 1.4, 0], narrow: { eye: [0.4, 1, 25], look: [0.6, 3, 0] } },
      { eye: [1.6, 1, 16], look: [1.6, 1.7, 0], narrow: { eye: [4.4, 1, 25], look: [4.2, 4.2, 0] } },
      { eye: [3.4, 0.4, 16], look: [2.9, 1.1, 0], narrow: { eye: [6, 0, 25], look: [6, 3.4, 0] } },
    ],
    anchors: [
      { text: 'antigravity_world, governança', object: world, offset: [2.1, 0.95, 0.2], beats: [0, 1] }, { text: 'Core, autônomo', object: core, offset: [0, -1.75, 0.2] },
      { text: 'Enhancements', object: enh, offset: [-0.1, -1.3, 0.2] }, { text: 'Benchmark', object: probe, offset: [0.2, -1.05, 0.2] },
    ],
    onBeat(i) {
      // Selecting a repository gives its plate a push, and the rest of the structure answers.
      if (i) { const p = parts[{ 1: 0, 2: 2, 3: 4, 4: 5 }[i]]; p.s += 2.4; tilt.s += { 1: 0, 2: 0.35, 3: -0.22, 4: -0.28 }[i]; tilt.ss += { 1: 0, 2: 0, 3: 0.4, 4: -0.4 }[i]; }
    },
    update(dt, state, pointer) {
      const t = state.time, push = (pointer.x - lastX) / Math.max(dt, 0.008); lastX = pointer.x;
      for (const p of parts) {
        const air = Math.sin(t * (0.19 + p.i * 0.031) + p.i * 1.7) * 0.16 * p.w + push * 0.22 * p.w;
        p.s += (-(p.a - p.rest) * p.k - p.s * p.c + air) * dt; p.a += p.s * dt; p.g.rotation.y = p.a;
      }
      tilt.s += (-tilt.a * 5 - tilt.s * 1.1) * dt; tilt.a += tilt.s * dt; beam.rotation.z = tilt.a;
      tilt.ss += (-tilt.sub * 6 - tilt.ss * 1.1) * dt; tilt.sub += tilt.ss * dt; sub.rotation.z = tilt.sub - tilt.a;
      left.rotation.z = -tilt.a; el.rotation.z = -tilt.sub; pr.rotation.z = -tilt.sub; // cords stay vertical
    },
  };
}
