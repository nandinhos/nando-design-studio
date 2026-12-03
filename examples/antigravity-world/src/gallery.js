// The shared world of Contrapeso: gallery wall, window light, painted plates, steel wire.
export function gallery({ THREE, renderer, css, tint }) {
  const scene = new THREE.Scene();
  scene.background = tint(css('--scene-bg'), '--scene-bg');
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 80);
  const sky = new THREE.HemisphereLight(0xffffff, css('--scene-bounce'), 2.1); tint(sky.groundColor, '--scene-bounce'); scene.add(sky);
  const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-7, 9, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.bias = -0.0005;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); scene.add(sun);
  // The wall only receives shadow, so the page color and the scene stay identical.
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.ShadowMaterial({ color: css('--scene-shadow'), opacity: 0.2 }));
  tint(wall.material.color, '--scene-shadow'); tint(wall.material, '--scene-shadow-opacity');
  wall.position.z = -2.6; wall.receiveShadow = true; scene.add(wall);

  const paint = (name, rough = 0.5) => { const m = new THREE.MeshStandardMaterial({ color: css(name), roughness: rough, metalness: 0.02 }); tint(m.color, name); return m; };
  const steel = new THREE.MeshStandardMaterial({ color: css('--scene-wire'), roughness: 0.4, metalness: 0.3 }); tint(steel.color, '--scene-wire');
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const cord = (parent, x, y0, y1) => mesh(new THREE.CylinderGeometry(0.014, 0.014, y0 - y1, 8), steel, parent, x, (y0 + y1) / 2, 0);
  const plate = (pts, mat) => {
    const s = new THREE.Shape();
    const ring = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal').getPoints(90);
    s.setFromPoints(ring.map((p) => new THREE.Vector2(p.x, p.y)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 40 }); g.translate(0, 0, -0.035);
    return new THREE.Mesh(g, mat);
  };
  const arm = (parent, a, b, sag) => {
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a, -sag, 0), new THREE.Vector3(0, sag, 0), new THREE.Vector3(b, -sag, 0));
    mesh(new THREE.TubeGeometry(curve, 60, 0.032, 12), steel, parent);
  };
  const pivot = (parent, x, y) => { const g = new THREE.Group(); g.position.set(x, y, 0); parent.add(g); return g; };
  return { scene, camera, paint, plate, arm, cord, pivot, mesh };
}
