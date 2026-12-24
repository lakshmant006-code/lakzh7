import React, { useEffect, useRef } from "react";

/* The 404 cat, drawn by Lakshman in Figma. Only the face shape (Vector 176) is elastic: pull it and it stretches
   a little while the cat squints (> <, Vectors 200/201) and shivers "no, don't". Eyes, nose, paws and scarf never
   deform. Left alone for 2 s the cat falls asleep (closed eyes) and the page floats a Zzz above it. */
const LAYERS = ["head", "eyes", "paws", "nose", "scarf"];      // draw order

const W = 211, H = 200;                 // art size in "units"
const COLS = 30, ROWS = 28;             // mesh
const PUPILS = [{ x: 75.4, y: 73.0, rx: 4.1, ry: 4.4 }, { x: 115.6, y: 72.4, rx: 4.1, ry: 4.1 }];
const SIGMA = 34;                       // how wide a pull spreads, in units
const MAX_PULL = 42;                    // furthest the grabbed spot may travel
const K = 210, DAMP = 9.5;              // firm and well damped: a small give and one soft settle

export default function JellyCat({ onSleep }) {
  const canvas = useRef(null);

  useEffect(() => {
    const cv = canvas.current, ctx = cv.getContext("2d");
    let alive = true, raf = 0, imgs = null, srcs = null, src = null, u = 1, srcPx = null;
    const N = (COLS + 1) * (ROWS + 1);
    const rx = new Float32Array(N), ry = new Float32Array(N);
    const dx = new Float32Array(N), dy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
    const wgt = new Float32Array(N), kk = new Float32Array(N);
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) { const n = j * (COLS + 1) + i; rx[n] = (i / COLS) * W; ry[n] = (j / ROWS) * H; }
    const pull = { on: false, gx: 0, gy: 0, tx: 0, ty: 0, pid: null };
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    let last = 0, dirty = true, t0 = 0, lastAct = 0, releasedAt = -1e9, mode = "awake", shake = 0, shook = false, sx = 0, sy = 0;   // sx, sy: the shiver, face only
    const sleepCb = onSleep;

    const size = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      cv.width = Math.max(2, Math.round(r.width * dpr)); cv.height = Math.max(2, Math.round(r.width * dpr * H / W));
      u = cv.width / W;
      if (imgs) {
        srcs = {};
        for (const k of LAYERS) { const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; c.getContext("2d").drawImage(imgs[k], 0, 0, cv.width, cv.height); srcs[k] = c; }
        src = srcs.head;
        try { srcPx = src.getContext("2d").getImageData(0, 0, cv.width, cv.height).data; } catch (e) { srcPx = null; }
      }
      dirty = true;
    };

    Promise.all(LAYERS.map((k) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res([k, im]); im.onerror = rej; im.src = `/404/cat-${k}.svg`; })))
      .then((all) => { if (!alive) return; imgs = Object.fromEntries(all); size(); }).catch(() => {});
    const ro = new ResizeObserver(size); ro.observe(cv);

    const toUnits = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
    const solid = (x, y) => {
      if (!srcPx) return true;
      const R = 5; // be generous: a few units around the ink also count
      for (let a = -R; a <= R; a += R) for (let b = -R; b <= R; b += R) {
        const px = Math.round((x + a) * u), py = Math.round((y + b) * u);
        if (px >= 0 && py >= 0 && px < cv.width && py < cv.height && srcPx[(py * cv.width + px) * 4 + 3] > 40) return true;
      }
      return false;
    };
    const setWeights = (gx, gy) => {
      for (let n = 0; n < N; n++) {
        const d2 = (rx[n] - gx) ** 2 + (ry[n] - gy) ** 2;
        let w = Math.exp(-d2 / (2 * SIGMA * SIGMA));
        const tuck = Math.min(1, Math.max(0, (ry[n] - 92) / 30)); w *= 1 - 0.92 * tuck * tuck * (3 - 2 * tuck);   // the chin stays tucked in the scarf
        wgt[n] = w; kk[n] = K * (0.85 + 0.15 * w);
      }
    };
    const onDown = (e) => {
      const p = toUnits(e); if (p.y > 120 || !solid(p.x, p.y)) return;   // pull the head and cheeks, not the paws
      pull.on = true; lastAct = performance.now(); pull.gx = p.x; pull.gy = p.y; pull.tx = 0; pull.ty = 0; pull.pid = e.pointerId;
      setWeights(p.x, p.y); cv.setPointerCapture(e.pointerId); cv.classList.add("grabbing"); e.preventDefault();
    };
    const onMove = (e) => {
      const p = toUnits(e);
      if (pull.on && e.pointerId === pull.pid) {
        let ox = p.x - pull.gx, oy = p.y - pull.gy; const m = Math.hypot(ox, oy);
        if (m > 0.01) { const s = (MAX_PULL * (1 - Math.exp(-m / MAX_PULL))) / m; ox *= s; oy *= s; }   // soft limit
        pull.tx = ox; pull.ty = oy;
      }
      look.tx = Math.max(-1, Math.min(1, (p.x - W / 2) / 90)); look.ty = Math.max(-1, Math.min(1, (p.y - 70) / 70));
    };
    const onUp = (e) => {
      if (!pull.on || e.pointerId !== pull.pid) return;
      pull.on = false; releasedAt = lastAct = performance.now(); pull.tx = 0; pull.ty = 0; look.tx = 0; look.ty = 0; cv.classList.remove("grabbing");
      try { cv.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
    };
    const onHover = (e) => { if (e.pointerType === "mouse" && !pull.on) { const p = toUnits(e); cv.style.cursor = p.y <= 120 && solid(p.x, p.y) ? "grab" : "default"; } };
    cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointermove", onMove); cv.addEventListener("pointermove", onHover);
    cv.addEventListener("pointerup", onUp); cv.addEventListener("pointercancel", onUp);
    const onWin = (e) => { if (!pull.on) { look.tx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2)); look.ty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.4) * 2)); } };
    window.addEventListener("pointermove", onWin);

    const tri = (a, b, c) => {            // draw one mesh triangle: source = rest positions, destination = displaced
      const x0 = rx[a] * u, y0 = ry[a] * u, x1 = rx[b] * u, y1 = ry[b] * u, x2 = rx[c] * u, y2 = ry[c] * u;
      const X0 = (rx[a] + dx[a] + sx) * u, Y0 = (ry[a] + dy[a] + sy) * u, X1 = (rx[b] + dx[b] + sx) * u, Y1 = (ry[b] + dy[b] + sy) * u, X2 = (rx[c] + dx[c] + sx) * u, Y2 = (ry[c] + dy[c] + sy) * u;
      const den = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1); if (Math.abs(den) < 1e-6) return;
      const A = (X0 * (y1 - y2) + X1 * (y2 - y0) + X2 * (y0 - y1)) / den, B = (Y0 * (y1 - y2) + Y1 * (y2 - y0) + Y2 * (y0 - y1)) / den;
      const C = (X0 * (x2 - x1) + X1 * (x0 - x2) + X2 * (x1 - x0)) / den, D = (Y0 * (x2 - x1) + Y1 * (x0 - x2) + Y2 * (x1 - x0)) / den;
      const E = (X0 * (x1 * y2 - x2 * y1) + X1 * (x2 * y0 - x0 * y2) + X2 * (x0 * y1 - x1 * y0)) / den, F = (Y0 * (x1 * y2 - x2 * y1) + Y1 * (x2 * y0 - x0 * y2) + Y2 * (x0 * y1 - x1 * y0)) / den;
      const cx = (X0 + X1 + X2) / 3, cy = (Y0 + Y1 + Y2) / 3, g = 2.6;   // grow the clip a hair so no seams show
      const ex = (X, Y) => { const l = Math.hypot(X - cx, Y - cy) || 1; return [X + ((X - cx) / l) * g, Y + ((Y - cy) / l) * g]; };
      const p0 = ex(X0, Y0), p1 = ex(X1, Y1), p2 = ex(X2, Y2);
      ctx.save(); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.closePath(); ctx.clip();
      ctx.setTransform(A, B, C, D, E, F); ctx.drawImage(src, 0, 0); ctx.restore();
    };
    const disp = (x, y) => {              // displacement of the art at a point (bilinear on the mesh)
      const fx = Math.min(COLS - 0.001, Math.max(0, (x / W) * COLS)), fy = Math.min(ROWS - 0.001, Math.max(0, (y / H) * ROWS));
      const i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j, a = j * (COLS + 1) + i, b = a + 1, c = a + COLS + 1, d = c + 1;
      const f = (arr) => (arr[a] * (1 - tx) + arr[b] * tx) * (1 - ty) + (arr[c] * (1 - tx) + arr[d] * tx) * ty;
      return [f(dx), f(dy)];
    };

    const frame = (now) => {
      if (!alive) return; raf = requestAnimationFrame(frame);
      if (!t0) t0 = now; const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now;
      if (!imgs || !srcs) return;
      // physics (fixed small steps keep the springs stable)
      let energy = 0; const steps = Math.max(1, Math.round(dt / 0.004)), h = dt / steps, breathe = Math.sin((now - t0) / 1000 * 1.7) * 0.6;
      for (let s = 0; s < steps; s++) for (let n = 0; n < N; n++) {
        const idle = (ry[n] < 118 ? 1 : 0) * (1 - Math.abs(rx[n] - W / 2) / W) * breathe * 0.35;
        const tx = pull.on ? pull.tx * wgt[n] : 0, ty = (pull.on ? pull.ty * wgt[n] : 0) + idle;
        vx[n] += (kk[n] * (tx - dx[n]) - DAMP * vx[n]) * h; vy[n] += (kk[n] * (ty - dy[n]) - DAMP * vy[n]) * h;
        dx[n] += vx[n] * h; dy[n] += vy[n] * h;
      }
      for (let n = 0; n < N; n++) energy += Math.abs(vx[n]) + Math.abs(vy[n]) + Math.abs(dx[n]) + Math.abs(dy[n]);
      if (pull.on) { look.tx = Math.max(-1, Math.min(1, (pull.tx / MAX_PULL) * 1.6)); look.ty = Math.max(-1, Math.min(1, (pull.ty / MAX_PULL) * 1.6)); }   // eyes look where it is pulled
      look.x += (look.tx - look.x) * Math.min(1, dt * 14); look.y += (look.ty - look.y) * Math.min(1, dt * 14);
      if (!lastAct) lastAct = now;
      const nm = pull.on || now - releasedAt < 700 ? "squint" : now - lastAct > 2000 ? "asleep" : "awake";
      if (nm !== mode) { mode = nm; dirty = true; if (sleepCb) sleepCb(mode === "asleep"); }
      const want = pull.on ? 1 : Math.max(0, 1 - (now - releasedAt) / 900);   // shiver while pulled, fading after
      shake += (want - shake) * Math.min(1, dt * 12);
      sx = sy = 0;
      if (shake > 0.01) { sx = Math.sin(now / 1000 * 62) * 1.9 * shake; sy = Math.sin(now / 1000 * 47 + 1) * 0.45 * shake; dirty = true; shook = true; }
      else if (shook) { shook = false; dirty = true; }
      if (!dirty && !pull.on && energy < 3 && Math.abs(look.tx - look.x) < 0.004 && Math.abs(look.ty - look.y) < 0.004 && Math.abs(breathe) < 0.01) return;
      dirty = false;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      let moved = 0; for (let n = 0; n < N; n++) moved = Math.max(moved, Math.abs(dx[n]), Math.abs(dy[n]));
      if (moved < 0.05) ctx.drawImage(src, sx * u, sy * u);     // at rest: the plain picture, no mesh
      else for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) { const a = j * (COLS + 1) + i, b = a + 1, c = a + COLS + 1, d = c + 1; tri(a, b, c); tri(b, d, c); }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (mode === "awake") {
        ctx.drawImage(srcs.eyes, sx * u, sy * u);
        for (const p of PUPILS) { ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse((p.x + sx + look.x * 3.1) * u, (p.y + sy + look.y * 2.0) * u, p.rx * u, p.ry * u, 0, 0, Math.PI * 2); ctx.fill(); }
      } else {
        ctx.setTransform(u, 0, 0, u, sx * u, sy * u); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
        if (mode === "squint") {      // Vector 200 ">" and Vector 201 "<"
          ctx.moveTo(63.5 + 0.4, 65 + 0.9); ctx.lineTo(63.5 + 12.4, 65 + 6.9); ctx.lineTo(63.5 + 0.4, 65 + 9.9);
          ctx.moveTo(110.75 + 14, 66.75 + 0.9); ctx.lineTo(110.75 + 2.5, 66.75 + 6.4); ctx.lineTo(110.75 + 12.5, 66.75 + 10.4);
        } else {                      // asleep: two closed, happy arcs
          for (const p of PUPILS) { ctx.moveTo(p.x - 7, p.y - 1); ctx.quadraticCurveTo(p.x, p.y + 6, p.x + 7, p.y - 1); }
        }
        ctx.stroke(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.drawImage(srcs.paws, 0, 0); ctx.drawImage(srcs.nose, sx * u, sy * u); ctx.drawImage(srcs.scarf, 0, 0);
    };
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("pointermove", onWin); };
  }, []);

  return <canvas ref={canvas} className="jelly-cat" role="img" aria-label="A sleepy black cat peeking over a ledge. Pull its face and it squints and shivers." />;
}
