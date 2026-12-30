// Panels of clear glass that float in the room. You see through them: the glass only bends and slightly softens what is behind it, and
// light runs along its rim. Words turn dark over light things and light over dark things.
// Content is laid out in points, like a phone screen; a panel in the room is drawn at 3 mm to a point, 1.9 m away.
import * as THREE from 'three';

const FONT = 'Inter, ui-sans-serif, system-ui, sans-serif', PT = 0.003, INK = '#17141f', SOFT = '#4b4658', BLUE = '#1d56c9', SHARP = 3;
const VERT = `varying vec2 vP; varying float vW; uniform vec2 uSize; void main() { vP = position.xy * uSize; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vW = p.w; gl_Position = p; }`;
const FRAG = `precision highp float; varying vec2 vP; varying float vW; uniform sampler2D tBack, tSoft, tText; uniform vec2 uSize, uInner, uRes; uniform float uRadius, uFade, uZoom, uPress, uSolid, uInk;
float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r; }
vec4 behind(vec2 uv, float sharp) { uv = clamp(uv, 0.002, 0.998); return mix(texture2D(tSoft, uv), texture2D(tBack, uv), 0.30 + 0.70 * sharp); }
void main() {
  vec2 b = uInner * 0.5; float d = box(vP, b, uRadius); if (d > 11.0) discard;
  if (d > 0.75) { gl_FragColor = vec4(vec3(0.07, 0.04, 0.12), 0.17 * exp(-d * 0.30) * smoothstep(11.0, 0.0, d) * uFade); return; }
  vec2 e = vec2(0.6, 0.0); vec2 n = normalize(vec2(box(vP + e.xy, b, uRadius) - box(vP - e.xy, b, uRadius), box(vP + e.yx, b, uRadius) - box(vP - e.yx, b, uRadius)) + 1e-5);
  float rim = clamp(1.0 + d / 16.0, 0.0, 1.0), lens = rim * rim * rim; vec2 uv = gl_FragCoord.xy / uRes, bend = -n * lens * 34.0 * uZoom / uRes; float sharp = 0.75 * lens;
  vec4 r = behind(uv + bend * 1.10, sharp), g = behind(uv + bend, sharp), q = behind(uv + bend * 0.90, sharp); vec3 back = vec3(r.r, g.g, q.b); float lum = dot(back, vec3(0.3, 0.59, 0.11)); back = mix(vec3(lum), back, 1.5);
  // clear: the room shows through, with only a breath of tint so that words stay readable
  vec3 c = mix(vec3(0.10, 0.09, 0.13), back, g.a); c = mix(c, vec3(1.0), uInk * mix(0.20, 0.06, lens) + uSolid); c = mix(c, vec3(0.07, 0.06, 0.10), (1.0 - uInk) * mix(0.26, 0.10, lens) * g.a);
  float top = max(0.0, dot(n, normalize(vec2(-0.5, 1.0)))), low = max(0.0, dot(n, normalize(vec2(0.55, -1.0)))), line = smoothstep(-2.6, -0.5, d);
  c += line * (0.80 * pow(top, 1.5) + 0.42 * pow(low, 2.0)); c -= 0.06 * smoothstep(-15.0, -2.0, d) * low; c *= 1.0 - 0.07 * uPress;
  vec2 at = vP / uSize + 0.5, px = 1.6 / uSize; vec4 t = texture2D(tText, at); vec3 ink = t.rgb / max(t.a, 0.001);
  float glow = 0.0; for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472; glow += texture2D(tText, at + vec2(cos(a), sin(a)) * px).a; } c = mix(c, vec3(uInk), clamp(glow / 6.0, 0.0, 1.0) * 0.42);
  float grey = 1.0 - smoothstep(0.10, 0.30, max(max(ink.r, ink.g), ink.b) - min(min(ink.r, ink.g), ink.b)), dark = 1.0 - smoothstep(0.35, 0.6, dot(ink, vec3(0.3, 0.59, 0.11))); ink = mix(ink, vec3(1.0), (1.0 - uInk) * grey * dark);
  c = mix(c, ink, t.a); gl_FragColor = vec4(c, smoothstep(0.75, -0.75, d) * mix(0.42 + 0.5 * t.a, 1.0, g.a) * uFade);
}`;
// Soften the picture behind the glass, a quarter and then an eighth of the size, so it costs almost nothing.
const BLUR = `precision highp float; varying vec2 vU; uniform sampler2D tIn; uniform vec2 uStep; void main() { vec4 s = texture2D(tIn, vU) * 4.0; for (int i = 0; i < 8; i++) { float a = float(i) * 0.7853982 + 0.3; vec2 o = vec2(cos(a), sin(a)) * uStep; s += texture2D(tIn, vU + o) * 2.0 + texture2D(tIn, vU + o * 2.1); } gl_FragColor = s / 28.0; }`;
class Softener {
  constructor() { this.m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: BLUR, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { tIn: { value: null }, uStep: { value: new THREE.Vector2() } } }); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); this.q.frustumCulled = false; this.cam = new THREE.Camera(); }
  size(w, h) { if (this.w === w && this.h === h) return; this.w = w; this.h = h; for (const t of [this.back, ...(this.rt || [])]) t?.dispose(); this.back = new THREE.FramebufferTexture(w, h); this.back.minFilter = this.back.magFilter = THREE.LinearFilter; this.rt = [4, 8, 8].map(k => new THREE.WebGLRenderTarget(Math.ceil(w / k), Math.ceil(h / k), { depthBuffer: false })); }
  run(r) {
    const b = r.getDrawingBufferSize(new THREE.Vector2()); this.size(b.x, b.y); r.state.activeTexture(r.getContext().TEXTURE0); r.copyFramebufferToTexture(this.back); let from = this.back, w = b.x, h = b.y;
    for (const [i, reach] of [[0, 2.2], [1, 1.7], [2, 2.6]]) { const t = this.rt[i]; this.m.uniforms.tIn.value = from; this.m.uniforms.uStep.value.set(reach / w, reach / h); r.setRenderTarget(t); r.render(this.q, this.cam); from = t.texture; w = t.width; h = t.height; } r.setRenderTarget(null); return from;
  }
}

export class Glass {
  constructor({ calm = false } = {}) { this.calm = calm; this.scene = new THREE.Scene(); this.items = new Map(); this.plane = new THREE.PlaneGeometry(1, 1); this.soft = new Softener(); this.probe = document.createElement('canvas').getContext('2d'); this.ray = new THREE.Raycaster(); }
  // rows: [{ t, size, weight, color, gap, icon }], buttons: [{ id, t, main }]. at(): a place in the room; or head: [x, y] from -1 to 1 on the screen.
  set(id, spec) {
    const key = JSON.stringify([spec.rows, spec.buttons, spec.width, spec.ring, spec.align]); let p = this.items.get(id);
    if (!p) { const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, uniforms: { tBack: { value: null }, tSoft: { value: null }, tText: { value: null }, uSize: { value: new THREE.Vector2() }, uInner: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) }, uRadius: { value: 22 }, uFade: { value: 0 }, uZoom: { value: 1 }, uPress: { value: 0 }, uSolid: { value: 0 }, uInk: { value: 1 } } }); p = { id, mesh: new THREE.Mesh(this.plane, m), u: m.uniforms, fade: 0, press: 0, canvas: document.createElement('canvas') }; p.mesh.frustumCulled = false; this.scene.add(p.mesh); this.items.set(id, p); }
    Object.assign(p, { spec, gone: false }); if (p.key !== key) { p.key = key; this.draw(p); } return p;
  }
  hide(id) { const p = this.items.get(id); if (p) p.gone = true; }
  clear(except = []) { for (const id of this.items.keys()) if (!except.includes(id)) this.hide(id); }
  has(id) { const p = this.items.get(id); return !!p && !p.gone; }
  text(id) { const p = this.items.get(id); return p && !p.gone ? [...(p.spec.rows || []).map(r => r.t), ...(p.spec.buttons || []).map(b => b.t)].filter(Boolean).join(' | ') : ''; }

  wrap(t, font, width) { const c = this.probe; c.font = font; const out = []; let line = ''; for (const w of String(t).split(/\s+/)) { const next = line ? `${line} ${w}` : w; if (line && c.measureText(next).width > width) { out.push(line); line = w; } else line = next; } if (line) out.push(line); return out; }
  draw(p) {
    const s = p.spec, pad = s.pad ?? 18, max = s.width || 320, centre = s.align === 'center', L = []; let y = pad, wide = 0;
    for (const r of s.rows || []) { const size = r.size || 17, font = `${r.weight || 500} ${size}px ${FONT}`, lines = this.wrap(r.t, font, max - pad * 2 - (r.icon ? 18 : 0)); y += r.gap || 0; for (const t of lines) { this.probe.font = font; wide = Math.max(wide, this.probe.measureText(t).width + (r.icon ? 18 : 0)); L.push({ t, font, x: r.icon ? 18 : 0, y: y + size * 0.98, color: r.color || INK, icon: t === lines[0] ? r.icon : null, mid: y + size * 0.62 }); y += size * 1.34; } }
    const B = []; if (s.buttons?.length) { y += 12; this.probe.font = `600 15px ${FONT}`; const gap = 8, all = s.buttons.map(b => Math.max(44, this.probe.measureText(b.t).width + 30)), sum = all.reduce((a, b) => a + b, 0) + gap * (all.length - 1); wide = Math.max(wide, sum); let x = 0; const grow = s.width ? Math.max(0, max - pad * 2 - sum) / all.length : 0; s.buttons.forEach((b, i) => { B.push({ ...b, x, y, w: all[i] + grow, h: 44 }); x += all[i] + grow + gap; }); wide = Math.max(wide, x - gap); y += 44; }
    const ring = s.ring !== undefined ? 34 : 0, w = Math.max(44, (s.fixed ? max : Math.min(max, wide + pad * 2 + 1)) + ring), h = Math.max(44, y + pad - 3), m = 12, c = p.canvas; c.width = Math.ceil((w + m * 2) * SHARP); c.height = Math.ceil((h + m * 2) * SHARP);
    const x = c.getContext('2d'); x.setTransform(SHARP, 0, 0, SHARP, m * SHARP, m * SHARP); x.textBaseline = 'alphabetic';
    if (ring) { const q = 24, r = 11; x.lineWidth = 4; x.strokeStyle = 'rgba(23,20,31,.16)'; x.beginPath(); x.arc(q, h / 2, r, 0, 7); x.stroke(); x.strokeStyle = BLUE; x.beginPath(); x.arc(q, h / 2, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.ring); x.stroke(); }
    for (const l of L) { x.font = l.font; x.fillStyle = l.color; const tx = centre ? ring + (w - ring - x.measureText(l.t).width - l.x) / 2 : ring + pad; if (l.icon) { x.fillStyle = l.icon; x.beginPath(); x.arc(tx + 5, l.mid, 5, 0, 7); x.fill(); x.lineWidth = 1; x.strokeStyle = 'rgba(0,0,0,.25)'; x.stroke(); x.fillStyle = l.color; } x.fillText(l.t, tx + l.x, l.y); }
    p.hits = B.map(b => { const bx = ring + (centre ? (w - ring - wide) / 2 : pad) + b.x; x.beginPath(); x.roundRect(bx, b.y, b.w, b.h, 22); x.fillStyle = b.main ? BLUE : 'rgba(255,255,255,.16)'; x.fill(); if (!b.main) { x.lineWidth = 1.5; x.strokeStyle = INK; x.globalAlpha = 0.35; x.stroke(); x.globalAlpha = 1; } x.font = `600 15px ${FONT}`; x.fillStyle = b.main ? '#fff' : INK; x.fillText(b.t, bx + (b.w - x.measureText(b.t).width) / 2, b.y + 27); return { id: b.id, x: bx - w / 2, y: h / 2 - b.y - b.h, w: b.w, h: b.h }; });
    p.tex?.dispose(); p.tex = new THREE.CanvasTexture(c); p.tex.colorSpace = THREE.NoColorSpace; p.tex.premultiplyAlpha = true; p.tex.anisotropy = 4; p.w = w; p.h = h; p.u.tText.value = p.tex; p.u.uSize.value.set(w + m * 2, h + m * 2); p.u.uInner.value.set(w, h); p.u.uRadius.value = Math.min(26, h / 2);
  }

  // Slide a panel in from the edge of the view. If you have turned well away from it, let it go.
  keepIn(at, cam, half, w, h, right, up, fwd) { const d = at.clone().sub(cam.position), z = d.dot(fwd); if (z < 0.2) return; const X = d.dot(right), Y = d.dot(up), mx = half * cam.aspect * z, my = half * z; if (Math.abs(X) > mx * 1.7 || Math.abs(Y) > my * 1.9) return; const gap = 0.04 * z, lx = Math.max(0, mx - w - gap), ly = Math.max(0, my - h - gap); at.addScaledVector(right, Math.max(-lx, Math.min(lx, X)) - X).addScaledVector(up, Math.max(-ly, Math.min(ly, Y)) - Y); }

  // Draw over what has already been drawn. `cam` is the eye.
  render(r, cam, dt) {
    const k = this.calm ? 1 : 1 - Math.exp(-dt * 9); let any = false; const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion), fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), half = Math.tan(cam.fov * Math.PI / 360), view = r.getSize(new THREE.Vector2());
    for (const p of this.items.values()) {
      p.fade += ((p.gone ? 0 : 1) - p.fade) * k; p.press *= 1 - k; if (p.gone && p.fade < 0.02) { this.scene.remove(p.mesh); p.mesh.material.dispose(); p.tex?.dispose(); this.items.delete(p.id); continue; }
      any = true; const s = p.spec, M = p.mesh; let size;
      if (s.head) { size = 2 * half / view.y; const at = cam.position.clone().add(fwd), X = s.head[0], Y = s.head[1], hx = half * cam.aspect - (p.w / 2 + 14) * size, hy = half - (p.h / 2 + 12) * size; M.position.copy(at).addScaledVector(right, Math.max(-hx, Math.min(hx, X * half * cam.aspect))).addScaledVector(up, Math.max(-hy, Math.min(hy, Y * half))); M.quaternion.copy(cam.quaternion); }
      else { const at = s.at(); if (!at) { M.visible = false; continue; } p.pos = p.pos || at.clone(); p.pos.lerp(at, this.calm ? 1 : 1 - Math.exp(-dt * 7)); const far = p.pos.distanceTo(cam.position); size = cam.aspect < 1 ? 2 * half / view.y * Math.min(3.4, Math.max(0.8, p.pos.clone().sub(cam.position).dot(fwd))) : PT * (s.scale || 1) * Math.min(1.7, Math.max(0.55, far / 1.9)); M.position.copy(p.pos); this.keepIn(M.position, cam, half, p.w * size / 2, p.h * size / 2, right, up, fwd); M.quaternion.copy(cam.quaternion); if (s.tilt && cam.aspect > 1) M.rotateY(s.tilt); }
      M.visible = true; const e = 0.92 + 0.08 * p.fade; M.scale.set(p.u.uSize.value.x * size * e, p.u.uSize.value.y * size * e, 1); M.renderOrder = s.head ? 2 : 1; p.u.uFade.value = p.fade; p.u.uPress.value = p.press; p.u.uZoom.value = view.y * r.getPixelRatio() / (2 * half) * size; p.u.uSolid.value = s.solid || 0; M.updateMatrixWorld(); const q = M.position.clone().project(cam); p.mid = [q.x / 2 + 0.5, q.y / 2 + 0.5];
    }
    if (!any) return; const tone0 = r.toneMapping; r.toneMapping = THREE.NoToneMapping; const soft = this.soft.run(r); r.toneMapping = tone0; if ((this.beat = (this.beat || 0) + 1) % 8 === 1) this.shades(r); for (const p of this.items.values()) { p.u.uInk.value += ((p.light ?? 1) - p.u.uInk.value) * (this.calm ? 1 : Math.min(1, dt * 7)); p.u.tBack.value = this.soft.back; p.u.tSoft.value = soft; p.u.uRes.value.set(this.soft.w, this.soft.h); } const tone = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.render(this.scene, cam); r.toneMapping = tone;
  }
  // Is it light or dark behind each panel? Read from the softened picture, a few pixels, a few times a second.
  shades(r) {
    const t = this.soft.rt[2], w = Math.max(2, Math.round(t.width / 14)), h = Math.max(2, Math.round(t.height / 14)), px = this.px?.length === w * h * 4 ? this.px : (this.px = new Uint8Array(w * h * 4));
    for (const p of this.items.values()) { if (!p.mid || !p.mesh.visible) continue; const x = Math.round(Math.min(1, Math.max(0, p.mid[0])) * t.width - w / 2), y = Math.round(Math.min(1, Math.max(0, p.mid[1])) * t.height - h / 2); r.readRenderTargetPixels(t, Math.min(t.width - w, Math.max(0, x)), Math.min(t.height - h, Math.max(0, y)), w, h, px); let L = 0, A = 0; for (let i = 0; i < px.length; i += 4) { L += px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11; A += px[i + 3]; } L /= px.length / 4 * 255; A /= px.length / 4 * 255; p.light = A < 0.5 ? 0 : p.light === 1 ? (L > 0.33 ? 1 : 0) : L > 0.41 ? 1 : 0; }
  }
  // What a finger or a pinch is on: { panel, button }.
  hit(ndc, cam) { this.ray.setFromCamera(ndc, cam); const on = [...this.items.values()].filter(p => !p.gone && p.mesh.visible).map(p => ({ p, h: this.ray.intersectObject(p.mesh)[0] })).filter(q => q.h).sort((a, b) => (b.p.mesh.renderOrder - a.p.mesh.renderOrder) || a.h.distance - b.h.distance); for (const { p, h } of on) { const x = (h.uv.x - 0.5) * p.u.uSize.value.x, y = (h.uv.y - 0.5) * p.u.uSize.value.y; if (Math.abs(x) > p.w / 2 || Math.abs(y) > p.h / 2) continue; p.press = 1; const b = p.hits.find(q => x >= q.x - 4 && x <= q.x + q.w + 4 && y >= q.y - 4 && y <= q.y + q.h + 4); return { panel: p.id, button: b?.id ?? null }; } return null; }
}
export const TYPE = { INK, SOFT, BLUE };
