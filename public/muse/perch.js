// Where can he sit or stand in whatever you are looking at? Works for any place, not only kitchens: it needs nothing but
// points on level surfaces, which the phone's depth sensor finds along lines from your eye.
export const GRID = [0.2, 0.3, 0.42, 0.55, 0.68, 0.8, 0.92].flatMap(y => [0.2, 0.32, 0.41, 0.5, 0.59, 0.68, 0.8].map(x => [x, y]));   // of the picture: right, down
const { hypot, abs, atan2, max, min } = Math;

// hits: one for each point of GRID, [x, y, z] in metres or null. eye: [x, y, z]. floor: its height if it is known.
export function perch(hits, eye, floor = null) {
  const P = hits.map((p, i) => p && p.every(Number.isFinite) && { x: p[0], y: p[1], z: p[2], at: GRID[i], L: hypot(p[0] - eye[0], p[2] - eye[2]) }).filter(p => p && p.L > 0.6 && p.L < 4.5 && p.y < eye[1] - 0.1); if (P.length < 3) return null;
  const low = min(...P.map(p => p.y)), base = floor !== null && floor < low + 0.25 ? floor : low < eye[1] - 1.0 ? low : eye[1] - 1.45; let best = null;
  for (const p of P) {
    const with_ = P.filter(q => abs(q.y - p.y) < 0.06 && hypot(q.x - p.x, q.z - p.z) < 0.55), n = with_.length; if (n < 3) continue;
    const y = with_.reduce((s, q) => s + q.y, 0) / n, h = y - base, sit = h > 0.3 && h < 1.4; if (!sit && h > 0.3) continue;
    const s = (sit ? 0.45 : 0) + min(n, 8) * 0.05 - hypot(p.at[0] - 0.5, (p.at[1] - 0.66) * 0.7) * 1.6 - abs(max(p.L, sit ? 1.3 : 1.9) - (sit ? 2.0 : 2.3)) * 0.16; if (!best || s > best.s) best = { s, x: p.x, y: h, z: p.z, sit, floor: base, face: atan2(p.x - eye[0], -(p.z - eye[2])) };
  }
  return best;   // face: which way you look at him, so he can look back
}
