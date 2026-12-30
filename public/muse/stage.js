// Everything drawn in 3D. Three states: 'start' (Muse in the kitchen, before anything happens), 'real' (the plain house, with nothing
// added) and 'with' (you have said "Muse": the kitchen is a 3D place around you, and Muse is in it).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMuse, SEAT } from './muse.js';
import { dish, drop } from './props.js';
import { LiveRoom } from './liveroom.js';
import { Glass } from './glass.js';
import { EYE } from './mapper.js';
import { WAVE, STYLES, FULL, front, CASTS_NOTHING } from './reveal.js';
import { Makings, modelFrom } from './makings.js';
import { FOOD, toStage, walk, DOOR_OPENS } from './model-kitchen.js';

// Muse is 1.5 m tall. In the ready-made kitchen the bar top is y = 0, so the floor is 1.18 m below it.
const RAD = Math.PI / 180, TALL = 1.5, MUSE = TALL / 4.35, FLOOR = -1.18, STAND = [0, FLOOR, 0.8], HOME = { eye: [0, 0.16, 3.25], to: [0, -0.46, 0.8] };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const ease = (dt, k) => 1 - Math.exp(-k * dt), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = t => t * t * (3 - 2 * t), near = (p, q) => p + (((q - p) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
// How strongly each surface mirrors the room, and how deep its texture feels.
const SHINE = [[/^counter/, 0.8, 0.4], [/^t\d/, 0.5, 1.5], [/^floor/, 0.35, 0.5], [/^cabinet/, 0.2, 0.3], [/^(wood|darkwood)/, 0.35, 1], [/^(black|glass)/, 0.9], [/^sam_/, 0.45], [/^(kraft|lentil|ricec|noodle|nut)/, 0.15, 2], [/^wall/, 0.1, 0.6]];

export class Stage {
  constructor(canvas, { calm = false } = {}) {
    this.calm = calm; this.canvas = canvas;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.autoClear = false; r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0x000000, 0);
    this.house = new THREE.Scene(); this.set = new THREE.Scene(); this.live = new LiveRoom({ calm }); this.glass = new Glass({ calm });
    this.cam = new THREE.PerspectiveCamera(46, 1, 0.05, 40); this.museCam = new THREE.PerspectiveCamera(46, 1, 0.05, 30); this.liveCam = new THREE.PerspectiveCamera(46, 1, 0.05, 60); this.eyeCam = new THREE.PerspectiveCamera(46, 1, 0.05, 60);
    this.eye = V(...HOME.eye); this.to = V(...HOME.to); this.lamp = { value: 1 }; this.lampTo = 1; this.state = 'start'; this.model = false; this.t = 0; this.side = 0; this.bowls = []; this.drag = { yaw: 0, pitch: 0 }; this.ray = new THREE.Raycaster(); this.heading = 0; this.pose = null; this.above = false; this.spin = 0;
  }
  async load(progress = () => {}) {
    const loader = new GLTFLoader();
    const got = {}; const grab = async (url, size) => { const res = await fetch(url); if (!res.ok) throw new Error(`${url}: ${res.status}`); const rd = res.body?.getReader(); if (!rd) return res.arrayBuffer(); const parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got[url] = Math.min(1, n / size); progress(Object.values(got).reduce((a, b) => a + b, 0)); } const out = new Uint8Array(n); let k = 0; for (const p of parts) { out.set(p, k); k += p.length; } return out.buffer; };
    // createImageBitmap is hidden for a moment so that textures load as plain images, which every page may do
    const info = await (await fetch('kitchen.json')).json(), parse = b => new Promise((ok, no) => { const keep = window.createImageBitmap; try { window.createImageBitmap = undefined; loader.parse(b, '', ok, no); } finally { window.createImageBitmap = keep; } }), tex = async u => { const t = await new THREE.TextureLoader().loadAsync(u); t.flipY = false; t.channel = 1; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
    const [k, , ...lights] = await Promise.all([grab('kitchen.glb', info.bytes).then(parse), grab('parts.glb', info.parts).then(b => this.live.load(parse, b)), ...Object.keys(info.light).map(g => tex(`light/${g}.webp`))]);
    /* the kitchen */
    const root = this.root = k.scene; root.rotation.y = Math.PI; root.position.set(0.66, -1.18, -2.66); this.house.add(root); const light = Object.fromEntries(Object.keys(info.light).map((g, i) => [g, lights[i]]));
    root.traverse(o => {
      if (!o.isMesh) return; let g = o; while (g && !(g.name in light)) g = g.parent; if (!g) return;
      const mat = o.material = o.material.clone(); mat.lightMap = light[g.name]; mat.lightMapIntensity = Math.PI * info.light[g.name]; const shine = SHINE.find(([n]) => n.test(mat.name)); mat.envMapIntensity = mat.metalness > 0.2 ? 1 : shine ? shine[1] : 0.25; if (shine?.[2] && mat.map) { mat.bumpMap = mat.map; mat.bumpScale = shine[2]; } if (mat.map) mat.map.anisotropy = 8;
      mat.onBeforeCompile = s => {   // all diffuse light is baked; the environment only adds reflections
        s.uniforms.uLamp = this.lamp; s.fragmentShader = 'uniform float uLamp;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('irradiance += lightMapIrradiance;', 'irradiance += lightMapIrradiance * mix(vec3(0.52, 0.49, 0.60), vec3(1.0), uLamp);').replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '')).replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight * vec3(0.92, 0.9, 1.0), outgoingLight, uLamp);\n#include <opaque_fragment>');
      };
      mat.customProgramCacheKey = () => 'baked';
    });
    /* the pantry door turns about its hinge */
    const door = root.getObjectByName('door'); if (door) { const hinge = this.hinge = new THREE.Group(); root.updateMatrixWorld(true); root.add(hinge); hinge.position.set(3.11, 0, -3.465); hinge.updateMatrixWorld(true); hinge.attach(door); }
    /* reflections come from the kitchen itself */
    this.house.updateMatrixWorld(true); const pm = new THREE.PMREMGenerator(this.r); this.r.toneMapping = THREE.NoToneMapping;
    const env = pm.fromScene(this.house, 0.06, 0.05, 30, { size: 128, position: new THREE.Vector3(0, -0.1, 1.5) }).texture; this.r.toneMapping = THREE.NeutralToneMapping;
    this.house.environment = env; this.set.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; this.set.environmentIntensity = 0.62; pm.dispose();
    /* Muse, and light that falls only on the things on the bar */
    const sun = (c, i, ...p) => { const l = new THREE.DirectionalLight(c, i); l.position.set(...p); return l; };
    const lamps = () => [new THREE.HemisphereLight('#fff6ee', '#e8c3a4', 0.6), sun('#fff1dc', 1.25, -3, 6, 5), sun('#ffe2bd', 0.8, -5, 5, -7), sun('#ffdcb8', 0.55, 6, 3, -5)];
    const cast = (key, R) => { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.blurSamples = 16; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025; Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.5, far: 16 }); return key; };
    const A = lamps(); A[1].intensity = 1.5; A[1].position.set(-2.2, 4.4, 5); A[1].target.position.set(...STAND); this.lampOn = cast(A[1], 2.4); this.set.add(...A, A[1].target);   // on the start screen, invisible sheets catch Muse's shadow on the floor and the bar
    const catcher = new THREE.ShadowMaterial({ color: '#1c0d10', opacity: 0.34 }), sheet = (w, h, x, y, z, flat) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), catcher); if (flat) o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; this.set.add(o); }; sheet(7, 3, 0, FLOOR + 0.004, 1.86, true); sheet(2.06, 1.13, 0, FLOOR + 0.565, 0.075, false);
    const live = this.live.scene, L = lamps(), key = cast(L[1], 2.8); L[0].intensity = 0.36; key.intensity = 2.7; live.add(...L, key.target); this.sunlight = key; this.sky = L[0]; this.fire = new THREE.PointLight('#ff7a22', 0, 7, 1.6); live.add(this.fire); live.environment = this.set.environment; live.environmentIntensity = 0.44; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap;
    this.muse = createMuse({ calm: this.calm, shells: 24 }); this.muse.group.scale.setScalar(MUSE); this.muse.fur.customDepthMaterial = CASTS_NOTHING; this.muse.group.position.set(...STAND); this.muse.pegs.visible = false; this.set.add(this.muse.group);
    this.hands = new THREE.Group(); this.set.add(this.hands);
    this.makings = this.live.makings = new Makings(this.live, { calm: this.calm, muse: this.muse, hands: () => this.between(), on: (e, m) => this.onmaking?.(e, m) });
    this.shadows = this.testShadows(); this.resize(); this.r.compile(this.house, this.cam); this.ready = true;
  }
  // Not every graphics chip compares depths the same way: on some, a lit floor comes out black. Try each kind of shadow on a tiny lit floor
  // with something small in the corner, and use the first that leaves the floor bright.
  testShadows() {
    const r = this.r, s = new THREE.Scene(), l = new THREE.DirectionalLight('#ffffff', 3), floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#ffffff' })), bit = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), floor.material), c = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10), rt = new THREE.WebGLRenderTarget(4, 4), px = new Uint8Array(64);
    l.position.set(1, 4, 1); l.castShadow = true; l.shadow.mapSize.set(256, 256); Object.assign(l.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 0.5, far: 8 }); floor.receiveShadow = bit.castShadow = true; bit.position.set(1.4, 0.1, 1.4); s.add(l, l.target, floor, bit); c.position.set(0, 5, 0); c.lookAt(0, 0, 0); let kind = 'none';
    r.shadowMap.enabled = true; for (const [name, type] of [['pcf', THREE.PCFShadowMap], ['vsm', THREE.VSMShadowMap], ['basic', THREE.BasicShadowMap]]) { r.shadowMap.type = type; r.shadowMap.needsUpdate = true; floor.material.needsUpdate = true; l.shadow.map?.dispose(); l.shadow.map = null; r.setRenderTarget(rt); r.clear(); r.render(s, c); r.readRenderTargetPixels(rt, 0, 0, 4, 4, px); if (px[20] > 100) { kind = name; break; } }
    r.setRenderTarget(null); if (kind === 'none') r.shadowMap.enabled = false; for (const o of [floor, bit]) o.geometry.dispose(); floor.material.dispose(); l.shadow.map?.dispose(); rt.dispose(); this.live.scene.traverse(o => o.isMesh && (o.material.needsUpdate = true)); return kind;
  }
  resize() { const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1; this.W = w; this.H = h; 
    // The scene is drawn as finely as this phone can manage, and the glass over it always as finely as the screen can show: that is where the words are.
    const full = Math.min(devicePixelRatio, 3), fine = this.fine = Math.min(full, [2, 1.6, 1.25, 1][this.slow || 0]); this.r.setPixelRatio(full); this.r.setSize(w, h, false); this.under?.dispose(); this.under = null;
    if (fine < full || this.clear) { const t = this.under = new THREE.WebGLRenderTarget(Math.round(w * fine), Math.round(h * fine), { samples: 4 }); t.isXRRenderTarget = true; t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; }   // marked so that colours come out finished, as they would on the screen
    for (const c of [this.cam, this.museCam, this.liveCam, this.eyeCam]) { c.aspect = w / h; c.updateProjectionMatrix(); } }
  // On a slow device: thinner fur and fewer pixels, one step at a time.
  ease() { if ((this.slow || 0) > 2) return; this.slow = (this.slow || 0) + 1; this.muse.setShells([24, 18, 13, 10][this.slow]); this.resize(); if (this.slow === 1) for (const o of [this.sunlight, this.lampOn]) { o.shadow.mapSize.set(1024, 1024); o.shadow.map?.dispose(); o.shadow.map = null; } }

  /* ----- things made in 3D ----- */
  // Just above and between both hands.
  // Held upright, the view is narrow. So it opens until Muse and his arms fit across it.
  get tall() { return this.H > this.W; }
  back(m) { return this.tall ? m * 1.2 : m; }   // and you stand a little further back
  fits(fov) { return this.tall ? clamp(2 / RAD * Math.atan(Math.max(Math.tan(fov / 2 * RAD), 0.335 * this.H / this.W)), fov, 80) : fov; }
  between() { const { muse } = this, a = muse.group.rotation.y, h = s => muse.bone[s < 0 ? 'foreL' : 'foreR'].localToWorld(V(0, -0.62, 0.1)); return h(-1).add(h(1)).multiplyScalar(0.5).addScaledVector(V(Math.sin(a), 0, Math.cos(a)), 0.1).addScaledVector(UP, 0.03); }
  // The model kitchen's own SAM 3D models, taken out of the kitchen file.
  ownModel(name) { let mesh = null; this.root.traverse(o => { if (o.isMesh && o.material.name === `sam_${name}`) mesh = o; }); return mesh && modelFrom(mesh); }

  /* ----- meals, one in each hand ----- */
  offer(meals) { this.clearMeals(); meals.forEach((m, i) => { const o = new THREE.Group(); o.add(dish(m)); o.userData.meal = m.id; o.scale.setScalar(0.001); this.hands.add(o); this.bowls.push({ o, id: m.id, side: meals.length < 2 ? 0 : i ? 1 : -1, grow: 0, dx: 0, dy: 0, t: 0, state: 'held' }); }); }
  clearMeals() { for (const b of this.bowls) if (b.state === 'held') b.state = 'fade'; }
  serve(id) { for (const b of this.bowls) b.state = b.id === id ? 'served' : 'fade'; }
  refuse(id) { const b = this.bowls.find(q => q.id === id); if (b) b.state = 'gone'; }
  unserve() { for (const b of this.bowls) b.state = 'fade'; }
  bowlAt(id) { return this.bowls.find(q => q.id === id && q.state === 'held')?.o.getWorldPosition(V()) ?? null; }

  /* ----- changing state ----- */
  // The plain house. In the model kitchen a walk through it stands in for you and your phone.
  real({ model }) { if (this.clear !== !model) { this.clear = !model; this.resize(); } this.state = 'real';   // over your own room the edges of his fur need the extra step (glass.js, lay)
    this.model = model; this.t = 0; this.turned = false; this.leaving = 0; this.waveT = undefined; this.live.wave = 0; this.waveTo = 0; this.drag.yaw = this.drag.pitch = 0; this.seat = null; this.at = null; this.above = false; if (model) { const w = walk(0), d = V(...w.to).sub(V(...w.eye)); this.from = { x: w.eye[0], z: w.eye[2], yaw: Math.atan2(d.x, -d.z) }; this.eye.set(...w.eye); this.to.set(...w.to); } }
  // Someone said "Muse". He comes to where you are looking, and the room stays as it is.
  // `place` is what the depth sensor found (perch.js); without it he uses the plan of the room.
  wake(place = null) {
    this.state = 'with'; this.turned = false; this.leaving = 0; this.waveT = undefined; this.above = false; this.spin = 0; const e = this.standing(), h = this.heading, s = (this.model && (this.map?.seat(h, 'island', 2.2) || this.map?.seat(h, null, 2.2))) || this.map?.seat(h); this.walked = this.t; this.seat = s && (this.model || (Math.sin(h) * (s.x - e.x) - Math.cos(h) * (s.z - e.z)) / (Math.hypot(s.x - e.x, s.z - e.z) || 1) > (this.pose ? 0.8 : 0.45)) ? s : null;
    const on = this.map?.stand(h); this.spot = this.seat ? null : on ? V(on.x, 0, on.z) : V(e.x + Math.sin(h) * 2, 0, e.z - Math.cos(h) * 2); this.at = null;
    if (!place && !this.seat && !this.model) place = this.ahead();
    if (place && !(this.seat && Math.hypot(this.seat.x - place.x, this.seat.z - place.z) < 1.1 && Math.abs(this.seat.y - place.y) < 0.12)) this.settleAt(place); else this.live.ghost.under(null);
    this.base = null; this.sunYaw = this.model && s ? s.face + clamp(near(0, h - s.face), -0.4, 0.4) : h;
  }
  // He never stands inside a counter, or sits with his head in a cupboard. If the plan says he would, he takes the nearest free floor.
  fitting(p, by) {
    const m = this.map; if (!m?.fixtures?.length || !(p.sit ? m.under(p.x, p.z) : m.taken(p.x, p.z, by))) return p;
    const e = this.standing(), f = m.free(p.x, p.z, e); return { x: f.x, y: 0, z: f.z, sit: false, face: Math.atan2(f.x - e.x, -(f.z - e.z)) };
  }
  settleAt(p) { p = this.fitting(p); if (p.sit) { this.seat = { x: p.x - Math.sin(p.face) * SEAT, y: p.y, z: p.z + Math.cos(p.face) * SEAT, face: p.face, on: 'perch' + (this.moves = (this.moves || 0) + 1), free: true }; this.spot = null; } else { this.seat = null; this.spot = V(p.x, p.y, p.z); this.spot.on = 'floor' + (this.moves = (this.moves || 0) + 1); this.stay = true; } this.live.ghost.under(this.seat, SEAT); }
  // Without a depth sensor: the floor where the middle of your view meets it, not too near and not too far.
  ahead() { const e = this.standing(), d = this.look3 || [Math.sin(this.heading), 0, -Math.cos(this.heading)], flat = Math.hypot(d[0], d[2]) || 1, L = d[1] < -0.12 ? clamp(e.y / -d[1] * flat, 2.3, 3.6) : 2.8, x = e.x + d[0] / flat * L, z = e.z + d[2] / flat * L; return { x, y: 0, z, sit: false, face: Math.atan2(x - e.x, -(z - e.z)) }; }
  // You choose to: the room becomes its own 3D model, from where he sits outward.
  turn(style = 'flame') {
    if (this.state !== 'with' || this.turned || !STYLES.includes(style)) return false; const e = this.standing(), g = this.muse.group.position; this.turned = true; this.style = style; WAVE.uStyle.value = STYLES.indexOf(style);
    this.live.beyond.position.set(e.x, 0, e.z); this.live.beyond.visible = true; this.live.waveFrom(V(g.x, g.y + 0.35, g.z)); this.waveTo = FULL; this.waveT = 0; this.waveLong = { flame: 5.4, light: 3.6, blocks: 4.4 }[style]; return true;
  }
  // And back to the real room. He stays where he is.
  unturn() { if (!this.turned) return false; this.turned = false; this.above = false; this.waveTo = 0; this.waveT = 0; this.waveLong = 1.9; this.waveWas = this.live.wave; if (!this.model) this.base = null; return true; }
  // Goodbye: the room is real again, and he hops off.
  sleep() { const was = this.unturn(); this.leaving = was ? -0.9 : 0.001; this.state = 'real'; this.above = false; this.clearMeals(); this.unserve(); if (this.walked !== undefined) this.t = this.walked; }
  get full() { return this.turned && this.live.wave >= FULL - 0.01; }
  get here() { return this.state === 'with' || this.live.wave > 0.01 || !!this.leaving; }
  // Where you stand, in the plan of the room.
  standing() { if (this.pose) return V(this.pose.pos[0], this.pose.pos[1] - (this.map?.floor || 0), this.pose.pos[2]); if (this.model) return this.plan(this.cam.position); const u = this.map?.user || { x: 0, z: 0 }; return V(u.x, this.map?.eye ?? EYE, u.z); }
  unplan(p) { const f = this.from, C = Math.cos(f.yaw), S = Math.sin(f.yaw); return V(p.x * C - p.z * S + f.x, p.y + FLOOR, p.x * S + p.z * C + f.z); }
  plan(p) { const f = this.from, x = p.x - f.x, z = p.z - f.z, C = Math.cos(f.yaw), S = Math.sin(f.yaw); return V(x * C + z * S, p.y - FLOOR, -x * S + z * C); }

  // Food in sight on the walk through the model kitchen, as fractions of the picture.
  inSight() {
    const eye = this.cam.getWorldPosition(V()), indoors = eye.x < -2.35, out = []; for (const f of FOOD) { const p = V(...toStage(f.at)), behind = f.at[0] > 3.2; if (behind !== indoors && !(behind && this.swing > 0.7 && eye.x < -1.9)) continue; if (p.distanceTo(eye) > 3.4) continue; p.project(this.cam); if (p.z < 1 && Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95) out.push({ ...f, sure: f.sure !== false, x: p.x / 2 + 0.5, y: 0.5 - p.y / 2 }); } return out;
  }
  // Put Muse on the thing named, or on a counter you are facing.
  // Down onto the floor, on your side of whatever he was sitting on.
  standUp() {
    if (!this.map || !this.seat) return !!this.spot; const s = this.seat, nx = -Math.sin(s.face), nz = Math.cos(s.face), clear = q => !this.map.fixtures.some(m => m.base < 1.5 && this.map.inside(m, q.x, q.z, 0.3)); let p = [0.62, 0.8].map(k => ({ x: s.x + nx * k, z: s.z + nz * k })).find(clear) || this.map.stand(this.heading);
    this.seat = null; this.live.ghost.under(null); this.spot = V(p.x, 0, p.z); this.stay = true; this.watchFrom(p, s.face, 2.75, 1.16); return true;
  }
  // Without a phone in your hand to look through, the view steps to a good distance from him.
  watchFrom(p, face, far = 2.25, high = 1.5) { if (this.pose || !this.base) return; far = this.back(far); const h = this.model ? face + clamp(near(0, this.heading - face), -0.4, 0.4) : this.heading; this.base = { eye: V(p.x - Math.sin(h) * far, high, p.z + Math.cos(h) * far), yaw: h, tip: this.seat ? Math.atan2(this.seat.y + 0.52 - high, far) - 0.03 : -0.07 }; this.drag.yaw = this.drag.pitch = 0; }
  sitOn(want = null) { this.stay = false; const s = this.map?.seat(this.heading, want); if (!s) return false; this.seat = s; this.live.ghost.under(null); this.spot = null; this.watchFrom({ x: s.x + Math.sin(s.face) * SEAT, z: s.z - Math.cos(s.face) * SEAT }, s.face, 2.25, clamp(s.y + 0.42, 1.35, 1.75)); return true; }
  sync(map, foods) {
    this.map = map; this.live.sync(map, foods); if (this.state !== 'with') return; const s = this.seat;
    if (s?.free || (!s && this.spot && !this.model)) {   // he stays where he is, unless the plan now shows that something else is there
      const p = s ? { x: s.x + Math.sin(s.face) * SEAT, y: s.y, z: s.z - Math.cos(s.face) * SEAT, sit: true, face: s.face } : { x: this.spot.x, y: 0, z: this.spot.z, sit: false }; const q = this.fitting(p, 0.2); if (q !== p) this.settleAt(q); return;
    }
    if (!s) { if (!this.spot && !this.stay) this.sitOn(); return; } const m = map.fixtures.find(f => f.id === s.on); if (!m) { s.free = true; return; } if (!this.turned) { if (Math.abs(m.base + m.h - s.y) > 0.03) s.y = m.base + m.h; return; }   // in the real room he stays exactly where he landed
    if (Math.cos(s.face - m.face) < 0) s.face = m.face + Math.PI; else s.face = m.face; const nx = -Math.sin(s.face), nz = Math.cos(s.face), c = map.middle(m), off = (s.x - c.x) * nx + (s.z - c.z) * nz - m.d / 2; s.x -= nx * off; s.z -= nz * off; s.y = m.base + m.h;   // stay on the edge as the plan is refined
  }
  forgetRoom() { this.makings.clear(); this.live.clear(); this.map = null; this.seat = null; }

  shift(dx, dy, dz) { for (const q of [this.seat, this.spot, this.at]) if (q) { q.x += dx; q.y += dy; q.z += dz; } if (this.seat?.free) this.live.ghost.under(this.seat, SEAT); }

  // The phone was turned: stand where he can be seen whole again.
  refit() { const s = this.seat, g = this.at; if (this.base && g) this.watchFrom({ x: g.x, z: g.z }, s ? s.face : this.base.yaw, s ? 2.25 : this.stay ? 2.75 : 2.25, this.base.eye.y); }

  /* ----- places for the glass, around Muse ----- */
  // `name` is the panel to be placed: however wide it is, it stays clear of his arms.
  beside(side, up = 1.02, name = 'say') {
    if (this.tall) return this.stacked(name);
    const g = this.muse.group.position, r = V(1, 0, 0).applyQuaternion(this.liveCam.quaternion), c = this.liveCam.position, wide = (this.glass.items.get(name)?.w || 176) + 24, perPixel = 2 * Math.tan(this.liveCam.fov / 2 * RAD) * Math.max(0.5, g.distanceTo(c) - 0.25) / this.H, off = 0.50 + (wide / 2 + 8) * perPixel; r.y = 0; r.normalize(); return V(g.x, g.y + up, g.z).addScaledVector(r, side * off).addScaledVector(V(c.x - g.x, 0, c.z - g.z).normalize(), 0.25); }

  // Held upright there is no room at his sides: his words float over his head, and what you can press is under him.
  stacked(name) {
    const g = this.muse.group.position, c = this.liveCam.position, px = 2 * Math.tan(this.liveCam.fov / 2 * RAD) * Math.max(0.5, Math.hypot(g.x - c.x, g.z - c.z) - 0.3) / this.H, one = id => (this.glass.has(id) ? this.glass.items.get(id).h * px + 0.03 : 0), tall = id => (id === 'meals' ? Math.max(one('meal0'), one('meal1')) : one(id)), to = V(c.x - g.x, 0, c.z - g.z).normalize();
    if (name === 'say') return V(g.x, g.y + TALL + 0.05 + tall('say') / 2, g.z).addScaledVector(to, 0.1);
    let y = g.y + (this.seat ? 0.243 : 0) - 0.1; const meal = /^meal(\d)$/.exec(name); for (const id of ['meals', 'step', 'list', 'turn']) { if (id === (meal ? 'meals' : name)) break; y -= tall(id); }
    const at = V(g.x, y - tall(name) / 2, g.z).addScaledVector(to, 0.5); if (meal) at.add(V(-to.z, 0, to.x).multiplyScalar((+meal[1] ? -1 : 1) * ((this.glass.items.get(name)?.w || 170) / 2 + 5) * px)); return at;   // two meals lie side by side
  }

  // Before you call him: a soft ring on the floor, where he would land. It follows as you point the phone.
  mark(p, dt) {
    let m = this.ring; if (!m) { if (!p) return; m = this.ring = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uA: { value: 0 }, uT: { value: 0 } }, vertexShader: 'varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; uniform float uA, uT; void main() { float r = length(vU), w = fwidth(r) * 1.2, line = smoothstep(0.62 - w, 0.62, r) * smoothstep(0.65 + w, 0.65, r), beat = fract(uT * 0.45), wave = smoothstep(0.05, 0.0, abs(r - 0.62 - beat * 0.36)) * (1.0 - beat) * 0.5, soft = smoothstep(0.62, 0.1, r) * 0.13; float a = (line * 0.85 + wave + soft) * uA; gl_FragColor = vec4(vec3(1.0), a); }' })); m.renderOrder = 9; m.raycast = () => {}; this.live.scene.add(m); }
    const u = m.material.uniforms; u.uA.value += ((p ? 1 : 0) - u.uA.value) * (this.calm ? 1 : ease(dt, 6)); u.uT.value = this.calm ? 0 : u.uT.value + dt; m.visible = u.uA.value > 0.01; if (!p) return; const to = V(p.x, p.y + 0.004, p.z); if (u.uA.value < 0.05 || this.calm) m.position.copy(to); else m.position.lerp(to, ease(dt, 7));
  }

  /* ----- a card in your hand ----- */
  // Take hold of a card where the finger or the pinch is. `d` is how far away the hand is, in metres, if that is known.
  hold(id, x, y, d) { const p = this.glass.items.get(id), at = this.ndc(x, y); if (!p) return false; this.lens.updateMatrixWorld(); this.ray.setFromCamera(at, this.lens); const far = Math.max(0.35, p.mesh.position.clone().sub(this.ray.ray.origin).dot(this.ray.ray.direction)); this.inHand = { id, far, d: d || null, soft: d || null }; this.glass.grab(p, this.ray.ray.at(far, V())); return true; }
  // It goes where the hand goes. Push and it goes away from you, further than your arm could; pull and it comes to you.
  carry(x, y, d) { const h = this.inHand; if (!h) return; if (d) { if (!h.d) h.d = h.soft = d; h.soft += (d - h.soft) * 0.35; } this.ray.setFromCamera(this.ndc(x, y), this.lens); this.glass.carry(this.ray.ray.at(clamp(h.far + (h.d ? (h.soft - h.d) * 2.6 : 0), 0.35, 5), V())); }
  put() { this.inHand = null; this.glass.put(); }

  /* ----- what a finger or a pinch is on ----- */
  ndc(x, y) { return new THREE.Vector2(x / this.W * 2 - 1, 1 - y / this.H * 2); }
  get lens() { return this.state === 'start' ? this.museCam : this.liveCam; }
  pick(x, y) {
    const at = this.ndc(x, y); this.lens.updateMatrixWorld(); const g = this.glass.hit(at, this.lens); if (g?.button) return { glass: g }; if (this.state === 'real') return {};   // only buttons come first: a label never gets in the way of what is behind it
    this.hands.updateMatrixWorld(true); this.ray.setFromCamera(at, this.lens);
    const b = this.ray.intersectObjects(this.bowls.filter(q => q.state === 'held').map(q => q.o), true)[0]; if (b) { let o = b.object; while (o && !o.userData.meal) o = o.parent; if (o) return { meal: o.userData.meal }; }
    if (g && /^(say|meal\d|turn|step|list|time\d|eyes)$/.test(g.panel)) return { glass: g };   // cards you can take hold of
    const thing = this.turned && this.makings.hit(this.ray.ray); if (thing) return { thing: thing.id };
    const m = this.muse.group.position, box = new THREE.Box3().setFromCenterAndSize(V(m.x, m.y + TALL / 2, m.z), V(0.95, TALL, 0.85)); return this.ray.ray.intersectsBox(box) ? { muse: true } : {};
  }
  bowlOnScreen(id) { const p = this.bowlAt(id); if (!p) return null; p.project(this.lens); return { x: (p.x / 2 + 0.5) * this.W, y: (0.5 - p.y / 2) * this.H }; }
  pull(id, dx, dy) { const b = this.bowls.find(q => q.id === id); if (b) { b.dx = dx / this.H * 2; b.dy = -dy / this.H * 2; b.held = true; } }
  letGo(id) { const b = this.bowls.find(q => q.id === id); if (b) b.held = false; }

  frame(dt) {
    if (!this.ready) return; dt = Math.min(dt, 0.1); this.t += dt; const { muse, live } = this, here = this.here; WAVE.uClock.value += dt; this.mood = (this.mood ?? 0) + ((this.turned && live.wave > 3 ? 1 : 0) - (this.mood ?? 0)) * ease(dt, 1.8);
    this.lamp.value += (this.lampTo - this.lamp.value) * ease(dt, 2.6);
    /* the wave, out or in */
    if (this.waveT !== undefined && this.waveT < 1) { this.waveT = this.calm ? 1 : Math.min(1, this.waveT + dt / this.waveLong); const u = this.waveT; live.wave = this.waveTo ? front(u) : (this.waveWas || FULL) * (1 - u) ** 2; if (!this.waveTo && u >= 1) { live.wave = 0; live.beyond.visible = false; } }
    const room = here ? live.scene : this.set; if (muse.group.parent !== room) { room.add(muse.group, this.hands); this.at = null; }
    if (this.state === 'start') { muse.sit(false); muse.group.position.set(...STAND); muse.group.rotation.y = 0; muse.pegs.visible = false; muse.group.visible = true; } else { muse.group.visible = here && this.leaving < 0.85 && (this.state === 'with' || !!this.leaving) && (!this.model || !!this.pose || this.full || this.liveCam.position.distanceTo(muse.group.position) > 1.3); if (this.leaving) { this.leaving += dt; if (this.leaving >= 0 && this.leaving < dt) this.leaving = dt; if (this.leaving > 0.9) this.leaving = 0; } if (here) this.settleMuse(dt); }
    muse.update(dt); if (this.state !== 'start') { muse.group.updateMatrixWorld(true); this.makings.frame(dt, { here: here && live.wave > 5, near: p => p.distanceTo(muse.group.position), px: this.H * this.fine * 1.2 * Math.min(1, Math.tan(23 * RAD) / Math.tan(this.lens.fov / 2 * RAD)) }); }
    if (this.state === 'start') this.startView(dt); else if (this.tied) { this.liveView(dt); this.houseView(dt); } else { this.houseView(dt); this.liveView(dt); }
    if (this.hinge) { const open = this.model && this.state === 'real' && this.t > DOOR_OPENS ? 1 : 0; this.swing = (this.swing || 0) + (open - (this.swing || 0)) * ease(dt, open ? 2.2 : 1.4); this.hinge.rotation.y = -this.swing * 105 * RAD; }
    this.holdBowls(dt);
    /* draw */
    const r = this.r; r.setRenderTarget(this.under); r.clear(); this.beat = (this.beat || 0) + 1; r.shadowMap.autoUpdate = false; live.root.visible = live.wave > 0.005; live.cast(live.wave > 6.4 && this.turned); live.ghost.frame(this.H * this.fine); this.light(); r.shadowMap.needsUpdate = (here || this.state === 'start') && (!this.slow || this.beat % 2 === 0);
    if (this.state === 'start' || (this.model && !this.full)) { r.toneMappingExposure = 1.7; r.render(this.house, this.cam); if (this.state !== 'start') r.clearDepth(); }
    r.toneMappingExposure = 1; if (this.state === 'start') r.render(this.set, this.museCam); else if (here || this.ring?.visible) r.render(live.scene, this.liveCam);
    if (this.under) { r.setRenderTarget(null); r.clear(); this.glass.lay(r, this.under.texture); }
    this.glass.render(r, this.lens, dt, this.under?.texture);
  }
  startView(dt) {
    const k = this.calm ? 1 : ease(dt, 2.4); this.eye.lerp(V(...HOME.eye), k); this.to.lerp(V(...HOME.to), k); const free = Math.max(200, this.W - this.side), high = Math.max(160, this.H - (this.below || 0)), fov = clamp(2 / RAD * Math.atan(Math.max(TALL / (2 * 2.45 * 0.88) * this.H / high, 0.78 / 2.45 * this.H / free)), 34, 80);
    for (const c of [this.cam, this.museCam]) { c.fov += (fov - c.fov) * (this.calm ? 1 : ease(dt, 3)); c.position.copy(c === this.cam ? this.eye : V(...HOME.eye)); c.lookAt(...(c === this.cam ? this.to.toArray() : HOME.to)); c.setViewOffset(this.W, this.H, this.side / 2, (this.below || 0) / 2, this.W, this.H); c.updateMatrixWorld(); }
  }
  get tied() { return this.model && !this.pose && !!this.base && !this.above && !this.full && this.here; }
  // The ready-made kitchen, playing the part of your house.
  houseView(dt) {
    if (!this.model) return; const c = this.cam; c.clearViewOffset();
    if (this.tied) {   // while one room turns into the other, both are seen from the same place
      const l = this.liveCam; c.position.copy(this.unplan(l.position)); c.quaternion.setFromAxisAngle(UP, -this.from.yaw).multiply(l.quaternion); c.fov = l.fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); this.eye.copy(c.position); this.to.copy(V(0, 0, -2).applyQuaternion(c.quaternion).add(c.position)); this.slowly = 0; return;
    }
    c.fov += (this.fits(50) - c.fov) * ease(dt, 3); this.slowly = Math.min(6, (this.slowly ?? 6) + dt * 1.6);
    if (this.state === 'real') { const w = walk(Math.min(29.9, this.t)), e = V(...w.eye), t = V(...w.to).sub(e); if (!this.dragging) { this.drag.yaw *= 1 - ease(dt, 0.35); this.drag.pitch *= 1 - ease(dt, 0.35); } t.applyAxisAngle(UP, this.drag.yaw); t.y += this.drag.pitch * t.length(); this.eye.lerp(e, this.calm ? 1 : ease(dt, this.slowly)); this.to.lerp(t.add(e), this.calm ? 1 : ease(dt, this.slowly)); }
    c.position.copy(this.eye); c.lookAt(this.to); c.updateProjectionMatrix(); c.updateMatrixWorld(); const d = V(0, 0, -1).applyQuaternion(c.quaternion); if (this.state === 'real') this.heading = Math.atan2(d.x, -d.z) - this.from.yaw;
  }
  // Your eye in the 3D kitchen.
  liveView(dt) {
    const c = this.liveCam, g = this.muse.group.position, still = !this.full || this.state === 'real', slow = this.calm ? 1 : ease(dt, 1.8); c.clearViewOffset(); c.up.copy(UP); const wide = f => { c.fov += (this.fits(f) - c.fov) * (this.calm ? 1 : ease(dt, 2)); };
    if (this.pose) { const e = this.eyeCam, p = this.pose; e.position.set(p.pos[0], p.pos[1] - (this.map?.floor || 0), p.pos[2]); e.quaternion.set(...p.q); this.around = p.light || null; e.fov = this.throughFov || 46; e.updateProjectionMatrix(); e.updateMatrixWorld(); }
    this.live.far.visible = !this.above;
    if (this.above) {   // the whole kitchen at once, like a model on a table
      const b = this.live.box4 || [-1, -1, 1, 1], wideR = Math.max(b[2] - b[0], b[3] - b[1]) / 2, az = this.heading + this.spin + Math.sin(this.t * 0.25) * (this.calm ? 0 : 0.12), far = wideR * 1.55 + 2.4, mid = V((b[0] + b[2]) / 2, 0.5, (b[1] + b[3]) / 2), eye = mid.clone().add(V(-Math.sin(az) * Math.cos(0.62), Math.sin(0.62), Math.cos(az) * Math.cos(0.62)).multiplyScalar(far)); c.position.lerp(eye, slow); this.aim = (this.aim || mid.clone()).lerp(mid, slow); c.lookAt(this.aim); wide(46); this.base = null;
    } else if (this.pose) { c.position.copy(this.eyeCam.position); c.quaternion.copy(this.eyeCam.quaternion); if (still) c.fov = this.eyeCam.fov; else wide(Math.max(50, this.eyeCam.fov)); }
    else {
      const start = this.model ? this.plan(this.eye) : this.standing(); let dir; if (this.look3) dir = V(...this.look3); else if (this.model && (this.state === 'real' || !this.base)) dir = this.plan(this.to).sub(start).normalize(); else dir = null;
      if (still && !this.base) { c.position.copy(start); if (dir) { this.aim = start.clone().add(dir); c.lookAt(this.aim); } if (this.up3) c.up.set(...this.up3); this.yaw = this.heading; this.tip = dir ? Math.asin(clamp(dir.y, -1, 1)) : 0; c.fov = this.model ? this.cam.fov : this.throughFov || 46; if (dir === null) this.turnTo(c, this.heading, this.tip); }
      if (this.state === 'with') {   // step back to a comfortable distance, with Muse in front of you
        if (!this.base && (this.model || this.full)) { const s = this.seat, high = s ? clamp(s.y + 0.42, 1.35, 1.75) : 1.16, h = s && this.model ? s.face + clamp(near(0, this.heading - s.face), -0.4, 0.4) : this.heading; this.base = { eye: V(g.x - Math.sin(h) * this.back(2.25), high, g.z + Math.cos(h) * this.back(2.25)), yaw: h, tip: s ? Math.atan2(s.y + 0.52 - high, this.back(2.25)) - 0.03 : -0.07 }; this.drag.yaw = this.drag.pitch = 0; }
        if (this.base) { const k = this.calm ? 1 : ease(dt, this.full ? 2.4 : 1.4); const sway = this.calm || this.full ? 0 : 0.045, at = this.base.eye.clone().add(V(Math.sin(this.t * 0.7) * sway, Math.sin(this.t * 1.1 + 1) * sway * 0.5, Math.cos(this.t * 0.53) * sway)); c.position.lerp(at, k); if (this.look3) { this.aim = c.position.clone().add(dir); if (this.up3) c.up.set(...this.up3); c.lookAt(this.aim); } else { this.yaw += (near(this.yaw, this.base.yaw - this.drag.yaw) - this.yaw) * (this.dragging ? 1 : k); this.tip += ((this.base.tip ?? -0.07) + this.drag.pitch - this.tip) * (this.dragging ? 1 : k); this.turnTo(c, this.yaw, this.tip); } wide(46); }
      }
    }
    c.updateProjectionMatrix(); c.updateMatrixWorld(); this.live.eye = this.above || this.pose ? null : c.position; this.live.frame(dt, this.heading); this.live.you.visible = this.above; this.shadeFor(this.live.box4 || [-1, -1, 1, 1]);
  }
  turnTo(c, yaw, tip) { c.lookAt(c.position.x + Math.sin(yaw) * Math.cos(tip), c.position.y + Math.sin(tip), c.position.z - Math.cos(yaw) * Math.cos(tip)); }
  // He is lit like the room he is in: warm lamps in the real kitchen, what the phone measures in yours, soft daylight in the 3D one.
  light() {
    const s = this.sunlight, m = this.mood, a = this.around, hot = a ? clamp((a[1] - 2700) / 3800, 0, 1) : 0.25, much = a ? clamp(a[0] / 1000, 0.35, 1.5) : 0.92; this.tone ||= [new THREE.Color('#ffd2a0'), new THREE.Color('#eef2ff'), new THREE.Color('#fff1dc')];
    s.color.copy(this.tone[0]).lerp(this.tone[1], hot).lerp(this.tone[2], m); s.intensity = 2.7 * (much + (1 - much) * m); this.sky.intensity = 0.36 * (much + (1 - much) * m); this.live.scene.environmentIntensity = 0.44 * (much + (1 - much) * m);
    const f = this.fire, burn = WAVE.uStyle.value < 0.5 && this.waveTo && this.waveT < 1 && this.waveT > 0 ? Math.sin(Math.PI * Math.min(1, this.waveT * 1.35)) : 0; f.intensity += (burn * (5 + Math.sin(this.t * 31) * 1.2 + Math.sin(this.t * 47) * 0.8) - f.intensity) * 0.3; const g = this.muse.group.position, c = this.liveCam.position; f.position.set(g.x * 0.45 + c.x * 0.55, 0.7, g.z * 0.45 + c.z * 0.55);
  }
  // One strong light from over your left shoulder. Its shadows are sharpest around Muse.
  shadeFor() { const g = this.muse.group.position, s = this.sunlight, a = this.sunYaw || 0, x = -2.4, z = 3.6; s.target.position.set(g.x, 0.9, g.z); s.position.set(g.x + x * Math.cos(a) - z * Math.sin(a), 5.2, g.z + x * Math.sin(a) + z * Math.cos(a)); }

  // Seated on the edge of the counter, or standing in front of you until there is one. It looks you in the eye.
  settleMuse(dt) {
    const g = this.muse.group, s = this.seat, c = this.liveCam.position, nx = s ? -Math.sin(s.face) : 0, nz = s ? Math.cos(s.face) : 0, p = this.spot || V(c.x + Math.sin(this.heading) * 2, 0, c.z - Math.cos(this.heading) * 2); if (!s && !this.spot) this.spot = p.clone();
    const goal = s ? { x: s.x - nx * SEAT, y: s.y - 0.243, z: s.z - nz * SEAT, r: -s.face } : { x: p.x, y: p.y || 0, z: p.z, r: Math.atan2(c.x - p.x, c.z - p.z) }, on = s ? s.on : p.on || 'floor';
    if (!this.at) this.at = { ...goal, on, from: { ...goal, y: goal.y + (this.calm ? 0 : 1.7) }, hop: this.calm ? 1 : 0, drop: true }; const a = this.at; if (a.on !== on) { a.from = { x: a.x, y: a.y, z: a.z, r: a.r }; a.on = on; a.hop = this.calm ? 1 : 0; a.drop = false; }
    const was = a.hop; a.hop = a.drop && !g.visible ? 0 : Math.min(1, a.hop + dt * (a.drop ? 1.75 : 1.3)); if (was < 1 && a.hop >= 1) { this.muse.land(); this.onlanding?.(); if (this.pose) this.onspot?.([goal.x, goal.y + (this.map?.floor || 0), goal.z]); } const e = smooth(a.hop), f = a.from;
    if (a.hop < 1) { a.x = f.x + (goal.x - f.x) * e; a.z = f.z + (goal.z - f.z) * e; a.y = a.drop ? f.y + (goal.y - f.y) * a.hop * a.hop : f.y + (goal.y - f.y) * e + Math.sin(e * Math.PI) * 0.5; a.r = f.r + (near(f.r, goal.r) - f.r) * e; } else { const k = this.calm ? 1 : ease(dt, 6); a.x += (goal.x - a.x) * k; a.y += (goal.y - a.y) * k; a.z += (goal.z - a.z) * k; a.r += (near(a.r, goal.r) - a.r) * k; }
    if (this.leaving > 0) a.y += this.leaving * dt * 14;   // up and away
    g.position.set(a.x, a.y, a.z); g.rotation.y = a.r; this.muse.sit(!!s, !s?.free); this.muse.pegs.visible = false;
    const to = (this.makings.watching || this.glass.carried || c).clone().sub(V(a.x, a.y + 1.05, a.z)), turn = near(0, Math.atan2(to.x, to.z) - a.r), rise = Math.atan2(to.y, Math.hypot(to.x, to.z)); this.muse.lookAt(clamp(turn / 0.5, -1, 1), clamp(-rise / 0.35, -1, 1));
  }
  // Bowls rest on Muse's hands and follow a finger or a pinch. A chosen one sits between both hands.
  holdBowls(dt) {
    const { muse } = this; if (!this.bowls.length) return; muse.group.updateMatrixWorld(true); const a = muse.group.rotation.y, side = V(Math.cos(a), 0, -Math.sin(a)), out = V(Math.sin(a), 0, Math.cos(a));
    this.bowls = this.bowls.filter(b => {
      b.t += dt; const on = b.state === 'held' || b.state === 'served'; b.grow += ((on ? 1 : 0) - b.grow) * (this.calm ? 1 : ease(dt, on ? 6 : 8)); if (!b.held && b.state === 'held') { b.dx *= 1 - ease(dt, 9); b.dy *= 1 - ease(dt, 9); } if (b.state === 'gone') { b.dx += Math.sign(b.dx || b.side || 1) * dt * 2.4; b.dy += dt * 0.4; }
      const hand = s => muse.bone[s < 0 ? 'foreL' : 'foreR'].localToWorld(V(0, -0.62, 0.1)), both = b.state === 'served' || !b.side, h = both ? hand(-1).add(hand(1)).multiplyScalar(0.5) : hand(b.side), bob = this.calm ? 0 : Math.sin(b.t * 1.9 + b.side) * 0.008;
      h.addScaledVector(side, b.dx).addScaledVector(UP, b.dy + bob + (both ? 0 : 0.1)).addScaledVector(out, both ? 0.06 : 0.02); b.p = b.p || h.toArray(); const k = this.calm || b.held ? 1 : ease(dt, b.state === 'served' ? 7 : 16); h.toArray().forEach((v, i) => { b.p[i] += (v - b.p[i]) * k; });
      b.o.position.set(...b.p); b.spin = (b.spin || 0) + (this.calm ? 0 : dt * 0.35); b.o.quaternion.setFromAxisAngle(UP, a).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.5)).multiply(new THREE.Quaternion().setFromAxisAngle(UP, b.spin));   // tipped a little, to show you what is in it
      b.o.scale.setScalar(Math.max(0.001, b.grow * 1.75)); if (on || b.grow > 0.02) return true; this.hands.remove(b.o); drop(b.o); return false;
    });
  }
}
