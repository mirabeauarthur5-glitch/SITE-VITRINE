// CALVIN HOME — Salon modèle en 3D qui se monte tout seul (section #salon3d).
// Même principe que le showroom 3D Ruglech, avec une caméra calme et la palette bois / ivoire / bronze.
// createRoom(canvas, opts) -> { play(), replay(), skip(), done, END }
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eOut4 = t => 1 - Math.pow(1 - t, 4);
const eExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const eBack = t => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function tex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4;
  return t;
}

export function createRoom(canvas, o = {}) {
  const opt = Object.assign({
    mobile: matchMedia('(max-width:720px)').matches,
    stages: [[.4, 2.2], [2.0, 3.8], [3.6, 5.4], [5.2, 7.0], [6.8, 8.6]],
    lights: [9, 10.6],
    camDur: 10.6,
    onTime: null,
  }, o);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, opt.mobile ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const DAY = new THREE.Color('#F1E9DC'), NIGHT = new THREE.Color('#1d1712');
  scene.background = DAY.clone();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .55;
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 120);

  const hemi = new THREE.HemisphereLight('#fff8ee', '#c9b597', 1.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe9c7', 2.2);
  sun.position.set(2, 7, -9); sun.castShadow = true;
  const sm = opt.mobile ? 1024 : 2048; sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
  sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; scene.add(sun);
  const fill = new THREE.DirectionalLight('#fff4e6', .6); fill.position.set(6, 5, 8); scene.add(fill);

  // Textures dessinées dans le navigateur (aucune image à télécharger)
  const parquet = tex(512, 512, (g, w, h) => {
    const r = rng(11);
    for (let y = 0; y < h; y += 32) {
      let x = -r() * 120;
      while (x < w) { const L = 110 + r() * 90; g.fillStyle = `hsl(${26 + r() * 6},${42 + r() * 10}%,${36 + r() * 10}%)`; g.fillRect(x, y, L - 2, 30); g.fillStyle = '#2a170b'; g.fillRect(x + L - 2, y, 2, 32); x += L; }
      g.fillStyle = '#2a170b'; g.fillRect(0, y + 30, w, 2);
    }
  }, [3, 2]);
  const wood = tex(256, 64, (g, w, h) => {
    const r = rng(5); g.fillStyle = '#6a4326'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(40,20,8,${.15 + r() * .25})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 10, w * .6, y + (r() - .5) * 10, w, y + (r() - .5) * 6); g.stroke(); }
  });
  const sky = tex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#F7E7C8'); gr.addColorStop(1, '#E4C285');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#6f8a55'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(i * 34, h * .86, 30, 26, 0, 0, 7); g.fill(); }
  });

  const M = {
    floor: new THREE.MeshStandardMaterial({ map: parquet, roughness: .55 }),
    wall: new THREE.MeshStandardMaterial({ color: '#E8DCC8', roughness: .95 }),
    wall2: new THREE.MeshStandardMaterial({ color: '#D9C8AC', roughness: .95 }),
    alu: new THREE.MeshStandardMaterial({ color: '#1f1c1a', roughness: .35, metalness: .6 }),
    glass: new THREE.MeshStandardMaterial({ color: '#cfe0ea', roughness: .03, metalness: .3, transparent: true, opacity: .22 }),
    sky: new THREE.MeshBasicMaterial({ map: sky }),
    wood: new THREE.MeshStandardMaterial({ map: wood, roughness: .6 }),
    woodDark: new THREE.MeshStandardMaterial({ color: '#3b2516', roughness: .6 }),
    velvet: new THREE.MeshStandardMaterial({ color: '#3f5a3a', roughness: .85 }),
    velvet2: new THREE.MeshStandardMaterial({ color: '#35502f', roughness: .9 }),
    bronze: new THREE.MeshStandardMaterial({ color: '#8F6330', roughness: .35, metalness: .7 }),
    cushion: new THREE.MeshStandardMaterial({ color: '#C39A5E', roughness: .9 }),
    cushion2: new THREE.MeshStandardMaterial({ color: '#F1E9DC', roughness: .95 }),
    rug: new THREE.MeshStandardMaterial({ color: '#cbb796', roughness: 1 }),
    rugIn: new THREE.MeshStandardMaterial({ color: '#b59a73', roughness: 1 }),
    black: new THREE.MeshStandardMaterial({ color: '#17120E', roughness: .5, metalness: .3 }),
    shade: new THREE.MeshStandardMaterial({ color: '#f5ead6', roughness: .9, emissive: '#ffcf8a', emissiveIntensity: 0, side: THREE.DoubleSide }),
    leaf: new THREE.MeshStandardMaterial({ color: '#4d7a3a', roughness: .9, flatShading: true }),
    leaf2: new THREE.MeshStandardMaterial({ color: '#3d6a30', roughness: .9, flatShading: true }),
    pot: new THREE.MeshStandardMaterial({ color: '#d8cbb6', roughness: .8 }),
    art: new THREE.MeshStandardMaterial({ color: '#c9a46a', roughness: .9 }),
    art2: new THREE.MeshStandardMaterial({ color: '#7C5233', roughness: .9 }),
    book: [new THREE.MeshStandardMaterial({ color: '#8F6330', roughness: .8 }), new THREE.MeshStandardMaterial({ color: '#efe5d3', roughness: .8 }), new THREE.MeshStandardMaterial({ color: '#3f5a3a', roughness: .8 })],
  };

  const room = new THREE.Group(); scene.add(room);
  const glowLamp = new THREE.PointLight('#ffc27a', 0, 9, 1.6); glowLamp.position.set(-3.1, 1.75, .9); room.add(glowLamp);
  const glowPend = new THREE.PointLight('#ffc98a', 0, 10, 1.6); glowPend.position.set(.6, 2.25, .6); room.add(glowPend);

  const parts = [], counts = [0, 0, 0, 0, 0], R = rng(42);
  function add(geo, mat, x, y, z, stage, mode = 'fly', ex = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (ex.ry) m.rotation.y = ex.ry;
    m.castShadow = ex.cast !== false && mat !== M.glass && mat !== M.sky; m.receiveShadow = ex.recv !== false;
    room.add(m);
    const d = new THREE.Vector3(x, 0, z + 2); if (d.lengthSq() < .01) d.set(R() - .5, 0, 1); d.normalize();
    const far = 1.2 + R() * 1.4;
    const from = new THREE.Vector3(x + d.x * far, y + 1.6 + R() * 1.4, z + d.z * far);
    parts.push({ m, stage, mode, k: counts[stage]++, to: m.position.clone(), from, ry: m.rotation.y, rot: (R() - .5) * .5 });
    return m;
  }
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
  const W = 9, D = 6.4, H = 3.1, bz = -D / 2, lx = -W / 2;

  // 0 · Volumes : sol et murs
  add(box(W, .12, D), M.floor, 0, -.12, 0, 0, 'spread', { cast: false });
  // mur du fond avec une grande ouverture (x -1.6 → 2.6, y .35 → 2.65)
  add(box(2.9, H, .2), M.wall, lx + 1.45, 0, bz, 0, 'rise');
  add(box(1.9, H, .2), M.wall, 3.55, 0, bz, 0, 'rise');
  add(box(4.2, .35, .2), M.wall, .5, 0, bz, 0, 'rise');
  add(box(4.2, H - 2.65, .2), M.wall, .5, 2.65, bz, 0, 'rise');
  add(box(.2, H, D), M.wall2, lx, 0, 0, 0, 'rise');
  add(box(.1, .12, D), M.woodDark, lx + .15, 0, 0, 0, 'rise', { cast: false });
  add(box(W, .12, .1), M.woodDark, 0, 0, bz + .15, 0, 'rise', { cast: false });

  // 1 · Menuiserie aluminium : baie vitrée
  add(new THREE.PlaneGeometry(4.3, 2.4), M.sky, .5, 1.5, bz - .12, 1, 'pop', { cast: false, recv: false });
  const fr = [[4.2, .07, .5, .35], [4.2, .07, .5, 2.58], [.07, 2.3, -1.6 + .035, .35], [.07, 2.3, 2.6 - .035, .35], [.06, 2.3, .5, .35], [.06, 2.3, 1.55, .35], [.06, 2.3, -.55, .35]];
  for (const [w, h, x, y] of fr) add(box(w, h, .12), M.alu, x, y, bz, 1, 'grow', { cast: false });
  add(box(4.1, 2.2, .03), M.glass, .5, .4, bz, 1, 'grow', { cast: false });

  // 2 · Menuiserie bois : bibliothèque murale, table basse, console
  const sx = lx + .25;
  add(box(.5, 2.5, 2.8), M.wood, sx, 0, -.6, 2, 'fly');
  for (const y of [.55, 1.15, 1.75]) add(box(.46, .05, 2.7), M.woodDark, sx + .03, y, -.6, 2, 'fly', { cast: false });
  for (let i = 0; i < 9; i++) {
    const y = [.6, 1.2, 1.8][i % 3], z = -1.8 + (i / 9) * 2.4 + R() * .15, h = .3 + R() * .14;
    add(box(.26, h, .07 + R() * .04), M.book[i % 3], sx + .12, y, z, 2, 'pop', { cast: false });
  }
  add(box(1.5, .06, .8), M.wood, .6, .36, 1.0, 2, 'drop');
  for (const [x, z] of [[-.05, .7], [1.25, .7], [-.05, 1.3], [1.25, 1.3]]) add(box(.06, .36, .06), M.woodDark, x, 0, z, 2, 'drop', { cast: false });
  add(box(1.6, .75, .4), M.wood, 3.4, 0, bz + .45, 2, 'fly');
  add(box(1.5, .04, .36), M.woodDark, 3.4, .75, bz + .45, 2, 'fly', { cast: false });

  // 3 · Garnissage : canapé vert en velours, coussins, fauteuil, tapis
  add(box(4.6, .02, 3.0), M.rug, .55, 0, .6, 3, 'spread', { cast: false });
  add(box(4.0, .02, 2.4), M.rugIn, .55, .005, .6, 3, 'spread', { cast: false });
  const sofa = (x, z) => {
    add(box(3.0, .42, 1.0), M.velvet, x, .08, z, 3, 'drop');
    add(box(3.0, .55, .25), M.velvet2, x, .42, z - .45, 3, 'drop');
    add(box(.25, .62, 1.0), M.velvet2, x - 1.5, .08, z, 3, 'drop');
    add(box(.25, .62, 1.0), M.velvet2, x + 1.5, .08, z, 3, 'drop');
    for (const dx of [-.72, .72]) add(box(1.42, .14, .82), M.velvet, x + dx, .5, z + .06, 3, 'drop');
    for (const dx of [-1.3, 1.3]) add(box(.08, .08, .08), M.bronze, x + dx, 0, z + .4, 3, 'pop', { cast: false });
  };
  sofa(.6, -1.6);
  add(box(.5, .45, .14), M.cushion, -.4, .6, -1.85, 3, 'pop', { ry: .15 });
  add(box(.5, .45, .14), M.cushion2, 1.6, .6, -1.85, 3, 'pop', { ry: -.12 });
  add(box(1.0, .4, .95), M.velvet, 3.3, .08, .9, 3, 'drop', { ry: -.6 });
  add(box(1.0, .6, .2), M.velvet2, 3.55, .4, .55, 3, 'drop', { ry: -.6 });

  // 4 · Décoration : lampadaire, suspension, plante, tableau, vases
  add(new THREE.CylinderGeometry(.22, .25, .04, 24).translate(0, .02, 0), M.black, -3.1, 0, .9, 4, 'pop', { cast: false });
  add(new THREE.CylinderGeometry(.02, .02, 1.55, 8).translate(0, .78, 0), M.black, -3.1, 0, .9, 4, 'grow');
  add(new THREE.CylinderGeometry(.22, .32, .36, 24, 1, true).translate(0, .18, 0), M.shade, -3.1, 1.55, .9, 4, 'pop');
  add(new THREE.CylinderGeometry(.005, .005, .8, 4).translate(0, -.4, 0), M.black, .6, H, .6, 4, 'grow', { cast: false });
  add(new THREE.SphereGeometry(.28, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI), M.bronze, .6, H - .78, .6, 4, 'pop', { cast: false });
  add(new THREE.CylinderGeometry(.24, .18, .4, 16).translate(0, .2, 0), M.pot, 2.95, 0, bz + 1.15, 4, 'pop');
  const ico = new THREE.IcosahedronGeometry(1, 1);
  [[0, .75, 0, .32], [.18, .6, .1, .24], [-.16, .62, -.05, .25], [.02, 1.0, .05, .22]].forEach(([dx, dy, dz, r], i) =>
    add(ico.clone().scale(r, r * 1.1, r), i % 2 ? M.leaf2 : M.leaf, 2.95 + dx, dy, bz + 1.15 + dz, 4, 'pop'));
  add(box(.04, .9, 1.3), M.art2, lx + .12, 1.15, 1.6, 4, 'pop', { cast: false });
  add(box(.05, .74, 1.14), M.art, lx + .13, 1.23, 1.6, 4, 'pop', { cast: false });
  add(new THREE.CylinderGeometry(.08, .06, .28, 16).translate(0, .14, 0), M.cushion2, 3.0, .79, bz + .45, 4, 'pop');
  add(new THREE.CylinderGeometry(.06, .08, .2, 16).translate(0, .1, 0), M.bronze, 3.8, .79, bz + .45, 4, 'pop');
  add(new THREE.CylinderGeometry(.12, .12, .05, 20).translate(0, .025, 0), M.bronze, .4, .42, 1.0, 4, 'pop', { cast: false });

  room.position.set(-.3, 0, 0);

  const END = Math.max(opt.lights[1], opt.camDur, opt.stages[4][1]) + .1;
  function pose(T) {
    for (const p of parts) {
      const [a, b] = opt.stages[p.stage];
      const n = counts[p.stage];
      const dur = Math.min(1.0, (b - a) * .6);
      const s = a + (n > 1 ? (p.k / (n - 1)) * (b - a - dur) : 0);
      const t = clamp((T - s) / dur);
      const m = p.m;
      m.visible = t > 0;
      const e = eOut4(t), er = eExpo(t);
      if (p.mode === 'fly') { m.position.lerpVectors(p.from, p.to, e); m.rotation.y = p.ry + p.rot * (1 - er); }
      else if (p.mode === 'drop') m.position.set(p.to.x, p.to.y + (1 - e) * 2.2, p.to.z);
      else if (p.mode === 'rise' || p.mode === 'grow') m.scale.set(1, Math.max(e, .001), 1);
      else if (p.mode === 'pop') m.scale.setScalar(Math.max(eBack(t), .001));
      else if (p.mode === 'spread') m.scale.set(Math.max(e, .001), 1, Math.max(e, .001));
    }
    setNight(.75 * smooth(opt.lights[0], opt.lights[1], T));
  }

  const c1 = new THREE.Color('#ffe9c7'), c2 = new THREE.Color('#9fb0d6');
  function setNight(n) {
    scene.background.copy(DAY).lerp(NIGHT, Math.min(1, n / .75));
    hemi.intensity = 1.0 - .72 * n; sun.intensity = 2.2 - 2.1 * n; fill.intensity = .6 - .45 * n;
    sun.color.copy(c1).lerp(c2, n);
    scene.environmentIntensity = .55 - .42 * n;
    M.sky.color.setScalar(1 - .82 * n);
    M.shade.emissiveIntensity = 2.2 * n;
    glowLamp.intensity = 14 * n; glowPend.intensity = 11 * n;
  }

  // Caméra calme : léger travelling de face vers 3/4
  const target = new THREE.Vector3(-.15, .75, .1);
  const from = { a: -.12, r: 17.5, h: 7.2 }, to = { a: .36, r: 14.2, h: 5.0 };
  let yaw = 0, yawT = 0, drag = null; const look = new THREE.Vector3();
  function cam(T, now) {
    const c = eOut4(clamp(T / opt.camDur));
    const a = lerp(from.a, to.a, c) + yaw + Math.sin(now * .00007) * .02;
    let r = lerp(from.r, to.r, c), h = lerp(from.h, to.h, c);
    const asp = camera.aspect; const k = asp < 1 ? 1 + (1 - asp) * 1.2 : asp < 1.3 ? 1.08 : 1;
    r *= k; h *= k;
    camera.position.set(target.x + Math.sin(a) * r, h, target.z + Math.cos(a) * r);
    look.copy(target); if (asp < 1) look.y += .9; // en portrait, le salon descend au centre du cadre
    camera.lookAt(look);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); kick();
  }

  // Rotation douce à la souris uniquement (au doigt, le geste fait défiler la page)
  canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { drag = { x: e.clientX, y0: yawT }; kick(); } });
  addEventListener('pointermove', e => { if (drag) yawT = clamp(drag.y0 + (e.clientX - drag.x) * .0025, -.5, .5); });
  const end = () => { drag = null; };
  addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('blur', end);

  let T = 0, playing = false, last = 0, visible = true, done = false, rafOn = false;
  const api = {
    play() { playing = true; kick(); },
    replay() { T = 0; done = false; playing = true; kick(); },
    skip() { T = END; done = true; kick(); },
    seek(t) { T = clamp(t, 0, END); pose(T); cam(T, 0); if (opt.onTime) opt.onTime(T, END); renderer.render(scene, camera); },
    get done() { return done; },
    END,
  };
  function kick() { if (!rafOn && visible) { rafOn = true; last = performance.now(); requestAnimationFrame(loop); } }
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { threshold: 0 }).observe(canvas);
  pose(0);
  function loop(now) {
    if (!visible) { rafOn = false; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (playing && T < END) { T = Math.min(END, T + dt); if (T >= END) done = true; }
    yaw += (yawT - yaw) * Math.min(1, dt * 6);
    if (!drag) yawT *= 1 - Math.min(1, dt * .6);
    pose(T); cam(T, now);
    if (opt.onTime) opt.onTime(T, END);
    renderer.render(scene, camera);
    // Une fois le salon terminé et sans interaction, on arrête de dessiner (économie de batterie)
    if ((done || !playing) && !drag && Math.abs(yawT) < .002 && Math.abs(yaw - yawT) < .002) { rafOn = false; return; }
    requestAnimationFrame(loop);
  }
  return api;
}
