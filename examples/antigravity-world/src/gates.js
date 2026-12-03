// C · Elos: tool calls as blocks on a lane, crossing four gates. Some stop; some leave rewritten.
export function gates({ THREE, renderer, css }) {
  const scene = new THREE.Scene(); scene.background = css('--scene-bg'); renderer.toneMapping = THREE.NoToneMapping;
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, -60, 120);
  // Printed look: every face gets one of three flat tones, no lights.
  const ink = (name) => { const c = css(name); return [0.86, 0.86, 1, 1, 0.7, 0.7].map((k) => new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(k) })); };
  const box = (w, h, d, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; };
  const dark = ink('--scene-ink'), white = ink('--scene-white'), green = ink('--scene-green'), pink = ink('--scene-pink'), blue = ink('--scene-blue');
  box(44, 0.3, 2.6, dark, 4, -0.15, 0);
  for (let i = 0; i < 22; i++) box(0.9, 0.02, 0.1, white, -16 + i * 2, 0.02, 0);

  const X = [-4.5, -0.5, 3.5, 7.5], tone = [pink, green, blue, white];
  const portals = X.map((x, i) => {
    const g = new THREE.Group(); g.position.x = x; scene.add(g);
    const h = 3.5 - i * 0.22;
    box(0.7, h, 0.6, tone[i], 0, h / 2, -1.6, g); box(0.7, h, 0.6, tone[i], 0, h / 2, 1.6, g); box(0.7, 0.8, 3.8, tone[i], 0, h + 0.4, 0, g);
    const door = box(0.22, h, 2.6, tone[i], 0, h / 2, 0, g);
    return { g, door, h, open: 1, lift: 0 };
  });
  // Script of the calls: which gate stops each one (-1: none). Illustration, not live data.
  const script = [-1, 0, -1, 2, -1, 1, -1, -1];
  const calls = script.map((stop, i) => ({ stop, m: box(0.95, 0.95, 0.95, white, 0, 0.5, 0), x: -13 - i * 3.1, i, fall: 0, wait: 0 }));
  const LEN = calls.length * 3.1 + 5, ease = (k) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 4);
  const iso = (x, y = 0) => ({ eye: [x - 12, 11 + y, 15], look: [x, 1 + y, 0] });
  const view = (x, y, span, nx, ny, ns) => ({ ...iso(x, y), span, narrow: { ...iso(nx, ny), span: ns } });
  return {
    scene, camera, sway: 0.5,
    views: [view(-0.4, 3.0, 17, 1.5, 4, 25), view(-5.6, 3.0, 14, -4.5, 3.2, 17), view(-1.6, 3.0, 14, -0.5, 3.2, 17), view(2.4, 3.0, 14, 3.5, 3.2, 17), view(6.4, 3.0, 14, 7.5, 3.2, 17)],
    anchors: [],
    update(dt, state) {
      portals.forEach((p, i) => {
        p.lift = ease((state.time - 0.15 - i * 0.09) / 0.8); p.g.scale.y = Math.max(0.001, p.lift);
      });
      const near = portals.map(() => 0);
      for (const c of calls) {
        const gate = c.stop >= 0 ? X[c.stop] - 1.15 : Infinity;
        if (c.x < gate || c.stop < 0) c.x += dt * 2.6;
        else if ((c.wait += dt) > 0.45) c.fall += dt;
        if (c.x > 15 || c.fall > 1.1) { const last = Math.min(...calls.map((o) => o.x)); c.x = Math.min(last - 3.1, -13); c.fall = c.wait = 0; }
        portals.forEach((p, i) => { if (c.stop !== i && !c.fall && Math.abs(c.x - X[i]) < 1.5) near[i] = 1; });
        // The last gate does not only allow or stop: it can rewrite the call.
        const rewritten = c.x > X[3] && c.i % 4 === 2 ;
        c.m.material = c.fall || c.wait ? pink : rewritten ? green : white;
        c.m.scale.set(rewritten ? 1.5 : 1, rewritten ? 0.6 : 1, 1);
        c.m.position.set(c.x, (rewritten ? 0.3 : 0.5) - c.fall * c.fall * 9, c.fall * 5.2); c.m.rotation.x = c.fall * 3;
      }
      portals.forEach((p, i) => {
        const goal = near[i]; p.open += Math.sign(goal - p.open) * Math.min(Math.abs(goal - p.open), dt * 5);
        p.door.scale.y = 1 - p.open * 0.94; p.door.position.y = p.h - (p.h * p.door.scale.y) / 2;
      });
    },
  };
}
