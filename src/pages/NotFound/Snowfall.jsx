import React, { useEffect, useRef } from "react";

/* Snowfall over the 404 page. Flakes are #ECFEFE, no outline, organic blobs. They land: on the branches of the
   trees and on the snowy top of the 404 pill, rest there a while, then melt. */
const TREE_W = 205, TREE_H = 312;                 // tree.svg units
const REST = 13;                                  // seconds a landed flake stays, roughly

export default function Snowfall() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0, lookAt = 0, flakes = [], rest = [], pill = null, trees = [], profile = null;

    const make = (anywhere) => {
      const r = 1.6 + Math.random() ** 2 * 4.6;            // many small, a few big
      const f = { x: Math.random() * w, y: anywhere ? Math.random() * h : -r * 2, r, vy: 26 + r * 9 + Math.random() * 14, sway: 8 + Math.random() * 18, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 0.9, rot: Math.random() * 6.28, sx: 0.75 + Math.random() * 0.5, k: [0.12 + Math.random() * 0.14, 0.08 + Math.random() * 0.12], through: Math.random() < 0.2 };
      if (!anywhere && Math.random() < 0.35) {             // some are aimed, so the trees and the pill keep collecting
        if (pill && Math.random() < 0.45) f.x = pill.x + pill.w * (Math.random() < 0.7 ? 0.82 + Math.random() * 0.15 : 0.02 + Math.random() * 0.07);
        else if (trees.length) { const t = trees[Math.floor(Math.random() * trees.length)]; f.x = t.x + Math.random() * t.w; }
        f.sway *= 0.4;
      }
      return f;
    };
    const measure = () => {
      const p = document.querySelector(".not-found-ledge");
      if (p) { const r = p.getBoundingClientRect(); pill = { x: r.left, y: r.top, w: r.width, h: r.height }; } else pill = null;
      const box = document.querySelector(".not-found-trees"), base = box ? box.getBoundingClientRect().bottom : h;
      trees = [...document.querySelectorAll(".tree")].filter((el) => el.offsetWidth > 0)
        .map((el) => ({ el, x: el.offsetLeft, w: el.offsetWidth, base, a: 0 }));   // unrotated box; the sway is added when drawing
    };
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2); w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      const n = Math.round(Math.min(190, Math.max(60, (w * h) / 8000)));
      while (flakes.length < n) flakes.push(make(true)); flakes.length = n;
      rest = []; measure();
    };

    const blob = (x, y, f, r0, flat) => {
      const a = f.rot + (flat < 1 ? 0 : f.ph * 0.3); ctx.beginPath();
      for (let i = 0; i < 20; i++) { const t = (i / 20) * 6.2832, r = r0 * (1 + f.k[0] * Math.sin(t * 2 + a) + f.k[1] * Math.sin(t * 3 + f.rot * 2)); ctx.lineTo(x + Math.cos(t) * r * f.sx * (flat < 1 ? 1.35 : 1), y + Math.sin(t) * r * flat); }
      ctx.closePath(); ctx.fill();
    };
    const pillTop = (x) => { const R = Math.min(pill.w * 0.17, pill.h / 2), e = Math.min(x, pill.w - x); return e >= R ? 0 : R - Math.sqrt(Math.max(0, R * R - (R - e) ** 2)); };
    // height of the surface under x, or null
    const landing = (f, x) => {
      if (pill) { const lx = x - pill.x; if (lx > pill.w * 0.015 && lx < pill.w * 0.985) { const y = pill.y + pillTop(lx) - pill.w * 0.012; const q = lx / pill.w; return { y, s: null, lx, ly: y - pill.y, open: q < 0.085 || q > 0.825 }; } }
      if (profile && !f.through) for (const t of trees) {
        const lx = x - t.x; if (lx < 0 || lx >= t.w) continue;
        const top = profile[Math.floor((lx / t.w) * TREE_W)]; if (top == null) continue;
        const k = t.w / TREE_W; return { y: t.base - (TREE_H - top) * k, s: t.el, lx: lx - t.w / 2, ly: (top - TREE_H) * k, open: true };
      }
      return null;
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.fillStyle = "#ECFEFE";
      for (const f of flakes) blob(f.x + Math.sin(f.ph) * f.sway, f.y, f, f.r, 1);
      for (const t of trees) t.a = still ? 0 : ((parseFloat(getComputedStyle(t.el).rotate) || 0) * Math.PI) / 180;
      for (const s of rest) {
        const g = Math.min(1, s.life / 2.5); let x, y;      // shrinks as it melts
        if (s.el) { const t = trees.find((o) => o.el === s.el); if (!t) continue; const c = Math.cos(t.a), n = Math.sin(t.a); x = t.x + t.w / 2 + s.lx * c - s.ly * n; y = t.base + s.lx * n + s.ly * c; }
        else { if (!pill) continue; x = pill.x + s.lx; y = pill.y + s.ly; }
        blob(x, y, s.f, s.f.r * 1.15 * g, 0.72);
      }
    };
    const tick = (now) => {
      raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      if (now - lookAt > 500) { lookAt = now; measure(); }
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i], y0 = f.y; f.y += f.vy * dt; f.ph += f.sp * dt;
        const x = f.x + Math.sin(f.ph) * f.sway, hit = landing(f, x);
        if (hit && f.y >= hit.y && y0 < hit.y + 1) {        // touched down
          if (hit.open) rest.push({ el: hit.s, lx: hit.lx, ly: hit.ly, f, life: REST * (0.7 + Math.random() * 0.6) });
          flakes[i] = make(false);
        } else if (f.y - f.r > h) flakes[i] = make(false);
      }
      for (let i = rest.length - 1; i >= 0; i--) { rest[i].life -= dt; if (rest[i].life <= 0) rest.splice(i, 1); }
      draw();
    };

    // the top outline of the tree drawing, column by column: where snow can sit
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas"); c.width = TREE_W; c.height = TREE_H; const g = c.getContext("2d"); g.drawImage(img, 0, 0, TREE_W, TREE_H);
        const d = g.getImageData(0, 0, TREE_W, TREE_H).data;
        profile = Array.from({ length: TREE_W }, (_, x) => { for (let y = 0; y < TREE_H; y++) if (d[(y * TREE_W + x) * 4 + 3] > 120) return y; return null; });
      } catch (e) { profile = null; }
    };
    img.src = "/404/tree.svg";

    size(); draw();
    window.addEventListener("resize", size);
    if (!still) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="snowfall" aria-hidden="true" />;
}
