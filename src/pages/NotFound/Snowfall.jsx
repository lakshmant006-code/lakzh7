import React, { useEffect, useRef } from "react";

/* Soft snowfall over the 404 page. Flakes are #ECFEFE, no outline, organic blobby shapes. */
export default function Snowfall() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0, flakes = [], rest = [], ledge = null, lt = 0;
    const make = (anywhere) => {
      const r = 1.6 + Math.random() ** 2 * 4.6;            // many small, a few big
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -r * 2, r, vy: 22 + r * 9 + Math.random() * 14, sway: 8 + Math.random() * 18, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 0.9, rot: Math.random() * 6.28, sx: 0.75 + Math.random() * 0.5, k: [0.12 + Math.random() * 0.14, 0.08 + Math.random() * 0.12] };
    };
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2); w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      const n = Math.round(Math.min(150, Math.max(45, (w * h) / 11000)));
      while (flakes.length < n) flakes.push(make(true)); flakes.length = n;
    };
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ECFEFE"; 
      for (const f of flakes) {
        const cx = f.x + Math.sin(f.ph) * f.sway, a = f.rot + f.ph * 0.3;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) { const t = (i / 24) * 6.2832, r = f.r * (1 + f.k[0] * Math.sin(t * 2 + a) + f.k[1] * Math.sin(t * 3 + f.rot * 2)); const x = cx + Math.cos(t) * r * f.sx, y = f.y + Math.sin(t) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.closePath(); ctx.fill();
      }
      for (const f of rest) {            // flakes that landed on the open part of the ledge, melting away
        ctx.globalAlpha = Math.min(1, f.life); ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * 1.2, f.r * 0.8, 0, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const findLedge = () => { const el = document.querySelector(".not-found-ledge"); if (!el) { ledge = null; return; } const r = el.getBoundingClientRect(); ledge = { x0: r.left + r.width * 0.83, x1: r.left + r.width * 0.9, y: r.top }; };
    const tick = (now) => {
      raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      for (let i = 0; i < flakes.length; i++) { const f = flakes[i]; f.y += f.vy * dt; f.ph += f.sp * dt; if (ledge && f.vy > 0 && f.y + f.r >= ledge.y && f.y - dt * f.vy + f.r < ledge.y) { const x = f.x + Math.sin(f.ph) * f.sway; if (x > ledge.x0 && x < ledge.x1 && Math.random() < 0.5) { rest.push({ x, y: ledge.y + f.r * 0.3, r: f.r, life: 2.5 + Math.random() * 2, k: f.k, rot: f.rot, sx: f.sx }); flakes[i] = make(false); continue; } }
        if (f.y - f.r > h) flakes[i] = make(false); }
      if (!lt || now - lt > 1000) { lt = now; findLedge(); }
      for (let i = rest.length - 1; i >= 0; i--) { rest[i].life -= dt; if (rest[i].life <= 0) rest.splice(i, 1); }
      draw();
    };
    size(); draw();
    window.addEventListener("resize", size);
    if (!still) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="snowfall" aria-hidden="true" />;
}
