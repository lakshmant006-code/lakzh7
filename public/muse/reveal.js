// How a real room turns into its 3D model. The model lies exactly over the real thing; a front moves outward from Muse, and behind it the
// model is there. What the front looks like is a choice: flame, light or blocks. Everything runs on the graphics chip, from one number: how far.
import * as THREE from 'three';

// One kind of shadow makes everything that catches shadows cast them too. What should not is given this, which draws nothing.
export const CASTS_NOTHING = new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }' });
export const STYLES = ['flame', 'light', 'blocks'], FULL = 26;
// The front takes its time through the room you are in, and hurries through what lies beyond it. u: 0 to 1.
export const front = u => (u < 0.8 ? 6.6 * (u / 0.8) ** 1.3 : 6.6 + (FULL - 6.6) * ((u - 0.8) / 0.2) ** 2);
export const WAVE = { uAt: { value: new THREE.Vector3() }, uFar: { value: 0 }, uStyle: { value: 1 }, uClock: { value: 0 } };
const NOISE = `
uniform vec3 uAt; uniform float uFar, uStyle, uClock;
float h31(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fbm(vec3 p) { return vnoise(p) * 0.55 + vnoise(p * 2.1 + 7.0) * 0.3 + vnoise(p * 4.3 + 19.0) * 0.15; }
const float CELL = 0.21;
// How far behind the front a place is, in metres. Below zero it is still the real room.
float behind(vec3 p) {
  if (uStyle < 0.5) return uFar - distance(p, uAt) - 0.75 * (fbm(p * 2.3 + vec3(0.0, -uClock * 0.22, 0.0)) - 0.35) * smoothstep(0.0, 1.2, uFar);
  if (uStyle < 1.5) return uFar - distance(p, uAt) - 0.07 * sin(p.x * 9.0 + p.y * 7.0) * sin(p.z * 8.0 + p.y * 5.0);
  vec3 c = floor(p / CELL); return uFar - distance((c + 0.5) * CELL, uAt) - 0.9 * h31(c + 3.0) * smoothstep(0.0, 1.0, uFar);
}`;
// The model's side of the front.
const MODEL = `
  float edge = behind(vRoom); if (edge < 0.0) discard;
  if (uStyle > 1.5 && edge < 0.55) { vec3 q = abs(fract(vRoom / CELL) - 0.5); float s = smoothstep(0.0, 0.55, edge) * 0.52; if (max(q.x, max(q.y, q.z)) > s) discard; }`;
const GLOW = `
  { float on = step(uFar, ${(FULL - 2).toFixed(1)});
    if (uStyle < 0.5) { vec3 q = vRoom * 6.0 + vec3(0.0, -uClock * 0.35, 0.0); float n = fbm(q) , vein = 1.0 - abs(fbm(q * 1.7 + 4.0) * 2.0 - 1.0); vec3 c = gl_FragColor.rgb; float ash = clamp(exp(-edge * 2.6) * 1.25 - n * 0.55, 0.0, 1.0) * on; c = mix(c, vec3(0.045, 0.028, 0.026), ash * 0.92); c += vec3(1.0, 0.30, 0.04) * smoothstep(0.80, 0.99, vein) * ash * (1.3 + 0.7 * sin(uClock * 9.0 + n * 30.0)); c = mix(c, mix(vec3(1.0, 0.45, 0.08), vec3(1.0, 0.86, 0.5), exp(-edge * 40.0)) * 1.35, exp(-edge * 17.0) * on); gl_FragColor.rgb = c; }
    else if (uStyle < 1.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.72, 0.86, 1.0) * 1.25, exp(-edge * 7.0) * on);
    else { vec3 q = abs(fract(vRoom / CELL) - 0.5); float rim = smoothstep(0.40, 0.5, max(q.x, max(q.y, q.z))); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(0.35, 0.52, 1.0), vec3(1.0), rim), exp(-edge * 2.6) * (0.35 + 0.65 * rim) * on); } }`;
const PLACE = `vec4 roomAt = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nroomAt = instanceMatrix * roomAt;\n#endif\nvRoom = (modelMatrix * roomAt).xyz;`;
function patch(m, key, head, tail = '') {
  const before = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { before?.call(m, s, r); Object.assign(s.uniforms, WAVE); s.vertexShader = 'varying vec3 vRoom;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n${PLACE}`); s.fragmentShader = `varying vec3 vRoom;\n${NOISE}\n` + s.fragmentShader.replace('void main() {', `void main() {\n${head}`); if (tail) s.fragmentShader = s.fragmentShader.includes('#include <opaque_fragment>') ? s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${tail}`) : s.fragmentShader; }; m.customProgramCacheKey = () => key; return m;
}
// For everything that belongs to the model of the room.
export function wavy(m) { if (m.userData.wavy) return m; m.userData.wavy = true; return patch(m, 'wavy', MODEL, GLOW); }

/* ----- the real room, unseen ----- */
// Boxes where the real furniture stands. They show nothing themselves, but they hide what is behind them and catch shadows,
// so Muse can sit on a real counter, and a real cooker can stand in front of him. They end where the model begins.
const REST = 'if (behind(vRoom) >= 0.0) discard;';
export class Ghost {
  constructor() {
    this.group = new THREE.Group(); this.solid = patch(new THREE.MeshBasicMaterial({ colorWrite: false }), 'ghost', REST); this.veil = patch(new THREE.ShadowMaterial({ color: '#160b10', opacity: 0.36, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 'veil', REST);
    // flames run over the real surfaces, just ahead of the front
    this.fire = new THREE.ShaderMaterial({ uniforms: WAVE, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec3 vRoom; void main() { vRoom = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vRoom, 1.0); }',
      fragmentShader: `precision highp float; varying vec3 vRoom; ${NOISE}
      void main() { if (uStyle > 0.5 || uFar <= 0.0 || uFar > ${(FULL - 1).toFixed(1)}) discard; vec3 low = vRoom - vec3(0.0, 0.16, 0.0); float e = max(behind(vRoom), behind(low)); if (e < -0.95 || behind(vRoom) > 0.03) discard;
        float reach = smoothstep(-0.85, 0.0, e), n = fbm(vec3(vRoom.x * 5.2, vRoom.y * 3.1 - uClock * 2.7, vRoom.z * 5.2)), lick = fbm(vec3(vRoom.x * 11.0, vRoom.y * 6.0 - uClock * 5.1, vRoom.z * 11.0));
        float heat = reach * reach * 1.45 - n * 0.78 - lick * 0.42 + 0.06; vec3 c = mix(vec3(0.85, 0.10, 0.02), vec3(1.0, 0.45, 0.05), smoothstep(0.04, 0.34, heat)); c = mix(c, vec3(1.0, 0.74, 0.22), smoothstep(0.34, 0.68, heat)); c = mix(c, vec3(1.0, 0.95, 0.74), smoothstep(0.74, 1.05, heat));
        float a = smoothstep(0.02, 0.26, heat), scorch = 0.42 * smoothstep(-0.95, -0.25, e) * (1.0 - a); gl_FragColor = vec4(c * a, a + scorch); }`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    this.unit = new THREE.BoxGeometry(1, 1, 1); this.flat = new THREE.PlaneGeometry(1, 1); this.key = '';
    this.embers = embers(); this.embers.visible = false; this.group.add(this.embers);
  }
  add(geo, put) { for (const [m, order] of [[this.solid, -10], [this.veil, 4], [this.fire, 6]]) { const o = new THREE.Mesh(geo, m); put(o); o.renderOrder = order; o.receiveShadow = m === this.veil; o.customDepthMaterial = CASTS_NOTHING; o.userData.ghost = true; o.raycast = () => {}; this.group.add(o); } }
  // Sitting on something the plan does not know, his shadow must not show on the floor under it.
  quiet() { for (const o of this.group.children) if (o.userData.floor && o.material === this.veil) o.visible = !this.high; }
  // Something he sits on that is not in the plan, like a sofa: a block just big enough for him and his shadow.
  under(s, back = 0) {
    for (const o of [...this.group.children]) if (o.userData.under) this.group.remove(o); this.high = !!s; this.quiet(); if (!s) return; const n = this.group.children.length, x = s.x + Math.sin(s.face) * back, z = s.z - Math.cos(s.face) * back;
    this.add(this.unit, o => { o.scale.set(1.5, s.y, 1.1); o.position.set(x, s.y / 2, z); o.rotation.y = -s.face; }); for (const o of this.group.children.slice(n)) { o.userData.under = true; o.userData.ghost = false; }
  }
  // `map` is the plan of the room (mapper.js).
  sync(map) {
    const key = map.fixtures.map(m => [m.type, m.fx, m.fz, m.w, m.h, m.d, m.base, m.face].map(v => (typeof v === 'number' ? Math.round(v * 50) : v)).join()).join('|') + (map.walls || []).map(w => [w.lo, w.hi, w.back, w.face].map(v => Math.round(v * 50))).join('|'); if (key === this.key && this.group.children.length > 1) return; this.key = key;
    for (const o of [...this.group.children]) if (o.userData.ghost) this.group.remove(o);
    this.add(this.flat, o => { o.rotation.x = -Math.PI / 2; o.scale.set(30, 30, 1); o.position.set(map.user.x, 0, map.user.z); o.userData.floor = true; }); this.quiet();
    const box = (m, w, h, d, x, y, z) => { const c = map.middle(m), C = Math.cos(m.face), S = Math.sin(m.face); this.add(this.unit, o => { o.scale.set(w, h, d); o.position.set(c.x + C * x - S * z, y + h / 2, c.z + S * x + C * z); o.rotation.y = -m.face; }); };
    for (const m of map.fixtures) { if (['sink', 'window', 'door'].includes(m.type)) continue; if (m.type === 'table') box(m, m.w, 0.05, m.d, 0, m.base + m.h - 0.05, 0); else if (m.type === 'chair') { box(m, m.w, 0.06, m.d, 0, 0.42, 0); box(m, m.w, m.h - 0.45, 0.05, 0, 0.45, -m.d / 2 + 0.03); } else box(m, m.w, m.h, m.d, 0, m.base, 0); }
    for (const w of map.walls || []) { const L = w.hi - w.lo, a = (w.lo + w.hi) / 2, nx = -Math.sin(w.face), nz = Math.cos(w.face), h = w.h || 2.5; this.add(this.flat, o => { o.scale.set(L, h, 1); o.position.set(nx * w.back + Math.cos(w.face) * a, h / 2, nz * w.back + Math.sin(w.face) * a); o.rotation.y = -w.face; }); }
  }
  frame(px) { this.group.visible = WAVE.uFar.value < FULL - 0.01; const burning = WAVE.uStyle.value < 0.5 && WAVE.uFar.value > 0.02 && this.group.visible; this.embers.visible = burning; this.embers.material.uniforms.uPx.value = px; for (const o of this.group.children) if (o.material === this.fire) o.visible = burning; }
}
// Sparks that lift off where the fire has just passed.
function embers(n = 900) {
  const g = new THREE.BufferGeometry(), r = new Float32Array(n * 4).map(() => Math.random()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aRnd', new THREE.BufferAttribute(r, 4));
  const o = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...WAVE, uPx: { value: 800 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aRnd; uniform vec3 uAt; uniform float uFar, uClock, uPx; varying float vA, vH; void main() { float r = 0.3 + 6.5 * aRnd.x, late = uFar - r, a = aRnd.y * 6.283; vec3 p = vec3(uAt.x + cos(a) * r, 0.15 + 1.7 * aRnd.z, uAt.z + sin(a) * r); float up = max(0.0, late); p.y += up * (0.35 + 0.5 * aRnd.w); p.x += 0.10 * sin(uClock * 3.0 + aRnd.w * 40.0) * up; p.z += 0.10 * cos(uClock * 2.6 + aRnd.x * 50.0) * up; vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; vA = step(0.0, late) * exp(-up * 1.1) * (0.55 + 0.45 * sin(uClock * 17.0 + aRnd.y * 60.0)); vH = aRnd.w; gl_PointSize = uPx * (0.010 + 0.022 * aRnd.w * aRnd.w) / max(0.15, -v.z); }`,
    fragmentShader: `varying float vA, vH; void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float c = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(mix(vec3(1.0, 0.35, 0.06), vec3(1.0, 0.85, 0.45), c * vH), c * vA); }` })); o.frustumCulled = false; o.renderOrder = 7; o.raycast = () => {}; return o;
}
