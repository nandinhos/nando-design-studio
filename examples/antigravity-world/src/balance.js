// Balança: the flow told with the same physics. A candidate is hung against the base H₀; the beam answers.
import { damp } from './stage.js';
import { gallery } from './gallery.js';

export function balance({ THREE, renderer, css, tint }) {
  const { scene, camera, paint, plate, arm, cord, pivot } = gallery({ THREE, renderer, css, tint });
  const root = pivot(scene, 2.4, 6.4); cord(root, 0, 4, 0);
  const beam = pivot(root, 0, 0); arm(beam, -2.7, 2.7, 0.22);
  const hang = (parent, x, y, len, pts, color) => { const g = pivot(parent, x, y); cord(g, 0, 0, -len); const p = plate(pts, paint(color, 0.42)); p.castShadow = true; p.position.y = -len - Math.max(...pts.map((q) => q[1])); g.add(p); return { g, p }; };
  const base = hang(beam, -2.7, -0.22, 1, [[0, 1.2], [0.95, 0.75], [1.15, -0.2], [0.6, -1.1], [-0.4, -1.15], [-1.1, -0.4], [-0.85, 0.75]], '--scene-plate-1');
  const cand = hang(scene, 0, 0, 1, [[0, 1.1], [0.7, 0.7], [1, -0.2], [0.35, -1.05], [-0.6, -0.95], [-0.95, 0], [-0.6, 0.8]], '--scene-plate-4');
  // Memory: a string of records. Each outcome, approved or rejected, adds one plate.
  const string = pivot(scene, 7.3, 6.4); cord(string, 0, 4, -5.4);
  const records = Array.from({ length: 5 }, (_, i) => {
    const p = plate([[0, 0.3], [0.62, 0.12], [0.55, -0.25], [-0.1, -0.3], [-0.6, -0.15], [-0.5, 0.2]], paint(i === 4 ? '--scene-plate-4' : i % 2 ? '--scene-plate-2' : '--scene-plate-3')); p.castShadow = true; string.add(p);
    return { p, y: -0.6 - i * 0.95, r: i * 0.7 - 0.9 };
  });
  const tilt = { a: 0.2, s: 0 }, spin = [{ g: base.g, a: 1.4, s: 0, rest: 0.18 }, { g: cand.g, a: -1.8, s: 0, rest: -0.24 }];
  const end = new THREE.Vector3(), off = new THREE.Vector3(5.3, 4.6, 1.2), pos = off.clone();
  let hung = 0, drop = 0;
  return {
    scene, camera, fov: 24, sway: 0.8,
    views: [
      { eye: [-0.4, 3.4, 23], look: [1.5, 3.5, 0], narrow: { eye: [2.8, 3, 36], look: [2.8, 2.4, 0] } },
      { eye: [0.4, 3.2, 20], look: [1.2, 3.6, 0], narrow: { eye: [2.4, 3, 31], look: [2.4, 2.6, 0] } },
      { eye: [1.6, 3, 18.5], look: [1.9, 3.4, 0], narrow: { eye: [3.2, 3, 29], look: [3, 2.6, 0] } },
      { eye: [2.4, 3.4, 21], look: [3, 3.5, 0], narrow: { eye: [4.6, 3, 36], look: [4.2, 2.4, 0] } },
    ],
    anchors: [
      { text: 'H₀, a base', object: base.p, offset: [0, -1.5, 0.2] }, { text: 'Candidato', object: cand.p, offset: [0, -1.45, 0.2] },
      { text: 'Memória', object: string, offset: [0, -5.75, 0.2], beats: [3] },
    ],
    onBeat(i) { if (i) { spin[1].s += 1.6; tilt.s += 0.15; } },
    update(dt, state, pointer) {
      const b = state.beat, t = state.time;
      hung = damp(hung, b > 0 ? 1 : 0, 2.6, dt); drop = damp(drop, b === 3 ? 1 : 0, 2.2, dt);
      // Positive tilt lowers the base. Alone it pulls down; with the candidate it levels; a net gain wins.
      const goal = [0.2, 0.03, -0.16, -0.16][b];
      tilt.s += ((goal - tilt.a) * 5.5 - tilt.s * 0.95) * dt; tilt.a += tilt.s * dt; beam.rotation.z = tilt.a; base.g.rotation.z = -tilt.a;
      end.set(2.4 + Math.cos(tilt.a) * 2.7 + Math.sin(tilt.a) * 0.22, 6.4 + Math.sin(tilt.a) * 2.7 - Math.cos(tilt.a) * 0.22, 0);
      cand.g.position.copy(pos.lerpVectors(off, end, hung)); if (hung < 0.9) cand.g.position.y += Math.sin(t * 0.8) * 0.06 * (1 - hung);
      spin.forEach((p, i) => { p.s += ((p.rest - p.a) * 0.8 - p.s * 0.55 + Math.sin(t * 0.23 + i * 2) * 0.12 + pointer.x * 0.12) * dt; p.a += p.s * dt; p.g.rotation.y = p.a; });
      records.forEach((r, i) => { r.p.position.y = r.y + (i === 4 ? (1 - drop) * 9 : 0); r.p.rotation.y = r.r + Math.sin(t * 0.3 + i) * 0.12; });
    },
  };
}
