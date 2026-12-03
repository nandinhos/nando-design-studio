// Particle field: short strokes on a loose grid. A breathing ring around the pointer (or the focus of the scene)
// swells them and turns them toward its center. Strokes keep clear of the text boxes passed in `avoid`.
export function field(opening, canvas, avoid, opts = {}) {
  const g = canvas.getContext('2d'), c = { x: 0, y: 0, tx: 0, ty: 0 }, wind = { x: 0, y: 0, ox: 0, oy: 0 };
  let W = 1, H = 1, dots = [], boxes = [], colors = [], paper = '', pointer = false, focus = null;
  const rand = (i) => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
  const recolor = () => { const s = getComputedStyle(opening); paper = opts.paper ? s.getPropertyValue('--scene-bg').trim() : ''; colors = [1, 2, 3].map((n) => s.getPropertyValue(`--scene-dot-${n}`).trim()); };
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; const r = Math.min(devicePixelRatio, opts.maxRatio || 2);
    canvas.width = W * r; canvas.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    const step = W < 700 ? 34 : 40; dots = [];
    for (let y = 0, i = 0; y < H + step; y += step) for (let x = 0; x < W + step; x += step, i++) dots.push({ x: x + (rand(i) - 0.5) * step, y: y + (rand(i + 0.5) - 0.5) * step, d: 0.4 + rand(i + 0.3) * 0.6, p: rand(i + 0.7) * 6.28 });
    const o = canvas.getBoundingClientRect();
    boxes = avoid.filter(Boolean).map((e) => { const b = e.getBoundingClientRect(); return [b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top]; });
    if (!c.x) { c.x = c.tx = W * 0.6; c.y = c.ty = H * 0.5; }
  }
  opening.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = canvas.getBoundingClientRect(); pointer = true; c.tx = e.clientX - r.left; c.ty = e.clientY - r.top; });
  opening.addEventListener('pointerleave', () => { pointer = false; });
  const clear = (x, y) => { let k = 1; for (const [l, t, r, b] of boxes) { const d = Math.hypot(Math.max(l - x, 0, x - r), Math.max(t - y, 0, y - b)); k = Math.min(k, (d - 10) / 50); } return Math.max(0, k); };
  function draw(t, dt) {
    if (!pointer) { const f = focus || [W * 0.6, H * 0.5]; c.tx = f[0] + Math.cos(t * 0.35) * W * 0.06; c.ty = f[1] + Math.sin(t * 0.5) * H * 0.07; }
    const k = 1 - Math.exp(-3 * dt); c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k;
    wind.ox += wind.x * dt; wind.oy += wind.y * dt; const calm = Math.exp(-3 * dt); wind.x *= calm; wind.y *= calm;
    const R = Math.min(W, H) * (0.4 + 0.07 * Math.sin(t * 0.9)), band = Math.min(W, H) * 0.2, gust = Math.hypot(wind.x, wind.y);
    g.clearRect(0, 0, W, H); if (paper) { g.fillStyle = paper; g.fillRect(0, 0, W, H); } g.lineCap = 'round';
    for (const p of dots) {
      // Deeper strokes move less with the wind: parallax.
      let x = (((p.x + wind.ox * p.d) % (W + 40)) + W + 40) % (W + 40) - 20, y = (((p.y + wind.oy * p.d) % (H + 40)) + H + 40) % (H + 40) - 20;
      const dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy) || 1, q = (r - R) / band, ring = Math.exp(-q * q);
      x += (dx / r) * ring * 14 * p.d; y += (dy / r) * ring * 14 * p.d + Math.sin(t * 0.8 + p.p) * 3;
      const a = (0.16 + ring * 0.74) * clear(x, y); if (a < 0.02) continue;
      const len = 0.5 + ring * 5 * p.d, w = gust / 900, ux = dx / r + (wind.x / (gust || 1)) * w, uy = dy / r + (wind.y / (gust || 1)) * w, n = Math.hypot(ux, uy) || 1, l = len + w * 9 * p.d;
      g.globalAlpha = a; g.lineWidth = 1.4 + ring * 1.9 * p.d; g.strokeStyle = colors[Math.floor((Math.atan2(dy, dx) / 6.283 + 0.5 + p.d * 0.35) * 3) % 3];
      g.beginPath(); g.moveTo(x - (ux / n) * l, y - (uy / n) * l); g.lineTo(x + (ux / n) * l, y + (uy / n) * l); g.stroke();
    }
    g.globalAlpha = 1;
  }
  recolor(); resize();
  return { draw, resize, recolor, aim: (x, y) => { focus = [x, y]; }, gust: (x, y) => { wind.x += x; wind.y += y; } };
}
