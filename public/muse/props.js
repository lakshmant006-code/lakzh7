// Toy-like food and bowls. Sizes in metres; everything stands on y = 0.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
const lathe = (pts, n = 40) => new THREE.LatheGeometry(pts.map(p => V2(...p)), n);
const geos = new Map(), geo = (k, make) => { if (!geos.has(k)) geos.set(k, make()); return geos.get(k); };
const paint = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4, ...o });
const CREAM = '#fff3dd', GLASS = () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.08, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false });
const mesh = (g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
const ball = () => geo('ball', () => new THREE.SphereGeometry(1, 32, 22));
const shade = (c, k) => new THREE.Color(c).offsetHSL(0, 0, k);

const PATCH = () => new RoundedBoxGeometry(0.046, 0.03, 0.006, 4, 0.003);
const MAKE = {
  jar(c) { return [mesh(geo('jarIn', () => lathe([[0, 0.004], [0.034, 0.004], [0.036, 0.012], [0.036, 0.062], [0.03, 0.067], [0, 0.069]])), paint(c)), mesh(geo('jarOut', () => lathe([[0, 0], [0.038, 0], [0.041, 0.006], [0.041, 0.078], [0.036, 0.086]])), GLASS()), mesh(geo('lid', () => lathe([[0, 0.085], [0.038, 0.085], [0.04, 0.088], [0.04, 0.1], [0.037, 0.104], [0, 0.105]])), paint(CREAM))]; },
  bag(c) { return [mesh(geo('bag', () => { const g = new RoundedBoxGeometry(0.075, 0.1, 0.045, 6, 0.02), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.05, t = y / 0.1; p.setXYZ(i, p.getX(i) * (1 - 0.1 * Math.sin(t * 3.1)), y, p.getZ(i) * (t > 0.75 ? Math.max(0.12, 1 - (t - 0.75) * 3.6) : 1.08)); } g.computeVertexNormals(); return g; }), paint(c, { roughness: 0.65 })), mesh(geo('patch', PATCH), paint(CREAM), 0, 0.042, 0.0235)]; },
  box(c) { return [mesh(geo('box', () => new RoundedBoxGeometry(0.07, 0.1, 0.035, 5, 0.006).translate(0, 0.05, 0)), paint(c)), mesh(geo('patch', PATCH), paint(CREAM), 0, 0.06, 0.016)]; },
  bottle(c) { return [mesh(geo('bottle', () => lathe([[0, 0], [0.026, 0], [0.029, 0.005], [0.029, 0.066], [0.022, 0.084], [0.011, 0.094], [0.011, 0.112]])), paint(c, { roughness: 0.2, clearcoat: 1 })), mesh(geo('cap', () => lathe([[0, 0.11], [0.0135, 0.11], [0.0135, 0.126], [0.011, 0.128], [0, 0.128]])), paint(CREAM))]; },
  can(c) { return [mesh(geo('can', () => lathe([[0, 0], [0.033, 0], [0.035, 0.003], [0.035, 0.077], [0.033, 0.08], [0.031, 0.077], [0, 0.077]])), paint('#d9dde2', { roughness: 0.3, metalness: 0.7 })), mesh(geo('canBand', () => lathe([[0.0358, 0.012], [0.0364, 0.014], [0.0364, 0.066], [0.0358, 0.068]])), paint(c))]; },
  fruit(c) { return [mesh(geo('fruit', () => lathe([[0, 0.006], [0.012, 0.001], [0.026, 0.006], [0.037, 0.022], [0.039, 0.04], [0.033, 0.058], [0.02, 0.067], [0.008, 0.066], [0, 0.061]])), paint(c, { roughness: 0.32, clearcoat: 0.6 })), mesh(geo('stem', () => new THREE.CapsuleGeometry(0.0022, 0.012, 4, 8)), paint('#7a5a34'), 0.001, 0.069), mesh(ball(), paint('#6fae57'), 0.011, 0.072, 0, 0.012, 0.0025, 0.006)]; },
  leaf(c) { return [0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 2.4, k = i / 6, o = mesh(ball(), paint(shade(c, (i % 3 - 1) * 0.04), { roughness: 0.7 }), Math.cos(a) * 0.022 * (1 - k * 0.5), 0.026 + k * 0.03, Math.sin(a) * 0.022 * (1 - k * 0.5), 0.026, 0.034, 0.01); o.rotation.set(Math.sin(a) * 0.6, -a + 1.57, -Math.cos(a) * 0.5, 'YXZ'); return o; }); },
  bowl(c) { return [mesh(bowlGeo(), paint(CREAM), 0, 0, 0, 0.62), mesh(ball(), paint(c), 0, 0.034, 0, 0.041, 0.017, 0.041)]; },
  egg(c) { return [[-0.021, 0, 0.3], [0.022, 0.006, -0.4], [0, -0.028, 0]].map(([x, z, r]) => { const o = mesh(ball(), paint(c), x, 0.025, z, 0.02, 0.026, 0.02); o.rotation.z = r; return o; }); },
  bread(c) { return [mesh(geo('loaf', () => { const g = new THREE.CapsuleGeometry(0.031, 0.05, 10, 26).rotateZ(Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(-0.02, p.getY(i)) + 0.02); g.computeVertexNormals(); return g; }), paint(c, { roughness: 0.75, clearcoat: 0 })), ...[-0.022, 0, 0.022].map(x => { const o = mesh(ball(), paint(CREAM, { roughness: 0.9, clearcoat: 0 }), x, 0.0485, 0, 0.0035, 0.003, 0.016); o.rotation.y = 0.5; return o; })]; },
};
const bowlGeo = () => geo('bowl', () => lathe([[0, 0.004], [0.03, 0.004], [0.031, 0], [0.036, 0], [0.037, 0.006], [0.056, 0.022], [0.07, 0.046], [0.076, 0.064], [0.0745, 0.0665], [0.072, 0.064], [0.065, 0.046], [0.05, 0.026], [0.03, 0.013], [0, 0.011]], 56));

// Soft round shadow for things that stand on the bar.
export function shadow(r) {
  const g = geo('shadow', () => { const q = new THREE.RingGeometry(0, 1, 40, 8).rotateX(-Math.PI / 2), p = q.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const d = Math.min(1, Math.hypot(p.getX(i), p.getZ(i))); c.push(0.1, 0.04, 0.03, 0.55 * (1 - d) ** 1.6); } q.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); return q; });
  const o = mesh(g, geo('shadowMat', () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })), 0, 0.0015, 0, r, 1, r); o.renderOrder = -1; return o;
}

export function food(item) {
  const g = new THREE.Group(); g.name = item.name;
  g.add(...(MAKE[item.shape] || MAKE.jar)(item.color));
  if (!item.sure) g.traverse(o => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = Math.min(o.material.opacity, 0.55); } });   // a guess looks like a guess
  return g;
}

// A bowl of food in three colours. The base decides what the surface looks like.
export function dish(meal) {
  const g = new THREE.Group(), [a, b, c] = meal.colors; g.name = meal.name;
  g.add(mesh(bowlGeo(), paint('#fff7ea', { roughness: 0.3, clearcoat: 0.8 })));
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mats = [a, b, c].map(q => paint(q, { roughness: 0.55 }));
  const wet = ['lentil', 'soup'].includes(meal.base);
  g.add(mesh(ball(), mats[0], 0, wet ? 0.05 : 0.046, 0, 0.066, wet ? 0.008 : 0.03, 0.066));
  const many = (n, geom, m, size, spread, lift) => { const im = new THREE.InstancedMesh(geom, m, n), t = new THREE.Object3D(); for (let i = 0; i < n; i++) { const r = Math.sqrt(R()) * spread, q = R() * 6.28; t.position.set(Math.cos(q) * r, lift(r), Math.sin(q) * r); t.rotation.set(R() * 3, R() * 3, R() * 3); t.scale.set(...size.map(v => v * (0.8 + R() * 0.4))); t.updateMatrix(); im.setMatrixAt(i, t.matrix); } g.add(im); };
  const dome = r => (wet ? 0.057 : 0.046 + 0.03 * Math.sqrt(Math.max(0, 1 - (r / 0.066) ** 2)));
  if (meal.base === 'pasta') many(46, geo('noodle', () => new THREE.TorusGeometry(1, 0.11, 6, 22, 4.4)), mats[0], [0.021, 0.021, 0.021], 0.044, r => dome(r) - 0.002);
  if (meal.base === 'rice') many(120, ball(), mats[2], [0.0055, 0.0022, 0.0022], 0.058, r => dome(r) + 0.001);
  if (meal.base === 'greens') many(26, ball(), mats[1], [0.017, 0.003, 0.01], 0.05, r => dome(r) + 0.003);
  many(12, ball(), mats[1], [0.0085, 0.0045, 0.0065], 0.048, r => dome(r) + 0.002);
  many(9, ball(), mats[2], [0.006, 0.004, 0.005], 0.044, r => dome(r) + 0.004);
  return g;
}
export const drop = o => o.traverse(q => { if (q.isMesh && q.material !== geos.get('shadowMat')) q.material.dispose(); if (q.isInstancedMesh) q.dispose(); });
