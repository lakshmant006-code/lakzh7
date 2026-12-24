import React, { useEffect, useRef } from "react";
import { TREE_TOP, CAT_TOP } from "./art";

/* Snowfall over the 404 page. Flakes are #ECFEFE, no outline, organic blobs. They land: on the branches of the
   trees, on the snowy top of the 404 pill, and in a small heap on the cat, until a tap makes it shake the snow off.
   It also sways the trees, so the snow
   lying on them moves with them. Flakes are stamped from a few ready-made blobs, which is light on phones. */
const TREE_W = 205, TREE_H = 312;                 // tree drawing units
const REST = 13;                                  // seconds a landed flake stays, roughly
const CAT_W = 211, HEAP = 7, CAT_MAX = 150;       // cat drawing width, tallest heap (units), most flakes on the cat
const STAMPS = 10, STAMP = 48, CORE = 16;         // number of blob shapes, picture size, blob radius in it

const makeStamps = () => Array.from({ length: STAMPS }, () => {
  const c = document.createElement("canvas"); c.width = c.height = STAMP; const g = c.getContext("2d");
  const a = Math.random() * 6.28, b = Math.random() * 6.28, k = 0.12 + Math.random() * 0.14, l = 0.08 + Math.random() * 0.12, sx = 0.75 + Math.random() * 0.4;
  g.fillStyle = "#ECFEFE"; g.beginPath();
  for (let i = 0; i < 28; i++) { const t = (i / 28) * 6.2832, r = CORE * (1 + k * Math.sin(t * 2 + a) + l * Math.sin(t * 3 + b)); g.lineTo(STAMP / 2 + Math.cos(t) * r * sx, STAMP / 2 + Math.sin(t) * r); }
  g.closePath(); g.fill(); return c;
});

export default function Snowfall() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d"), stamps = makeStamps();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0, lookAt = 0, flakes = [], rest = [], pill = null, trees = [], cat = null, busy = false, fly = [];
    const heap = new Float32Array(CAT_W);          // how high the snow lies on each column of the cat

    const make = (anywhere) => {
      const r = 1.6 + Math.random() ** 2 * 4.6;            // many small, a few big
      const f = { x: Math.random() * w, y: anywhere ? Math.random() * h : -r * 2, r, vy: 26 + r * 9 + Math.random() * 14, sway: 8 + Math.random() * 18, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 0.9, c: stamps[Math.floor(Math.random() * STAMPS)], through: Math.random() < 0.2 };
      if (!anywhere && Math.random() < 0.35) {             // some are aimed, so the trees and the pill keep collecting
        const pick = Math.random();
        if (cat && pick < 0.35) f.x = cat.x + cat.w * (0.22 + Math.random() * 0.5);
        else if (pill && pick < 0.6) f.x = pill.x + pill.w * (Math.random() < 0.7 ? 0.82 + Math.random() * 0.15 : 0.02 + Math.random() * 0.07);
        else if (trees.length) { const t = trees[Math.floor(Math.random() * trees.length)]; f.x = t.x + Math.random() * t.w; }
        f.sway *= 0.4;
      }
      return f;
    };
    const measure = () => {
      const p = document.querySelector(".not-found-ledge");
      if (p) { const r = p.getBoundingClientRect(); pill = { x: r.left, y: r.top, w: r.width, h: r.height }; } else pill = null;
      const c = document.querySelector(".cat-body");
      if (c) { const r = c.getBoundingClientRect(); cat = { x: r.left, y: r.top, w: r.width }; } else cat = null;
      const box = document.querySelector(".not-found-trees"), base = box ? box.getBoundingClientRect().bottom : h;
      trees = [...document.querySelectorAll(".tree")].map((el, i) => ({ el, x: el.offsetLeft, w: el.offsetWidth, base, a: 0, i })).filter((t) => t.w > 0);
    };
    const size = () => {
      const nw = cv.clientWidth, nh = cv.clientHeight, first = !w;
      if (nw === w && nh === h) return;
      if (nw !== w) { rest = []; heap.fill(0); }
      w = nw; h = nh; dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.5 : 2);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      const n = Math.round(Math.min(170, Math.max(44, (w * h) / 8000)));
      while (flakes.length < n) flakes.push(make(first)); flakes.length = n;
      measure(); draw();
    };

    const stamp = (c, x, y, r, sx, sy) => { const s = (r * STAMP) / CORE, a = s * sx, b = s * sy; ctx.drawImage(c, x - a / 2, y - b / 2, a, b); };
    const pillTop = (x) => { const R = Math.min(pill.w * 0.17, pill.h / 2), e = Math.min(x, pill.w - x); return e >= R ? 0 : R - Math.sqrt(Math.max(0, R * R - (R - e) ** 2)); };
    // the surface under x, or null
    const landing = (f, x) => {
      if (cat && !busy) {
        const k = cat.w / CAT_W, i = Math.floor((x - cat.x) / k), top = i >= 0 && i < CAT_W ? CAT_TOP[i] : -1;
        if (top >= 0) { const l = CAT_TOP[Math.max(0, i - 2)], r = CAT_TOP[Math.min(CAT_W - 1, i + 2)], ly = top - heap[i]; return { y: cat.y + ly * k, cat: true, i, lx: (x - cat.x) / k, ly, open: l >= 0 && r >= 0 && Math.abs(l - r) < 11 }; }   // too steep: it slides off
      }
      if (pill) { const lx = x - pill.x, q = lx / pill.w; if (q > 0.015 && q < 0.985) { const y = pill.y + pillTop(lx) - pill.w * 0.012; return { y, el: null, lx, ly: y - pill.y, open: q < 0.085 || q > 0.825 }; } }
      if (!f.through) for (const t of trees) {
        const lx = x - t.x; if (lx < 0 || lx >= t.w) continue;
        const top = TREE_TOP[Math.floor((lx / t.w) * TREE_W)]; if (top < 0) continue;
        const k = t.w / TREE_W; return { y: t.base - (TREE_H - top) * k, el: t.el, lx: lx - t.w / 2, ly: (top - TREE_H) * k, open: true };
      }
      return null;
    };

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const f of flakes) stamp(f.c, f.x + Math.sin(f.ph) * f.sway, f.y, f.r, 1, 1);
      for (const s of rest) {
        const g = Math.min(1, s.life / 2.5); let x, y;      // shrinks as it melts
        if (s.cat) { if (!cat) continue; const k = cat.w / CAT_W; x = cat.x + s.lx * k; y = cat.y + s.ly * k; }
        else if (s.el) { const t = trees.find((o) => o.el === s.el); if (!t) continue; const c = Math.cos(t.a), n = Math.sin(t.a); x = t.x + t.w / 2 + s.lx * c - s.ly * n; y = t.base + s.lx * n + s.ly * c; }
        else { if (!pill) continue; x = pill.x + s.lx; y = pill.y + s.ly; }
        stamp(s.c, x, y, s.r * 1.15 * g, 1.35, 0.72);
      }
      for (const s of fly) stamp(s.c, s.x, s.y, s.r * Math.min(1, s.life * 2.5), 1, 1);
    }
    const tick = (now) => {
      raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      if (now - lookAt > 1000) { lookAt = now; measure(); }
      for (const t of trees) { t.a = 0.0157 * Math.sin((now / 6000) * 6.2832 + t.i * 1.9); t.el.style.transform = `rotate(${t.a.toFixed(5)}rad)`; }
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i], y0 = f.y; f.y += f.vy * dt; f.ph += f.sp * dt;
        const hit = landing(f, f.x + Math.sin(f.ph) * f.sway);
        if (hit && f.y >= hit.y && y0 < hit.y + 1) {        // touched down
          if (hit.cat) {
            if (hit.open && rest.reduce((n, s) => n + (s.cat ? 1 : 0), 0) < CAT_MAX) {
              const rise = f.r * 0.3; for (let j = Math.max(0, hit.i - 4); j <= Math.min(CAT_W - 1, hit.i + 4); j++) heap[j] = Math.min(HEAP, heap[j] + rise * (1 - Math.abs(j - hit.i) / 5));
              rest.push({ cat: true, i: hit.i, rise, lx: hit.lx, ly: hit.ly, r: f.r, c: f.c, life: 45 + Math.random() * 30 });
            }
          } else if (hit.open) rest.push({ el: hit.el, lx: hit.lx, ly: hit.ly, r: f.r, c: f.c, life: REST * (0.7 + Math.random() * 0.6) });
          flakes[i] = make(false);
        } else if (f.y - f.r > h) flakes[i] = make(false);
      }
      for (let i = rest.length - 1; i >= 0; i--) {
        const s = rest[i]; s.life -= dt; if (s.life > 0) continue;
        if (s.cat) for (let j = Math.max(0, s.i - 4); j <= Math.min(CAT_W - 1, s.i + 4); j++) heap[j] = Math.max(0, heap[j] - s.rise * (1 - Math.abs(j - s.i) / 5));
        rest.splice(i, 1);
      }
      for (let i = fly.length - 1; i >= 0; i--) { const s = fly[i]; s.life -= dt; s.vy += 520 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.life <= 0) fly.splice(i, 1); }
      draw();
    };

    // a tap on the cat: everything lying on it is flung off to the sides
    const shakeOff = () => {
      busy = true; heap.fill(0); if (!cat) return; const k = cat.w / CAT_W;
      for (const s of rest) if (s.cat) { const side = (s.lx - CAT_W * 0.47) / 50 + (Math.random() - 0.5) * 1.2; fly.push({ c: s.c, r: s.r, x: cat.x + s.lx * k, y: cat.y + s.ly * k, vx: side * 130, vy: -70 - Math.random() * 170, life: 0.9 + Math.random() * 0.5 }); }
      rest = rest.filter((s) => !s.cat); if (still) { fly = []; draw(); }
    };
    const calm = () => { busy = false; };

    size();
    window.addEventListener("cat-shake", shakeOff); window.addEventListener("cat-calm", calm);
    window.addEventListener("resize", size);
    if (!still) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); window.removeEventListener("cat-shake", shakeOff); window.removeEventListener("cat-calm", calm); };
  }, []);
  return <canvas ref={ref} className="snowfall" aria-hidden="true" />;
}
