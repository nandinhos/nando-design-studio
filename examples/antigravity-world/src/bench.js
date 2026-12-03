// A · Bancada: an optical bench. One beam (a hypothesis) is split in two, compared, recombined and returned.
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { damp } from './stage.js';

export function bench({ THREE, renderer, css }) {
  const scene = new THREE.Scene();
  const bg = css('--scene-bg'), light = css('--scene-light'), amber = css('--scene-amber');
  scene.fog = new THREE.Fog(bg, 24, 46);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);

  const key = new THREE.SpotLight(light, 260, 40, 0.5, 0.9, 2);
  key.position.set(-5, 11, -5); key.target.position.set(1, 0, 0); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; scene.add(key, key.target);

  const anod = new THREE.MeshStandardMaterial({ color: css('--scene-metal'), metalness: 0.75, roughness: 0.42 });
  const brass = new THREE.MeshStandardMaterial({ color: amber, metalness: 1, roughness: 0.28 });
  const glass = new THREE.MeshPhysicalMaterial({ color: light, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.13, envMapIntensity: 6, clearcoat: 1, side: THREE.DoubleSide });
  const add = (geo, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = mat !== glass; m.receiveShadow = true; parent.add(m); return m; };

  // The tabletop with its grid of threaded holes.
  add(new THREE.BoxGeometry(30, 0.5, 13), new THREE.MeshStandardMaterial({ color: css('--scene-table'), metalness: 0.55, roughness: 0.5 }), 0, -0.25, 0).castShadow = false;
  const holes = new THREE.InstancedMesh(new THREE.CircleGeometry(0.055, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: bg }), 60 * 26);
  const m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < 60; i++) for (let j = 0; j < 26; j++) holes.setMatrixAt(n++, m4.makeTranslation(-14.75 + i * 0.5, 0.004, -6.25 + j * 0.5));
  scene.add(holes);

  const Y = 1.05;
  const post = (x, z, h = Y - 0.3) => { add(new THREE.CylinderGeometry(0.09, 0.09, h, 24), anod, x, h / 2, z); add(new THREE.CylinderGeometry(0.28, 0.3, 0.1, 32), anod, x, 0.05, z); };
  const ring = (x, z, r = 0.46, turn = Math.PI / 2) => { post(x, z, Y - r); const g = new THREE.Group(); g.position.set(x, Y, z); g.rotation.y = turn; scene.add(g); add(new THREE.TorusGeometry(r, 0.085, 20, 64), anod, 0, 0, 0, g); add(new THREE.TorusGeometry(r - 0.09, 0.02, 12, 64), brass, 0, 0, 0.05, g); return g; };
  const mirror = (x, z, turn) => { post(x, z, Y - 0.4); const g = new THREE.Group(); g.position.set(x, Y, z); g.rotation.y = turn; scene.add(g); add(new THREE.BoxGeometry(0.95, 0.95, 0.12), anod, 0, 0, -0.09, g); add(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.03, envMapIntensity: 3 }), 0, 0, 0, g); };
  const cube = (x, z) => { post(x, z, Y - 0.45); add(new THREE.BoxGeometry(1.0, 0.07, 1.0), anod, x, Y - 0.46, z); const g = add(new THREE.BoxGeometry(0.82, 0.82, 0.82), glass, x, Y, z); add(new THREE.PlaneGeometry(1.16, 0.82), glass, 0, 0, 0, g).rotation.y = Math.PI / 4; };

  // Source, Propose lens, Probe (two cubes and two mirrors), Compose aperture, Memory return.
  add(new THREE.BoxGeometry(2.2, 0.8, 0.95), anod, -8.1, Y, 0); add(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 32).rotateZ(Math.PI / 2), brass, -6.9, Y, 0); post(-8.8, 0, 0.65); post(-7.4, 0, 0.65);
  const lens = ring(-5, 0); add(new THREE.SphereGeometry(0.4, 40, 24).scale(1, 1, 0.22), glass, 0, 0, 0, lens);
  cube(-2.4, 0); mirror(-2.4, -2.6, Math.PI / 4); mirror(1.6, -2.6, -Math.PI / 4); cube(1.6, 0);
  ring(4.4, 0, 0.62);
  const blades = new THREE.Group(); blades.position.set(4.4, Y, 0); blades.rotation.y = Math.PI / 2; scene.add(blades);
  const bladeGeo = new THREE.RingGeometry(0.0, 0.36, 24, 1, 0, 1.5).translate(0.0, 0, 0);
  const irises = Array.from({ length: 8 }, (_, i) => { const b = add(bladeGeo, new THREE.MeshStandardMaterial({ color: css('--scene-metal'), metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide }), 0, 0, i * 0.004, blades); b.userData.a = (i / 8) * Math.PI * 2; return b; });
  mirror(7, 0, -Math.PI * 0.75); mirror(7, 2.7, -Math.PI * 0.25); mirror(-5, 2.7, Math.PI * 0.25);

  // The beam: thin additive strips that fill as the pulse advances.
  const P = (x, z) => new THREE.Vector3(x, Y, z);
  const lead = [P(-6.8, 0), P(-2.4, 0)], h0 = [P(-2.4, 0), P(1.6, 0)], cand = [P(-2.4, 0), P(-2.4, -2.6), P(1.6, -2.6), P(1.6, 0)], tail = [P(1.6, 0), P(7, 0)], back = [P(7, 0), P(7, 2.7), P(-5, 2.7), P(-5, 0.55)];
  const strip = (color, width) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide,
    uniforms: { c: { value: color }, fill: { value: 0 }, pulse: { value: -1 }, power: { value: 1 }, len: { value: 1 } },
    vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 c;uniform float fill,pulse,power,len;varying vec2 u;void main(){float d=abs(u.y-.5)*2.;float core=smoothstep(${width},0.,d);float halo=exp(-d*d*9.)*.2;float on=step(u.x,fill);float p=exp(-pow((u.x-pulse)*len*1.1,2.))*1.6;vec3 col=mix(c,vec3(1.),core*.55);gl_FragColor=vec4(col*(core*1.1+halo)*(power+p)*on*(1.-d*d),1.);}`,
  });
  const segments = [];
  const path = (pts, color, start, speed) => {
    let at = start;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = a.distanceTo(b), mat = strip(color, '.13');
      mat.uniforms.len.value = L;
      const g = new THREE.Group(); g.position.copy(a).lerp(b, 0.5); g.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
      for (const r of [0, Math.PI / 2]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.5), mat); q.rotation.x = r; g.add(q); }
      scene.add(g); segments.push({ mat, from: at, to: at + L / speed, a, b }); at += L / speed;
    }
    return at;
  };
  const t1 = path(lead, light, 0.5, 6), t2 = path(cand, amber, t1, 6); path(h0, light, t1, (4 / (t2 - t1)));
  const t3 = path(tail, light, t2 + 0.25, 6); const t4 = path(back, amber, t3, 8);
  const lamps = [0, 1].map((i) => { const l = new THREE.PointLight(i ? amber : light, 0, 4.5, 1.6); scene.add(l); return l; });

  let clock = 0;
  return {
    scene, camera, fov: 26, sway: 0.7,
    views: [
      { eye: [-6.5, 6.2, 19], look: [-1.6, 2.5, 0], narrow: { eye: [-8, 10, 24], look: [-0.8, 1.2, 0] } },
      { eye: [-5.2, 6, 13.5], look: [-1.9, 1.75, 0], narrow: { eye: [-4, 9, 18], look: [-0.4, 0.9, 0] } },
      { eye: [-1.4, 4.4, 12], look: [2.2, 2.0, 0], narrow: { eye: [1, 7, 15], look: [4.2, 1.0, 0] } },
      { eye: [-2.5, 8.6, 19], look: [-0.4, 2.2, 0.8], narrow: { eye: [0, 13, 24], look: [1, 0.9, 1] } },
    ],
    anchors: [
      { text: 'Propor', at: [-5, 2.05, 0] }, { text: 'H₀, a base', at: [-0.4, 0.55, 0.5], beats: [1] }, { text: 'Candidato', at: [-0.4, 1.8, -2.6], beats: [0, 1] },
      { text: 'Compor', at: [4.4, 2.15, 0], beats: [0, 2, 3] }, { text: 'Memória', at: [1, 1.6, 2.7], beats: [3] }, 
    ],
    update(dt, state) {
      clock += dt;
      const loop = 7, pt = clock > t4 + 0.5 ? ((clock - t4) % loop) : clock;
      let li = 0; lamps.forEach((l) => { l.intensity = damp(l.intensity, 0, 8, dt); });
      for (const s of segments) {
        const f = (clock - s.from) / (s.to - s.from), p = (pt - s.from) / (s.to - s.from);
        s.mat.uniforms.fill.value = Math.min(1, Math.max(0, f));
        s.mat.uniforms.pulse.value = p > -0.5 && p < 1.5 ? p : -9;
        if (p >= 0 && p <= 1 && li < 2) { const l = lamps[li++]; l.position.copy(s.a).lerp(s.b, p); l.intensity = 5; }
      }
      const open = Math.min(1, Math.max(0, (clock - t2) / 0.9));
      irises.forEach((b) => { const r = 0.16 + 0.17 * open * open * (3 - 2 * open); b.position.x = Math.cos(b.userData.a) * r; b.position.y = Math.sin(b.userData.a) * r; b.rotation.z = b.userData.a - 0.75 + open * 0.5; b.scale.setScalar(1 - open * 0.45); });
    },
  };
}
