// From "these squares of the picture are floor, those are door" to a place in the room where he can stand or sit.
// For phones without a depth sensor. The labels come from floor/net.js. Only arithmetic in here, so it can be tested.
//
// The trick: the floor is flat and you hold the phone about 1.45 m above it. So every square of floor in the picture is at one known place.
const { sin, cos, abs, max, min, hypot, atan2, PI } = Math, RAD = PI / 180;
// Labels are ADE20K's. What counts as floor: floor, rug, road, grass, pavement, earth, field, sand, path, runway, dirt track.
export const FLOOR = new Set([4, 29, 7, 10, 12, 14, 30, 47, 53, 55, 92]);
// What he can sit on, and how high such things usually are: worktop, kitchen island, counter, table, desk, coffee table, bed, sofa, armchair, bench, ottoman.
export const SEATS = { 71: 0.92, 74: 0.92, 46: 0.92, 16: 0.75, 34: 0.74, 65: 0.43, 8: 0.55, 24: 0.45, 31: 0.45, 70: 0.45, 98: 0.42 };
// What stands up from the floor and stops him: wall, window, cabinet, door, curtain, bookcase and the like.
const UPRIGHT = new Set([1, 9, 11, 15, 19, 25, 28, 36, 43, 45, 49, 50, 51, 59, 60, 63, 64, 2, 26, 33]);

const label = (s, x, y) => (x < 0 || x >= 1 || y < 0 || y >= 1 ? -1 : s.labels[(y * s.h | 0) * s.w + (x * s.w | 0)]);

// seen: { w, h, labels }. cam: { dir(x, y): the way a point of the picture lies, in the room; at(d): where a direction falls in the picture, or null; heading }.
// eye: how high the phone is held. Gives { x, y, z, sit, face, sure } from where you stand, or null if there is no room for him in the picture.
export function findPlace(seen, cam, eye = 1.45) {
  let best = null; const kinds = [{ h: 0, on: FLOOR, sit: false, r: 0.33, tall: 1.5, near: 1.15 }, ...Object.entries(SEATS).map(([k, h]) => ({ h, on: new Set([+k]), sit: true, r: 0.24, tall: 1.27, near: 0.9 }))];
  for (const K of kinds) {
    if (K.h > eye - 0.15) continue; if (K.sit) { let n = 0; for (const l of seen.labels) if (K.on.has(l)) n++; if (n < seen.labels.length * 0.012) continue; }
    for (let a = -34; a <= 34; a += 2) for (let L = K.near; L <= 4.6; L += 0.08) {
      const x = sin(cam.heading + a * RAD) * L, z = -cos(cam.heading + a * RAD) * L, mid = cam.at([x, K.h - eye, z]); if (!mid || mid[0] < 0.06 || mid[0] > 0.94 || mid[1] > 0.97 || mid[1] < 0.02 || !K.on.has(label(seen, ...mid))) continue;
      let good = 1, all = 1; for (const [r, n] of [[K.r, 14], [K.r * 0.55, 7]]) for (let i = 0; i < n; i++) { const p = cam.at([x + cos(i / n * 2 * PI) * r, K.h - eye, z + sin(i / n * 2 * PI) * r]); if (!p) continue; const l = label(seen, ...p); if (l < 0) { all += 0.4; good += 0.2; } else { all++; if (K.on.has(l)) good++; } }
      const share = good / all; if (share < (K.sit ? 0.84 : 0.87)) continue;
      const top = cam.at([x, K.h + K.tall - eye, z]), cut = top ? max(0, 0.03 - top[1]) : 1, s = share * 0.8 + (K.sit ? 0.22 : 0) - abs(a) * 0.012 - abs(L - (K.sit ? 1.9 : 2.2)) * 0.15 - min(1, cut) * 0.5 - max(0, mid[1] - 0.9) * 2;
      if (!best || s > best.sure) best = { x, y: K.h, z, sit: K.sit, face: atan2(x, -z), sure: s };
    }
  }
  return best;
}

// Where the floor ends at something upright: a wall or a closed door, as { face, back, lo, hi, h } in the plan's own terms (mapper.js), or null.
export function findWall(seen, cam, eye = 1.45) {
  const P = []; for (let i = 0; i < 40; i++) {
    const x = 0.02 + 0.96 * i / 39; let y = seen.h - 1, run = 0; while (y >= 0 && !FLOOR.has(label(seen, x, (y + 0.5) / seen.h))) y--; for (; y >= 0 && FLOOR.has(label(seen, x, (y + 0.5) / seen.h)); y--) run++;
    if (run < 3 || y < 2 || !UPRIGHT.has(label(seen, x, (y - 0.5) / seen.h)) || !UPRIGHT.has(label(seen, x, (y - 1.5) / seen.h))) continue; const d = cam.dir(x, (y + 1) / seen.h); if (d[1] > -0.05) continue; const t = eye / -d[1]; if (hypot(d[0], d[2]) * t < 6) P.push([d[0] * t, d[2] * t]);
  }
  let best = null; for (let i = 0; i < P.length; i++) for (let j = i + 4; j < P.length; j++) {   // the line that most of the edge lies on
    const [a, b] = [P[i], P[j]], len = hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.35) continue; let n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len], back = a[0] * n[0] + a[1] * n[1]; if (back > 0) { n = [-n[0], -n[1]]; back = -back; }   // it faces you
    const on = P.filter(p => abs(p[0] * n[0] + p[1] * n[1] - back) < 0.05 + 0.03 * -back); if (on.length >= 6 && (!best || on.length > best.on.length)) best = { n, back, on };
  }
  if (!best) return null; const { n, back, on } = best, face = atan2(-n[0], n[1]), t = on.map(p => p[0] * cos(face) + p[1] * sin(face)); return { face, back, lo: min(...t) - 0.6, hi: max(...t) + 0.6, h: 2.5 };
}

// A camera for the two above, from the phone's direction. `way(v)` turns a direction of the picture (x right, y up, z towards you) into the plan's.
export function sightline(way, w, h, f) {
  const r = way([1, 0, 0]), u = way([0, 1, 0]), b = way([0, 0, 1]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  return { heading: atan2(-b[0], b[2]), dir(x, y) { const v = [(x - 0.5) * w / f, (0.5 - y) * h / f, -1], l = hypot(...v); return [0, 1, 2].map(i => (r[i] * v[0] + u[i] * v[1] + b[i] * v[2]) / l); }, at(d) { const z = dot(d, b); return z > -0.05 ? null : [0.5 + dot(d, r) / -z * f / w, 0.5 - dot(d, u) / -z * f / h]; } };
}
