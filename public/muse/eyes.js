// Muse's eyes: the phone's camera, and which way the phone is pointing. The mathematics is plain functions, so it can be tested.
const { PI, sin, cos, tan, max, min, hypot, atan2, asin } = Math, RAD = PI / 180;

/* ---------- which way the phone points ---------- */
export const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qconj = q => [-q[0], -q[1], -q[2], q[3]];
export const turn = (q, [x, y, z]) => { const r = qmul(qmul(q, [x, y, z, 0]), qconj(q)); return [r[0], r[1], r[2]]; };
const about = (x, y, z, a) => [x * sin(a / 2), y * sin(a / 2), z * sin(a / 2), cos(a / 2)];
// Browser angles to a rotation, in a world with y up. The camera looks along its own -z.
export function facing(alpha, beta, gamma, screen = 0) {
  let q = qmul(qmul(about(0, 1, 0, alpha * RAD), about(1, 0, 0, beta * RAD)), about(0, 0, 1, -gamma * RAD));
  q = qmul(q, about(1, 0, 0, -PI / 2)); return qmul(q, about(0, 0, 1, -screen * RAD));
}
export const heading = ([x, y, z]) => ({ yaw: atan2(x, -z) / RAD, pitch: asin(max(-1, min(1, y / (hypot(x, y, z) || 1)))) / RAD });

/* ---------- from picture to room, and back ---------- */
const LONG = 0.5 / tan(33 * RAD);          // a phone's main camera sees about 66 degrees along its long side. An estimate, not a calibration.
export const focal = (w, h) => LONG * max(w, h);
export const rayOf = (x, y, w, h, f = focal(w, h)) => { const v = [(x - 0.5) * w, (0.5 - y) * h, -f], l = hypot(...v); return v.map(q => q / l); };
export const cover = (w, h, W, H) => max(W / w, H / h);
// Where a direction in the room falls on a screen of W by H that the picture covers. null if it is behind you.
export function onScreen(dir, q, w, h, W, H, f = focal(w, h)) {
  const [x, y, z] = turn(qconj(q), dir); if (z > -0.05) return null;
  const k = f * cover(w, h, W, H); return { x: W / 2 + (x / -z) * k, y: H / 2 - (y / -z) * k };
}
export const pictureToScreen = (x, y, w, h, W, H) => { const k = cover(w, h, W, H); return { x: W / 2 + (x - 0.5) * w * k, y: H / 2 + (y - 0.5) * h * k }; };

/* ---------- the camera ---------- */
export class CameraEyes {
  constructor(video) { this.video = video; this.q = null; this.live = false; this.small = document.createElement('canvas'); this.small.width = 96; this.small.height = 72; this.best = document.createElement('canvas'); }
  // Turning is optional: without it, labels stay where they were seen and fade.
  async senseTurning() {
    if (this.onTurn) return;
    try { if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) await DeviceMotionEvent.requestPermission(); } catch { return; }
    try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch { return; }
    this.onTurn = e => { if (e.alpha === null || e.beta === null) return; this.q = facing(e.alpha, e.beta, e.gamma, screen.orientation?.angle ?? window.orientation ?? 0); };
    addEventListener('deviceorientation', this.onTurn);
  }
  async open() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } } });
    this.video.srcObject = this.stream; await this.video.play(); this.live = true; this.score = -1;
    this.stream.getVideoTracks()[0].addEventListener('ended', () => this.onlost?.());
    this.timer = setInterval(() => this.sample(), 140);
  }
  // Keep the sharpest recent picture, so a moving phone does not send blur.
  sample() {
    const v = this.video, w = v.videoWidth, h = v.videoHeight; if (!this.live || !w) return;
    const c = this.small.getContext('2d', { willReadFrequently: true }); c.drawImage(v, 0, 0, 96, 72);
    const d = c.getImageData(0, 0, 96, 72).data, g = new Float32Array(96 * 72); let light = 0; for (let i = 0; i < g.length; i++) { g[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.6 + d[i * 4 + 2] * 0.1; light += g[i]; }
    let e = 0; for (let y = 1; y < 71; y++) for (let x = 1; x < 95; x++) { const i = y * 96 + x; e += Math.abs(4 * g[i] - g[i - 1] - g[i + 1] - g[i - 96] - g[i + 96]); }
    this.light = light / g.length; const s = e / g.length; this.score *= 0.93;
    if (s <= this.score) return;
    const k = min(1, 900 / max(w, h)); this.score = s; this.best.width = Math.round(w * k); this.best.height = Math.round(h * k);
    this.best.getContext('2d').drawImage(v, 0, 0, this.best.width, this.best.height); this.bestQ = this.q && [...this.q];
  }
  get size() { return [this.video.videoWidth || 4, this.video.videoHeight || 3]; }
  async picture() {
    if (this.score < 0) this.sample(); if (this.score < 0) return null;
    const q = this.bestQ, size = [this.best.width, this.best.height], blob = await new Promise(r => this.best.toBlob(r, 'image/jpeg', 0.74)); this.score = -1;
    return blob && { blob, q, size };
  }
  close() {
    this.live = false; clearInterval(this.timer); this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; this.video.srcObject = null;
    for (const c of [this.small, this.best]) c.getContext('2d').clearRect(0, 0, c.width, c.height); this.score = -1; this.bestQ = null;
  }
  // Which way the phone points is not sight, so it may stay on to look around the 3D model. This ends it.
  stopTurning() { if (this.onTurn) removeEventListener('deviceorientation', this.onTurn); this.onTurn = null; this.q = null; }
}
