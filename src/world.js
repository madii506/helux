// The hero world, live: the banner's voxel scene running in real time. A glowing Privacy Ring, a giant X of orange
// voxels (two redaction bars) inside it, bright cubes streaming into the ring from the left, the X's upper arm
// endlessly coming apart into cubes that drift away, ember-lit obsidian islands bobbing below, the camera following the cursor.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export function startWorld(canvas, opt = {}) {
  const small = innerWidth < 900, RM = !!opt.reduced;
  let seed = 23; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(small ? 1.25 : 1.5, devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0916);
  scene.fog = new THREE.FogExp2(0x1c1230, 0.017);
  const RC = new THREE.Vector3(12.2, 1.0, 0), RING_R = 4.3;
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 400);

  // sky dome: a gradient sphere with a warm haze toward the ring, and stars
  {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#07060f'); gr.addColorStop(0.5, '#150f27'); gr.addColorStop(1, '#2a1a33'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    const gl = g.createRadialGradient(690, 250, 8, 690, 250, 420); gl.addColorStop(0, 'rgba(255,112,40,0.32)'); gl.addColorStop(0.35, 'rgba(190,60,70,0.15)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(238,236,255,${(0.12 + rnd() * 0.6).toFixed(2)})`; g.fillRect(Math.round(rnd() * 1024), Math.round(rnd() * 500), rnd() < .06 ? 2 : 1, 1); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
    sky.rotation.y = -Math.PI / 2 - 0.35; scene.add(sky);
  }
  scene.add(new THREE.HemisphereLight(0xb3a8ff, 0x2a1a3a, 1.55));
  const moon = new THREE.DirectionalLight(0xdcdcff, 1.25); moon.position.set(-14, 22, 16); scene.add(moon);
  const ringLight = new THREE.PointLight(0xff6a2a, 80, 32, 1.6); ringLight.position.copy(RC).add(new THREE.Vector3(0, -0.6, 3.8)); scene.add(ringLight);
  const topLight = new THREE.PointLight(0xff8a4a, 20, 16, 1.8); topLight.position.copy(RC).add(new THREE.Vector3(4.5, 4.2, 3.4)); scene.add(topLight);

  const groups = new Map();
  const M = (key, extra) => groups.set(key, { mat: new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, roughness: 0.9, metalness: 0, flatShading: true }, extra || {})), list: [] });
  ['top', 'rock', 'stone'].forEach(k => M(k));
  M('crystal', { emissive: 0xff5a14, emissiveIntensity: 1.5, roughness: 0.3 });
  M('window', { emissive: 0xffa04d, emissiveIntensity: 1.7 });
  M('lamp', { emissive: 0xff7a2a, emissiveIntensity: 2.0 });
  M('xbar', { roughness: 0.38, metalness: 0.05, emissive: 0xff4a00, emissiveIntensity: 0.18 });
  M('xedge', { roughness: 0.32, emissive: 0xff9a4a, emissiveIntensity: 0.55 });
  const C3 = new THREE.Color(), Qid = new THREE.Quaternion();
  const vox = (key, x, y, z, s, hex, jit = 0.07, q = Qid) => { C3.set(hex); const k = 1 + (rnd() - 0.5) * 2 * jit; groups.get(key).list.push([x, y, z, s, C3.r * k, C3.g * k, C3.b * k, q]); };
  const TOP = [0x5c5584, 0x544d7a, 0x645c8e], EDGE = 0x7d75aa, ROCK = [0x221c3a, 0x282143, 0x1c1732];
  function island(cx, cy, cz, r, depth, v, phase) {
    for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
      const d = Math.hypot(x, z * 1.12), lim = r * (0.8 + 0.2 * Math.sin(x * 1.25 + z * 0.85 + phase)); if (d > lim) continue;
      const e = d / lim, bump = e < 0.6 && rnd() < 0.12 ? 1 : 0;
      for (let b = 0; b <= bump; b++) vox('top', cx + x * v, cy + b * v, cz + z * v, v, e > 0.84 ? EDGE : TOP[(x * 7 + z * 3 + 99) % 3]);
      const len = Math.max(1, Math.round(depth * Math.pow(1 - e, 1.2) * (0.75 + 0.5 * rnd())));
      for (let k = 1; k <= len + 1; k++) { if (k >= len && rnd() < 0.28) vox('crystal', cx + x * v, cy - k * v, cz + z * v, v * 0.8, 0xffb07a, 0.06); else vox('rock', cx + x * v, cy - k * v, cz + z * v, v, ROCK[(k + x + z + 30) % 3], 0.06); }
    }
  }
  function crystals(x, y, z, v, n) { for (let i = 0; i < n; i++) { const dx = (rnd() - 0.5) * 3 * v, dz = (rnd() - 0.5) * 3 * v, h = 1 + Math.floor(rnd() * 3); for (let k = 1; k <= h; k++) vox('crystal', x + dx, y + k * v * 0.9, z + dz, v * (1 - k * 0.18), 0xffb47e, 0.05); } }
  function tower(x, y, z, v, h, face = 1) {
    for (let l = 1; l <= h; l++) for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const win = l % 2 === 0 && l < h && k === face && i !== 0; vox(win ? 'window' : 'stone', x + i * v, y + l * v, z + k * v, v, win ? 0xffc27a : 0x3a3358, win ? 0.02 : 0.08); }
    vox('stone', x, y + (h + 1) * v, z, v, 0x4a4270); vox('lamp', x, y + (h + 2) * v, z, v * 0.6, 0xffb070, 0.02);
  }
  const HX = 13.6, HY = -5.2, HZ = -0.6;
  island(HX, HY, HZ, small ? 9 : 11, 9, 0.45, 0.4);
  tower(HX - 3.4, HY, HZ + 2.4, 0.45, 5); tower(HX + 2.9, HY, HZ + 2.6, 0.45, 4); tower(HX + 0.2, HY, HZ - 1.6, 0.45, 7); tower(HX - 0.6, HY, HZ + 4.2, 0.45, 3);
  for (const [dx, dz, n] of [[-4.6, -1.4, 5], [3.4, -2.6, 6], [5.0, 0.2, 4], [-2.0, 3.0, 3], [1.6, 4.4, 4], [-5.2, 1.4, 4]]) crystals(HX + dx, HY, HZ + dz, 0.45, n);
  const floats = [];   // the smaller islands bob, each its own group
  const islandsAt = small ? [[25.5, 3.6, -4.5, 4], [3.6, -5.6, 5.8, 3], [20.5, 9.2, -10.5, 3]] : [[25.5, 3.6, -4.5, 5], [20.5, 9.2, -10.5, 3], [3.6, -5.6, 5.8, 4], [-6.5, 4.6, -9.0, 3], [-14, -4.2, -12, 5], [2.0, 7.4, -22, 5], [31.5, -3.0, 1.5, 3], [-19, 6.5, -20, 4]];

  // the X: two bars, the front one solid, the back one's upper arm coming apart
  const toCam0 = new THREE.Vector3(1.2, 6.6, 34).sub(RC).normalize();
  const RN = toCam0.clone().add(new THREE.Vector3(0.18, 0.05, 0)).normalize();
  const XN = RN.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.42).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.12).normalize();
  const qx = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), XN);
  const vd = 0.2, HL = 4.6, HT = 0.72, HD = 0.44, R2 = Math.SQRT1_2;
  const xGroup = new THREE.Group(); xGroup.position.copy(RC); scene.add(xGroup);
  const xList = { xbar: [], xedge: [] };
  const xl = (key, p, s, hex) => { C3.set(hex); const k = 1 + (rnd() - .5) * .1; xList[key].push([p.x, p.y, p.z, s, C3.r * k, C3.g * k, C3.b * k]); };
  const loc = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(qx);
  function bar(dir, zoff, cut) {
    const ax = dir === 'f' ? [R2, -R2] : [R2, R2], bx = [-ax[1], ax[0]];
    for (let a = -HL; a <= (cut ? 1.4 : HL) + 0.01; a += vd) for (let b = -HT; b <= HT + 0.01; b += vd) for (let z = -HD; z <= HD + 0.01; z += vd) {
      const ea = Math.abs(a) > HL - vd * .6, eb = Math.abs(b) > HT - vd * .6, ez = Math.abs(z) > HD - vd * .6; if (!(ea || eb || ez)) continue;
      if (dir === 'b' && Math.abs(a) < HT + 0.32) continue;
      const edge = (ea && eb) || (eb && ez) || (ea && ez);
      xl(edge ? 'xedge' : 'xbar', loc(ax[0] * a + bx[0] * b, ax[1] * a + bx[1] * b, z + zoff), vd, edge ? 0xffb37a : 0xff6a14);
    }
  }
  bar('f', 0.36, false); bar('b', -0.6, true);
  // the dissolving arm, as live particles: born along the arm past the cut, drifting up and out, shrinking, reborn
  const ND = small ? 160 : 320, dis = [];
  for (let i = 0; i < ND; i++) dis.push({ t: rnd(), a: 0, b: 0, z: 0, sp: 0, ang: 0 });
  const rebirth = d => { d.a = 1.4 + rnd() * (HL - 1.4); d.b = (rnd() - .5) * 2 * HT; d.z = -0.6 + (rnd() - .5) * 2 * HD; d.sp = 0.6 + rnd() * 1.4; d.ang = rnd() * Math.PI * 2; d.t = 0; };
  dis.forEach(d => { const t = d.t; rebirth(d); d.t = t; });
  // the stream of public amounts, flowing in from the left
  const NS = small ? 90 : 180, str = Array.from({ length: NS }, () => ({ t: rnd(), r: rnd(), ang: rnd() * Math.PI * 2, sp: .08 + rnd() * .09 }));
  const P0 = new THREE.Vector3(-4.5, -3.2, 6.5), P1 = RC.clone().add(new THREE.Vector3(-1.2, -0.4, 0.6));

  const box = new THREE.BoxGeometry(1, 1, 1), o = new THREE.Object3D(), col = new THREE.Color();
  const build = (list, mat, parent, q) => { const m = new THREE.InstancedMesh(box, mat, list.length); list.forEach(([x, y, z, s, r, g, b, qq], i) => { o.position.set(x, y, z); o.quaternion.copy(qq || q || Qid); o.scale.setScalar(s * .985); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.setRGB(r, g, b)); }); parent.add(m); return m; };
  for (const [key, g] of groups) if (g.list.length) build(g.list, g.mat, scene);
  // the floating islands, each in a bobbing group (built after the main batch so they own their voxels)
  for (const [x, y, z, r] of islandsAt) {
    const before = new Map([...groups].map(([k, g]) => [k, g.list.length]));
    island(x, y, z, r, r + 2, 0.45, rnd() * 3); if (rnd() < .6) tower(x, y, z, 0.45, 3 + Math.floor(rnd() * 3)); else crystals(x, y, z, .45, 4);
    const grp = new THREE.Group(); scene.add(grp); floats.push({ grp, ph: rnd() * 6.28, amp: .18 + rnd() * .25 });
    for (const [k, g] of groups) { const add = g.list.slice(before.get(k)); if (add.length) build(add, g.mat, grp); g.list.length = before.get(k); }
  }
  // the X's voxels keep their own matrices so the dive can blow the X apart toward the camera
  const xm = ['xbar', 'xedge'].map(k => { const list = xList[k], m = build(list, groups.get(k).mat, xGroup, qx); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    return { m, list, dir: list.map(([x, y, z]) => new THREE.Vector3(x + (rnd() - .5) * 3, y + (rnd() - .5) * 3, z + (rnd() - .5) * 3).normalize().multiplyScalar(.7 + rnd() * .9).addScaledVector(RN, .4 + rnd() * 1.4)), sp: list.map(() => (rnd() - .5) * 7) }; });
  let xk = 0; const qtmp = new THREE.Quaternion(), eul = new THREE.Euler();
  const explode = k => { if (Math.abs(k - xk) < .0004) return; xk = k;
    for (const g of xm) { for (let i = 0; i < g.list.length; i++) { const [x, y, z, s] = g.list[i], d = g.dir[i], f = k * 11;
        o.position.set(x + d.x * f, y + d.y * f, z + d.z * f); o.quaternion.copy(qx); if (k > 0) { eul.set(g.sp[i] * k, g.sp[i] * k * .6, 0); o.quaternion.multiply(qtmp.setFromEuler(eul)); }
        o.scale.setScalar(s * .985 * (1 - k * .5)); o.updateMatrix(); g.m.setMatrixAt(i, o.matrix); }
      g.m.instanceMatrix.needsUpdate = true; } };
  const disMesh = new THREE.InstancedMesh(box, groups.get('xbar').mat, ND); disMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); xGroup.add(disMesh);
  for (let i = 0; i < ND; i++) disMesh.setColorAt(i, col.set(i % 5 ? 0xff6a14 : 0xffb37a));
  const sparkMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd2a8, emissiveIntensity: 1.8 });
  const strMesh = new THREE.InstancedMesh(box, sparkMat, NS); strMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(strMesh);
  for (let i = 0; i < NS; i++) strMesh.setColorAt(i, col.set(0xffe2c4));

  // the ring, plus a slow ring of ticks around it
  const rq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), RN);
  const ringG = new THREE.Group(); ringG.position.copy(RC); ringG.quaternion.copy(rq); scene.add(ringG);
  ringG.add(new THREE.Mesh(new THREE.TorusGeometry(RING_R, 0.15, 18, 220), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7, 1.45, 0.75) })));
  ringG.add(new THREE.Mesh(new THREE.TorusGeometry(RING_R + 0.36, 0.045, 8, 220), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.75, 0.38), transparent: true, opacity: 0.85 })));
  ringG.add(new THREE.Mesh(new THREE.TorusGeometry(RING_R - 0.34, 0.03, 8, 220), new THREE.MeshBasicMaterial({ color: 0xff9a5a, transparent: true, opacity: 0.6 })));
  ringG.add(new THREE.Mesh(new THREE.CircleGeometry(RING_R - 0.1, 120), new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0.08, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })));
  const ticks = new THREE.Group(); ringG.add(ticks);
  const tickMat = new THREE.MeshBasicMaterial({ color: 0xff8a4a, transparent: true, opacity: .75 });
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, m = new THREE.Mesh(box, tickMat); m.position.set(Math.cos(a) * (RING_R + .78), Math.sin(a) * (RING_R + .78), 0); m.rotation.z = a; m.scale.set(i % 6 ? .05 : .16, .03, .03); ticks.add(m); }

  // embers and dust
  const NE = small ? 260 : 600, pos = new Float32Array(NE * 3), cl = new Float32Array(NE * 3), vel = new Float32Array(NE);
  for (let i = 0; i < NE; i++) {
    if (i < NE * .3) { const a = rnd() * 6.28, rr = 1 + rnd() * 7; const p = new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, (rnd() - .5) * 8).applyQuaternion(rq).add(RC); pos.set([p.x, p.y, p.z], i * 3); cl.set([1, .5 + rnd() * .22, .24], i * 3); }
    else { pos.set([-20 + rnd() * 56, -8 + rnd() * 20, -16 + rnd() * 26], i * 3); cl.set([.85, .86, 1], i * 3); }
    vel[i] = .1 + rnd() * .35;
  }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); eg.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  scene.add(new THREE.Points(eg, new THREE.PointsMaterial({ size: 0.08, vertexColors: true, transparent: true, opacity: 0.9 })));

  let composer = null;
  const size = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
    const wide = w / h > 1.15;
    // wide: the ring sits right of centre beside the type; narrow: it sits high and centred above the type
    if (wide) { cam.fov = 32; cam.position.set(2.0, 6.0, 33); base.look.set(RC.x - 8.2 * Math.min(1.6, w / h / 1.6), 0.6, 0); }
    else { cam.fov = 52; cam.position.set(RC.x - 1, 4.5, 30); base.look.set(RC.x, -3.6, 0); }
    base.pos.copy(cam.position); base.fov = cam.fov; cam.updateProjectionMatrix(); if (composer) composer.setSize(w, h);
  };
  const base = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 32 };
  composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam));
  const B0 = small ? .42 : .5, bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), B0, .45, .86); composer.addPass(bloom); composer.addPass(new OutputPass());
  size(); addEventListener('resize', size);
  let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  let on = true; new IntersectionObserver(es => es.forEach(e => on = e.isIntersecting)).observe(canvas);
  const v3 = new THREE.Vector3(); let last = performance.now(), t = 0, frames = 0;
  // the dive: scroll flies the camera up to the ring, the X blows apart, and the camera passes through
  let dT = 0, dp = 0; const DA = RC.clone().addScaledVector(RN, 13), DB = RC.clone().addScaledVector(RN, -9), PS = new THREE.Vector3(), LK = new THREE.Vector3(), pv = new THREE.Vector2();
  const c01 = v => Math.max(0, Math.min(1, v)), sm = u => u * u * (3 - 2 * u), eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  // the intro: black, the ring powers on tick by tick, the X flies together out of scattered voxels and locks with a pulse;
  // enter() then glides the camera from the centred intro shot to the hero shot
  const INTRO = !!opt.intro && !RM; let it = INTRO ? 0 : 99, iSpeed = 1, locked = !INTRO, wantIn = false, et = INTRO ? 0 : 1, entering = false, readyFired = false;
  const RP = [...ringG.children.filter(c => c.isMesh).map(m => ({ m: m.material, c: m.material.color.clone(), o: m.material.opacity })), { m: tickMat, c: tickMat.color.clone(), o: tickMat.opacity }];
  const ringPow = v => { for (const r of RP) { r.m.color.copy(r.c).multiplyScalar(v); if (r.m.transparent) r.m.opacity = r.o * Math.min(1, v * 1.2); } };
  const IP = new THREE.Vector3(), IL = new THREE.Vector3(), CP = new THREE.Vector3(), CL = new THREE.Vector3();
  if (INTRO) { explode(.86); ringPow(0); ticks.children.forEach(m => m.visible = false); strMesh.visible = disMesh.visible = false; }
  function step(now) {
    requestAnimationFrame(step); if (!on || document.hidden) { last = now; return; }
    const rdt = Math.min(.25, (now - last) / 1000), dt = Math.min(.05, rdt); last = now; if (!RM) t += dt;
    dp += (dT - dp) * Math.min(1, dt * 9); if (Math.abs(dT - dp) < 1e-4) dp = dT;
    pv.x += (mx * 2.2 - pv.x) * .04; pv.y += (-my * 1.4 - pv.y) * .04; const par = 1 - c01(dp * 2.5);
    PS.set(base.pos.x + pv.x * par, base.pos.y + pv.y * par, base.pos.z);
    const u1 = sm(c01(dp / .55)), u2 = Math.pow(c01((dp - .55) / .45), 1.3);
    PS.lerp(DA, u1); if (u2 > 0) PS.lerp(DB, u2); cam.position.copy(PS);
    if (u2 > 0) LK.copy(RC).addScaledVector(RN, -30 * u2 - .01); else LK.copy(base.look).lerp(RC, u1); cam.lookAt(LK);
    const fv = base.fov + 16 * sm(c01((dp - .4) / .45)); if (Math.abs(cam.fov - fv) > .01) { cam.fov = fv; cam.updateProjectionMatrix(); }
    let kI = 0, pulse = 0;
    if (it < 99) {
      it += rdt * iSpeed;   // wall-clock time, so the intro keeps its pace on slow devices
      const v = sm(c01((it - .25) / 1.1)); ringPow(v * (1 + .5 * Math.exp(-Math.pow((it - 3.2) / .25, 2))));
      const tv = c01((it - .15) / 1.25); ticks.children.forEach((m, i) => m.visible = i / 72 < tv);
      kI = .86 * (1 - eio(c01((it - .55) / 2.55))); pulse = .85 * Math.exp(-Math.pow((it - 3.2) / .24, 2));
      if (it > 3.0) strMesh.visible = disMesh.visible = true;
      if (!locked && it >= 3.15) { locked = true; iSpeed = 1; opt.onLock && opt.onLock(); if (wantIn) entering = true; }
      if (entering) { et = Math.min(1, et + rdt / 1.7); if (et >= 1) { it = 99; ringPow(1); ticks.children.forEach(m => m.visible = true); opt.onDone && opt.onDone(); } }
      const ee = eio(et), narrow = cam.aspect < 1.15, dist = (narrow ? 30 : 35) - 3.2 * sm(c01(it / 4.5));
      IP.copy(RC).addScaledVector(RN, dist); IL.copy(RC); IL.y -= narrow ? 3.0 : 2.8;
      CP.lerpVectors(IP, cam.position, ee); CL.lerpVectors(IL, LK, ee); cam.position.copy(CP); cam.lookAt(CL);
    }
    bloom.strength = B0 + .55 * sm(c01((dp - .35) / .45)) + pulse; explode(Math.max(kI, sm(c01((dp - .03) / .6))));
    xGroup.rotation.y = Math.sin(t * .35) * .06; xGroup.rotation.x = Math.sin(t * .27) * .03;
    ticks.rotation.z = t * .12 + dp * 5; ringLight.intensity = (74 + Math.sin(t * 2.2) * 10) * (it < 99 ? sm(c01((it - .25) / 1.1)) * (1 + 1.2 * pulse) : 1);
    floats.forEach(f => { f.grp.position.y = Math.sin(t * .6 + f.ph) * f.amp; });
    for (let i = 0; i < ND; i++) {
      const d = dis[i]; if (!RM) d.t += dt * .22 * d.sp; if (d.t >= 1) rebirth(d);
      const u = d.t, a = d.a + u * 6.5, dr = u * u * 1.9;
      v3.set(R2 * a - R2 * d.b + Math.cos(d.ang) * dr * .5, R2 * a + R2 * d.b + Math.sin(d.ang) * dr * .5, d.z - u * 2.4).applyQuaternion(qx);
      o.position.copy(v3); o.quaternion.copy(qx); o.scale.setScalar(vd * Math.max(.05, 1 - u * .85)); o.updateMatrix(); disMesh.setMatrixAt(i, o.matrix);
    }
    disMesh.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NS; i++) {
      const s = str[i]; if (!RM) s.t += dt * s.sp; if (s.t >= 1) { s.t = 0; s.r = rnd(); s.ang = rnd() * 6.28; }
      const u = s.t; v3.lerpVectors(P0, P1, Math.pow(u, .9)); v3.y += Math.sin(u * Math.PI) * 2.4; const rr = (.25 + s.r * .9) * (1 - u); v3.x += Math.cos(s.ang + u * 3) * rr; v3.y += Math.sin(s.ang + u * 3) * rr;
      o.position.copy(v3); o.quaternion.copy(Qid); o.scale.setScalar((.05 + s.r * .07) * (u > .85 ? (1 - u) / .15 : 1)); o.updateMatrix(); strMesh.setMatrixAt(i, o.matrix);
    }
    strMesh.instanceMatrix.needsUpdate = true;
    const p = eg.attributes.position; for (let i = 0; i < NE; i++) { if (RM) break; p.array[i * 3 + 1] += vel[i] * dt * .4; if (p.array[i * 3 + 1] > 14) p.array[i * 3 + 1] = -8; } p.needsUpdate = true;
    composer.render(); frames++;
    if (!readyFired) { readyFired = true; opt.onReady && opt.onReady(); }
  }
  requestAnimationFrame(step);
  return { frames: () => frames, dive: p => { dT = Math.max(0, Math.min(1, p)); }, enter: () => { if (it >= 99) return; if (locked) entering = true; else { wantIn = true; iSpeed = 4; } } };
}
