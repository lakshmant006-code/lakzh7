// Where you have walked, from the look of the floor. For phones whose browser gives the page a camera and a gyroscope, but no tracking.
//
// The gyroscope says which way every point of the picture lies, and the floor is flat and a known way below you. So each picture can be laid
// out on the floor like a rug seen from above. Lay the next one down so that its pattern matches, and how far it had to be moved is how far
// you walked. The pattern is remembered as a map, so standing still stays still and coming back is coming back. Only arithmetic in here.
const { abs, max, min, hypot, floor, sqrt } = Math;
const CELL = 0.025, N = 384;   // two and a half centimetres to a square, almost ten metres each way

export class Pace {
  constructor(eye = 1.45) { this.eye = eye; this.grey = new Float32Array(N * N); this.seen = new Float32Array(N * N); this.good = new Float32Array(N * N); this.start({ x: 0, z: 0 }); }
  start(at) { this.x = this.ox = at.x; this.z = this.oz = at.z; this.vx = this.vz = 0; this.t = null; this.lost = 0; this.sure = 0; this.tip = this.spin = 0; this.grey.fill(0); this.seen.fill(0); this.good.fill(0); }
  cell(x, z) { const i = floor((x - this.ox) / CELL + N / 2), j = floor((z - this.oz) / CELL + N / 2); return i < 1 || j < 1 || i > N - 3 || j > N - 3 ? -1 : j * N + i; }

  // What the labelled picture said is floor and what is not, seen from where you stood then.
  learn(seen, cam, isFloor, at) {
    for (let j = 0; j < seen.h; j += 1) for (let i = 0; i < seen.w; i += 1) {
      const d = cam.dir((i + 0.5) / seen.w, (j + 0.5) / seen.h); if (d[1] > -0.16) continue; const t = this.eye / -d[1]; if (hypot(d[0], d[2]) * t > 4) continue; const c = this.cell(at.x + d[0] * t, at.z + d[2] * t); if (c < 0) continue;
      const v = isFloor(seen.labels[j * seen.w + i]) ? 1 : -1, spread = max(1, min(3, floor(t * 1.4))); for (let a = -spread; a <= spread; a++) for (let b = -spread; b <= spread; b++) { const k = c + a * N + b; if (k > 0 && k < N * N) this.good[k] = max(-3, min(3, this.good[k] * 0.8 + v)); }
    }
  }
  // How much of a circle on the floor is known to be floor (1) or something else (-1); 0 if nobody has looked.
  floorAt(x, z, r = 0.25) { let s = 0, n = 0; for (let a = -r; a <= r; a += 0.06) for (let b = -r; b <= r; b += 0.06) { if (hypot(a, b) > r) continue; const c = this.cell(x + a, z + b); if (c < 0) continue; s += this.good[c]; n++; } return n ? s / n / 3 : 0; }

  // The next picture, in greys: { w, h, px }. cam as in ground.js, for the moment it was taken. t in seconds. Returns { x, z, sure }.
  step(pic, cam, t) {
    const P = this.pick(pic, cam); const dt = this.t === null ? 0 : min(0.2, t - this.t), first = this.t === null; this.t = t; if (P.n < 90) { this.lost += dt; this.sure = 0; this.vx *= 0.8; this.vz *= 0.8; return this; }
    if (!first) {
      // Four things may differ from what was expected: where you are, and, by a hair, how far down and how far round the gyroscope says you look.
      let best = -1, at = null; for (const g of [[this.x + this.vx * dt, this.z + this.vz * dt, this.tip, this.spin], [this.x, this.z, this.tip, this.spin], [this.x, this.z, 0, 0]]) { const m = this.match(P, ...g); if (m > best + 1e-5) { best = m; at = g; } }
      for (const s of [0.05, 0.025, 0.012, 0.006, 0.003]) for (let turn = 0; turn < 3; turn++) {
        const was = best; for (const [i, k] of [[0, s], [1, s], [2, s * 0.14], [3, s * 0.2]]) for (const side of [-k, k]) { const g = [...at]; g[i] += side; if (i > 1 && abs(g[i]) > 0.022) continue; const m = this.match(P, ...g); if (m > best + 1e-5) { best = m; at = g; } } if (best - was < 1e-4) break;
      }
      const [bx, bz] = at; this.tip = at[2] * 0.98; this.spin = at[3] * 0.98;
      this.sure = best;
      if (best > 0.45) { const nx = bx - this.x, nz = bz - this.z; if (dt) { this.vx += (nx / dt - this.vx) * 0.4; this.vz += (nz / dt - this.vz) * 0.4; const v = hypot(this.vx, this.vz); if (v > 2) { this.vx *= 2 / v; this.vz *= 2 / v; } } this.x = bx; this.z = bz; this.lost = 0; }
      else { this.lost += dt; this.vx *= 0.7; this.vz *= 0.7; if (this.lost > 1.2) { this.grey.fill(0); this.seen.fill(0); this.lost = 0; } else return this; }   // the pattern is gone for good: begin a new one where you are thought to be
    }
    this.lay(P); return this;
  }
  // Points of the picture that lie on the floor: where they are from you, and how bright. A and B: how such a point moves over the floor for each radian you tip the phone.
  pick(pic, cam) {
    const X = [], Z = [], A = [], B = [], V = [], W = []; const { w, h, px } = pic;
    for (let j = floor(h * 0.12), odd = 0; j < h - 1; j += 3, odd ^= 1) for (let i = 1 + odd; i < w - 1; i += 3) { const d = cam.dir((i + 0.5) / w, (j + 0.5) / h); if (d[1] > -0.24) continue; const t = this.eye / -d[1], x = d[0] * t, z = d[2] * t; if (hypot(x, z) > 3) continue; const c = this.cell(this.x + x, this.z + z); if (c < 0 || this.good[c] < 0.3) continue; X.push(x); Z.push(z); A.push(x * (t * t / hypot(x, z)) / this.eye); B.push(z * (t * t / hypot(x, z)) / this.eye); const o = j * w + i; V.push((px[o] * 2 + px[o - 1] + px[o + 1] + px[o - w] + px[o + w]) / 6); W.push(1 / (1 + t * t * 0.25)); }
    return { n: X.length, X, Z, A, B, V, W };
  }
  // How well the points match the map if you stood at x, z: 1 is perfect, 0 no better than chance. Brightness and contrast may differ.
  match(P, x, z, tip = 0, spin = 0) {
    let n = 0, a = 0, b = 0, aa = 0, bb = 0, ab = 0, all = 0; const G = this.grey, S = this.seen, fx = (x - this.ox) / CELL + N / 2 - 0.5, fz = (z - this.oz) / CELL + N / 2 - 0.5;
    for (let k = 0; k < P.n; k++) { const u = fx + (P.X[k] + P.A[k] * tip - P.Z[k] * spin) / CELL, v = fz + (P.Z[k] + P.B[k] * tip + P.X[k] * spin) / CELL, i = floor(u), j = floor(v); all += P.W[k]; if (i < 1 || j < 1 || i > N - 3 || j > N - 3) continue; const c = j * N + i; if (!S[c] || !S[c + 1] || !S[c + N] || !S[c + N + 1]) continue; const p = u - i, q = v - j, g = (G[c] * (1 - p) + G[c + 1] * p) * (1 - q) + (G[c + N] * (1 - p) + G[c + N + 1] * p) * q, w = P.W[k], y = P.V[k]; n += w; a += w * g; b += w * y; aa += w * g * g; bb += w * y * y; ab += w * g * y; }
    if (n < all * 0.3 || n < 8) return 0; const sa = aa / n - (a / n) ** 2, sb = bb / n - (b / n) ** 2; if (sa < 2 || sb < 2) return 0; return (ab / n - a * b / n / n) / sqrt(sa * sb) - tip * tip * 60 - spin * spin * 60;
  }
  lay(P) {
    const G = this.grey, S = this.seen; for (let k = 0; k < P.n; k++) { const x = this.x + P.X[k] + P.A[k] * this.tip - P.Z[k] * this.spin, z = this.z + P.Z[k] + P.B[k] * this.tip + P.X[k] * this.spin, c = this.cell(x, z); if (c < 0) continue; const r = P.W[k] > 0.6 ? 0 : 1; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const o = c + a * N + b, w = min(S[o] + 1, 90); G[o] += (P.V[k] - G[o]) / w; S[o] = w; } }
  }
}
