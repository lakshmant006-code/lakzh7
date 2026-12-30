// Muse mascot, modelled from a reference picture of Meta's default Muse character.
// Unofficial study. One unit is 100 px of the 640 px reference; feet are at y = 0, it is 4.35 tall and faces +Z.
//
//   body   one continuous skin (distance field -> mesh) with a small skeleton
//   fur    the same skin drawn in many thin shells, each keeping only the strands that reach it
//   face   an inset plate with eyes, mouth and cheeks that ride on the head bone
//
// createMuse() returns the model plus its rules, and knows nothing about the page.
import * as THREE from 'three';

export const LEASE_SECONDS = 30;
export const MAX_MEMORIES = 4;
export const TASKS = ['listen', 'think', 'compare', 'unsure', 'done'];

const RAD = Math.PI / 180;
const { clamp, lerp } = THREE.MathUtils;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- shape, measured from the reference ---------- */

// Half-width of head and torso at each height, with the fur's thickness taken off.
const PROFILE = [[0, 4.27], [0.4, 4.205], [0.64, 4.08], [0.76, 3.97], [0.865, 3.84], [0.935, 3.7], [0.99, 3.55], [1.04, 3.38], [1.07, 3.2],
  [1.085, 3], [1.09, 2.75], [1.088, 2.5], [1.09, 2.25], [1.105, 2], [1.14, 1.75], [1.18, 1.45], [1.2, 1.2], [1.18, 1], [1.12, 0.86], [1.01, 0.73], [0.84, 0.61], [0.54, 0.53], [0, 0.5]];
const FACE = { y: 3.366, hw: 0.83, hh: 0.597, n: 2.7 };
const EYE = { x: 0.428, y: 3.362, r: 0.09 };
const MOUTH_Y = 3.18;
const BONES = { hips: [0, 0.9, 0], chest: [0, 1.7, 0], head: [0, 2.65, 0], armL: [-0.95, 2.42, 0], foreL: [-1.38, 1.8, 0.03], armR: [0.95, 2.42, 0], foreR: [1.38, 1.8, 0.03], legL: [-0.55, 0.7, 0], legR: [0.55, 0.7, 0] };
// The arms are modelled lifted away from the body, so the skin has a real armpit. The poses bring them back down.
const SPREAD = 44, SHOULDER = [BONES.armR[0], BONES.armR[1]], ARM_TIP = [1.53, 1.02];
let spread = SPREAD * RAD;
export const SEAT = 0.335;   // how far in from the edge it sits, in metres when it is 1.5 m tall
const HANG = Math.atan2(ARM_TIP[0] - SHOULDER[0], SHOULDER[1] - ARM_TIP[1]);   // angle of the hanging arm from straight down
const swing2 = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), u = x - SHOULDER[0], v = y - SHOULDER[1]; return [SHOULDER[0] + u * c - v * s, SHOULDER[1] + u * s + v * c]; };
for (const [n, s] of [['foreL', -1], ['foreR', 1]]) { const [x, y] = swing2(Math.abs(BONES[n][0]), BONES[n][1], spread); BONES[n][0] = s * x; BONES[n][1] = y; }
const PARENT = { chest: 'hips', head: 'chest', armL: 'chest', foreL: 'armL', armR: 'chest', foreR: 'armR', legL: 'hips', legR: 'hips' };

// 2D distance to the profile, tabulated once.
const profileDistance = (() => {
  const pts = new THREE.SplineCurve(PROFILE.map(p => new THREE.Vector2(...p))).getPoints(150);
  const S = 0.03, W = 90, H = 180, y0 = -0.4, grid = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = i * S, y = y0 + j * S; let best = 1e9, inside = false;
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1], ex = b.x - a.x, ey = b.y - a.y;
      const t = clamp(((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey), 0, 1);
      best = Math.min(best, Math.hypot(x - a.x - ex * t, y - a.y - ey * t));
      if ((a.y > y) !== (b.y > y) && x < a.x + ((y - a.y) / ey) * ex) inside = !inside;
    }
    grid[j * W + i] = inside ? -best : best;
  }
  return (x, y) => {
    const u = clamp(x / S, 0, W - 1.001), v = clamp((y - y0) / S, 0, H - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * W + i;
    return lerp(lerp(grid[k], grid[k + 1], f), lerp(grid[k + W], grid[k + W + 1], f), g);
  };
})();
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);

function torso(x, y, z) { return profileDistance(Math.hypot(x, z / lerp(0.84, 0.92, smooth(2.2, 3.2, y))), y) * 0.95; }
function cone(px, py, pz, a, b) {
  const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
  const t = clamp(((px - a[0]) * ex + (py - a[1]) * ey + (pz - a[2]) * ez) / (ex * ex + ey * ey + ez * ez), 0, 1);
  return Math.hypot(px - a[0] - ex * t, py - a[1] - ey * t, pz - a[2] - ez * t) - lerp(a[3], b[3], t);
}
// One smooth curve from inside the shoulder to a round mitten: [x, y, z, radius].
const ARM = (() => {
  const key = [[0.8, 2.52, 0, 0.3], [1.16, 2.16, 0.01, 0.285], [1.41, 1.64, 0.04, 0.262], [1.53, 1.02, 0.1, 0.268]];
  const path = new THREE.CatmullRomCurve3(key.map(k => new THREE.Vector3(...k))), r = new THREE.SplineCurve(key.map((k, i) => new THREE.Vector2(i, k[3])));
  return Array.from({ length: 9 }, (_, i) => [...path.getPoint(i / 8), r.getPoint(i / 8).y]);
})();
function arm(ax, y, z) {
  [ax, y] = swing2(ax, y, -spread);
  let d = 9;
  for (let i = 0; i < ARM.length - 1; i++) d = Math.min(d, cone(ax, y, z, ARM[i], ARM[i + 1]));
  return smin(d, cone(ax, y, z, [1.38, 1.3, 0.14, 0.11], [1.2, 1.07, 0.2, 0.09]), 0.05);   // thumb
}
function leg(ax, y, z) {
  const d = cone(ax, y, z, [0.55, 0.9, 0, 0.38], [0.555, 0.32, 0.01, 0.365]);
  const fx = (ax - 0.565) / 0.385, fy = (y - 0.2) / 0.2, fz = (z - 0.07) / 0.45;
  const foot = (Math.sqrt(fx * fx + fy * fy + fz * fz) - 1) * 0.24;
  return smax(smin(d, foot, 0.07), 0.035 - y, 0.09);   // flat soles
}
// Below 1 inside the face opening: a rounded shape, slightly narrower at the top.
function faceNorm(x, y) {
  const t = (y - FACE.y) / FACE.hh, w = FACE.hw * (1 - 0.1 * Math.max(0, t));
  return (Math.abs(x / w) ** FACE.n + Math.abs(t) ** FACE.n) ** (1 / FACE.n);
}
function body(x, y, z) {
  const ax = Math.abs(x), t = torso(x, y, z);
  let d = smin(t, arm(ax, y, z), 0.2);
  d = smin(d, leg(ax, y, z), 0.09);
  if (z > -0.1 && y > 2.5) d = smax(d, -Math.max((faceNorm(x, y) - 1) * 0.6, -(t + 0.17), -z), 0.15);   // scoop out the face
  return d - 0.048;
}
const grad = (f, x, y, z, e = 0.004) => new THREE.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).multiplyScalar(0.5 / e);

/* ---------- distance field to mesh (surface nets) ---------- */

function meshBody(cell) {
  const lo = [-2.88, -0.12, -1.3], n = [Math.ceil(5.76 / cell), Math.ceil(4.6 / cell), Math.ceil(2.6 / cell)];
  const [nx, ny, nz] = n.map(v => v + 1), at = (i, j, k) => i + nx * (j + ny * k), val = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[at(i, j, k)] = body(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], index = [];
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0;
    for (let e = 0; e < 12; e++) {
      const ax = e >> 2, u = e & 1, w = (e >> 1) & 1, a = [0, 0, 0];
      a[(ax + 1) % 3] = u; a[(ax + 2) % 3] = w;
      const b = [...a]; b[ax] = 1;
      const va = val[at(i + a[0], j + a[1], k + a[2])], vb = val[at(i + b[0], j + b[1], k + b[2])];
      if (va < 0 === vb < 0) continue;
      const t = va / (va - vb); sx += lerp(a[0], b[0], t); sy += lerp(a[1], b[1], t); sz += lerp(a[2], b[2], t); c++;
    }
    if (!c) continue;
    const p = new THREE.Vector3(lo[0] + (i + sx / c) * cell, lo[1] + (j + sy / c) * cell, lo[2] + (k + sz / c) * cell);
    for (let s = 0; s < 5; s++) { const g = grad(body, p.x, p.y, p.z, 0.015), d = body(p.x, p.y, p.z); p.addScaledVector(g, -clamp(d / Math.max(0.2, g.lengthSq()), -cell / 2, cell / 2)); }
    id[at(i, j, k)] = pos.length / 3; pos.push(p.x, p.y, p.z); nor.push(...grad(body, p.x, p.y, p.z, 0.02).normalize());
  }
  const tri = (a, b, c) => {
    const P = q => new THREE.Vector3().fromArray(pos, q * 3), A = P(a), face = P(b).sub(A).cross(P(c).sub(A));
    if (face.dot(new THREE.Vector3().fromArray(nor, a * 3)) < 0) index.push(a, c, b); else index.push(a, b, c);
  };
  for (let k = 1; k < n[2]; k++) for (let j = 1; j < n[1]; j++) for (let i = 1; i < n[0]; i++) {
    const inside = val[at(i, j, k)] < 0;
    for (const [d, u, w] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) {
      if (inside === val[at(i + d[0], j + d[1], k + d[2])] < 0) continue;
      const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => id[at(i - a * u[0] - b * w[0], j - a * u[1] - b * w[1], k - a * u[2] - b * w[2])]);
      if (q.some(v => v < 0)) continue;
      tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(index);
  return g;
}

function skinAndLength(g, order) {
  const p = g.attributes.position, nrm = g.attributes.normal, si = [], sw = [], len = [], shade = [], down = [], armed = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(x), side = x < 0 ? 'L' : 'R', t = torso(x, y, z);
    const a = smooth(-0.16, 0.26, t - arm(ax, y, z)), l = (1 - a) * smooth(-0.08, 0.16, t - leg(ax, y, z));
    const [rx, ry] = swing2(ax, y, -spread * a), sx = Math.sign(x) || 1;   // where this point sits once the arm is lowered
    const f = smooth(2.3, 1.2, ry), rest = 1 - a - l, h = smooth(2.2, 2.8, y), c = smooth(0.8, 1.8, y) * (1 - h);
    const w = [['arm' + side, a * (1 - f)], ['fore' + side, a * f], ['leg' + side, l], ['head', rest * h], ['chest', rest * c], ['hips', rest * (1 - h - c)]].sort((m, n) => n[1] - m[1]).slice(0, 4);
    const sum = w.reduce((s, v) => s + v[1], 0);
    si.push(...w.map(v => (v[1] > 0 ? order.indexOf(v[0]) : 0))); sw.push(...w.map(v => v[1] / sum));
    const lip = z > 0 && y > 2.6 ? smooth(0.98, 1.2, faceNorm(x, y)) : 1;
    len.push((z > 0 && y > 2.6 && faceNorm(x, y) < 0.88 ? 0 : lerp(0.6, 1, lip)) * lerp(0.26, 1, smooth(0.02, 0.42, y)) * lerp(1, 0.55, a * f));
    armed.push(a * sx);
    // How open the space in front of this point is: dark under the belly and arms, light on the chest.
    let open = 0;
    const back = -spread * a, nx = nrm.getX(i) * sx, ny = nrm.getY(i), mx = nx * Math.cos(back) - ny * Math.sin(back), my = nx * Math.sin(back) + ny * Math.cos(back), keep = spread;
    spread = 0;
    for (const s of [0.18, 0.4, 0.75]) { const q = [rx + mx * s, ry + my * s, z + nrm.getZ(i) * s]; open += clamp(Math.min(body(...q), q[1] + 0.05) / s, 0, 1) / 3; }
    spread = keep;
    down.push(sx * Math.sin(spread * a), -Math.cos(spread * a), 0);   // hair falls along a lowered arm
    const lipShade = z > 0 && y > 2.6 ? 0.62 * (1 - smooth(1.05, 1.4, faceNorm(x, y))) : 0;   // the hood's edge stays soft, not black
    shade.push(Math.max(open, lipShade));
  }
  g.setAttribute('aShade', new THREE.Float32BufferAttribute(shade, 1));
  g.setAttribute('aArm', new THREE.Float32BufferAttribute(armed, 1));   // how much this point belongs to an arm: minus is left
  g.setAttribute('aDown', new THREE.Float32BufferAttribute(down, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  return new Float32Array(len);
}

/* ---------- face ---------- */

// Depth of the plate at (x, y): a soft pillow just inside the hood, sinking at its rim.
function faceZ(x, y) {
  const r = faceNorm(x, y), inset = 0.045 + 0.07 * smooth(0.72, 1.1, r);
  let a = 0, b = 1.4;
  for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (torso(x, y, m) < -inset) a = m; else b = m; }
  return a;
}
function faceGeometry() {
  const rings = 40, seg = 96, pos = [], col = [], index = [], c = new THREE.Color(), blush = new THREE.Color('#f0a894'), skin = new THREE.Color('#dcd1ba'), edge = new THREE.Color('#c0a988');
  for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) {
    const a = (j / seg) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a), r = (i / rings) * 1.12;
    let R = 1; for (let k = 0; k < 6; k++) R /= faceNorm(dx * R, FACE.y + dy * R);   // distance to the outline this way
    const x = dx * R * r, y = FACE.y + dy * R * r;
    pos.push(x, y, faceZ(x, y));
    const ch = Math.exp(-(((Math.abs(x) - 0.485) / 0.2) ** 2 + ((y - 3.165) / 0.17) ** 2));
    c.copy(skin).lerp(blush, 0.5 * ch).lerp(edge, 0.75 * smooth(0.74, 1.04, r) + 0.12 * smooth(3.4, 2.8, y));
    col.push(c.r, c.g, c.b);
    if (i < rings) { const k = (j + 1) % seg, p = i * seg; index.push(p + j, p + seg + j, p + k, p + k, p + seg + j, p + seg + k); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index); g.computeVertexNormals();
  return g;
}
// A tube along (x, y(x)) laid on the face. Rewritten in place when the mouth changes.
const TUBE = { n: 28, m: 10 };
function tubeGeometry() {
  const { n, m } = TUBE, index = [], g = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * (m + 1) * 3), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * (m + 1) * 3), 3));
  g.setIndex(index);
  return g;
}
function writeTube(g, w, fy, r, z) {
  const { n, m } = TUBE, P = g.attributes.position, N = g.attributes.normal;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1, x = u * w, y = fy(u), e = 0.01, slope = Math.atan2(fy(u + e) - fy(u - e), 2 * e * w);
    const rr = r * Math.sqrt(Math.max(0, 1 - Math.max(0, (Math.abs(u) - 0.9) / 0.1) ** 2)) + 1e-4;   // round ends
    for (let j = 0; j <= m; j++) {
      const a = (j / m) * Math.PI * 2, nx = -Math.sin(slope) * Math.cos(a), ny = Math.cos(slope) * Math.cos(a), nz = Math.sin(a), k = i * (m + 1) + j;
      P.setXYZ(k, x + nx * rr, y + ny * rr, z(x, y) + nz * rr); N.setXYZ(k, nx, ny, nz);
    }
  }
  P.needsUpdate = N.needsUpdate = true;
}

// The open mouth: a rounded D hanging from the smile line, with a hint of tongue.
const LAUGH = { n: 28, k: 8 };
function laughGeometry() {
  const { n, k } = LAUGH, g = new THREE.BufferGeometry(), index = [], col = [], dark = new THREE.Color('#43201a'), tongue = new THREE.Color('#a85a4c'), c = new THREE.Color();
  for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) {
    const u = (i / n) * 2 - 1;
    c.copy(dark).lerp(tongue, smooth(0.62, 0.82, j / k) * smooth(0.75, 0.45, Math.abs(u))); col.push(c.r, c.g, c.b);
    if (i < n && j < k) { const a = i * (k + 1) + j, b = a + k + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(col.length), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(col.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(index);
  return g;
}
function writeLaugh(g, w, top, depth, z) {
  const { n, k } = LAUGH, P = g.attributes.position;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) {
    const u = (i / n) * 2 - 1, x = u * w, y = top(u) - depth * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) * (j / k);
    P.setXYZ(i * (k + 1) + j, x, y, z(x, y) + 0.004);
  }
  P.needsUpdate = true;
}

/* ---------- fur ---------- */

function furMaterial(uniforms) {
  const m = new THREE.MeshStandardMaterial({ name: 'Fur', color: 0xffffff, roughness: 1, alphaToCoverage: true,
    // Strand edges use alpha as coverage, so keep it out of the canvas or the page would show through.
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aShell; attribute float aLen; attribute float aShade; attribute float aArm; attribute vec3 aDown; uniform vec2 uRaise;
      uniform float uShells, uLen; uniform vec3 uSway;
      varying vec3 vRest; varying float vH; varying float vShade; varying float vArm;`)
      .replace('#include <beginnormal_vertex>', `
      // Light the hood's lip as if it faced forward, so its underside isn't a dark line above the face.
      float lip = step(2.6, position.y) * step(0., position.z) * (1. - smoothstep(.6, .97, aLen));
      vec3 objectNormal = normalize(normal + lip * vec3(0., .5, 1.4));`)
      .replace('#include <begin_vertex>', `
      vShade = mix(aShade, .9, aArm < 0. ? -aArm * uRaise.x : aArm * uRaise.y);   // a lifted arm leaves the body's shade
      vH = (aShell + 1.) / uShells; vRest = position; vArm = abs(aArm);
      vec3 down = aDown; down -= normal * dot(down, normal);
      vec3 q = position * 5.;
      vec3 tuft = vec3(sin(q.y * 1.9 + q.z * 1.3), sin(q.x * 2.1 + q.z * 1.7) * .4, sin(q.x * 1.6 + q.y * 2.3));
      tuft -= normal * dot(tuft, normal);
      float L = uLen * aLen, k = min(vH, 1.);
      vec3 transformed = position + L * (normal * k * .92 + (down * .8 + tuft * .16 + uSway) * k * k);
      if (aShell >= uShells || aLen <= 0.) transformed = position - normal * .05;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uRoot, uTip, uUp, uGround, uLimb[8], uTrunk[2]; uniform float uDensity, uUnit;
      varying vec3 vRest; varying float vH; varying float vShade; varying float vArm;
      vec3 h33(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }`)
      .replace('#include <opaque_fragment>', `
      // Soft shade where parts come close: arms against the body, the head over the chest, and whatever it sits or stands on.
      { vec3 P = -vViewPosition; float sh = 1.; vec3 up = uUp;
        if (vArm < .5) { for (int i = 0; i < 4; i++) { vec3 a = uLimb[i * 2], ba = uLimb[i * 2 + 1] - a, pa = P - a; vec3 to = a + ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.) - P; float D = length(to) / uUnit; sh *= 1. - .78 * clamp(max(0., dot(normal, to) / max(length(to), 1e-4) + .15) * .17 / (D * D), 0., 1.) * (1. - smoothstep(.2, .5, vArm)); } }
        else { vec3 a = uTrunk[0], ba = uTrunk[1] - a, pa = P - a; vec3 to = a + ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.) - P; float D = length(to) / uUnit; sh *= 1. - .62 * clamp(max(0., dot(normal, to) / max(length(to), 1e-4)) * 1.1 / (D * D), 0., 1.) * smoothstep(.5, .8, vArm); }
        sh *= 1. - .30 * smoothstep(2.16, 2.56, vRest.y) * (1. - smoothstep(2.60, 2.78, vRest.y)) * smoothstep(-.1, .5, vRest.z) * (1. - smoothstep(.62, 1.05, abs(vRest.x)));
        float h = dot(P - uGround, up) / uUnit; sh *= 1. - .62 * exp(-max(h, 0.) * 2.4) * (.45 - .55 * dot(normal, up));
        outgoingLight *= mix(vec3(.40, .33, .32), vec3(1.), clamp(sh, 0., 1.)); }
      #include <opaque_fragment>`)
      .replace('#include <color_fragment>', `
      // Tilt and warp the strand grid, or its layers show up as rings on round shapes.
      vec3 w = vRest + .02 * sin(vRest.yzx * 17. + vRest.zxy * 11.);
      vec3 g = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6) * w * uDensity, cell = floor(g), rnd = h33(cell);
      float d = length(fract(g) - .5 - (rnd - .5) * .55);
      float reach = mix(.55, 1., rnd.x), r = .68 * sqrt(max(0., 1. - vH / reach));
      float soft = clamp(length(fwidth(g)) * .6, .04, .6);
      float a = 1. - smoothstep(r - soft, r + soft, d);
      if (vH > reach || a < .04) discard;
      diffuseColor.a = a;
      diffuseColor.rgb = mix(uRoot, uTip, smoothstep(0., .8, vH)) * mix(.93, 1.05, rnd.y) * mix(vec3(.6, .57, .52), vec3(1.), smoothstep(.1, .85, vShade));`);
  };
  return m;
}

/* ---------- talking like a person ----------
   A line of speech becomes a timeline: one mouth shape for each syllable, pauses where the punctuation is, a nod or a beat of the
   hand on the words that carry weight, and a gesture for each clause that fits what it says. */
const MOUTHS = { a: [0.92, 1], e: [0.55, 1.14], i: [0.42, 1.2], o: [0.8, 0.72], u: [0.52, 0.62], y: [0.42, 1.12] };
const LIGHT = new Set('the and for with that this but not you your are was were has have had its our his her him them they then than just very really about into from when what will would could there here some like'.split(' '));
const GESTURES = {
  open: { armR: 14, reachR: 42, elbowR: 34, twistR: 0.6 }, openL: { armL: 14, reachL: 42, elbowL: 34, twistL: 0.6 }, both: { armL: 14, armR: 14, reachL: 40, reachR: 40, elbowL: 30, elbowR: 30, twistL: 0.55, twistR: 0.55 },
  me: { armR: -28, reachR: 60, elbowR: -36, headZ: 3 }, you: { armR: 2, reachR: 60, elbowR: 8, twistR: 0.4, lean: 1.5 }, shrug: { armL: 28, armR: 28, reachL: 14, reachR: 14, elbowL: 46, elbowR: 46, twistL: 0.85, twistR: 0.85, headZ: 8 },
  up: { armR: 58, elbowR: 38, reachR: 18, twistR: 0.8, headX: -3 }, rest: {},
};
export function speechPlan(text, random = Math.random) {
  const beats = [], clauses = []; let t = 0.05, clause = { at: 0, words: [] }, last = 'rest';
  const close = mark => { if (!clause.words.length) return; const w = clause.words.join(' '), n = clause.words.length; let g = /\b(maybe|not sure|don.t know|dunno|guess|perhaps|either|or)\b/.test(w) ? 'shrug' : mark.includes('!') ? 'up' : /\b(i|me|my|i.m|i.d|i.ve|i.ll)\b/.test(w) && random() < 0.5 ? 'me' : /\b(you|your|you.re)\b/.test(w) && random() < 0.6 ? 'you' : n < 3 ? 'rest' : ['open', 'openL', 'both', 'rest'][Math.floor(random() * 4)]; if (g === last && g !== 'rest') g = random() < 0.5 ? 'rest' : g === 'open' ? 'openL' : 'open'; last = g; clauses.push({ at: clause.at, to: t, gesture: g, tilt: (random() - 0.5) * 9, away: random() < 0.3 && clauses.length > 0, end: /[.!?…]/.test(mark) }); clause = { at: t, words: [] }; };
  for (const k of String(text).match(/[\p{L}\p{N}’']+|[.,;:!?…—–-]+/gu) || []) {
    if (/^[.,;:!?…—–-]/.test(k)) { if (/^-$/.test(k)) continue; const stop = /[.!?…]/.test(k); close(k); t += stop ? 0.4 : 0.2; clause.at = t; continue; }
    const w = k.toLowerCase(); let v = w.match(/[aeiouy]+/g) || ['e']; if (v.length > 1 && /[^aeiouy]e$/.test(w)) v = v.slice(0, -1); const heavy = w.length > 3 && !LIGHT.has(w); clause.words.push(w);
    v.forEach((s, i) => { const [open, wide] = MOUTHS[s[0]] || MOUTHS.e, long = (heavy && i === 0 ? 0.215 : 0.165) + (s.length > 1 ? 0.03 : 0); beats.push({ at: t, long, open: open * (heavy && i === 0 ? 1 : 0.78), wide, stress: heavy && i === 0, shut: i === 0 && /^[bmp]/.test(w) }); t += long; }); t += 0.025;
  }
  close(''); return { beats, clauses, long: t };
}

/* ---------- springs and poses ---------- */

class Spring {
  constructor(x = 0, k = 90, c = 13) { this.x = x; this.v = 0; this.t = x; this.k = k; this.c = c; }
  step(dt, calm) { const c = calm ? 2.2 * Math.sqrt(this.k) : this.c; this.v += (this.k * (this.t - this.x) - c * this.v) * dt; this.x += this.v * dt; }
}
// Angles in degrees. armL/armR: raise sideways. open: eyes. joy: 1 turns closed eyes into happy arcs.
// osc: speed of the back-and-forth in rad/s; the osc* values are what it moves.
const REST = { hipsX: 0, headX: 0, headY: 0, headZ: 0, lean: 0, armL: 0, armR: 0, elbowL: 0, elbowR: 0, reachL: 0, reachR: 0, twistL: 0, twistR: 0, open: 1, joy: 0, laugh: 0, gazeX: 0, gazeY: 0, mouthW: 0.132, mouthC: 0.064, crouch: 0, osc: 0, oscBody: 0, oscHead: 0, oscArms: 0, oscReach: 0, oscElbow: 0, oscGaze: 0 };
const POSES = {
  closed:  { ...REST, hipsX: 4, headX: 13, armL: -3, armR: -3, open: 0, mouthW: 0.075, mouthC: 0.02, crouch: 0.045 },
  ready:   { ...REST },
  wave:    { ...REST, headX: -2, headZ: 5, lean: 2.5, armL: 3, armR: 94, elbowR: 9, twistR: 1, gazeY: 0.008, mouthW: 0.145, mouthC: 0.075, osc: 7.6, oscElbow: 15, oscBody: 0.7, oscHead: 1.2 },
  idle:    { ...REST, headX: -3, armL: 7, armR: 7, elbowL: 6, elbowR: 6 },
  listen:  { ...REST, hipsX: 5, headZ: 7, armL: 9, armR: 9, reachL: 16, reachR: 16, elbowL: 10, elbowR: 10, mouthW: 0.1, mouthC: 0.045 },
  think:   { ...REST, headX: -9, headZ: -7, armL: 2, armR: -30, reachR: 86, elbowR: -30, gazeX: 0.05, gazeY: 0.05, mouthW: 0.08, mouthC: 0.012, osc: 2.1, oscBody: 2.4, oscHead: 3, oscGaze: 0.025 },
  compare: { ...REST, armL: 10, armR: 10, reachL: 62, reachR: 62, elbowL: 10, elbowR: 10, twistL: 0.45, twistR: 0.45, osc: 2.4, oscBody: 1.8, oscHead: 11, oscReach: 9, oscGaze: 0.05 },
  hold:    { ...REST, headX: 3, armL: -16, armR: -16, reachL: 62, reachR: 62, elbowL: -20, elbowR: -20, mouthW: 0.14, mouthC: 0.07 },
  unsure:  { ...REST, headZ: 13, armL: 34, armR: 34, reachL: 14, reachR: 14, elbowL: 46, elbowR: 46, twistL: 0.85, twistR: 0.85, gazeX: -0.045, gazeY: 0.02, mouthW: 0.085, mouthC: -0.025, osc: 1.8, oscBody: 1.2, oscHead: 2.5 },
  done:    { ...REST, headX: -5, armL: 116, armR: 116, elbowL: 8, elbowR: 8, twistL: 1, twistR: 1, open: 0, joy: 1, laugh: 1, mouthW: 0.165, mouthC: 0.05, osc: 5.5, oscArms: 5 },
};
// Things Muse does with its hands that are not moods.
Object.assign(POSES, {
  shape: { ...REST, hipsX: 5, headX: 9, armL: -6, armR: -6, reachL: 64, reachR: 64, elbowL: -14, elbowR: -14, twistL: 0.35, twistR: 0.35, gazeY: -0.035, mouthW: 0.1, mouthC: 0.03, osc: 4.6, oscReach: 9, oscElbow: 7, oscBody: 0.9, oscHead: 1.6 },   // hands circling something that is taking form
  show: { ...REST, headX: 2, headZ: 4, armL: -14, armR: -14, reachL: 64, reachR: 64, elbowL: -20, elbowR: -20, mouthW: 0.145, mouthC: 0.072 },
});
// Small things it does by itself, or when you play with it. Each adds to the pose it is in: seconds, then what to add at u (0 to 1), where e eases in and out.
const TAU = Math.PI * 2, S1 = Math.sin;
export const HABITS = {
  stretch: [2.8, (u, e) => ({ armL: 104 * e, armR: 104 * e, elbowL: 16 * e, elbowR: 16 * e, headX: -11 * e, hipsX: -5 * e, open: -0.85 * smooth(0.1, 0.3, u) * (1 - smooth(0.72, 0.86, u)), mouthW: -0.04 * e, lean: 3 * S1(u * TAU) * e })],
  around: [3.6, (u, e) => ({ headY: 30 * S1(u * TAU) * e, gazeX: 0.055 * S1(u * TAU + 0.35) * e, lean: 2 * S1(u * TAU) * e, headX: -3 * e })],
  drum: [2.6, (u, e) => ({ reachL: (34 + 15 * Math.max(0, S1(u * TAU * 5))) * e, reachR: (34 + 15 * Math.max(0, -S1(u * TAU * 5))) * e, elbowL: -4 * e, elbowR: -4 * e, headX: 4 * S1(u * TAU * 5) * e, headZ: 4 * S1(u * TAU * 2.5) * e, mouthW: 0.02 * e })],
  lean: [5.2, (u, e) => ({ lean: 7 * e, armR: 24 * e, headZ: -11 * e, hipsX: -2 * e, armL: -4 * e })],
  peek: [2.8, (u, e) => ({ hipsX: 15 * e, headZ: 9 * S1(u * TAU) * e, headX: 5 * e, gazeY: -0.03 * e, reachL: 14 * e, reachR: 14 * e })],
  hum: [5.6, (u, e) => ({ lean: 5 * S1(u * TAU * 3) * e, headZ: -7 * S1(u * TAU * 3) * e, armL: 6 * S1(u * TAU * 3) * e, armR: -6 * S1(u * TAU * 3) * e, joy: e, open: -e, mouthW: 0.01 * e })],
  five: [2.1, (u, e) => ({ armR: 98 * e, reachR: 34 * Math.exp(-((u - 0.52) ** 2) / 0.004), elbowR: 6 * e, lean: -3 * e, twistR: 0.9 * e, headX: -4 * e, mouthW: 0.035 * e, mouthC: 0.02 * e, joy: smooth(0.5, 0.6, u) * e, open: -smooth(0.5, 0.6, u) * e })],
  giggle: [1.7, (u, e) => ({ joy: e, open: -e, laugh: 0.9 * e, lean: 5 * S1(u * TAU * 7) * e, hipsX: 7 * e, headZ: -4 * S1(u * TAU * 7 + 0.6) * e, armL: -8 * e, armR: -8 * e, reachL: 38 * e, reachR: 38 * e, elbowL: -26 * e, elbowR: -26 * e, mouthW: 0.03 * e })],
  dance: [6.4, (u, e) => { const q = u * TAU * 8; return { armL: (56 + 34 * S1(q)) * e, armR: (56 - 34 * S1(q)) * e, elbowL: 34 * e, elbowR: 34 * e, twistL: 0.8 * e, twistR: 0.8 * e, lean: 8 * S1(q) * e, headZ: -8 * S1(q) * e, headY: 10 * S1(q / 2) * e, crouch: 0.03 * (1 + S1(q * 2)) * e, joy: e, open: -e, mouthW: 0.03 * e }; }],
  bow: [1.9, (u, e) => ({ hipsX: 24 * e, headX: 16 * e, armR: -22 * e, reachR: 46 * e, elbowR: -30 * e, open: -0.9 * e })],
  no: [1.4, (u, e) => ({ headY: 17 * S1(u * TAU * 2.5) * e })],
};
const IDLE = ['around', 'peek', 'lean', 'drum', 'stretch', 'hum'];
const FURRED = { root: '#a09380', tip: '#cec4b3', smooth: '#cdc2b0' };

/* ---------- the model ---------- */

const mix1 = (a, b, t) => a + (b - a) * t;
export function createMuse({ now = () => performance.now(), calm = false, shells = 28, cell = 0.06, random = Math.random } = {}) {
  const group = new THREE.Group(); group.name = 'Muse';
  const rig = new THREE.Group(); rig.name = 'Rig'; group.add(rig);

  const names = Object.keys(BONES), bone = {};
  for (const n of names) { bone[n] = new THREE.Bone(); bone[n].name = n; }
  for (const n of names) {
    const p = PARENT[n];
    bone[n].position.fromArray(BONES[n]);
    if (p) { bone[n].position.sub(new THREE.Vector3(...BONES[p])); bone[p].add(bone[n]); } else rig.add(bone[n]);
  }
  for (const [side, s] of [['L', -1], ['R', 1]]) {   // arm bones run along the arm, so scaling them makes it longer or fatter
    const a = s * (SPREAD * RAD + HANG);
    bone['arm' + side].rotation.set(0, 0, a, 'XZY'); bone['fore' + side].rotation.order = 'XZY';   // twist about the arm's own axis first
    bone['fore' + side].position.applyAxisAngle(new THREE.Vector3(0, 0, 1), -a);
  }
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(names.map(n => bone[n]));

  const geo = meshBody(cell), lengths = skinAndLength(geo, names);
  const skinMat = new THREE.MeshStandardMaterial({ name: 'Body', color: FURRED.root, roughness: 0.95 });
  const skin = new THREE.SkinnedMesh(geo, skinMat); skin.name = 'Body';
  skin.castShadow = skin.receiveShadow = true; skin.frustumCulled = false;
  rig.add(skin); skin.bind(skeleton);

  const uniforms = { uShells: { value: shells }, uLen: { value: 0.078 }, uDensity: { value: 66 }, uSway: { value: new THREE.Vector3() }, uRaise: { value: new THREE.Vector2() }, uRoot: { value: new THREE.Color(FURRED.root) }, uTip: { value: new THREE.Color(FURRED.tip) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uGround: { value: new THREE.Vector3() }, uUnit: { value: 1 }, uLimb: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) }, uTrunk: { value: [new THREE.Vector3(), new THREE.Vector3()] } };
  const furGeo = new THREE.InstancedBufferGeometry();
  for (const k of ['position', 'normal', 'skinIndex', 'skinWeight', 'aShade', 'aArm', 'aDown']) furGeo.setAttribute(k, geo.attributes[k]);
  furGeo.setIndex(geo.index);
  furGeo.setAttribute('aLen', new THREE.BufferAttribute(lengths, 1));
  furGeo.setAttribute('aShell', new THREE.InstancedBufferAttribute(Float32Array.from({ length: shells }, (_, i) => i), 1));
  furGeo.instanceCount = shells;
  const fur = new THREE.SkinnedMesh(furGeo, furMaterial(uniforms)); fur.name = 'Fur';
  fur.receiveShadow = true; fur.frustumCulled = false; fur.raycast = () => {};
  rig.add(fur); fur.bind(skeleton);
  fur.onBeforeRender = (_, __, cam) => {   // where the limbs are, as this camera sees them
    const V = cam.matrixWorldInverse, L = uniforms.uLimb.value, put = (v, b, y) => { v.set(0, y, 0); b.localToWorld(v).applyMatrix4(V); }; ['L', 'R'].forEach((s, i) => { put(L[i * 4], bone['arm' + s], 0); put(L[i * 4 + 1], bone['fore' + s], 0); L[i * 4 + 2].copy(L[i * 4 + 1]); put(L[i * 4 + 3], bone['fore' + s], -0.62); });
    put(uniforms.uTrunk.value[0], bone.hips, 0); put(uniforms.uTrunk.value[1], bone.chest, 0.5); uniforms.uUp.value.set(0, 1, 0).transformDirection(V); const g = uniforms.uGround.value.set(0, S.sit.t ? 0.76 : 0, 0); group.localToWorld(g).applyMatrix4(V); uniforms.uUnit.value = group.scale.x;
  };

  // The face is modelled in body coordinates, so undo the head bone's offset.
  const face = new THREE.Group(); face.name = 'Face'; face.position.y = -BONES.head[1]; bone.head.add(face);
  const ink = new THREE.MeshPhysicalMaterial({ name: 'Eye', color: 0x0c0a0b, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.35 });
  const line = new THREE.MeshStandardMaterial({ name: 'Mouth', color: 0x3b2f29, roughness: 0.7 });
  const mesh = (name, g, m, parent) => { const o = new THREE.Mesh(g, m); o.name = name; parent.add(o); return o; };
  const plate = mesh('FacePlate', faceGeometry(), new THREE.MeshStandardMaterial({ name: 'Face', vertexColors: true, roughness: 0.62 }), face);
  plate.receiveShadow = true;
  const ballGeo = new THREE.SphereGeometry(EYE.r, 40, 28), glintGeo = new THREE.SphereGeometry(EYE.r * 0.2, 16, 12), glintMat = new THREE.MeshBasicMaterial({ name: 'Glint', color: 0xf4f1ea });
  const eyes = [-1, 1].map(s => {
    const o = new THREE.Group(); o.name = s < 0 ? 'Eye_L' : 'Eye_R'; face.add(o);
    const ball = mesh(o.name + '_Ball', ballGeo, ink, o); ball.scale.z = 0.62;
    const glint = mesh(o.name + '_Glint', glintGeo, glintMat, ball); glint.position.set(EYE.r * 0.38, EYE.r * 0.44, EYE.r * 0.78);
    const arcGeo = tubeGeometry(); writeTube(arcGeo, 0.115, u => 0.07 * (1 - u * u) - 0.03, 0.017, () => 0);
    const arc = mesh(o.name + '_Arc', arcGeo, line, o);
    return { o, ball, arc, s };
  });
  const mouth = mesh('Mouth', tubeGeometry(), line, face);
  const laughing = mesh('Mouth_Open', laughGeometry(), new THREE.MeshStandardMaterial({ name: 'MouthOpen', vertexColors: true, roughness: 0.8 }), face);

  // Soft contact shadow under the feet, which fades as it leaves the floor.
  const contactMat = new THREE.MeshBasicMaterial({ name: 'Contact', vertexColors: true, transparent: true, depthWrite: false });
  const contact = new THREE.Group(); contact.name = 'ContactShadow'; group.add(contact);
  for (const [x, z, rx, rz, a] of [[-0.565, 0.1, 0.62, 0.72, 0.5], [0.565, 0.1, 0.62, 0.72, 0.5], [0, 0, 1.75, 1.35, 0.2]]) {
    const g = new THREE.RingGeometry(0, 1, 48, 12).rotateX(-Math.PI / 2), c = [], p = g.attributes.position;
    for (let i = 0; i < p.count; i++) c.push(0.13, 0.09, 0.05, a * (1 - smooth(0.1, 1, Math.hypot(p.getX(i), p.getZ(i)))));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    const o = mesh('Contact', g, contactMat, contact); o.position.set(x, 0.002, z); o.scale.set(rx, 1, rz); o.raycast = () => {};
  }

  // And when it sits: on the seat behind its legs, down the front of the counter, and faintly on the floor.
  const seatMat = contactMat.clone(); seatMat.polygonOffset = true; seatMat.polygonOffsetFactor = -2; seatMat.polygonOffsetUnits = -2; const seated = new THREE.Group(); seated.name = 'SeatShadow'; seated.visible = false; group.add(seated);
  for (const [x, y, z, rx, rz, a, wall] of [[0, 0.785, -0.05, 1.75, 1.5, 0.62, 0], [0, 0.785, 0, 1.15, 1.0, 0.6, 0], [-0.62, 0.785, 0.7, 0.62, 0.75, 0.5, 0], [0.62, 0.785, 0.7, 0.62, 0.75, 0.5, 0], [-0.62, 0.62, 1.05, 0.6, 0.62, 0.42, 1], [0.62, 0.62, 1.05, 0.6, 0.62, 0.42, 1], [0, 0.45, 1.045, 1.5, 0.95, 0.16, 1]]) {
    const g = new THREE.RingGeometry(0, 1, 48, 12), c = [], p = g.attributes.position; for (let i = 0; i < p.count; i++) c.push(0.11, 0.06, 0.05, a * (1 - smooth(0.05, 1, Math.hypot(p.getX(i), p.getY(i))))); if (!wall) g.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) if (wall) p.setY(i, Math.min(p.getY(i), (0.75 - y) / rz)); else p.setZ(i, Math.min(p.getZ(i), (0.99 - z) / rz)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); const o = mesh('SeatShade', g, seatMat, seated); o.userData.edge = !!wall; o.position.set(x, y, z); o.scale.set(rx, wall ? rz : 1, wall ? 1 : rz); o.raycast = () => {};
  }
  // Thirty pegs in a ring on the floor, one per second of access, and a row of beads for saved memories.
  const pegs = new THREE.Group(); pegs.name = 'Pegs'; group.add(pegs);
  const pegGeo = new THREE.CapsuleGeometry(0.036, 0.1, 6, 16), pegMat = new THREE.MeshStandardMaterial({ name: 'Peg', color: 0x2a5bd0, roughness: 0.45 }), pegSprings = [];
  for (let i = 0; i < LEASE_SECONDS; i++) {
    const a = -(i / LEASE_SECONDS) * Math.PI * 2 + Math.PI, p = mesh('Peg_' + String(i + 1).padStart(2, '0'), pegGeo, pegMat, pegs);
    p.position.set(Math.sin(a) * 2.25, 0, Math.cos(a) * 1.85); p.castShadow = true;
    pegSprings.push(new Spring(0, 420, 24));
  }
  const beads = new THREE.Group(); beads.name = 'Memories'; group.add(beads);
  const beadGeo = new THREE.SphereGeometry(0.12, 32, 24), sockets = [-0.17, 0.17, -0.51, 0.51].map(x => new THREE.Vector3(x, 0.12, 1.28 - x * x * 0.3));

  const S = {};
  for (const k in REST) if (k !== 'osc') S[k] = new Spring(REST[k], 85, 11);
  for (const k of ['open', 'joy', 'gazeX', 'gazeY', 'mouthW', 'mouthC']) Object.assign(S[k], { k: 190, c: 24 });
  for (const k of ['armL', 'armR', 'reachL', 'reachR', 'twistL', 'twistR']) Object.assign(S[k], { k: 62, c: 11.5 });
  for (const k of ['elbowL', 'elbowR']) Object.assign(S[k], { k: 95, c: 11 });
  Object.assign(S, { lookX: new Spring(0, 80, 13), lookY: new Spring(0, 80, 13), rockX: new Spring(0, 70, 4.2), rockZ: new Spring(0, 70, 4.2), hop: new Spring(0, 130, 9), swayX: new Spring(0, 160, 9), swayZ: new Spring(0, 160, 9), sit: new Spring(0, 60, 12) });
  let speech = null, hearing = false, nodAt = 0, glanceAt = 5, glance = 0, glanceX = 0, away = 0, mouthOpen = 0, mouthWide = 1;
  let habit = null, habitAt = 7, lastHabit = '', tapped = 0; let waving = 0, talking = 0, oscV = 0, oscP = 0, clock = 0, blinkAt = 2.2, blink = 0, mouthKey = '';

  /* ----- rules: access, task and memory are separate, and none implies another ----- */
  const state = { access: 'closed', task: 'idle', paused: false, leaseEnds: 0, memories: [], note: '' }, look = { x: 0, y: 0 };
  let nextId = 1;
  const hasAccess = () => state.access === 'borrowed' && now() < state.leaseEnds;
  const secondsLeft = () => (hasAccess() ? Math.ceil((state.leaseEnds - now()) / 1000) : 0);
  const endLease = note => Object.assign(state, { access: 'ready', task: state.access === 'borrowed' ? 'idle' : state.task, paused: false, leaseEnds: 0, note });

  function setAccess(a) {
    const was = state.access;
    if (a === 'borrowed') Object.assign(state, { access: a, task: 'idle', paused: false, note: '', leaseEnds: now() + LEASE_SECONDS * 1000 });
    else { endLease(''); state.access = a; }
    waving = 0;
    if (was === 'closed' && a !== 'closed') { S.hop.v += 1.6; wave(2.6); }
  }
  // A greeting, not a task: it needs no access, and any task cuts it short.
  function wave(seconds = 3.2) {
    if (state.access === 'closed' || state.paused || state.task !== 'idle') return false;
    waving = seconds; oscP = 0;
    return true;
  }
  function setTask(t) {
    if (!hasAccess()) return false;
    waving = 0;
    Object.assign(state, { note: '', paused: false, task: t });
    if (t === 'done') S.hop.v += 7;
    return true;
  }
  // Say this line: the mouth, head and hands follow its words.
  function speak(text) { speech = { ...speechPlan(text, random), t: 0, next: 0, clause: -1 }; talking = 1; }
  // Someone is speaking to it: it faces them, leans in and nods now and then.
  function hear(on) { if (on && !hearing) nodAt = clock + 0.8 + random(); hearing = on; }
  // Moods that need no access: company, not work on something it was shown.
  function act(t) {
    if (state.access === 'closed' || !POSES[t]) return false;
    if (t === 'done' && state.task !== 'done') S.hop.v += 7;
    waving = 0; Object.assign(state, { paused: false, task: t });
    return true;
  }
  // One of the HABITS. Returns how long it lasts, or 0 if there is no such thing.
  function play(name) { if (!HABITS[name] || state.access === 'closed') return 0; if (calm) return HABITS[name][0]; waving = 0; hearing = false; habit = { name, t: 0, long: HABITS[name][0], add: HABITS[name][1] }; lastHabit = name; return habit.long; }
  // Hands fling something away; or it has just landed on its seat; or something small and nice happened.
  function toss() { if (calm) return; for (const e of ['L', 'R']) { S['reach' + e].v += 330; S['elbow' + e].v += 160; } S.headX.v -= 90; S.hop.v += 1.1; }
  function land(k = 1) { if (calm) return; S.hop.v -= 4.4 * k; S.headX.v += 60 * k; blink = 1; }
  function bounce(k = 1) { if (!calm) { S.hop.v += 1.3 * k; S.headZ.v += (random() - 0.5) * 60 * k; } }
  // Stroking the fur: it sways after your hand, and giggles if you keep at it.
  function stroke(dx, dy) { S.rockZ.v -= clamp(dx, -30, 30) * 0.9; S.rockX.v += clamp(dy, -30, 30) * 0.5; tapped += (Math.abs(dx) + Math.abs(dy)) * 0.004; if (tapped > 1.6 && habit?.name !== 'giggle') { tapped = 0; play('giggle'); return true; } return false; }
  function setPaused(p) {
    if (!hasAccess() || state.task === 'idle' || state.task === 'done') return false;
    state.paused = p; state.note = '';
    return true;
  }
  function remember(label, color) {
    if (!hasAccess() || state.memories.length >= MAX_MEMORIES) return null;
    const used = new Set(state.memories.map(m => m.socket)), socket = sockets.findIndex((_, i) => !used.has(i)), s = sockets[socket];
    const b = mesh('Memory_' + (socket + 1), beadGeo, new THREE.MeshPhysicalMaterial({ name: 'Memory: ' + label, color, roughness: 0.4, clearcoat: 0.5 }), beads);
    b.castShadow = true;
    const m = { id: nextId++, label, color, socket }, spring = (from, to, k, c) => Object.assign(new Spring(from, k, c), { t: to });
    b.userData = { x: spring(0, s.x, 60, 10), y: spring(1.6, s.y, 90, 10), z: spring(1.15, s.z, 60, 10), s: spring(0, 1, 130, 13), id: m.id, leaving: false };
    state.memories.push(m);
    return m;
  }
  function forget(id) {
    const i = state.memories.findIndex(m => m.id === id);
    if (i < 0) return null;
    const [m] = state.memories.splice(i, 1), u = beads.children.find(o => o.userData.id === id)?.userData;
    if (u) { u.leaving = true; u.y.t = u.y.x + 1; Object.assign(u.s, { t: 0, k: 26, c: 9 }); }
    return m;
  }
  function poke(dx = 0, dz = 1) { S.rockZ.v -= dx * 42; S.rockX.v -= dz * 30; S.hop.v -= 0.9; if (state.access !== 'closed') blink = 1; }

  /* ----- motion ----- */
  function pose() {
    const p = POSES[waving > 0 ? 'wave' : state.access === 'closed' ? 'closed' : state.task === 'idle' ? (state.access === 'borrowed' ? 'idle' : 'ready') : state.task];
    if (state.paused) { S.open.t = 0.62; return 0; }   // hold the pose where it was caught, and let the swinging coast to a stop
    for (const k in REST) if (k !== 'osc') S[k].t = p[k];
    const on = state.access !== 'closed';
    S.lookX.t = on ? look.x : 0; S.lookY.t = on ? look.y : 0;
    const free = !(waving > 0) && ['idle', 'listen', 'unsure', 'think'].includes(state.task), c = speech && speech.clauses[speech.clause];
    if (on && free && !hearing && !speech) { S.lean.t += Math.sin(clock * 0.31) * 1.1 + Math.sin(clock * 0.53 + 2) * 0.6; S.headZ.t += Math.sin(clock * 0.37 + 1) * 1.6; if (glance > 0) { S.gazeX.t += glanceX * 0.05; S.headY.t += glanceX * 9; } }   // nobody sits perfectly still
    if (hearing && free) { S.headZ.t += 5; S.hipsX.t += 4; }
    if (habit && !hearing) { const u = habit.t / habit.long, e = smooth(0, 0.16, u) * (1 - smooth(0.82, 1, u)), a = habit.add(u, e); for (const k in a) S[k].t += a[k]; }
    if (c && !calm) { if (free) { const G = GESTURES[c.gesture]; for (const k in G) S[k].t = k === 'headZ' || k === 'lean' || k === 'headX' ? S[k].t + G[k] : G[k]; } S.headZ.t += c.tilt * 0.7; S.hipsX.t += 2; if (away > 0) { S.gazeX.t += 0.045 * Math.sign(c.tilt); S.gazeY.t += 0.03; S.headY.t += 7 * Math.sign(c.tilt); } }
    return p.osc;
  }
  function update(dt) {
    dt = Math.min(dt, 0.1);
    if (state.access === 'borrowed' && !hasAccess()) endLease('expired');   // checked against the clock, as timers are throttled in background tabs
    const osc = calm ? 0 : pose(), left = secondsLeft(), n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    if (calm) pose();
    pegSprings.forEach((s, i) => { s.t = i < left ? 1 : 0; });
    for (let i = 0; i < n; i++) {
      S.swayX.t = clamp(-(S.rockZ.v + S.headZ.v) * -0.004, -1, 1); S.swayZ.t = clamp(-(S.rockX.v + S.headX.v) * 0.004, -1, 1);
      for (const k in S) S[k].step(h, calm);
      for (const s of pegSprings) s.step(h, calm);
      for (const b of beads.children) for (const k of ['x', 'y', 'z', 's']) b.userData[k].step(h, calm);
      oscV += (osc - oscV) * (1 - Math.exp(-5 * h)); oscP += oscV * h;
    }
    if (!state.paused) clock += dt; tapped = Math.max(0, tapped - dt * 0.5);
    if (habit) { habit.t += dt; if (habit.t >= habit.long || hearing) habit = null; }
    const idle = !calm && !habit && !speech && !hearing && !(waving > 0) && ['idle', 'ready'].includes(state.task) && state.access !== 'closed'; if (!idle || !S.sit.t) habitAt = Math.max(habitAt, clock + 4); else if (clock > habitAt) { const pool = IDLE.filter(n => n !== lastHabit); play(pool[Math.floor(random() * pool.length)]); habitAt = clock + 9 + random() * 8; }
    /* the line being spoken */
    let gape = 0, wide = 1; glance = Math.max(0, glance - dt); away = Math.max(0, away - dt); if (clock > glanceAt) { glanceAt = clock + 6 + random() * 7; glance = 0.9 + random(); glanceX = random() < 0.5 ? -1 : 1; }
    if (speech) {
      const s = speech; s.t += dt; if (s.t > s.long + 0.3) { s.t = Math.max(0, s.long - 1.2); s.next = Math.max(0, s.beats.findIndex(b => b.at >= s.t)); }   // the voice is slower than expected: keep going gently
      const c = s.clauses.findIndex(q => s.t >= q.at && s.t < q.to); if (c >= 0 && c !== s.clause) { s.clause = c; if (s.clauses[c].away) away = 0.55; else if (c > 0 && s.clauses[c - 1].end) blink = 1; }
      while (s.next < s.beats.length && s.beats[s.next].at <= s.t) { const b = s.beats[s.next++]; if (b.stress && !calm) { S.headX.v += 34; const g = s.clauses[s.clause]?.gesture; if (state.task === 'idle' && g && g !== 'rest') for (const e of ['L', 'R']) if (GESTURES[g]['reach' + e]) { S['elbow' + e].v += 95; S['reach' + e].v += 40; } } }
      const b = s.beats[s.next - 1]; if (b) { const u = (s.t - b.at) / b.long; if (u < 1.15) { gape = b.open * (b.shut && u < 0.22 ? 0 : Math.sin(Math.PI * clamp(u * 0.92 + 0.1, 0, 1)) ** 0.7); wide = b.wide; } }
    } else if (talking) gape = 0.2 + 0.4 * Math.abs(Math.sin(clock * 9.1) * Math.sin(clock * 5.3 + 1));
    if (hearing && !calm && clock > nodAt) { nodAt = clock + 1.5 + random() * 1.8; S.headX.v += 75; }
    if (state.access === 'closed') gape = 0; mouthOpen += (gape - mouthOpen) * (1 - Math.exp(-dt * 26)); mouthWide += (wide - mouthWide) * (1 - Math.exp(-dt * 18)); const chat = mouthOpen > 0.02 ? mouthOpen * (calm ? 0.4 : 0.78) : 0;
    waving = Math.max(0, waving - dt);
    const asleep = state.access === 'closed', swing = calm ? 0 : Math.sin(oscP), v = k => S[k].x;
    const breath = calm ? 0 : Math.sin(clock * (asleep ? 1.3 : 2)) * (asleep ? 0.012 : 0.007);

    // It stands on the floor: a hop leaves it, a landing squashes it.
    const hop = calm ? 0 : v('hop'), squash = Math.min(0, hop) * 0.35 - v('crouch') + breath;
    rig.position.y = Math.max(0, hop); contactMat.opacity = seatMat.opacity = 1 / (1 + 3 * rig.position.y);
    rig.scale.set(1 - squash * 0.45, 1 + squash, 1 - squash * 0.45);
    rig.rotation.set(v('rockX') * RAD, 0, (v('rockZ') + swing * v('oscBody')) * RAD);
    bone.hips.rotation.x = v('hipsX') * RAD * 0.5; bone.hips.rotation.z = v('lean') * RAD * 0.5; bone.chest.rotation.x = v('hipsX') * RAD * 0.5;
    bone.chest.rotation.z = (swing * v('oscBody') * 0.6 + v('lean')) * RAD;
    bone.head.rotation.set((v('headX') + v('lookY') * 9) * RAD, (v('headY') + v('lookX') * 17 + swing * v('oscHead')) * RAD, (v('headZ') + S.rockZ.x * 0.25) * RAD);
    const flop = S.rockZ.x * 0.6, trail = calm ? 0 : Math.sin(oscP - 0.7);   // forearms swing a beat behind the shoulders
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const A = S['arm' + side], up = A.x + swing * s * v('oscArms') + s * flop + Math.max(0, hop) * 14, reach = v('reach' + side) + swing * s * v('oscReach');
      const bend = v('elbow' + side) + trail * v('oscElbow') - (calm ? 0 : clamp(A.v * 0.05, -22, 22)), raise = smooth(15, 110, Math.max(up, reach));
      uniforms.uRaise.value[side === 'L' ? 'x' : 'y'] = smooth(8, 45, Math.max(up, reach));
      const twist = s * v('twist' + side) * RAD;   // turns the palm forward, which brings the thumb to the head's side
      bone['arm' + side].rotation.set(-reach * RAD, twist * 55, s * (up * RAD + HANG));
      bone['arm' + side].scale.set(lerp(1, 1.14, raise), lerp(1, 0.8, raise), lerp(1, 1.14, raise));   // a raised arm gets short and chubby
      bone['fore' + side].rotation.set(0, twist * 65, s * bend * RAD);
      // Seated like a plush toy: legs straight out along the counter and a little past its edge, toes up, one foot tapping now and then.
      const sat = v('sit'), L = bone['leg' + side], tap = calm ? 0 : Math.max(0, Math.sin(clock * 1.7 + s * 1.1)) ** 3 * 7;
      L.position.set(BONES['leg' + side][0] - s * 0.02 * sat, BONES['leg' + side][1] - BONES.hips[1] + 0.40 * sat, 0.10 * sat); L.scale.set(1 - 0.08 * sat, 1 + 0.42 * sat, 1 - 0.08 * sat);
      L.rotation.set(-rig.rotation.x * 0.7 - sat * (86 + tap) * RAD, 0, -rig.rotation.z * 0.7 * (1 - sat) + s * Math.max(0, hop) * 0.25 + s * 0.17 * sat);
    }

    // Eyes and mouth slide over the face instead of turning, like the drawing.
    if (!calm && !asleep && !state.paused && clock > blinkAt) { blink = 1; blinkAt = clock + (random() < 0.15 ? 0.28 : 2.4 + random() * 3.2); }
    blink = Math.max(0, blink - dt / 0.17);
    const open = clamp(v('open') * (1 - Math.sin(Math.min(1, blink) * Math.PI)), 0, 1.1), gx = v('gazeX') + v('lookX') * 0.06 + swing * v('oscGaze'), gy = v('gazeY') - v('lookY') * 0.045, joy = v('joy');
    for (const e of eyes) {
      const x = e.s * EYE.x + gx, y = EYE.y + gy, ball = open > 0.16;
      e.o.position.set(x, y, faceZ(x, y) + 0.012);
      e.o.rotation.y = Math.atan2(x, 1.9);
      e.ball.scale.set(ball ? 1 : 0.001, ball ? open : 0.001, ball ? 0.62 : 0.001);
      e.arc.scale.set(ball ? 0.001 : 1, ball ? 0.001 : lerp(-0.6, 1.1, clamp(joy, 0, 1)), ball ? 0.001 : 1);
      e.arc.position.y = joy > 0.5 ? -0.01 : -0.03;
    }
    const w = Math.max(0.03, v('mouthW') * mix1(1, mouthWide * 0.86, clamp(mouthOpen * 1.6, 0, 1))), c = v('mouthC'), mx = gx * 0.55, my = MOUTH_Y + gy * 0.5, laugh = clamp(Math.max(v('laugh'), chat), 0, 1.1), key = [w, c, mx, my, laugh].map(q => q.toFixed(4)).join();
    if (key !== mouthKey) { mouthKey = key; writeTube(mouth.geometry, w, u => my + c * (u * u - 0.62), 0.0135, (x, y) => faceZ(x + mx, y) + 0.004); mouth.position.x = laughing.position.x = mx; writeLaugh(laughing.geometry, w * 0.97, u => my + c * (u * u - 0.62) + 0.03 * laugh, 0.17 * laugh, (x, y) => faceZ(x + mx, y)); laughing.visible = laugh > 0.03; mouth.position.y = 0.03 * laugh; }

    pegs.children.forEach((p, i) => { const s = Math.max(0.001, pegSprings[i].x); p.scale.setScalar(s); p.position.y = 0.085 * s; });
    for (const b of [...beads.children]) {
      const u = b.userData, s = Math.max(0.001, u.s.x);
      b.position.set(u.x.x, u.leaving ? u.y.x : Math.max(0.12 * s, u.y.x), u.z.x); b.scale.setScalar(s);
      if (u.leaving && u.s.x < 0.03) { beads.remove(b); b.material.dispose(); }
    }
    uniforms.uSway.value.set(v('swayX'), 0, v('swayZ'));
  }

  update(0);
  return {
    get waving() { return waving > 0; },
    group, rig, bone, skin, fur, face, eyes, mouth, pegs, beads, state, springs: S,
    get habit() { return habit?.name ?? null; }, play, toss, land, bounce, stroke,
    setAccess, setTask, setPaused, act, speak, hear, // `edge`: on the edge of a counter, whose front takes some of the shade. Otherwise in the middle of something, like a sofa.
    sit(on, edge = true) { S.sit.t = on ? 1 : 0; contact.visible = !on; seated.visible = on; for (const o of seated.children) if (o.userData.edge) o.visible = edge; }, talk(on) { talking = on ? 1 : 0; if (!on) speech = null; }, wave, remember, forget, poke, update, hasAccess, secondsLeft,
    lookAt(nx, ny) { look.x = clamp(nx, -1, 1); look.y = clamp(ny, -1, 1); },
    setFur(on) { fur.visible = on; skinMat.color.set(on ? FURRED.root : FURRED.smooth); },
    setShells(n) { uniforms.uShells.value = furGeo.instanceCount = Math.min(shells, n); },
    settle(seconds = 4) { for (let i = 0; i < seconds * 60; i++) update(1 / 60); },
  };
}
