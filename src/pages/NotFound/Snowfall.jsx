import React, { useEffect, useRef } from "react";

/* Soft snowfall over the 404 page. Flakes are #ECFEFE with a faint cool edge so they read on the pale background. */
export default function Snowfall() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0, flakes = [];
    const make = (anywhere) => {
      const r = 1.4 + Math.random() ** 2 * 4.2;            // many small, a few big
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : -r * 2, r, vy: 22 + r * 9 + Math.random() * 14, sway: 8 + Math.random() * 18, ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 0.9 };
    };
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2); w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      const n = Math.round(Math.min(150, Math.max(45, (w * h) / 11000)));
      while (flakes.length < n) flakes.push(make(true)); flakes.length = n;
    };
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ECFEFE"; ctx.strokeStyle = "rgba(120,160,172,.45)"; ctx.lineWidth = 0.8;
      for (const f of flakes) { ctx.beginPath(); ctx.arc(f.x + Math.sin(f.ph) * f.sway, f.y, f.r, 0, 6.2832); ctx.fill(); ctx.stroke(); }
    };
    const tick = (now) => {
      raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      for (let i = 0; i < flakes.length; i++) { const f = flakes[i]; f.y += f.vy * dt; f.ph += f.sp * dt; if (f.y - f.r > h) flakes[i] = make(false); }
      draw();
    };
    size(); draw();
    window.addEventListener("resize", size);
    if (!still) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="snowfall" aria-hidden="true" />;
}
