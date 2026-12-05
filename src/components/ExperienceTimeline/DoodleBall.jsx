import { forwardRef, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/* The red ball and brush strokes from Figma, resting over the newest entry. Pull the ball back like a slingshot: the ball and
   both strokes stretch toward your pointer. Let go and the strokes snap back while the ball shoots out the other way, bounces
   round the window under gravity, then rolls home. The strokes and the ball are separate drawings so the ball can leave. */

const SIT = { hw: 19.25, hh: 26.5 };    // half the size of the sitting cat
const BALL = { hw: 15.85, hh: 19.3 };   // half the size of the curled-up cat (Group 30) that rolls once it is thrown
const MAX_PULL = 130;    // how far it can be pulled back
const POWER = 22;        // launch speed (px/s) per px of pull
const GRAVITY = 1700;
const BOUNCE = 0.9;      // energy kept on each bounce
const FLOOR_DRAG = 0.985; // sideways speed kept each time it hits the floor
const MAX_FLIGHT = 22;   // seconds before it is called home whatever happens
const BACK_STRETCH = 0.85; // the back stroke stretches almost all the way to the ball, a touch less than the front one
const SHAKE_FROM = 0.8;   // past this share of the full pull the strokes tremble, like elastic at its limit
const SPRING = 420;      // how hard the strokes snap back
const DAMP = 11;

// Points in the doodle's own 107 x 66 box: the ball centre, and where each stroke is anchored (its far end)
// Short strokes (Vector 119 / 118) at rest; long ones (Vector 122 / 123) take over once the cat is pulled back.
const TIP = { armS: { x: 51.3, y: 40.3 }, frontS: { x: 53, y: 39.3 }, armL: { x: 6, y: 39.3 }, frontL: { x: 3, y: 43 } };   // where each stroke meets the cat
const ANCHORS = { arm: { x: 105, y: 5.7 }, front: { x: 127.4, y: 11.5 } };
const LONG_AT = { x: -45.75, y: 1 };   // how far the cat sits from home in the long strokes' own drawing
const BLEND_FROM = 30, BLEND_TO = 60;  // pull (px) over which the short strokes hand over to the long ones

/* Stretch a stroke so its tip (the ball end) follows the ball while its anchored end stays put */
const stretch = (el, anchor, tip, dx, dy, jx = 0, jy = 0) => {
  if (!el) return;
  if (!dx && !dy) { el.style.transform = ""; return; }
  const v0x = tip.x - anchor.x, v0y = tip.y - anchor.y;
  const v1x = v0x + dx, v1y = v0y + dy;
  const s = Math.max(0.25, Math.hypot(v1x, v1y) / Math.hypot(v0x, v0y));
  const a0 = Math.atan2(v0y, v0x);
  const turn = Math.atan2(v1y, v1x) - a0;
  el.style.transformOrigin = `${anchor.x}px ${anchor.y}px`;
  el.style.transform = `translate(${jx}px, ${jy}px) rotate(${turn + a0}rad) scale(${s}, 1) rotate(${-a0}rad)`;
};

const DoodleBall = forwardRef(function DoodleBall(_, ref) {
  const slotRef = useRef(null);
  const flyRef = useRef(null);
  const armRef = useRef(null);
  const armLRef = useRef(null);
  const frontRef = useRef(null);
  const frontLRef = useRef(null);
  const frontFlyRef = useRef(null);
  const frontFlyLRef = useRef(null);
  const frontWrapRef = useRef(null);
  const boxRef = useRef(null);
  const [active, setActive] = useState(false);
  const s = useRef({ mode: "idle", x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, t: 0, rest: 0, raf: 0, last: 0, tx: 0, ty: 0, tvx: 0, tvy: 0, sq: 0, sqAng: 0, rot: 0, w: 0, hw: SIT.hw, hh: SIT.hh });

  const home = () => {
    const r = slotRef.current.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  // sitting cat while held, the curled-up cat (Group 30) once it is let go and rolling
  const setForm = (ball) => {
    const st = s.current, el = flyRef.current;
    const f = ball ? BALL : SIT;
    st.hw = f.hw; st.hh = f.hh;
    if (!el) return;
    el.src = ball ? "/about/where-cat-ball.svg" : "/about/where-cat-figma.svg";
    el.style.width = `${f.hw * 2}px`; el.style.height = `${f.hh * 2}px`;
  };
  const paintStrokes = () => {
    const st = s.current;
    // near the limit of the pull the strokes shake
    let jx = 0, jy = 0;
    if (st.mode === "drag") {
      const over = Math.max(0, Math.hypot(st.tx, st.ty) / MAX_PULL - SHAKE_FROM) / (1 - SHAKE_FROM);
      jx = (Math.random() - 0.5) * 2.4 * over; jy = (Math.random() - 0.5) * 2.4 * over;
    }
    const m = Math.hypot(st.tx, st.ty);
    const wl = Math.min(1, Math.max(0, (m - BLEND_FROM) / (BLEND_TO - BLEND_FROM)));   // 0 = short strokes, 1 = long strokes
    const ax = st.tx * BACK_STRETCH, ay = st.ty * BACK_STRETCH;
    stretch(armRef.current, ANCHORS.arm, TIP.armS, ax, ay, jx, jy);
    stretch(armLRef.current, ANCHORS.arm, TIP.armL, ax - LONG_AT.x, ay - LONG_AT.y, jx, jy);
    for (const [el, long] of [[frontRef.current, 0], [frontLRef.current, 1], [frontFlyRef.current, 0], [frontFlyLRef.current, 1]]) {
      stretch(el, ANCHORS.front, long ? TIP.frontL : TIP.frontS, long ? st.tx - LONG_AT.x : st.tx, long ? st.ty - LONG_AT.y : st.ty, jx, jy);
      if (el) el.style.opacity = long ? wl : 1 - wl;
    }
    if (armRef.current) armRef.current.style.opacity = 1 - wl;
    if (armLRef.current) armLRef.current.style.opacity = wl;
    // the copy of the front stroke that rides above the flying ball stays glued to the doodle's box
    const w = frontWrapRef.current, b = boxRef.current;
    if (w && b) { const r = b.getBoundingClientRect(); w.style.left = `${r.left}px`; w.style.top = `${r.top}px`; }
  };
  const paint = () => {
    const el = flyRef.current;
    if (!el) return;
    const st = s.current;
    // the ball itself stretches too: along the pull while it is held, along its path while it flies
    let ang = 0, k = 0;
    if (st.mode === "drag") { ang = Math.atan2(st.y - st.hy, st.x - st.hx); k = Math.min(1, Math.hypot(st.x - st.hx, st.y - st.hy) / MAX_PULL) * 0.16; }
    else if (st.mode === "fly") { ang = Math.atan2(st.vy, st.vx); k = Math.min(0.1, Math.hypot(st.vx, st.vy) / 14000); }
    // when it hits a wall it squashes flat against it for a moment (along the wall's normal), then pops back
    const sq = st.sq > 0.01 ? `rotate(${st.sqAng}rad) scale(${1 - 0.18 * st.sq}, ${1 + 0.12 * st.sq}) rotate(${-st.sqAng}rad) ` : "";
    const spin = st.rot ? ` rotate(${-ang}rad) rotate(${st.rot}rad)` : "";   // the cat tumbles as it flies (the stretch stays aligned to its path)
    el.style.transform = `translate(${st.x - st.hw}px, ${st.y - st.hh}px) ${sq}rotate(${ang}rad) scale(${1 + k}, ${1 - k * 0.45})${spin}`;
  };

  const step = (now) => {
    const st = s.current;
    const dt = Math.min(0.033, (now - st.last) / 1000);
    st.last = now;
    if (st.mode === "fly") {
      st.t += dt;
      st.rot += st.w * dt;
      st.w *= Math.exp(-0.1 * dt);
      st.vy += GRAVITY * dt;
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      const W = document.documentElement.clientWidth;
      const H = window.innerHeight;
      let onFloor = false;
      const squash = (ang, speed) => { const a = Math.min(1, speed / 900); if (a > st.sq) { st.sq = a; st.sqAng = ang; } };
      if (st.x < st.hw) { squash(0, Math.abs(st.vx)); st.x = st.hw; st.vx = -st.vx * BOUNCE; st.w = -st.w * 0.85; }
      if (st.x > W - st.hw) { squash(0, Math.abs(st.vx)); st.x = W - st.hw; st.vx = -st.vx * BOUNCE; st.w = -st.w * 0.85; }
      if (st.y < st.hh) { squash(Math.PI / 2, Math.abs(st.vy)); st.y = st.hh; st.vy = -st.vy * BOUNCE; }
      if (st.y > H - st.hh) { squash(Math.PI / 2, Math.abs(st.vy)); st.y = H - st.hh; st.vy = -st.vy * BOUNCE; st.vx *= FLOOR_DRAG; st.w = st.w * 0.8 + st.vx * 0.004; onFloor = true; }
      st.rest = onFloor && Math.abs(st.vy) < 60 && Math.abs(st.vx) < 40 ? st.rest + dt : 0;
      if (st.rest > 0.9 || st.t > MAX_FLIGHT) st.mode = "return";
    } else if (st.mode === "return") {
      const h = home();
      const k = Math.min(1, dt * 7);
      const turns = Math.round(st.rot / (Math.PI * 2)) * Math.PI * 2;   // settle upright by the nearest full turn
      st.rot += (turns - st.rot) * k; st.w = 0;
      st.x += (h.x - st.x) * k;
      st.y += (h.y - st.y) * k;
      if (Math.hypot(h.x - st.x, h.y - st.y) < 1.5) { st.mode = "idle"; setActive(false); }
    }
    // the strokes snap back like elastic (a damped spring), overshooting a little
    st.tvx += (-SPRING * st.tx - DAMP * st.tvx) * dt;
    st.tvy += (-SPRING * st.ty - DAMP * st.tvy) * dt;
    st.tx += st.tvx * dt;
    st.ty += st.tvy * dt;
    const springing = Math.abs(st.tx) + Math.abs(st.ty) + Math.abs(st.tvx) + Math.abs(st.tvy) > 0.05;
    if (!springing) { st.tx = st.ty = st.tvx = st.tvy = 0; }
    st.sq *= Math.exp(-dt * 16);   // the squash relaxes quickly
    paintStrokes();
    paint();
    if (st.mode === "fly" || st.mode === "return" || springing) st.raf = requestAnimationFrame(step);
  };

  const onDown = (e) => {
    if (s.current.mode !== "idle") return;
    e.preventDefault();
    const st = s.current;
    cancelAnimationFrame(st.raf);
    const h = home();
    st.hx = h.x; st.hy = h.y; st.x = h.x; st.y = h.y; st.tx = st.ty = st.tvx = st.tvy = 0; st.rot = 0; st.w = 0; st.hw = SIT.hw; st.hh = SIT.hh; st.mode = "drag";
    setActive(true);

    const tremble = () => {   // keep the shake going while the pointer is held still at the limit
      if (st.mode !== "drag") return;
      if (Math.hypot(st.tx, st.ty) / MAX_PULL > SHAKE_FROM) { paintStrokes(); if (flyRef.current) flyRef.current.style.translate = `${(Math.random() - 0.5) * 1.6}px ${(Math.random() - 0.5) * 1.6}px`; }
      else if (flyRef.current) flyRef.current.style.translate = "";
      st.shakeRaf = requestAnimationFrame(tremble);
    };
    st.shakeRaf = requestAnimationFrame(tremble);
    const move = (ev) => {
      let dx = ev.clientX - st.hx;
      let dy = ev.clientY - st.hy;
      const d = Math.hypot(dx, dy);
      if (d > MAX_PULL) { dx = (dx / d) * MAX_PULL; dy = (dy / d) * MAX_PULL; }
      st.x = st.hx + dx; st.y = st.hy + dy;
      st.tx = dx; st.ty = dy;           // the strokes' tips follow the ball
      paintStrokes();
      paint();
    };
    const up = () => {
      cancelAnimationFrame(st.shakeRaf);
      if (flyRef.current) flyRef.current.style.translate = "";
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const px = st.hx - st.x, py = st.hy - st.y;
      if (Math.hypot(px, py) < 10) st.mode = "return";                    // just a tap: no throw
      else { setForm(true); st.vx = px * POWER; st.vy = py * POWER;
        const dir = st.vx >= 0 ? 1 : -1; st.w = dir * Math.min(16, Math.max(7, Math.abs(st.vx) / 90));   // spin starts the moment it is let go
        st.t = 0; st.rest = 0; st.mode = "fly"; }
      st.last = performance.now();
      st.raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  // the ball's element only exists once `active` is true: place it before the first paint
  useEffect(() => { if (active) { paint(); paintStrokes(); } }, [active]);
  useEffect(() => () => cancelAnimationFrame(s.current.raf), []);

  return (
    <div ref={(el) => { boxRef.current = el; if (typeof ref === "function") ref(el); else if (ref) ref.current = el; }} className="experience-timeline-doodle" aria-hidden="true">
      <img className="doodle-layer" src="/about/where-doodle-static.svg" alt="" draggable="false" />
      <img ref={armRef} className="doodle-layer doodle-arm" src="/about/where-doodle-arm.svg" alt="" draggable="false" />
      <img ref={armLRef} className="doodle-layer doodle-arm doodle-long" src="/about/where-doodle-arm-long.svg" alt="" draggable="false" />
      <span ref={slotRef} className="doodle-slot">
        <img
          className="doodle-ball"
          src="/about/where-cat-notail.svg"
          alt=""
          draggable="false"
          onPointerDown={onDown}
          style={{ visibility: active ? "hidden" : "visible" }}
        />
        {/* Vector 147: the tail sways slowly while the cat sits in the slingshot */}
        <img className="doodle-tail" src="/about/where-cat-tail.svg" alt="" draggable="false" style={{ visibility: active ? "hidden" : "visible" }} />
      </span>
      <img ref={frontRef} className="doodle-layer doodle-front" src="/about/where-doodle-front.svg" alt="" draggable="false" style={{ visibility: active ? "hidden" : "visible" }} />
      <img ref={frontLRef} className="doodle-layer doodle-front doodle-long" src="/about/where-doodle-front-long.svg" alt="" draggable="false" style={{ visibility: active ? "hidden" : "visible" }} />
      {active && createPortal(
        <img ref={flyRef} className="doodle-ball doodle-ball-fly" src="/about/where-cat-figma.svg" alt="" draggable="false" />,
        document.body,
      )}
      {active && createPortal(
        <div ref={frontWrapRef} className="doodle-front-fly"><img ref={frontFlyRef} className="doodle-layer doodle-front" src="/about/where-doodle-front.svg" alt="" draggable="false" /><img ref={frontFlyLRef} className="doodle-layer doodle-front doodle-long" src="/about/where-doodle-front-long.svg" alt="" draggable="false" /></div>,
        document.body,
      )}
    </div>
  );
});

export default DoodleBall;
