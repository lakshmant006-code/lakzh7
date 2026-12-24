import React, { useEffect, useRef } from "react";
import { HEAD } from "./art";

/* The 404 cat, drawn by Lakshman in Figma. Only the face shape (Vector 176) is elastic: pull it and its outline
   bends a little while the cat squints (> <, Vectors 200/201) and shivers "no, don't". Eyes and nose never deform;
   paws and scarf are a still picture on top. Left alone for 2 s the cat falls asleep and the page floats a Zzz.
   Cheap on phones: one filled path, one spring, and the loop stops completely once the cat is asleep. */
const VX = -30, VY = -45, VW = 271, VH = 210;    // what the canvas shows of the 211 x 200 drawing: extra room so a pull is never cut off
const PUPILS = [{ x: 77.9, y: 81.0, rx: 4.1, ry: 4.4 }, { x: 118.1, y: 80.4, rx: 4.1, ry: 4.1 }];
const EYES = "M10.1 10.8C16.8 12 20.5 9.6 21.5 8.3C19.8 6.6 15.4 3 11.2 1.6C6.9 .3 2.3 2 .6 3C1 5.1 3.4 9.7 10.1 10.8ZM49.1 .7C44.9 1.4 42.3 6.2 41.6 8.5C43.5 10.4 49.6 10.4 53.4 9.8C56.4 9.4 58.9 4.6 59.7 2.3C58 1.5 53.3 0 49.1 .7Z";
const NOSE = "M0 8.2c5.6.5 7.3-2.8 8-8 1 5 2.6 9.5 9 9";
const SIGMA = 34;                                // how wide a pull spreads, in units
const MAX_PULL = 42;                             // furthest the grabbed spot may travel
const K = 210, DAMP = 9.5;                       // firm and well damped: a small give and one soft settle
const clamp = (v) => Math.max(-1, Math.min(1, v));

export default function JellyCat({ onSleep }) {
  const canvas = useRef(null);

  useEffect(() => {
    const cv = canvas.current, ctx = cv.getContext("2d");
    const eyes = new Path2D(EYES), nose = new Path2D(NOSE), rest = new Path2D();
    const parts = HEAD.map((a) => { const p = Float32Array.from(a); for (let i = 0; i < p.length; i += 2) i ? rest.lineTo(p[i], p[i + 1]) : rest.moveTo(p[i], p[i + 1]); rest.closePath(); return { p, w: new Float32Array(p.length / 2) }; });
    const pull = { on: false, gx: 0, gy: 0, tx: 0, ty: 0, pid: null };
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0, last = 0, u = 1, dirty = true, lastAct = 0, releasedAt = -1e9, mode = "awake", shake = 0;
    let dx = 0, dy = 0, vx = 0, vy = 0;          // the one spring: how far the grabbed spot has moved

    const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const size = () => {
      const r = cv.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(2, Math.round(r * dpr)); cv.height = Math.max(2, Math.round((r * dpr * VH) / VW));
      u = cv.width / VW; dirty = true; wake();
    };
    const toUnits = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * VW + VX, y: ((e.clientY - r.top) / r.height) * VH + VY }; };
    const solid = ({ x, y }) => {                // on the face, or within a few units of it (fingers are big)
      if (y > 122) return false;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); let hit = false;
      for (const [a, b] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]]) if (ctx.isPointInPath(rest, x + a, y + b)) { hit = true; break; }
      ctx.restore(); return hit;
    };
    const onDown = (e) => {
      const p = toUnits(e); if (pull.on || !solid(p)) return;
      Object.assign(pull, { on: true, gx: p.x, gy: p.y, tx: 0, ty: 0, pid: e.pointerId });
      for (const s of parts) for (let i = 0; i < s.w.length; i++) {
        const x = s.p[i * 2], y = s.p[i * 2 + 1], t = Math.min(1, Math.max(0, (y - 98) / 28));
        s.w[i] = Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / (2 * SIGMA * SIGMA)) * (1 - 0.92 * t * t * (3 - 2 * t));   // the chin stays tucked in the scarf
      }
      dx = dy = vx = vy = 0; lastAct = performance.now();
      shake = 1; window.dispatchEvent(new Event("cat-shake"));      // Snowfall throws the settled snow off
      cv.setPointerCapture(e.pointerId); cv.classList.add("grabbing"); e.preventDefault(); wake();
    };
    const onMove = (e) => {
      if (pull.on) {
        if (e.pointerId !== pull.pid) return;
        const p = toUnits(e); const ox = p.x - pull.gx, oy = p.y - pull.gy, m = Math.hypot(ox, oy);
        const s = m > 0.01 ? (MAX_PULL * (1 - Math.exp(-m / MAX_PULL))) / m : 0;      // soft limit
        pull.tx = ox * s; pull.ty = oy * s;
      } else {
        look.tx = clamp((e.clientX / window.innerWidth - 0.5) * 2); look.ty = clamp((e.clientY / window.innerHeight - 0.4) * 2);
        if (e.pointerType === "mouse" && e.target === cv) cv.style.cursor = solid(toUnits(e)) ? "grab" : "default";
      }
    };
    const onUp = (e) => {
      if (!pull.on || e.pointerId !== pull.pid) return;
      pull.on = false; releasedAt = lastAct = performance.now(); pull.tx = pull.ty = look.tx = look.ty = 0;
      cv.classList.remove("grabbing"); window.dispatchEvent(new Event("cat-calm")); wake();
    };

    const draw = (sx, sy) => {
      const base = () => ctx.setTransform(u, 0, 0, u, (sx - VX) * u, (sy - VY) * u);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); base();
      ctx.fillStyle = "#000";
      if (Math.abs(dx) + Math.abs(dy) < 0.05) ctx.fill(rest);
      else {
        ctx.beginPath();
        for (const { p, w } of parts) { for (let i = 0; i < w.length; i++) { const x = p[i * 2] + dx * w[i], y = p[i * 2 + 1] + dy * w[i]; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
        ctx.fill();
      }
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.lineCap = ctx.lineJoin = "round";
      if (mode === "awake") {
        ctx.translate(67.68, 75); ctx.fillStyle = "#fff"; ctx.fill(eyes); base(); ctx.fillStyle = "#000";
        for (const p of PUPILS) { ctx.beginPath(); ctx.ellipse(p.x + look.x * 3.1, p.y + look.y * 2, p.rx, p.ry, 0, 0, Math.PI * 2); ctx.fill(); }
      } else {
        ctx.beginPath();
        if (mode === "squint") {      // Vector 200 ">" and Vector 201 "<"
          ctx.moveTo(66.4, 73.9); ctx.lineTo(78.4, 79.9); ctx.lineTo(66.4, 82.9);
          ctx.moveTo(127.25, 75.65); ctx.lineTo(115.75, 81.15); ctx.lineTo(125.75, 85.15);
        } else for (const p of PUPILS) { ctx.moveTo(p.x - 7, p.y - 1); ctx.quadraticCurveTo(p.x, p.y + 6, p.x + 7, p.y - 1); }   // asleep
        ctx.stroke();
      }
      ctx.translate(88, 95.5); ctx.lineCap = "butt"; ctx.lineJoin = "miter"; ctx.stroke(nose);
    };

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now;
      if (!lastAct) lastAct = now;
      const n = Math.max(1, Math.round(dt / 0.004)), h = dt / n;      // small fixed steps keep the spring steady
      for (let i = 0; i < n; i++) { vx += (K * (pull.tx - dx) - DAMP * vx) * h; vy += (K * (pull.ty - dy) - DAMP * vy) * h; dx += vx * h; dy += vy * h; }
      const moving = pull.on || Math.abs(dx) + Math.abs(dy) > 0.05 || Math.abs(vx) + Math.abs(vy) > 0.5;

      const m = pull.on || now - releasedAt < 700 ? "squint" : now - lastAct > 2000 ? "asleep" : "awake";
      if (m !== mode) { mode = m; dirty = true; if (onSleep) onSleep(m === "asleep"); }
      const want = pull.on ? 1 : Math.max(0, 1 - (now - releasedAt) / 900);      // shiver while pulled, fading after
      shake += (want - shake) * Math.min(1, dt * 12);
      const shaking = shake > 0.01;
      const lx = look.x, ly = look.y; look.x += (look.tx - lx) * Math.min(1, dt * 14); look.y += (look.ty - ly) * Math.min(1, dt * 14);
      const looking = mode === "awake" && Math.abs(look.x - lx) + Math.abs(look.y - ly) > 0.002;

      if (dirty || moving || shaking || looking) {
        const s = now / 1000; draw(shaking ? Math.sin(s * 50) * shake : 0, shaking ? Math.sin(s * 38 + 1) * 0.25 * shake : 0);
        dirty = moving || shaking;              // one last clean frame after everything settles
      } else if (mode === "asleep") { cancelAnimationFrame(raf); raf = 0; }      // nothing to do until someone pulls
    }

    const ro = new ResizeObserver(size); ro.observe(cv); size();
    cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointerup", onUp); cv.addEventListener("pointercancel", onUp);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { cancelAnimationFrame(raf); raf = -1; ro.disconnect(); window.removeEventListener("pointermove", onMove); cv.removeEventListener("pointerdown", onDown); cv.removeEventListener("pointerup", onUp); cv.removeEventListener("pointercancel", onUp); };
  }, [onSleep]);

  return (
    <>
      <canvas ref={canvas} className="jelly-cat" role="img" aria-label="A sleepy black cat peeking over a ledge. Pull its face and it squints and shivers." />
      <img className="cat-body" src="/404/cat-body.webp" width="844" height="800" alt="" draggable="false" />
    </>
  );
}
