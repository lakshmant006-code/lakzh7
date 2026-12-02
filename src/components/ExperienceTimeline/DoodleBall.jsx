import { forwardRef, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/* The red ball and brush strokes from Figma, resting over the newest entry. Drag the ball back and let go: it shoots out the
   other way, bounces round the window, then rolls home again. The strokes (back and front) and the ball are separate drawings
   so the ball can leave while the strokes stay. */

const R = 12;            // ball radius (px), same as the drawing
const MAX_PULL = 130;    // how far it can be pulled back
const POWER = 9;         // launch speed (px/s) per px of pull
const GRAVITY = 1700;
const BOUNCE = 0.72;     // energy kept on each bounce
const FLOOR_DRAG = 0.9;  // sideways speed kept each time it hits the floor
const MAX_FLIGHT = 9;    // seconds before it is called home whatever happens

const DoodleBall = forwardRef(function DoodleBall(_, ref) {
  const slotRef = useRef(null);
  const flyRef = useRef(null);
  const [active, setActive] = useState(false);
  const s = useRef({ mode: "idle", x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: 0, t: 0, rest: 0, raf: 0, last: 0 });

  const home = () => {
    const r = slotRef.current.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const paint = () => {
    const el = flyRef.current;
    if (el) el.style.transform = `translate(${s.current.x - R}px, ${s.current.y - R}px)`;
  };

  const step = (now) => {
    const st = s.current;
    const dt = Math.min(0.033, (now - st.last) / 1000);
    st.last = now;
    if (st.mode === "fly") {
      st.t += dt;
      st.vy += GRAVITY * dt;
      st.x += st.vx * dt;
      st.y += st.vy * dt;
      const W = document.documentElement.clientWidth;
      const H = window.innerHeight;
      let onFloor = false;
      if (st.x < R) { st.x = R; st.vx = -st.vx * BOUNCE; }
      if (st.x > W - R) { st.x = W - R; st.vx = -st.vx * BOUNCE; }
      if (st.y < R) { st.y = R; st.vy = -st.vy * BOUNCE; }
      if (st.y > H - R) { st.y = H - R; st.vy = -st.vy * BOUNCE; st.vx *= FLOOR_DRAG; onFloor = true; }
      st.rest = onFloor && Math.abs(st.vy) < 60 && Math.abs(st.vx) < 40 ? st.rest + dt : 0;
      if (st.rest > 0.9 || st.t > MAX_FLIGHT) st.mode = "return";
    } else if (st.mode === "return") {
      const h = home();
      const k = Math.min(1, dt * 7);
      st.x += (h.x - st.x) * k;
      st.y += (h.y - st.y) * k;
      if (Math.hypot(h.x - st.x, h.y - st.y) < 1.5) {
        st.mode = "idle";
        setActive(false);
        return;
      }
    }
    paint();
    if (st.mode === "fly" || st.mode === "return") st.raf = requestAnimationFrame(step);
  };

  const onDown = (e) => {
    if (s.current.mode !== "idle") return;
    e.preventDefault();
    const st = s.current;
    const h = home();
    st.hx = h.x; st.hy = h.y; st.x = h.x; st.y = h.y; st.mode = "drag";
    setActive(true);

    const move = (ev) => {
      let dx = ev.clientX - st.hx;
      let dy = ev.clientY - st.hy;
      const d = Math.hypot(dx, dy);
      if (d > MAX_PULL) { dx = (dx / d) * MAX_PULL; dy = (dy / d) * MAX_PULL; }
      st.x = st.hx + dx; st.y = st.hy + dy;
      paint();
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      const px = st.hx - st.x, py = st.hy - st.y;
      if (Math.hypot(px, py) < 10) st.mode = "return";                    // just a tap: no throw
      else { st.vx = px * POWER; st.vy = py * POWER; st.t = 0; st.rest = 0; st.mode = "fly"; }
      st.last = performance.now();
      st.raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  // the ball's element only exists once `active` is true: place it before the first paint
  useEffect(() => { if (active) paint(); }, [active]);
  useEffect(() => () => cancelAnimationFrame(s.current.raf), []);

  return (
    <div ref={ref} className="experience-timeline-doodle" aria-hidden="true">
      <img className="doodle-layer doodle-back" src="/about/where-doodle-back.svg" alt="" draggable="false" />
      <span ref={slotRef} className="doodle-slot">
        <img
          className="doodle-ball"
          src="/about/where-ball.svg"
          alt=""
          draggable="false"
          onPointerDown={onDown}
          style={{ visibility: active ? "hidden" : "visible" }}
        />
      </span>
      <img className="doodle-layer doodle-front" src="/about/where-doodle-front.svg" alt="" draggable="false" />
      {active && createPortal(
        <img ref={flyRef} className="doodle-ball doodle-ball-fly" src="/about/where-ball.svg" alt="" draggable="false" />,
        document.body,
      )}
    </div>
  );
});

export default DoodleBall;
