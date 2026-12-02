import React, { useEffect, useRef } from "react";
import { EYE_LEFT, EYE_RIGHT, PUPIL } from "./eyeShapes";
import "./PortraitEyes.css";

/* The hand-painted portrait from Figma (Group 5). The painting is a transparent image, so it sits straight on the page.
   On top of it, the two eye whites (Vector 42 and 44) cover the painted eyes, and the two pupils (Vector 43 and 45)
   follow the cursor. Everything lives in one SVG on the Figma coordinates (978 x 1608), so it scales as one piece. */

const W = 978;
const H = 1608;

// Pupil rest centres in Figma coordinates (the centres of Vector 43 and Vector 45)
const PUPILS = [
  { cx: 397.04, cy: 613.99 },
  { cx: 588.04, cy: 619.99 },
];
// Where each pupil is drawn: its exported SVG is 26.42 x 22.40, centred on the rest centre
const PUPIL_W = 26.4189;
const PUPIL_H = 22.4026;

// How far a pupil can travel from rest (Figma px) so it stays inside the eye white
const MAX_X = 13;
const MAX_Y = 7;
const FOLLOW = 0.16; // easing per frame: lower is lazier

const PortraitEyes = ({ className = "" }) => {
  const svgRef = useRef(null);
  const pupilRefs = useRef([]);
  const blinkRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const target = PUPILS.map(() => ({ x: 0, y: 0 }));
    const current = PUPILS.map(() => ({ x: 0, y: 0 }));
    let raf = 0;

    const paint = () => {
      let moving = false;
      current.forEach((c, i) => {
        const t = target[i];
        c.x += (t.x - c.x) * FOLLOW;
        c.y += (t.y - c.y) * FOLLOW;
        if (Math.abs(t.x - c.x) > 0.02 || Math.abs(t.y - c.y) > 0.02) moving = true;
        else { c.x = t.x; c.y = t.y; }
        pupilRefs.current[i]?.setAttribute("transform", `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})`);
      });
      raf = moving ? requestAnimationFrame(paint) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };

    const lookAt = (clientX, clientY) => {
      const r = svg.getBoundingClientRect();
      if (!r.width) return;
      const k = W / r.width;                       // screen px -> Figma px
      const mx = (clientX - r.left) * k;
      const my = (clientY - r.top) * k;
      PUPILS.forEach((p, i) => {
        const dx = mx - p.cx;
        const dy = my - p.cy;
        const dist = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, dist / 260);     // close to the eye: small move; far away: full move
        target[i].x = (dx / dist) * reach * MAX_X;
        target[i].y = (dy / dist) * reach * MAX_Y;
      });
      if (reduceMotion) {                          // no easing for people who asked for less motion
        current.forEach((c, i) => { c.x = target[i].x; c.y = target[i].y; });
      }
      kick();
    };
    const rest = () => { target.forEach((t) => { t.x = 0; t.y = 0; }); kick(); };

    const onMove = (e) => lookAt(e.clientX, e.clientY);
    const onLeave = (e) => { if (!e.relatedTarget) rest(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.addEventListener("pointerleave", rest);
    document.documentElement.addEventListener("mouseleave", rest);
    window.addEventListener("blur", rest);
    document.addEventListener("mouseout", onLeave);

    // now and then he blinks: the painted closed eyes show for a moment, sometimes twice in a row
    let blinkTimer = 0;
    // while he is shaking (see AboutHero) his eyes stay shut, so a blink ending must not open them
    const setClosed = (closed) => blinkRef.current?.setAttribute("opacity", closed && svg.dataset.shaking !== "1" ? "1" : "0");
    const blink = (again) => {
      setClosed(true);
      blinkTimer = setTimeout(() => {
        setClosed(false);
        if (again) blinkTimer = setTimeout(() => blink(false), 130);
        else scheduleBlink();
      }, 140);
    };
    const scheduleBlink = () => {
      blinkTimer = setTimeout(() => blink(Math.random() < 0.25), 2500 + Math.random() * 3500);
    };
    if (!reduceMotion) scheduleBlink();
    return () => {
      clearTimeout(blinkTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("pointerleave", rest);
      document.documentElement.removeEventListener("mouseleave", rest);
      window.removeEventListener("blur", rest);
      document.removeEventListener("mouseout", onLeave);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className={`portrait-eyes ${className}`.trim()}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Illustrated portrait of Lakshman, his eyes follow your cursor"
    >
      <image href="/about/hero-portrait.webp" x="0" y="0" width={W} height={H} />
      {/* eye whites (Vector 42, Vector 44) */}
      <path d={EYE_LEFT} transform="translate(362.875 596.4)" fill="#fff" stroke="#fff" />
      <path d={EYE_RIGHT} transform="translate(558.478 605.328)" fill="#fff" stroke="#fff" />
      {/* pupils (Vector 43, Vector 45) */}
      {PUPILS.map((p, i) => (
        <g key={i} ref={(el) => { pupilRefs.current[i] = el; }}>
          <g transform={`translate(${(p.cx - PUPIL_W / 2).toFixed(3)} ${(p.cy - PUPIL_H / 2).toFixed(3)})`} fill="#000">
            {PUPIL.map((d, j) => <path key={j} d={d} />)}
          </g>
        </g>
      ))}
      {/* closed eyes, painted: drawn over the eye whites and pupils for the length of a blink (same Figma coordinates as the portrait) */}
      <image ref={blinkRef} href="/about/blink-eyes.webp" x="320" y="540" width="380" height="160" opacity="0" />
      {/* squeezed-shut "> <" eyes from the Figma design, shown for as long as he shakes (AboutHero turns it on and off) */}
      <image href="/about/shake-eyes.webp" x="320" y="540" width="380" height="160" opacity="0" />
      {/* the pink shake lines drawn round his head in Figma (they reach past the portrait's own edges) */}
      <g data-shake-lines="1"><image href="/about/shake-lines.svg" x="-54" y="224" width="1070" height="340" opacity="0" /></g>
    </svg>
  );
};

export default PortraitEyes;
