// Turns what the phone sees into a small 3D plan of the room, while you look. No graphics in here.
//
// If the device has a depth sensor, `cam.depth(x, y)` gives metres straight ahead at a point in the picture, and `cam.at` where the
// device stands; both are then used as they are. A phone's web browser usually offers neither, so distance comes from things whose size is known: a cooker is about 76 cm wide, a counter
// is about 92 cm high, and the phone is held about 145 cm above the floor. Direction comes from the phone's motion sensor.
// When something already on the plan is seen again from elsewhere, that shows how far you have walked.
// Metres. x right, y up, and you start at (0, 0) facing -z.
import { turn, rayOf } from './eyes.js';

export const EYE = 1.45, TOP = 0.92;
const { PI, tan, atan2, hypot, max, min, abs, round, cos, sin, exp, log } = Math;
// kind: size [w, h, d], base height, and how it behaves. wide: its width is measured. wall: it stands against a wall. top: things can stand on it.
export const KINDS = {
  fridge: { size: [0.91, 1.77, 0.76], base: 0, wall: 1 }, stove: { size: [0.76, 1.1, 0.69], base: 0, wall: 1 }, dishwasher: { size: [0.6, 0.88, 0.62], base: 0, wall: 1 },
  counter: { size: [1.6, TOP, 0.64], base: 0, wall: 1, wide: 1, top: 1 }, island: { size: [1.6, TOP, 0.8], base: 0, wide: 1, top: 1 }, table: { size: [1.4, 0.75, 0.85], base: 0, wide: 1, top: 1 },
  upper_cabinet: { size: [1.2, 0.9, 0.33], base: 1.45, wall: 1, wide: 1 }, shelves: { size: [1.2, 2.0, 0.4], base: 0, wall: 1, wide: 1 }, microwave: { size: [0.74, 0.42, 0.41], base: 1.44, wall: 1 },
  sink: { size: [0.78, 0.3, 0.45], base: TOP, wall: 1 }, chair: { size: [0.46, 0.88, 0.48], base: 0 }, sofa: { size: [1.9, 0.85, 0.9], base: 0, wide: 1 }, window: { size: [1.0, 1.1, 0.05], base: 1.05, wall: 1, wide: 1 }, door: { size: [0.83, 2.05, 0.06], base: 0, wall: 1 },
};
const STANDS = ['fridge', 'stove', 'dishwasher', 'shelves', 'door'];
export const SMALL = { toaster: 0.2, kettle: 0.24, coffee_maker: 0.32, pot: 0.15, pan: 0.12, slow_cooker: 0.26, blender: 0.36, plant: 0.28, bin: 0.62 };
const clamp = (x, a, b) => min(b, max(a, x)), num = v => Number.isFinite(+v) && v !== null && v !== '', deg = 180 / PI;
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;

export class Mapper {
  constructor() { this.clear(); }
  clear() { Object.assign(this, { fixtures: [], small: [], food: new Map(), user: { x: 0, z: 0 }, yaw0: null, axis: null, next: 1, frames: 0, eye: EYE, floor: 0, round: 0, walls: [] }); }
  get empty() { return !this.fixtures.length; }

  // The way a point in the picture lies, in the plan's own directions.
  dir(x, y, { q, w, h, f }) {
    const d = rayOf(x, y, w, h, f), v = q ? turn(q, d) : d; if (this.yaw0 === null) { const c = q ? turn(q, [0, 0, -1]) : [0, 0, -1]; this.yaw0 = atan2(c[0], -c[2]); }
    const a = this.yaw0, C = cos(a), S = sin(a); return [v[0] * C + v[2] * S, v[1], -v[0] * S + v[2] * C];
  }
  // A direction from the phone, in the plan's own directions.
  aim(q, v) { const d = turn(q, v), a = this.yaw0 ?? 0, C = cos(a), S = sin(a); return [d[0] * C + d[2] * S, d[1], -d[0] * S + d[2] * C]; }
  heading(q) { if (!q || this.yaw0 === null) return 0; const c = turn(q, [0, 0, -1]); return atan2(c[0], -c[2]) - this.yaw0; }

  // One picture's worth: boxes are [left, top, right, bottom], 0 to 1.
  see(list, cam) {
    this.frames++; this.eye = cam.eye ?? EYE; if (cam.at) this.user = { x: cam.at.x, z: cam.at.z }; const seen = [];
    for (const f of list || []) { const K = KINDS[f?.type], b = f?.box; if (!K || !Array.isArray(b) || b.length !== 4 || !b.every(num)) continue; const [x0, y0, x1, y1] = b.map(v => clamp(+v, 0, 1)); if (x1 - x0 < 0.03 || y1 - y0 < 0.02) continue; seen.push(this.measure(f.type, K, x0, y0, x1, y1, cam)); }
    if (this.axis === null && seen.length) this.axis = atan2(...((d => [d[0], -d[2]])(this.dir(0.5, 0.5, cam))));
    /* have you moved? Things seen before say where you are now */
    const used = new Set(), pairs = [];
    for (const s of seen.sort((a, b) => b.trust - a.trust)) { const m = this.match(s, used); if (m) { used.add(m.id); pairs.push([s, m]); } }
    const firm = pairs.filter(([s, m]) => s.trust > 0.5 && !KINDS[s.type].wide && m.n > 0);
    if (firm.length && !cam.at) { const dx = mean(firm.map(([s, m]) => m.fx - (this.user.x + s.dx * s.D))), dz = mean(firm.map(([s, m]) => m.fz - (this.user.z + s.dz * s.D))), k = min(1, 0.9 / max(0.9, hypot(dx, dz))) * 0.6; this.user.x += dx * k; this.user.z += dz * k; }
    for (const [s, m] of pairs) this.merge(m, s);
    for (const s of seen) if (!pairs.some(p => p[0] === s)) this.add(s);
    if (seen.length) this.tidy();
    return seen.length;
  }
  measure(type, K, x0, y0, x1, y1, cam) {
    const yc = (y0 + y1) / 2, xc = (x0 + x1) / 2, L = this.dir(x0, yc, cam), R = this.dir(x1, yc, cam), T = this.dir(xc, y0, cam), B = this.dir(xc, y1, cam), C = this.dir(xc, yc, cam);
    const flat = v => hypot(v[0], v[2]), rise = v => v[1] / flat(v); let th = atan2(R[0], -R[2]) - atan2(L[0], -L[2]); if (th < 0) th += 2 * PI; if (th > PI) th = 0.1;
    const cutX = x0 < 0.02 || x1 > 0.98, cutT = y0 < 0.02, cutB = y1 > 0.98, [w, h] = K.size, ds = [];
    if (!K.wide && !cutX) ds.push([w / 2 / tan(th / 2), 1]);
    if (!cutT && !cutB && type !== 'sink' && type !== 'upper_cabinet' && type !== 'window' && type !== 'table') ds.push([h / max(0.02, rise(T) - rise(B)), type === 'counter' || type === 'island' ? 0.6 : 1]);
    if (K.base === 0 && !cutB && rise(B) < -0.12) ds.push([this.eye / -rise(B), 1.2]);
    if (K.top && !cutT && rise(T) < -0.1) ds.push([(this.eye - h) / -rise(T), 0.7]);
    if (K.base > 1 && !cutB && rise(B) > 0.03) ds.push([(K.base - this.eye + 0.06) / rise(B), 0.3]);
    const real = this.reach(cam, xc, yc, (x1 - x0) * 0.25, (y1 - y0) * 0.25); if (real) { const D = real * flat(C); return { type, D, trust: 1.6, dx: C[0] / flat(C), dz: C[2] / flat(C), width: K.wide ? clamp(2 * D * tan(min(1.2, th / 2)), 0.4, 4.5) : w, cutX }; }
    const W = ds.reduce((s, d) => s + d[1], 0), D = clamp(W ? exp(ds.reduce((s, [d, k]) => s + log(clamp(d, 0.4, 8)) * k, 0) / W) : 2.0, 0.6, 6), f = flat(C);
    return { type, D, trust: max(0.15, min(1, W / 1.6)), dx: C[0] / f, dz: C[2] / f, width: K.wide ? clamp(2 * D * tan(min(1.2, th / 2)), 0.4, 4.5) : w, cutX };
  }
  // Metres along the line of sight, from the depth sensor: the middle value of nine readings, so a gap or a glint does not matter.
  reach(cam, x, y, sx = 0.01, sy = 0.01) {
    if (typeof cam.depth !== 'function') return null; const a = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const px = clamp(x + i * sx, 0, 1), py = clamp(y + j * sy, 0, 1), d = cam.depth(px, py); if (d > 0.15 && d < 12) a.push(d); }
    if (a.length < 3) return null; a.sort((p, q) => p - q); return a[a.length >> 1] / -rayOf(x, y, cam.w, cam.h, cam.f)[2];
  }
  faceOf(dx, dz) {   // walls meet at right angles: snap to the nearest of four directions, facing you
    const toward = atan2(dx, -dz), a = this.axis ?? 0; return a + round((toward - a) / (PI / 2)) * PI / 2;
  }
  match(s, used) {
    const X = this.user.x + s.dx * s.D, Z = this.user.z + s.dz * s.D; let best = null, score = 1;
    for (const m of this.fixtures) { if (m.type !== s.type || used.has(m.id)) continue; const reach = 1.1 + (KINDS[s.type].wide ? (m.w + s.width) / 2 : 0.2), mx = m.fx - this.user.x, mz = m.fz - this.user.z, turnBy = abs(((atan2(mx, -mz) - atan2(s.dx, -s.dz) + 3 * PI) % (2 * PI)) - PI), d = hypot(m.fx - X, m.fz - Z) / reach; const v = min(d, turnBy < 0.22 ? 0.7 : 9); if (v < score) { score = v; best = m; } }
    return best;
  }
  add(s) {
    if (this.fixtures.length > 40) return; const K = KINDS[s.type], face = this.faceOf(s.dx, s.dz), m = { id: this.next++, type: s.type, fx: this.user.x + s.dx * s.D, fz: this.user.z + s.dz * s.D, w: s.width, h: K.size[1], d: K.size[2], base: K.base, face, n: s.trust };
    this.fixtures.push(m);
  }
  merge(m, s) {
    const X = this.user.x + s.dx * s.D, Z = this.user.z + s.dz * s.D, k = s.trust / (m.n + s.trust + 0.01), K = KINDS[m.type];
    if (K.wide) {   // more of a counter came into view: join the two stretches along its length
      const t = [cos(m.face), sin(m.face)], a = (X - m.fx) * t[0] + (Z - m.fz) * t[1], lo = min(-m.w / 2, a - s.width / 2), hi = max(m.w / 2, a + s.width / 2), grow = clamp(hi - lo, 0.4, 5), nrm = [-sin(m.face), cos(m.face)], off = ((X - m.fx) * nrm[0] + (Z - m.fz) * nrm[1]) * k;
      const mid = grow < hi - lo - 0.01 ? 0 : (lo + hi) / 2; m.fx += t[0] * mid + nrm[0] * off; m.fz += t[1] * mid + nrm[1] * off; m.w = max(m.w, grow * 0.98);
    } else { m.fx += (X - m.fx) * k; m.fz += (Z - m.fz) * k; }
    m.n = min(6, m.n + s.trust);
  }
  // Kitchens are built in straight runs: line things up along their wall and stop them overlapping.
  tidy() {
    const walls = [];
    for (const m of this.fixtures) if (KINDS[m.type].wall) { const nx = -sin(m.face), nz = cos(m.face), back = m.fx * nx + m.fz * nz - m.d; let w = walls.find(q => abs(((q.face - m.face + 5 * PI) % (2 * PI)) - PI) < 0.1 && abs(q.back - back) < 0.75); if (!w) walls.push(w = { face: m.face, back, n: 0, list: [] }); w.back = (w.back * w.n + back * m.n) / (w.n + m.n || 1); w.n += m.n; w.list.push(m); }
    const measured = this.walls.filter(w => w.h); this.walls = measured.length ? measured : [];
    for (const w of walls) {
      const nx = -sin(w.face), nz = cos(w.face), tx = cos(w.face), tz = sin(w.face), at = m => m.fx * tx + m.fz * tz, put = (m, a) => { if (m.nid) return; m.fx = nx * (w.back + m.d) + tx * a; m.fz = nz * (w.back + m.d) + tz * a; };
      const items = w.list.map(m => [m, at(m)]), row = items.filter(([m]) => STANDS.includes(m.type)).sort((a, b) => a[1] - b[1]);
      for (let pass = 0; pass < 4; pass++) for (let i = 1; i < row.length; i++) { const over = (row[i - 1][0].w + row[i][0].w) / 2 + 0.01 - (row[i][1] - row[i - 1][1]); if (over > 0) { const a = row[i - 1][0].n, b = row[i][0].n, s = a + b || 1; row[i - 1][1] -= over * b / s; row[i][1] += over * a / s; } }
      const stove = row.find(([m]) => m.type === 'stove'); for (const it of items) if (it[0].type === 'microwave' && stove && abs(it[1] - stove[1]) < 0.6) it[1] = stove[1];
      items.forEach(([m, a]) => put(m, a)); const lo = min(...items.map(([m, a]) => a - m.w / 2)), hi = max(...items.map(([m, a]) => a + m.w / 2)); if (!measured.length) this.walls.push({ face: w.face, back: w.back, lo, hi });
    }
    for (const f of [...this.food.values(), ...this.small]) this.settle(f);
  }
  /* ----- a room measured by the phone itself (Apple's RoomPlan, from the LiDAR sensor) -----
     Every part comes as a box: id, kind, its centre c, the directions x and z of its width and depth, and its size [w, h, d]. */
  newRound() { this.round++; this.yaw0 = 0; this.axis = null; }
  // Something level has been measured, not guessed from a picture.
  get known() { return this.fixtures.some(m => m.nid && KINDS[m.type].top) || this.walls.some(w => w.h); }
  // Without a depth sensor a counter can be on the plan twice: guessed from a picture, and then measured. The measured one stays.
  tellApart() { const real = this.fixtures.filter(m => m.nid && KINDS[m.type].top); if (!real.length) return; this.fixtures = this.fixtures.filter(m => m.nid || !KINDS[m.type].top || !real.some(r => { const c = this.middle(m); return this.inside(r, c.x, c.z, 0.5); })); for (const f of [...this.food.values(), ...this.small]) if (!this.fixtures.some(m => m.id === f.on)) this.settle(f); }
  fromRoom({ floor, parts, walls }, you) {
    this.floor = floor; this.eye = you.pos[1] - floor; this.user = { x: you.pos[0], z: you.pos[2] }; const flat = ([a, , b]) => { const l = hypot(a, b) || 1; return [a / l, b / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1], faceTo = n => atan2(-n[0], n[1]);
    const all = [...parts.map(p => p.c), you.pos], mid = [mean(all.map(c => c[0])), mean(all.map(c => c[2]))];
    const W = walls.map(w => { let n = flat(w.z); const c = [w.c[0], w.c[2]]; if (dot(n, [mid[0] - c[0], mid[1] - c[1]]) < 0) n = [-n[0], -n[1]]; const face = faceTo(n), t = [cos(face), sin(face)], a = dot(c, t); return { n, face, back: dot(c, n), lo: a - w.s[0] / 2, hi: a + w.s[0] / 2, h: w.s[1] }; });
    this.walls = W.map(({ n, ...w }) => w); if (W.length) this.axis = W[0].face; const seen = new Set(), added = [];
    for (const p of parts) {
      const c = [p.c[0], p.c[2]], [w, h, d] = p.s, base = p.c[1] - h / 2 - floor; let n = flat(p.z), near = null;
      for (const q of W) { const along = abs(dot(n, q.n)), gap = dot(c, q.n) - q.back; if (along > 0.9 && gap > -0.3 && gap < d / 2 + 0.45 && (!near || gap < near.gap)) near = { gap, n: q.n }; }
      const front = near ? near.n : [this.user.x - c[0], this.user.z - c[1]]; if (dot(n, front) < 0) n = [-n[0], -n[1]];
      let type = { refrigerator: 'fridge', stove: 'stove', oven: 'stove', dishwasher: 'dishwasher', washerDryer: 'dishwasher', sink: 'sink', table: 'table', chair: 'chair', sofa: 'sofa', door: 'door', window: 'window' }[p.kind];
      if (p.kind === 'storage') type = base > 1.0 ? 'upper_cabinet' : base + h > 1.45 ? 'shelves' : near ? 'counter' : 'island'; if (!type) continue;
      const low = ['door', 'counter', 'island', 'shelves', 'fridge', 'stove', 'dishwasher', 'table', 'chair', 'sofa'].includes(type), box = { type, face: faceTo(n), w, d, fx: c[0] + n[0] * d / 2, fz: c[1] + n[1] * d / 2, base: low ? 0 : type === 'sink' ? base + h : base, h: type === 'sink' ? 0.3 : low ? base + h : h, n: 6, nid: p.id, round: this.round };
      let m = this.fixtures.find(f => f.nid === p.id) || this.fixtures.find(f => f.type === type && f.round !== this.round && !seen.has(f.nid) && hypot(f.fx - box.fx, f.fz - box.fz) < 0.8);
      if (m) Object.assign(m, box); else { m = { id: this.next++, ...box }; this.fixtures.push(m); added.push(m); } seen.add(p.id);
    }
    this.fixtures = this.fixtures.filter(f => f.round !== this.round || !f.nid || seen.has(f.nid)); for (const f of [...this.food.values(), ...this.small]) this.settle(f); return added;
  }
  middle(m) { const nx = -sin(m.face), nz = cos(m.face); return { x: m.fx - nx * m.d / 2, z: m.fz - nz * m.d / 2 }; }
  // The parts of a counter that are really counter: a cooker or fridge standing in the run takes its place.
  stretches(m) {
    let out = [[-m.w / 2, m.w / 2]]; if (m.type !== 'counter') return out; const tx = cos(m.face), tz = sin(m.face), nx = -sin(m.face), nz = cos(m.face);
    for (const o of this.fixtures) { if (!STANDS.includes(o.type)) continue; const dx = o.fx - m.fx, dz = o.fz - m.fz; if (abs(((o.face - m.face + 5 * PI) % (2 * PI)) - PI) > 0.1 || abs(dx * nx + dz * nz) > 0.5) continue; const a = dx * tx + dz * tz, l = a - o.w / 2, r = a + o.w / 2; out = out.flatMap(([p, q]) => (r <= p || l >= q ? [[p, q]] : [[p, l], [r, q]].filter(([u, v]) => v - u > 0.12))); }
    return out;
  }

  /* ----- things that stand on other things ----- */
  // A place the depth sensor measured, in the room's own coordinates.
  spotAt([x, y, z], cam) { const o = { x: cam.at.x, z: cam.at.z, y: cam.eye }; return { o, v: [x - o.x, y - this.floor - o.y, z - o.z], t: 1 }; }
  spot(x, y, cam) { return { o: { ...this.user, y: cam.eye ?? EYE }, v: this.dir(x, y, cam), t: this.reach(cam, x, y) }; }
  keepFood(id, ray) { const f = { id, ...ray, r: 0.06 }; this.food.set(id, f); this.settle(f); return f; }
  dropFood(id) { this.food.delete(id); }
  keepSmall(list, cam) { for (const s of list || []) { if (!(s?.type in SMALL) || !num(s.x) || !num(s.y)) continue; const ray = this.spot(clamp(+s.x, 0, 1), clamp(+s.y, 0, 1), cam), f = { id: `s${this.next++}`, type: s.type, ...ray, r: 0.13 }; this.settle(f); const old = this.small.find(q => q.type === s.type && (!f.on || !q.on || hypot(q.x - f.x, q.z - f.z) < 0.9)); if (old) Object.assign(old, { o: f.o, v: f.v, t: f.t }), this.settle(old); else if (this.small.length < 14) this.small.push(f); } }
  // Follow the line of sight to the surface it meets, or comes closest to.
  settle(f) { if (f.fixed) return;
    const { o, v } = f; let best = null; const P = f.t ? [o.x + v[0] * f.t, o.y + v[1] * f.t, o.z + v[2] * f.t] : null;
    for (const m of this.fixtures) {
      const K = KINDS[m.type], c = this.middle(m), tx = cos(m.face), tz = sin(m.face), nx = -sin(m.face), nz = cos(m.face), local = (X, Z) => [(X - c.x) * tx + (Z - c.z) * tz, (X - c.x) * nx + (Z - c.z) * nz];
      const consider = (a, b, y, miss) => { if (best && miss >= best.miss) return; best = { miss, on: m.id, x: c.x + tx * a + nx * b, z: c.z + tz * a + nz * b, y }; };
      if (K.top && f.type !== 'bin') { const t = f.t || (v[1] < -0.02 ? (m.h - o.y) / v[1] : 3 / hypot(v[0], v[2])), [a, b] = local(o.x + v[0] * t, o.z + v[2] * t); for (const [l, r] of this.stretches(m)) { if (r - l < f.r * 2) continue; const A = clamp(a, l + f.r, r - f.r), B = clamp(b, -m.d / 2 + f.r, m.d / 2 - f.r); consider(A, B, m.h, hypot(a - A, b - B, P ? max(0, abs(P[1] - 0.08 - m.h) - 0.08) : 0)); } }
      if (m.type === 'shelves') { const den = v[0] * nx + v[2] * nz; if (den > -0.05) continue; const t = ((c.x + nx * m.d / 2 - o.x) * nx + (c.z + nz * m.d / 2 - o.z) * nz) / den; if (t < 0) continue; const [a] = local(o.x + v[0] * t, o.z + v[2] * t), y = o.y + v[1] * t, A = clamp(a, -m.w / 2 + 0.08, m.w / 2 - 0.08), lv = SHELF.reduce((p, q) => (abs(q + 0.08 - y) < abs(p + 0.08 - y) ? q : p)); consider(A, 0.02, lv, hypot(a - A, max(0, y - 2.1, -y)) + 0.02); }
    }
    if (best && best.miss < 1.6) Object.assign(f, { on: best.on, x: best.x, y: best.y, z: best.z }); else { const t = 1.6 / max(0.3, hypot(v[0], v[2])); Object.assign(f, { on: null, x: o.x + v[0] * t, y: max(0.02, o.y + v[1] * t), z: o.z + v[2] * t }); }
    this.apart(f);
  }
  apart(f) {   // two jars cannot share a spot
    const m = this.fixtures.find(q => q.id === f.on); if (!m) return; const c = this.middle(m), tx = cos(m.face), tz = sin(m.face);
    for (let k = 0; k < 6; k++) { const o = [...this.food.values(), ...this.small].find(q => q !== f && q.on === f.on && q.x !== undefined && abs(q.y - f.y) < 0.05 && hypot(q.x - f.x, q.z - f.z) < q.r + f.r); if (!o) return; const a = (f.x - c.x) * tx + (f.z - c.z) * tz, oa = (o.x - c.x) * tx + (o.z - c.z) * tz, step = (a >= oa ? 1 : -1) * (o.r + f.r + 0.01), to = clamp(oa + step, -m.w / 2 + f.r, m.w / 2 - f.r); f.x += tx * (to - a); f.z += tz * (to - a); }
  }
  // Somewhere for Muse to sit: the named thing, or a counter close to where you are looking.
  // Muse is 1.5 m tall and as deep as a big cushion. It sits with its back 60 cm in from the edge, so there must be counter under it and nothing above it.
  roomy(x, z, m) { return m.type === 'fridge' || (m.d >= 0.58 && !this.fixtures.some(q => q !== m && q.base > 1 && ['upper_cabinet', 'microwave', 'shelves'].includes(q.type) && this.inside(q, x, z, 0.27))); }
  inside(m, x, z, by = 0) { const c = this.middle(m), dx = x - c.x, dz = z - c.z; return abs(dx * cos(m.face) + dz * sin(m.face)) < m.w / 2 + by && abs(-dx * sin(m.face) + dz * cos(m.face)) < m.d / 2 + by; }
  // Is this floor taken by something? And is there something low above this seat?
  taken(x, z, by = 0.36) { return this.fixtures.some(m => m.base < 1.5 && this.inside(m, x, z, by)); }
  under(x, z) { return this.fixtures.some(m => m.base > 1 && this.inside(m, x, z, 0.2)); }
  // The free floor nearest to a place, on your side of it. `eye` is where you stand.
  free(x, z, eye) {
    const L0 = max(0.9, hypot(x - eye.x, z - eye.z)), a0 = atan2(x - eye.x, -(z - eye.z)); let best = null;
    for (let L = L0; L > 0.85; L -= 0.08) for (const off of [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5]) { const u = eye.x + sin(a0 + off) * L, v = eye.z - cos(a0 + off) * L, far = hypot(u - x, v - z); if ((!best || far < best.far) && !this.taken(u, v)) best = { x: u, z: v, far }; }
    return best || { x: eye.x + sin(a0), z: eye.z - cos(a0) };
  }
  // Where to stand instead: on the floor in front of you, clear of the furniture.
  stand(heading = 0) { for (let L = 2.1; L > 0.9; L -= 0.1) for (const off of [0, 0.25, -0.25, 0.5, -0.5]) { const x = this.user.x + sin(heading + off) * L, z = this.user.z - cos(heading + off) * L; if (!this.fixtures.some(m => m.base < 1.5 && this.inside(m, x, z, 0.34))) return { x, z }; } return { x: this.user.x + sin(heading) * 1.2, z: this.user.z - cos(heading) * 1.2 }; }
  // With `view`, there must also be that much open space in front, for looking at him from.
  seat(heading = 0, want = null, view = 0) {
    let best = null; const dir = [sin(heading), -cos(heading)];
    for (const m of this.fixtures) {
      const K = KINDS[m.type]; if (want ? m.type !== want : !K.top) continue; const c = this.middle(m);
      for (const face of ['island', 'table'].includes(m.type) ? [m.face, m.face + PI] : [m.face]) for (const [l, r] of this.stretches(m)) { const tx = cos(face), tz = sin(face), nx = -sin(face), nz = cos(face); if (r - l < 0.5 && !want) continue; for (let a = l + min(0.42, (r - l) / 2); a <= r - min(0.42, (r - l) / 2) + 0.01; a += 0.15) { const x = c.x + tx * a + nx * m.d / 2, z = c.z + tz * a + nz * m.d / 2, ux = x - this.user.x, uz = z - this.user.z, L = hypot(ux, uz) || 1; if (!this.roomy(x - nx * 0.3, z - nz * 0.3, m) || (view && [0.6, 1.2, 1.8, view].some(k => this.fixtures.some(q => q !== m && this.inside(q, x + nx * k, z + nz * k, 0.25))))) continue; const crowd = [...this.food.values(), ...this.small].filter(f => f.on === m.id && hypot(f.x - x, f.z - z) < 0.45).length, s = (ux * dir[0] + uz * dir[1]) / L - crowd * 0.5 - (m.type === 'table' ? 0.1 : 0) + (m.type === 'island' ? 0.2 : 0) - abs(L - 2.1) * 0.12 + (ux * -nx + uz * -nz) / L * 0.3; if (!best || s > best.s) best = { s, x, z, y: m.base + m.h, face, on: m.id }; } }
    }
    return best;
  }
  bounds() { let a = [this.user.x - 0.5, this.user.z - 0.5, this.user.x + 0.5, this.user.z + 0.5]; for (const m of this.fixtures) { const c = this.middle(m), ex = abs(cos(m.face)) * m.w / 2 + abs(sin(m.face)) * m.d / 2, ez = abs(sin(m.face)) * m.w / 2 + abs(cos(m.face)) * m.d / 2; a = [min(a[0], c.x - ex), min(a[1], c.z - ez), max(a[2], c.x + ex), max(a[3], c.z + ez)]; } for (const w of this.walls) if (w.h) for (const t of [w.lo, w.hi]) { const x = -sin(w.face) * w.back + cos(w.face) * t, z = cos(w.face) * w.back + sin(w.face) * t; a = [min(a[0], x), min(a[1], z), max(a[2], x), max(a[3], z)]; } return a; }
  // The plan as text, one line each, in the style of SceneScript.
  lines() { return this.fixtures.map(m => { const c = this.middle(m); return `make_bbox, id=${m.id}, class=${m.type}, position_x=${c.x.toFixed(2)}, position_y=${(-c.z).toFixed(2)}, position_z=${(m.base + m.h / 2).toFixed(2)}, angle_z=${round((((-m.face * deg) % 360) + 360) % 360)}, scale_x=${m.w.toFixed(2)}, scale_y=${m.d.toFixed(2)}, scale_z=${m.h.toFixed(2)}`; }); }
}
export const SHELF = [0.05, 0.5, 0.93, 1.34, 1.74];
