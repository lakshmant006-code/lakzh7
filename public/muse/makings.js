// Real things, turned into 3D while you watch. Each one starts as a whirl of light where it was seen. When its model is ready, Muse calls
// the light into its hands, shapes it, and throws it back to its place. When Muse is busy it takes shape where it stands.
// Where the models come from is not this file's business: in the iPhone app SAM 3D makes them live, in the model kitchen they are ready.
import * as THREE from 'three';
import { wavy } from './liveroom.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DOTS = 1100, BLUE = '#3a6cf0', NEAR = 3.2;
export const TIMES = { call: 0.65, shape: 2.1, fly: 0.85, form: 1.5, hold: 9 };

/* ----- models ----- */
// A model from a file already on the page, set upright on y = 0 with its middle at the origin. Its light is not baked in: the room lights it.
export function modelFrom(mesh) {
  mesh.updateWorldMatrix(true, false); const a = mesh.geometry.attributes, n = a.position.count, p = new Float32Array(n * 3), q = new Float32Array(n * 3), uv = new Float32Array(n * 2), v = V(), N = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(mesh.matrixWorld).toArray(p, i * 3); v.fromBufferAttribute(a.normal, i).applyMatrix3(N).normalize().toArray(q, i * 3); uv[i * 2] = a.uv.getX(i); uv[i * 2 + 1] = a.uv.getY(i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(mesh.geometry.index); g.computeBoundingBox(); const b = g.boundingBox, at = V((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2); g.translate(-at.x, -at.y, -at.z);
  return { geo: g, map: mesh.material.map, at, size: b.getSize(V()) };
}
// The slim model the phone sends: how many corners and triangles, then places (metres), directions, colours and triangles. See Slim.swift.
export function modelFromBytes(buffer) {
  const h = new DataView(buffer), n = h.getUint32(4, true), t = h.getUint32(8, true); if (h.getUint32(0, true) !== 0x4d55534d || buffer.byteLength !== 12 + n * 12 + n * 12 + n * 4 + t * 12) throw new Error('not a model');
  let k = 12; const take = (T, c) => { const a = new T(buffer.slice(k, k + c * T.BYTES_PER_ELEMENT)); k += c * T.BYTES_PER_ELEMENT; return a; }, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(take(Float32Array, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(take(Float32Array, n * 3), 3));
  const c = take(Uint8Array, n * 4), rgb = new Float32Array(n * 3), q = new THREE.Color(); for (let i = 0; i < n; i++) q.setRGB(c[i * 4] / 255, c[i * 4 + 1] / 255, c[i * 4 + 2] / 255, THREE.SRGBColorSpace).toArray(rgb, i * 3); g.setAttribute('color', new THREE.BufferAttribute(rgb, 3)); g.setIndex(new THREE.BufferAttribute(take(Uint32Array, t * 3), 1)); g.computeBoundingBox();
  return { geo: g, map: null, size: g.boundingBox.getSize(V()) };
}
// The colour at each chosen corner, so that the light already carries the thing's own colours.
function coloursOf(m, picks) {
  const out = new Float32Array(picks.length * 3).fill(0.8), c = new THREE.Color(), a = m.geo.attributes; if (a.color) { picks.forEach((i, k) => { out[k * 3] = a.color.getX(i); out[k * 3 + 1] = a.color.getY(i); out[k * 3 + 2] = a.color.getZ(i); }); return out; }
  try { const S = 128, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(m.map.image, 0, 0, S, S); const d = x.getImageData(0, 0, S, S).data; picks.forEach((i, k) => { const u = clamp(Math.floor(a.uv.getX(i) * S), 0, S - 1), v = clamp(Math.floor(a.uv.getY(i) * S), 0, S - 1), o = (v * S + u) * 4; c.setRGB(d[o] / 255, d[o + 1] / 255, d[o + 2] / 255, THREE.SRGBColorSpace).toArray(out, k * 3); }); } catch { /* plain light will do */ }
  return out;
}

/* ----- how it looks while it is made ----- */
const DOT_V = `attribute vec3 aHome, aCol; attribute vec4 aRnd; uniform float uT, uForm, uPx; uniform vec3 uBox; varying vec3 vC; varying float vA;
void main() { float a = aRnd.x * 6.283 + uT * (0.7 + aRnd.y * 1.3), r = 0.5 + 0.7 * aRnd.z; vec3 loose = vec3(cos(a) * uBox.x * r, uBox.y * (2.3 * aRnd.w - 0.15) + 0.012 * sin(uT * 2.1 + aRnd.x * 40.0), sin(a) * uBox.z * r) * 1.15;
  float u = clamp(uForm * 1.8 - aHome.y / (2.0 * uBox.y) * 0.8, 0.0, 1.0); u = u * u * (3.0 - 2.0 * u); vec3 p = mix(loose, aHome * 1.012, u); float b = (1.0 - u) * u; p.xz += vec2(cos(a * 3.0), sin(a * 3.0)) * b * 0.12;
  vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = uPx * (0.0075 + 0.0105 * aRnd.w * aRnd.w) * (0.75 + 0.25 * sin(uT * 5.0 + aRnd.x * 50.0)) / max(0.1, -v.z);
  vC = mix(mix(vec3(0.16, 0.33, 0.98), vec3(0.62, 0.36, 0.98), aRnd.y), aCol, u * 0.75); vA = mix(0.85, 1.0, u); }`;
const DOT_F = `uniform float uAlpha; varying vec3 vC; varying float vA; void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float core = smoothstep(0.32, 0.0, d); gl_FragColor = vec4(mix(vC, vec3(1.0), core * 0.55), smoothstep(0.5, 0.18, d) * vA * uAlpha);
  #include <colorspace_fragment>
}`;
// The solid thing, drawn from the bottom up. The line where it is growing glows.
function risingMaterial(m, rise) {
  const o = new THREE.MeshPhysicalMaterial({ map: m.map, vertexColors: !m.map, color: m.map ? '#ffffff' : '#ffffff', roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }); if (m.map) o.color.setScalar(1.25);
  o.onBeforeCompile = s => { Object.assign(s.uniforms, rise); s.vertexShader = 'varying vec3 vGrow;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrow = position;'); s.fragmentShader = 'varying vec3 vGrow; uniform float uRise;\n' + s.fragmentShader.replace('void main() {', 'void main() {\nfloat grown = uRise - vGrow.y + 0.004 * sin(vGrow.x * 160.0) * sin(vGrow.z * 160.0); if (grown < 0.0) discard;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.62, 0.78, 1.0) * 1.7, exp(-grown * 130.0) * step(uRise, 9.0));'); };
  wavy(o); o.customProgramCacheKey = () => `rising${m.map ? 1 : 0}`; return o;
}
const unit = new THREE.BoxGeometry(1, 1, 1);
function corners() {   // eight little corner marks around something that has just been noticed
  const im = new THREE.InstancedMesh(unit, wavy(new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, toneMapped: false })), 24); im.frustumCulled = false; return im;
}
function setCorners(im, w, h, d, open) { const M = new THREE.Matrix4(), L = Math.min(w, h, d) * 0.3 + 0.012, T = 0.0045; let i = 0; for (const x of [-1, 1]) for (const y of [0, 1]) for (const z of [-1, 1]) { const X = x * (w / 2 + open), Y = y ? h + open : -Math.min(open, 0) + 0.003, Z = z * (d / 2 + open), up = y ? -1 : 1; M.compose(V(X - x * L / 2, Y, Z), new THREE.Quaternion(), V(L, T, T)); im.setMatrixAt(i++, M); M.compose(V(X, Y + up * L / 2, Z), new THREE.Quaternion(), V(T, L, T)); im.setMatrixAt(i++, M); M.compose(V(X, Y, Z - z * L / 2), new THREE.Quaternion(), V(T, T, L)); im.setMatrixAt(i++, M); } im.instanceMatrix.needsUpdate = true; }

class Making {
  constructor(id, name, size, calm) {
    Object.assign(this, { id, name, calm, size: { ...size }, state: 'seen', t: 0, age: 0, spot: V(), turn: 0, model: null, seen: false }); this.g = new THREE.Group(); this.rise = { uRise: { value: -1 } };
    const g = new THREE.BufferGeometry(), rnd = new Float32Array(DOTS * 4).map(() => Math.random()), box = V(size.w / 2, size.h / 2, size.d / 2); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DOTS * 3), 3)); g.setAttribute('aHome', new THREE.BufferAttribute(new Float32Array(DOTS * 3).map((_, i) => (i % 3 === 1 ? Math.random() * size.h : 0)), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(DOTS * 3).fill(0.8), 3)); g.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
    this.u = { uT: { value: Math.random() * 9 }, uForm: { value: 0 }, uAlpha: { value: 0 }, uPx: { value: 800 }, uBox: { value: box } }; this.dots = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: DOT_V, fragmentShader: DOT_F, transparent: true, depthWrite: false })); this.dots.frustumCulled = false; this.marks = corners(); this.g.add(this.dots, this.marks);
  }
  // The model has arrived. It is drawn at the size the thing was measured to be.
  give(m) {
    this.model = m; const k = this.size.h && !this.exact ? this.size.h / m.size.y : 1; this.k = k; const o = this.solid = new THREE.Mesh(m.geo, risingMaterial(m, this.rise)); o.scale.setScalar(k); o.castShadow = o.receiveShadow = true; o.visible = false; this.g.add(o); this.size = { w: m.size.x * k, h: m.size.y * k, d: m.size.z * k }; this.u.uBox.value.set(this.size.w / 2, this.size.h / 2, this.size.d / 2);
    const n = m.geo.attributes.position.count, picks = Array.from({ length: DOTS }, () => Math.floor(Math.random() * n)), home = this.dots.geometry.attributes.aHome, p = m.geo.attributes.position; picks.forEach((i, j) => home.setXYZ(j, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k)); home.needsUpdate = true; this.dots.geometry.attributes.aCol.array.set(coloursOf(m, picks)); this.dots.geometry.attributes.aCol.needsUpdate = true;
  }
  // 0: loose light. 1: solid.
  form(u) { this.u.uForm.value = smooth(0, 0.62, u); if (this.solid) { this.solid.visible = u > 0.3; this.rise.uRise.value = (u >= 1 ? 99 : smooth(0.32, 0.95, u) * this.size.h * 1.04) / (this.k || 1); } this.u.uAlpha.value = (1 - smooth(0.72, 1, u)) * this.fadeIn; }
  get fadeIn() { return smooth(0, 0.7, this.age); }
  free() { this.dots.geometry.dispose(); this.dots.material.dispose(); this.marks.dispose(); this.marks.material.dispose(); this.solid?.material.dispose(); }
}

export class Makings {
  // hands(): where a thing sits between Muse's hands. on(event, thing) says what is happening, for the voice, the sounds and the name tag.
  constructor(live, { calm = false, hands, muse, on = () => {} }) { Object.assign(this, { live, calm, hands, muse, on, all: new Map(), root: new THREE.Group(), busy: null, mayUseHands: () => true, shown: 0, most: 3, dpr: 1, tall: 400 }); live.scene.add(this.root); this.glow = new THREE.PointLight('#8fb2ff', 0, 2.2, 2); live.scene.add(this.glow); }
  owns(id) { return this.all.has(id); }
  // Something was noticed: mark it, and let the light gather.
  notice(id, name, size, exact = false) { let m = this.all.get(id); if (m) return m; m = new Making(id, name, size, this.calm); m.exact = exact; m.g.visible = false; this.all.set(id, m); this.root.add(m.g); return m; }
  arrive(id, model) { const m = this.all.get(id); if (!m || m.model) return; m.give(model); this.on('ready', m); }
  // No model came. The simple stand-in takes its place again.
  drop(id) { const m = this.all.get(id); if (!m) return; this.all.delete(id); this.root.remove(m.g); m.free(); if (this.busy === m) this.rest(); }
  clear() { for (const id of [...this.all.keys()]) this.drop(id); this.shown = 0; }
  // Where the plan of the room says each thing is.
  put(id, x, y, z, turn) { const m = this.all.get(id); if (!m) return; m.spot.set(x, y, z); if (m.turn0 === undefined) m.turn = turn; if (!m.placed) { m.placed = true; m.age = 0; m.g.position.copy(m.spot); m.g.rotation.y = m.turn; } m.g.visible = true; }
  // You asked for it, or tapped it: Muse picks it up. Asking again puts it back.
  fetch(id) { const m = this.all.get(id); if (!m?.model) return null; if (this.busy === m) { if (m.state === 'held') this.throwBack(m); return m; } if (this.busy || m.stay || m.state !== 'home' || !this.mayUseHands(true)) return null; this.busy = m; this.go(m, 'coming'); m.asked = true; this.muse.act('show'); return m; }
  find(words) {   // the thing whose name fits best: "red pot" is not "red lentils"
    const W = s => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).map(k => k.replace(/s$/, '')).filter(k => k.length > 2), said = new Set(W(words)); let best = null, top = 0.45;
    for (const m of this.all.values()) { const n = W(m.name), s = m.model && n.length ? n.filter(k => said.has(k)).length / n.length + (said.has(n.at(-1)) ? 0.3 : 0) : 0; if (s > top) { top = s; best = m; } } return best;
  }
  hit(ray) { let best = null, far = 1e9; const box = new THREE.Box3(), at = V(); for (const m of this.all.values()) { if (!m.model || !m.solid.visible) continue; const s = m.size, p = m.g.position; box.setFromCenterAndSize(V(p.x, p.y + s.h / 2, p.z), V(Math.max(s.w, 0.1) + 0.05, s.h + 0.05, Math.max(s.d, 0.1) + 0.05)); if (ray.intersectBox(box, at)) { const d = at.distanceTo(ray.origin); if (d < far) { far = d; best = m; } } } return best; }
  go(m, state) { m.state = state; m.t = 0; m.from = m.g.position.clone(); m.fromTurn = m.g.rotation.y; }
  throwBack(m) { m.spin = m.asked ? Math.PI * 2 : Math.PI * 2; this.go(m, 'flying'); this.muse.toss(); this.on('thrown', m); }
  rest() { this.busy = null; if (['shape', 'show'].includes(this.muse.state.task)) this.muse.act('idle'); }
  letGo() { const m = this.busy; if (!m || m.state === 'flying') return; if (m.state === 'called') { this.go(m, 'forming'); this.rest(); this.on('thrown', m); return; } if (m.state === 'shaping') m.form(1); this.throwBack(m); }   // its hands are needed for something else
  frame(dt, { here, near, px }) {
    const { all, muse } = this; this.root.visible = here; if (!here) return; const T = TIMES, hand = this.hands(); if (this.busy) hand.y -= 0.02 + this.busy.size.h * 0.32; let glow = 0;
    // The next few are kept for his hands, and wait for a quiet moment. Everything else takes shape by itself.
    const kept = [...all.values()].filter(q => q.model && q.state === 'seen' && q.placed && !q.stay && !(q.star > 8) && q.age < 25 && near(q.spot) < NEAR).sort((a, b) => (a.star || 5) - (b.star || 5) || b.age - a.age).slice(0, Math.max(0, this.most - this.shown));
    if (!this.busy && kept.length && this.mayUseHands(false)) { const m = kept.find(q => q.age > 1.2); if (m) { this.busy = m; this.shown++; this.go(m, 'called'); muse.act('shape'); this.on('called', m); } }
    let forming = [...all.values()].filter(q => q.state === 'forming' && q.t < 0.35).length;
    for (const m of all.values()) {
      if (!m.placed) continue; m.age += dt; m.t += dt; m.u.uT.value += dt * (m.state === 'shaping' ? 2.2 : 1); m.u.uPx.value = px; const s = m.size, g = m.g; let sx = 1, sy = 1;
      { const a = m.age, k = smooth(0, 0.35, a) * (1 - smooth(1.7, 2.3, a)); m.marks.visible = k > 0.01 && !['home', 'held', 'flying'].includes(m.state); if (m.marks.visible) { m.marks.material.opacity = k; setCorners(m.marks, s.w, s.h, s.d, 0.012 + 0.09 * (1 - smooth(0, 0.5, a))); } }
      if (m.state === 'seen') { m.form(0); g.position.lerp(m.spot, 1 - Math.exp(-6 * dt)); if (m.model && m.age > 1.0 && forming < 1 && !kept.includes(m)) { this.go(m, 'forming'); forming++; } }
      else if (m.state === 'forming') { m.form(this.calm ? 1 : m.t / T.form); g.position.lerp(m.spot, 1 - Math.exp(-6 * dt)); if (m.t > T.form || this.calm) { m.state = 'home'; m.t = 0; m.form(1); this.on('landed', m); } }
      else if (m.state === 'called' || m.state === 'coming') { const u = this.calm ? 1 : clamp(m.t / T.call, 0, 1), e = smooth(0, 1, u); g.position.lerpVectors(m.from, hand, e); g.position.y += Math.sin(e * Math.PI) * 0.16; if (m.state === 'called') m.form(0); if (u >= 1) { this.go(m, m.state === 'called' ? 'shaping' : 'held'); this.on(m.state, m); if (m.state === 'held') muse.bounce(); } }
      else if (m.state === 'shaping') { const u = this.calm ? 1 : clamp(m.t / T.shape, 0, 1); m.form(u); g.position.lerp(hand, 1 - Math.exp(-14 * dt)); g.rotation.y += dt * (5.5 * (1 - u) + 0.8); glow = Math.sin(Math.min(1, u * 1.25) * Math.PI) ** 0.6; if (u >= 1) { if (m.done === undefined) { m.done = m.t; muse.act('show'); muse.bounce(0.8); this.on('made', m); } if (m.t - m.done > (this.calm ? 0.2 : 0.75)) this.throwBack(m); } }
      else if (m.state === 'held') { g.position.lerp(hand, 1 - Math.exp(-14 * dt)); g.rotation.y += dt * 0.9; if (m.t > T.hold) this.throwBack(m); }
      else if (m.state === 'flying') { const u = this.calm ? 1 : clamp(m.t / T.fly, 0, 1), far = m.from.distanceTo(m.spot), e = u; m.form(1); g.position.lerpVectors(m.from, m.spot, e); g.position.y += Math.sin(u * Math.PI) * (0.22 + far * 0.16); const goal = m.turn + Math.ceil((m.fromTurn - m.turn) / (Math.PI * 2) + 0.5) * Math.PI * 2; g.rotation.y = m.fromTurn + (goal - m.fromTurn) * smooth(0, 1, u); if (u >= 1) { m.state = 'home'; m.t = 0; m.asked = false; m.done = undefined; g.rotation.y = m.turn; this.on('landed', m); if (this.busy === m) this.rest(); } }
      if (m.state === 'home') { m.marks.visible = false; g.position.lerp(m.spot, 1 - Math.exp(-6 * dt)); g.rotation.y = m.turn; const w = this.calm ? 0 : Math.exp(-m.t * 7) * Math.cos(m.t * 26); sy = 1 - 0.2 * w; sx = 1 + 0.12 * w; m.dots.visible = m.t < 0.2; }
      else m.dots.visible = m.u.uAlpha.value > 0.01;
      g.scale.set(sx, sy, sx);
    }
    this.glow.position.copy(hand); if (this.busy) this.glow.position.y += this.busy.size.h * 0.5; this.glow.intensity += (glow * 1.1 - this.glow.intensity) * (1 - Math.exp(-10 * dt));
  }
  // What Muse's eyes follow while its hands are busy.
  get watching() { const m = this.busy; return m && (m.state === 'flying' || m.state === 'called' || m.state === 'coming' || (m.state === 'shaping' && m.done === undefined)) ? m.g.position : null; }
}
