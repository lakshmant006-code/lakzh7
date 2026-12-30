// The model kitchen: where its food stands, and the walk Muse takes through it during a look.
// House metres: x east, y north, z up, as in kitchen.scene. The stage has the bar top at y = 0 and faces the viewer.
export const toStage = ([x, y, z]) => [0.66 - x, z - 1.18, y - 2.66];

export const FOOD = [
  { id: 'onion', name: 'red onion', at: [0.73, 0.26, 0.98], shape: 'fruit', color: '#a4488a' },
  { id: 'lemon', name: 'lemons', at: [3.0, 0.32, 1.06], shape: 'fruit', color: '#f4d545', inside: 'fruit_bowl', dx: -0.055 },
  { id: 'banana', name: 'bananas', at: [3.02, 0.27, 1.12], shape: 'fruit', color: '#ffd23f', inside: 'fruit_bowl', dx: 0.055 },
  { id: 'lentils', name: 'red lentils', at: [5.06, 3.45, 1.84], shape: 'jar', color: '#e2622b', sam: 'lentil_box' },
  { id: 'pasta', name: 'pasta', at: [5.08, 3.07, 1.83], shape: 'jar', color: '#f0cf86' },
  { id: 'flour', name: 'flour', at: [5.08, 2.90, 1.89], shape: 'jar', color: '#f3ead9' },
  { id: 'rice', name: 'rice', at: [5.08, 3.32, 1.41], shape: 'jar', color: '#f6f0e2', sam: 'rice_jar' },
  { id: 'nuts', name: 'cashews', at: [5.10, 2.42, 1.80], shape: 'jar', color: '#dcae72', sam: 'nut_jar' },
  { id: 'juice', name: 'orange juice', at: [0.17, 0.24, 1.06], shape: 'bottle', color: '#ffc21f', sam: 'juice', star: 1 },
  { id: 'crackers', name: 'crackers', at: [4.04, 2.15, 1.87], shape: 'box', color: '#ffd23a', sam: 'cracker_box' },
  { id: 'oil', name: 'cooking oil', at: [3.98, 2.25, 0.14], shape: 'bottle', color: '#dba83a', sure: false },
  // Not food, but part of the room. Each of these is a real thing that SAM 3D turned into a model from one photo.
  { id: 'cookies', name: 'cookie jar', at: [1.33, 0.20, 1.02], sam: 'cookie_jar', food: false, star: 3 }, { id: 'redpot', name: 'red pot', at: [2.10, 0.42, 0.98], sam: 'red_pot', food: false, star: 2 }, { id: 'saucepan', name: 'saucepan', at: [1.73, 0.22, 1.0], sam: 'saucepan', food: false },
  { id: 'bowl', name: 'fruit bowl', at: [3.03, 0.30, 0.98], sam: 'fruit_bowl', food: false, stay: true }, { id: 'slow', name: 'slow cooker', at: [2.72, 0.29, 1.04], sam: 'slow_cooker', food: false }, { id: 'toaster', name: 'toaster', at: [3.50, 1.22, 1.02], sam: 'toaster', food: false }, { id: 'jug', name: 'jug', at: [3.47, 0.98, 1.05], sam: 'pitcher', food: false }, { id: 'jar', name: 'striped jar', at: [1.55, 0.2, 1.0], sam: 'striped_jar', food: false },
];

// The room as the phone's own sensors would report it: boxes x0, x1, y0, y1, z0, z1 in house metres. side: its front faces east or west.
export const FIXTURES = [
  { kind: 'storage', box: [-0.62, 2.29, 0.02, 0.645, 0, 0.92] }, { kind: 'stove', box: [1.53, 2.29, 0.02, 0.69, 0, 1.1] }, { kind: 'storage', box: [2.29, 3.75, 0.02, 0.645, 0, 0.92] }, { kind: 'storage', box: [-0.6, 1.5, 0, 0.33, 1.45, 2.35] }, { kind: 'storage', box: [2.31, 3.43, 0, 0.33, 1.45, 2.35] },
  { kind: 'storage', box: [3.105, 3.75, 0.645, 1.545, 0, 0.92], side: 1 }, { kind: 'refrigerator', box: [2.99, 3.75, 1.58, 2.49, 0, 1.77], side: 1 }, { kind: 'storage', box: [-0.36, 1.68, 1.82, 2.34, 0, 0.92] }, { kind: 'storage', box: [-0.47, 1.79, 2.34, 2.98, 0, 1.18] }, { kind: 'sink', box: [0.45, 1.2, 1.9, 2.32, 0.72, 0.92] },
  { kind: 'storage', box: [4.87, 5.25, 1.97, 3.84, 0, 2.05], side: 1 }, { kind: 'door', box: [3.08, 3.14, 2.64, 3.46, 0, 2.08], side: 1 },
];
const WALLS = [{ box: [-2.37, 3.75, -0.01, 0, 0, 2.72] }, { box: [3.75, 3.76, 0, 2.52, 0, 2.72], side: 1 }, { box: [3.11, 3.12, 2.52, 2.64, 0, 2.72], side: 1 }, { box: [3.11, 3.12, 3.46, 6, 0, 2.72], side: 1 }, { box: [-3.03, -3.02, 0.65, 6, 0, 2.72], side: 1 }, { box: [-3.02, 3.11, 6, 6.01, 0, 2.72] }];
export function modelRoom(plan) {
  const make = kind => (f, i) => { const [x0, x1, y0, y1, z0, z1] = f.box, [x, y, z] = toStage([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]), c = plan({ x, y, z }), o = plan({ x: 0, y: 0, z: 0 }), dir = v => { const p = plan(v); return [p.x - o.x, 0, p.z - o.z]; }, X = dir({ x: 1, y: 0, z: 0 }), Z = dir({ x: 0, y: 0, z: 1 }); return { id: `${kind}${i}`, kind: f.kind || kind, c: [c.x, c.y, c.z], x: f.side ? Z : X, z: f.side ? X : Z, s: f.side ? [y1 - y0, z1 - z0, x1 - x0] : [x1 - x0, z1 - z0, y1 - y0] }; };
  return { floor: 0, parts: FIXTURES.map(make('part')), walls: WALLS.map(make('wall')) };
}

// Camera walk: seconds, eye, target. The door swings open on the way.
const S = (t, eye, to) => ({ t, eye, to });
export const WALK = [
  S(0, [0, 0.60, 1.69], [0, 0.22, -0.26]),
  S(3, [-0.35, 0.62, 0.35], [-0.35, 0.05, -2.4]),
  S(7, [-1.35, 0.55, 0.0], [-1.9, 0.02, -2.4]),
  S(9.5, [-1.45, 0.52, 0.45], [-2.6, 0.15, 0.25]),
  S(13, [-2.55, 0.50, 0.55], [-4.3, 0.30, 0.45]),
  S(18, [-2.85, 0.48, 0.50], [-4.4, 0.40, 0.60]),
  S(23, [-2.95, 0.45, 0.60], [-4.4, 0.30, -0.10]),
  S(27, [-3.0, 0.45, 0.70], [-3.5, -0.45, -0.60]),
  S(30, [-2.85, 0.48, 0.60], [-4.4, 0.25, 0.10]),
];
export const DOOR_OPENS = 7.5;
export function walk(t) {
  let i = 0; while (i < WALK.length - 2 && t > WALK[i + 1].t) i++;
  const a = WALK[i], b = WALK[i + 1], p = WALK[Math.max(0, i - 1)], n = WALK[Math.min(WALK.length - 1, i + 2)], u = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const h = k => a[k].map((v, j) => { const m0 = (b[k][j] - p[k][j]) / (b.t - p.t || 1) * (b.t - a.t), m1 = (n[k][j] - v) / (n.t - a.t || 1) * (b.t - a.t), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k][j] + (u3 - u2) * m1; });
  return { eye: h('eye'), to: h('to') };
}
