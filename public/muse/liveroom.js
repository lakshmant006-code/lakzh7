// Your own kitchen as a 3D model, growing while you look. mapper.js decides where things are; this draws them.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { food, drop } from './props.js';
import { KINDS, SMALL, SHELF } from './mapper.js';

const ease = (dt, k) => 1 - Math.exp(-k * dt), PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const PART = { fridge: 'fridge', stove: 'range', microwave: 'microwave', toaster: 'toaster', pot: 'red_pot', pan: 'lidded_pan', slow_cooker: 'slow_cooker', bin: 'bin', sink: 'faucet' };

// The wave that turns the real room into this one: nothing is drawn beyond its edge, which glows as it passes.
const WAVE = { uAt: { value: new THREE.Vector3() }, uFar: { value: 0 } };
export function wavy(m) {
  if (m.userData.wavy) return m; m.userData.wavy = true; const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { before?.call(m, s, r); Object.assign(s.uniforms, WAVE); s.vertexShader = 'varying vec3 vRoom;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 roomAt = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nroomAt = instanceMatrix * roomAt;\n#endif\nvRoom = (modelMatrix * roomAt).xyz;');
    s.fragmentShader = 'varying vec3 vRoom; uniform vec3 uAt; uniform float uFar;\n' + s.fragmentShader.replace('void main() {', 'void main() {\nfloat edge = uFar - distance(vRoom, uAt) - 0.07 * sin(vRoom.x * 9.0 + vRoom.y * 7.0) * sin(vRoom.z * 8.0 + vRoom.y * 5.0); if (edge < 0.0) discard;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.72, 0.86, 1.0) * 1.25, exp(-edge * 7.0) * step(uFar, 24.0));'); };
  m.customProgramCacheKey = () => 'wavy'; return m;
}
export class LiveRoom {
  get wave() { return WAVE.uFar.value; } set wave(v) { WAVE.uFar.value = v; }
  waveFrom(p) { WAVE.uAt.value.copy(p); }
  // Beyond the walls: a soft sky, low hills and a warm floor, so that the room is a whole place.
  world() {
    const g = this.beyond = new THREE.Group(), dome = new THREE.SphereGeometry(20, 48, 32), c = [], p = dome.attributes.position, A = new THREE.Color('#f7e3d6'), B = new THREE.Color('#cfd2f5'), C = new THREE.Color('#93a7ea'), q = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 20; q.copy(A).lerp(B, Math.min(1, Math.max(0, t * 3.2))); if (t > 0.3) q.lerp(C, Math.min(1, (t - 0.3) * 1.4)); c.push(q.r, q.g, q.b); } dome.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.add(new THREE.Mesh(dome, wavy(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, toneMapped: false }))));
    const land = new THREE.Mesh(new THREE.CircleGeometry(19.5, 64).rotateX(-PI / 2), wavy(new THREE.MeshBasicMaterial({ color: '#eddccf', toneMapped: false }))); land.position.y = -0.09; const far = this.far = new THREE.Group(); g.add(far); far.add(land);
    [['#c7cdef', 17, 0.2, 9], ['#d9cfe6', 15, 1.7, 7], ['#cdd9ea', 16.5, 2.9, 10], ['#dccfe0', 15.5, 4.1, 8], ['#c9d0ee', 17, 5.3, 9]].forEach(([col, out, a, w]) => { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), wavy(new THREE.MeshBasicMaterial({ color: col, toneMapped: false }))); h.position.set(Math.sin(a) * out, -0.6, -Math.cos(a) * out); h.scale.set(w * 0.62, 2.3, w * 0.42); h.rotation.y = -a; far.add(h); }); g.visible = false; this.root.add(g);
  }
  constructor({ calm = false } = {}) {
    this.calm = calm; this.scene = new THREE.Scene(); this.root = new THREE.Group(); this.scene.add(this.root); this.items = new Map(); this.gone = []; this.shell = new THREE.Group(); this.root.add(this.shell); this.area = null;
    this.you = new THREE.Group(); const ring = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.24, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#2a5bd0', transparent: true, opacity: 0.95, depthWrite: false })), cone = new THREE.Mesh(new THREE.RingGeometry(0.3, 1.5, 24, 1, PI / 2 - 0.42, 0.84).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#2a5bd0', transparent: true, opacity: 0.22, depthWrite: false })); this.you.add(ring, cone); this.you.position.y = 0.012; this.root.add(this.you);
  }
  async load(parse, bytes, tex) {
    const g = await parse(bytes); this.parts = {}; g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => { if (!o.isMesh) return; const name = o.name.replace(/[._]?\d+$/, ''), k = Object.values(PART).concat('saucepan').find(n => name.startsWith(n) || o.parent?.name.startsWith(n)); if (!k) return; const geo = o.geometry.clone().applyMatrix4(o.matrixWorld); geo.computeBoundingBox(); const b = geo.boundingBox; geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); const mat = o.material.clone(); mat.color.setScalar(['fridge', 'range', 'microwave'].includes(k) ? 1.7 : 1.35); mat.roughness = 0.38; mat.metalness = ['fridge', 'range', 'microwave', 'toaster', 'faucet'].includes(k) ? 0.35 : 0; this.parts[k] = { geo, mat, size: b.getSize(V()) }; });
    const t = Object.fromEntries(await Promise.all(['counter', 'stone', 'floor', 'cherry', 'maple'].map(async n => { const q = await new THREE.TextureLoader().loadAsync(`tex/${n}.webp`); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 8; return [n, q]; })));
    const M = (o, k = {}) => new THREE.MeshPhysicalMaterial({ roughness: 0.5, ...o, ...k });
    this.M = { top: M({ map: t.counter, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.15, color: '#ffffff' }), paint: M({ color: '#fbf6ee', roughness: 0.45, clearcoat: 0.2 }), tile: M({ map: t.stone, roughness: 0.4 }), floor: M({ map: t.floor, roughness: 0.45 }), wood: M({ map: t.cherry }), pale: M({ map: t.maple }), dark: M({ color: '#4a4650', roughness: 0.6 }), steel: M({ color: '#d4d5da', roughness: 0.28, metalness: 0.65 }), knob: M({ color: '#cfccc8', roughness: 0.25, metalness: 0.8 }), wall: M({ color: '#d6d4e4', roughness: 0.9 }), pane: new THREE.MeshBasicMaterial({ color: '#e6f1ff', toneMapped: false }), green: M({ color: '#6fb06a', roughness: 0.7 }), cloth: M({ color: '#d8d0c4', roughness: 0.95 }), clay: M({ color: '#e08f6d', roughness: 0.6 }) }; for (const m of Object.values(this.M)) wavy(m); for (const q of Object.values(this.parts)) wavy(q.mat); this.world();
  }
  /* ----- building blocks. Sizes in metres; the front is +z ----- */
  box(w, h, d, m, x = 0, y = 0, z = 0, r = 0.012, rep = 0) { const g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)); if (rep) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); if (ay > 0.6) u.setXY(i, p.getX(i) / rep, p.getZ(i) / rep); else if (ax > 0.6) u.setXY(i, p.getZ(i) / rep, p.getY(i) / rep); else u.setXY(i, p.getX(i) / rep, p.getY(i) / rep); } } const o = new THREE.Mesh(g, m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; return o; }
  part(k, h, w) { const p = this.parts[k], o = new THREE.Mesh(p.geo, p.mat), s = h ? h / p.size.y : w / p.size.x; o.scale.set(w ? w / p.size.x : s, s, w && h ? w / p.size.x : s); o.castShadow = o.receiveShadow = true; return o; }
  doors(g, w, h, y, z, knobTop = true) { const n = Math.max(1, Math.round(w / 0.45)), k = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + k * (i + 0.5); g.add(this.box(k - 0.012, h - 0.012, 0.02, this.M.paint, x, y + 0.006, z, 0.008), this.box(k - 0.13, h - 0.13, 0.012, this.M.paint, x, y + 0.065, z + 0.01, 0.006)); const b = new THREE.Mesh(this.ball ||= new THREE.SphereGeometry(0.017, 18, 12), this.M.knob); b.position.set(x + (i % 2 ? -1 : 1) * (k / 2 - 0.05) * (n > 1 ? 1 : 0), y + (knobTop ? h - 0.08 : 0.08), z + 0.03); g.add(b); } }
  run(g, w, d, x = 0) { const q = new THREE.Group(); q.position.x = x; q.add(this.box(w, 0.09, d - 0.1, this.M.dark, 0, 0, -0.04, 0.004), this.box(w, 0.79, d - 0.04, this.M.paint, 0, 0.09, -0.02, 0.006), this.box(w + 0.02, 0.042, d + 0.02, this.M.top, 0, 0.88, 0, 0.014, 0.8)); this.doors(q, w - 0.02, 0.76, 0.1, d / 2 - 0.035); g.add(q); }
  make(m, cuts) {
    const g = new THREE.Group(), { M } = this, { w, h, d } = m;
    if (m.type === 'counter') { for (const [l, r] of cuts) this.run(g, r - l, d, (l + r) / 2); g.add(this.box(w, 0.5, 0.014, M.tile, 0, 0.92, -d / 2 + 0.01, 0.004, 0.45)); }
    else if (m.type === 'island') { this.run(g, w, d); const b = new THREE.Group(); this.doors(b, w - 0.02, 0.76, 0.1, d / 2 - 0.035); b.rotation.y = PI; g.add(b); }
    else if (m.type === 'table') { g.add(this.box(w, 0.045, d, M.wood, 0, h - 0.045, 0, 0.018, 0.7)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(this.box(0.06, h - 0.045, 0.06, M.wood, sx * (w / 2 - 0.07), 0, sz * (d / 2 - 0.07), 0.015, 0.7)); }
    else if (m.type === 'upper_cabinet') { g.add(this.box(w, h, d - 0.02, M.paint, 0, 0, -0.01, 0.006)); this.doors(g, w - 0.01, h - 0.01, 0.005, d / 2 - 0.012, false); g.add(this.box(w + 0.05, 0.04, d + 0.03, M.paint, 0, h, 0.01, 0.012)); }
    else if (m.type === 'shelves') { for (const s of [-1, 1]) g.add(this.box(0.03, h, d, M.pale, s * (w / 2 - 0.015), 0, 0, 0.006, 0.6)); for (const y of SHELF) g.add(this.box(w - 0.05, 0.024, d - 0.01, M.pale, 0, y - 0.024, 0, 0.006, 0.6)); g.add(this.box(w - 0.03, h, 0.01, M.pale, 0, 0, -d / 2 + 0.006, 0.003, 0.6)); }
    else if (m.type === 'sink') { g.add(this.box(w * 0.86, 0.02, d * 0.86, M.steel, 0, -0.01, 0.02, 0.009), this.box(w * 0.78, 0.004, d * 0.74, M.dark, 0, 0.0085, 0.02, 0.002)); const f = this.part('faucet', 0.36); f.position.set(0, 0, -d / 2 + 0.03); g.add(f); }
    else if (m.type === 'window') { const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), M.pane); p.position.set(0, h / 2, 0.0); g.add(p); for (const [a, b, x, y] of [[w, 0.06, 0, 0], [w, 0.06, 0, h - 0.06], [0.06, h, -w / 2 + 0.03, 0], [0.06, h, w / 2 - 0.03, 0], [0.03, h, 0, 0], [w, 0.03, 0, h / 2]]) g.add(this.box(a, b, 0.04, M.paint, x, y, 0, 0.008)); }
    else if (m.type === 'door') { g.add(this.box(w, h, 0.045, M.paint, 0, 0, 0, 0.008)); for (const x of [-1, 1]) for (const [y, k] of [[0.18, 0.62], [0.95, 0.62], [1.68, 0.24]]) g.add(this.box(w * 0.36, k, 0.012, M.paint, x * w * 0.21, y, 0.022, 0.006)); const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), M.knob); b.position.set(w / 2 - 0.07, 1, 0.055); g.add(b); }
    else if (m.type === 'dishwasher') { g.add(this.box(w, h, d, M.steel, 0, 0, 0, 0.012), this.box(w * 0.8, 0.025, 0.03, M.knob, 0, h - 0.13, d / 2 + 0.02, 0.012), this.box(w + 0.02, 0.042, d + 0.02, M.top, 0, 0.88, 0, 0.014, 0.8)); }
    else if (m.type === 'chair') { const s = 0.45; g.add(this.box(w, 0.05, d, M.wood, 0, s - 0.05, 0, 0.02, 0.6), this.box(w, h - s - 0.06, 0.035, M.wood, 0, s + 0.06, -d / 2 + 0.03, 0.016, 0.6)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(this.box(0.04, s - 0.05, 0.04, M.wood, sx * (w / 2 - 0.04), 0, sz * (d / 2 - 0.04), 0.012, 0.6)); }
    else if (m.type === 'sofa') { g.add(this.box(w, 0.42, d, M.cloth, 0, 0.04, 0, 0.09), this.box(w, h - 0.1, 0.24, M.cloth, 0, 0.06, -d / 2 + 0.12, 0.1)); for (const sx of [-1, 1]) g.add(this.box(0.2, 0.58, d, M.cloth, sx * (w / 2 - 0.1), 0.04, 0, 0.09)); }
    else if (m.type === 'stove') g.add(this.part('range', 1.237, w)); else g.add(this.part(PART[m.type], h, w));
    if ((m.type === 'counter' || m.type === 'island' || m.type === 'dishwasher') && Math.abs(h - 0.92) > 0.02) { const s = new THREE.Group(); s.add(...g.children); s.scale.y = h / 0.922; g.add(s); }   // drawn at the usual height, then set to the measured one
    return g;
  }
  little(type) {
    const g = new THREE.Group(), { M } = this, h = SMALL[type], L = (pts, m) => { const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 36), m); o.castShadow = o.receiveShadow = true; return o; };
    if (PART[type]) g.add(this.part(PART[type], h));
    else if (type === 'kettle') g.add(L([[0, 0], [0.085, 0], [0.095, 0.02], [0.08, 0.13], [0.05, 0.17], [0, 0.175]], M.steel), L([[0, 0.17], [0.018, 0.175], [0.018, 0.2], [0, 0.205]], M.dark), (() => { const o = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.011, 10, 24, PI), M.dark); o.position.y = 0.15; o.castShadow = true; return o; })());
    else if (type === 'coffee_maker') g.add(this.box(0.2, 0.03, 0.24, M.dark, 0, 0, 0, 0.012), this.box(0.2, h, 0.09, M.dark, 0, 0, -0.075, 0.018), this.box(0.2, 0.09, 0.22, M.steel, 0, h - 0.09, -0.01, 0.02), L([[0, 0.032], [0.055, 0.032], [0.062, 0.06], [0.05, 0.14], [0.04, 0.15]], new THREE.MeshPhysicalMaterial({ color: '#4a2c1c', roughness: 0.1, clearcoat: 1 })));
    else if (type === 'blender') g.add(L([[0, 0], [0.075, 0], [0.08, 0.02], [0.055, 0.11], [0, 0.11]], M.dark), L([[0.045, 0.11], [0.07, 0.32], [0.07, 0.33]], new THREE.MeshPhysicalMaterial({ color: '#dfeeff', transparent: true, opacity: 0.4, roughness: 0.05, side: 2 })), L([[0, 0.33], [0.073, 0.33], [0.06, 0.36], [0, 0.362]], M.dark));
    else { g.add(L([[0, 0], [0.06, 0], [0.08, 0.11], [0.085, 0.115], [0.072, 0.115], [0, 0.1]], M.clay)); for (let i = 0; i < 16; i++) { const a = i * 2.4, k = 0.03 + (i % 4) * 0.022, o = new THREE.Mesh(this.leaf ||= new THREE.SphereGeometry(1, 16, 10), M.green); o.scale.set(0.045, 0.012, 0.026); o.position.set(Math.cos(a) * k, 0.14 + (i % 5) * 0.028, Math.sin(a) * k); o.rotation.set(0, -a, 0.5); o.castShadow = true; g.add(o); } }
    return g;
  }

  /* ----- keep the drawing in step with the plan ----- */
  sync(map, foods) {
    this.map = map; const want = new Map(), put = (id, key, x, y, z, face, make, size) => want.set(id, { key, x, y, z, face, make, size });
    for (const m of map.fixtures) { const c = map.middle(m), cuts = map.stretches(m), size = `${Math.round(m.w * 12)},${Math.round(m.h * 12)},${Math.round(m.d * 12)}`; put(`f${m.id}`, `${m.type}|${size}|${cuts.map(q => q.map(v => Math.round(v * 12))).join()}`, c.x, m.base, c.z, m.face, () => this.make(m, cuts), [m.w, m.h, m.d]); }
    for (const s of map.small) if (s.on || s.type === 'bin') { const on = map.fixtures.find(f => f.id === s.on); put(s.id, s.type, s.x, s.type === 'bin' ? 0 : s.y, s.z, on ? on.face : 0, () => this.little(s.type), [0.25, SMALL[s.type], 0.25]); }
    for (const i of foods) { const f = map.food.get(i.id); if (!f) continue; const on = map.fixtures.find(q => q.id === f.on); if (this.makings?.owns(i.id)) { this.makings.put(i.id, f.x, f.y, f.z, f.turn ?? (on ? -on.face : 0)); continue; } if (i.food === false || (f.within && this.filled !== f.within)) continue; put(`i${i.id}`, `${i.shape}|${i.color}|${i.sure}`, f.x, f.y, f.z, on ? on.face : 0, () => { const o = food(i); o.traverse(q => { if (q.isMesh) q.castShadow = true; }); o.scale.setScalar(1.7 * (f.small || 1)); return o; }, [0.13, 0.17, 0.13]); }
    for (const [id, w] of want) {
      let q = this.items.get(id);
      if (!q) { const g = new THREE.Group(); g.position.set(w.x, w.y, w.z); g.rotation.y = -w.face; const line = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(...w.size).translate(0, w.size[1] / 2, 0)), new THREE.LineBasicMaterial({ color: '#2a5bd0', transparent: true })); g.add(line); q = { g, line, age: 0, grow: 0 }; this.items.set(id, q); this.root.add(g); }
      if (q.key !== w.key) { if (q.body) { q.g.remove(q.body); this.free(q.body); } q.body = w.make(); q.body.traverse(o => { if (o.isMesh) wavy(o.material); }); q.key = w.key; q.g.add(q.body); }
      Object.assign(q, { x: w.x, y: w.y, z: w.z, face: w.face });
    }
    for (const [id, q] of this.items) if (!want.has(id)) { this.items.delete(id); this.gone.push(q); }
    this.ground(map);
  }
  free(o) { o.traverse(q => { if (q.isMesh && q.geometry.type === 'RoundedBoxGeometry') q.geometry.dispose(); }); }
  ground(map) {
    const b = map.empty ? [map.user.x - 0.95, map.user.z - 0.95, map.user.x + 0.95, map.user.z + 0.95] : map.bounds().map((v, i) => v + (i < 2 ? -0.22 : 0.22)), key = b.map(v => Math.round(v * 8)).join() + (map.walls || []).map(w => [w.lo, w.hi, w.back].map(v => Math.round(v * 8))).join(); if (key === this.area) return; this.area = key; this.box4 = b;
    for (const o of [...this.shell.children]) { this.shell.remove(o); o.geometry.dispose(); }
    const w = b[2] - b[0], d = b[3] - b[1], x = (b[0] + b[2]) / 2, z = (b[1] + b[3]) / 2, f = this.box(w, 0.07, d, this.M.floor, x, -0.07, z, 0.035); { const p = f.geometry.attributes.position, u = f.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + x) / 4.8, (p.getZ(i) + z) / 2.16); } f.castShadow = false; this.shell.add(f);
    for (const q of map.walls || []) { const L = q.hi - q.lo + 0.1, g = new THREE.PlaneGeometry(L, q.h || 2.45), o = new THREE.Mesh(g, this.M.wall), nx = -Math.sin(q.face), nz = Math.cos(q.face), a = (q.lo + q.hi) / 2; o.position.set(nx * (q.back - 0.012) + Math.cos(q.face) * a, (q.h || 2.45) / 2, nz * (q.back - 0.012) + Math.sin(q.face) * a); o.rotation.y = -q.face; o.receiveShadow = true; this.shell.add(o); }
  }
  clear() { for (const q of this.items.values()) this.root.remove(q.g); this.items.clear(); for (const o of [...this.shell.children]) this.shell.remove(o); this.area = null; }
  frame(dt, heading) {
    const k = this.calm ? 1 : ease(dt, 6);
    for (const q of this.items.values()) { q.age += dt; const g = q.g; g.position.x += (q.x - g.position.x) * k; g.position.y += (q.y - g.position.y) * k; g.position.z += (q.z - g.position.z) * k; g.rotation.y += (-q.face - g.rotation.y) * k; q.grow = this.calm ? 1 : Math.min(1, Math.max(0, (q.age - 0.35) / 0.75)); const e = 1 - (1 - q.grow) ** 3, pop = this.calm ? 1 : e + Math.sin(q.grow * PI) * 0.07; q.body.visible = q.grow > 0.01; q.body.scale.set(0.9 + 0.1 * e, Math.max(0.01, pop), 0.9 + 0.1 * e); if (q.line) { q.line.material.opacity = Math.min(1, q.age * 5) * Math.max(0, 1 - (q.age - 1.2) / 0.8); if (q.age > 2) { q.g.remove(q.line); q.line.geometry.dispose(); q.line.material.dispose(); q.line = null; } } }
    this.gone = this.gone.filter(q => { q.out = (q.out || 0) + dt * 3; q.g.scale.setScalar(Math.max(0.001, 1 - q.out)); if (q.out < 1) return true; this.root.remove(q.g); return false; });
    if (this.eye) for (const q of this.items.values()) if (q.key.startsWith('sink')) { const d = Math.hypot(q.g.position.x - this.eye.x, q.g.position.z - this.eye.z); q.g.visible = d > 1.5 || d < 0.01; }   // a tap right in front of your eyes would hide Muse
    if (this.map) { this.you.position.x += (this.map.user.x - this.you.position.x) * k; this.you.position.z += (this.map.user.z - this.you.position.z) * k; this.you.rotation.y = -heading; }
  }
}
