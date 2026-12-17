import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/* A draggable honeycomb of white spheres, centred on "You". Bubbles shrink and fade towards the edge
   (a soft fisheye), the cloud glides with momentum and settles on the nearest bubble, and a tap glides
   that bubble to the centre. Positions are written straight to the DOM each frame, so React only
   renders when the focused bubble changes. */

const SQ3 = Math.sqrt(3);
const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];

/* hex cells in a spiral: centre, then ring 1, ring 2 ... (axial coordinates) */
function spiral(n) {
  const out = [{ q: 0, r: 0, ring: 0 }];
  for (let k = 1; out.length < n; k += 1) {
    let q = DIRS[4][0] * k;
    let r = DIRS[4][1] * k;
    for (let side = 0; side < 6; side += 1) {
      for (let s = 0; s < k; s += 1) {
        out.push({ q, r, ring: k });
        q += DIRS[side][0];
        r += DIRS[side][1];
      }
    }
  }
  return out;
}
const ringSize = (k) => (k === 0 ? 1 : 6 * k);

const easeOutBack = (t) => {
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function BubbleCloud({ nodes, onOpen, gap = 76, height = 520 }) {
  /* complete the outer ring with blank spheres so the honeycomb reads as whole */
  const { cells, all, maxRing, edges } = useMemo(() => {
    let total = 0;
    let k = 0;
    while (total < nodes.length) { total += ringSize(k); k += 1; }
    const list = [...nodes, ...Array.from({ length: total - nodes.length }, (_, i) => ({ key: `ghost${i}`, kind: "ghost" }))]
      .map((n) => ({ ...n, size: n.size || (n.kind === "ghost" ? 48 : 64) }));
    const at = Object.fromEntries(list.map((n, i) => [n.key, i]));
    const seen = new Set();
    const edges = [];
    list.forEach((n, i) => (n.links || []).forEach((key) => {
      const j = at[key];
      if (j === undefined || j === i) return;
      const id = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(id)) return;
      seen.add(id);
      edges.push([i, j]);
    }));
    return { cells: spiral(total), all: list, maxRing: k - 1, edges };
  }, [nodes]);

  const box = useRef(null);
  const els = useRef([]);
  const lines = useRef([]);
  const pos = useRef([]);
  const st = useRef({ x: 0, y: 0, vx: 0, vy: 0, w: 0, h: 0, drag: null, glide: null, raf: 0, born: 0, moved: 0, focus: 0 });
  const [focus, setFocus] = useState(0);

  const base = useCallback((i) => {
    const c = cells[i];
    return [gap * (c.q + c.r / 2), gap * (SQ3 / 2) * c.r];
  }, [cells, gap]);

  /* write every bubble's transform for the current pan offset */
  const paint = useCallback((now) => {
    const s = st.current;
    const hw = s.w / 2;
    const hh = s.h / 2;
    if (!hw) return false;
    const age = now - s.born;
    let intro = false;
    let best = 0;
    let bestD = Infinity;
    all.forEach((n, i) => {
      const el = els.current[i];
      if (!el) return;
      const [bx, by] = base(i);
      const dx = bx + s.x;
      const dy = by + s.y;
      const d = Math.hypot(dx, dy);
      const t = Math.hypot(dx / (hw * 0.92), dy / (hh * 0.92));
      /* compress distance towards the rim, shrink and fade with it */
      const f = t > 0 ? (1 - Math.exp(-1.35 * t)) / (1 - Math.exp(-1.35)) : 0;
      const k2 = t > 0 ? f / t : 1;
      let px = dx * k2;
      let py = dy * k2;
      let sc = clamp(1.06 - t * t * 0.72, 0, 1.06);
      const op = clamp((1.18 - t) * 2.2, 0, 1);
      /* entrance: rings ripple out from the centre */
      const p = clamp((age - cells[i].ring * 70) / 620, 0, 1);
      if (p < 1) intro = true;
      const e = easeOutBack(p);
      px *= e;
      py *= e;
      sc *= clamp(e, 0, 1.1);
      el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${sc.toFixed(3)})`;
      el.style.opacity = (op * clamp(p * 1.6, 0, 1)).toFixed(3);
      el.style.zIndex = String(100 - Math.round(t * 20));
      el.style.pointerEvents = op > 0.25 ? "auto" : "none";
      pos.current[i] = [px, py, op * clamp(p * 1.6, 0, 1)];
      if (n.kind !== "ghost" && d < bestD) { bestD = d; best = i; }
    });
    /* hairline links follow the spheres and fade with them */
    edges.forEach(([a, b], k) => {
      const ln = lines.current[k];
      const pa = pos.current[a];
      const pb = pos.current[b];
      if (!ln || !pa || !pb) return;
      ln.setAttribute("x1", pa[0].toFixed(1));
      ln.setAttribute("y1", pa[1].toFixed(1));
      ln.setAttribute("x2", pb[0].toFixed(1));
      ln.setAttribute("y2", pb[1].toFixed(1));
      ln.style.opacity = (Math.min(pa[2], pb[2]) ** 1.5).toFixed(3);
    });
    if (best !== s.focus) { s.focus = best; setFocus(best); }
    return intro;
  }, [all, base, cells, edges]);

  /* settle on the bubble nearest the centre */
  const snapTarget = useCallback(() => {
    const s = st.current;
    let bi = 0;
    let bd = Infinity;
    all.forEach((n, i) => {
      if (n.kind === "ghost") return;
      const [bx, by] = base(i);
      const d = Math.hypot(bx + s.x, by + s.y);
      if (d < bd) { bd = d; bi = i; }
    });
    const [bx, by] = base(bi);
    return [-bx, -by];
  }, [all, base]);

  const loop = useCallback(() => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    const tick = (now) => {
      let busy = false;
      const lim = gap * (maxRing + 0.4);
      if (s.glide) {
        /* critically damped spring towards the glide target */
        const [tx, ty] = s.glide;
        s.vx = (s.vx + (tx - s.x) * 0.09) * 0.72;
        s.vy = (s.vy + (ty - s.y) * 0.09) * 0.72;
        s.x += s.vx;
        s.y += s.vy;
        if (Math.hypot(tx - s.x, ty - s.y) < 0.3 && Math.hypot(s.vx, s.vy) < 0.05) { s.x = tx; s.y = ty; s.vx = 0; s.vy = 0; s.glide = null; s.rest = true; } else busy = true;
      } else if (!s.drag) {
        /* momentum, with a soft pull back inside the honeycomb */
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.93;
        s.vy *= 0.93;
        const r = Math.hypot(s.x, s.y);
        if (r > lim) { s.vx -= (s.x / r) * (r - lim) * 0.06; s.vy -= (s.y / r) * (r - lim) * 0.06; }
        if (Math.hypot(s.vx, s.vy) > 0.25) busy = true;
        else if (!s.rest) { s.glide = snapTarget(); busy = true; }
      }
      const intro = paint(now);
      if (busy || intro || s.drag) s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [gap, maxRing, paint, snapTarget]);

  useLayoutEffect(() => {
    const s = st.current;
    const el = box.current;
    const fit = () => {
      const r = el.getBoundingClientRect();
      s.w = r.width;
      s.h = r.height;
      paint(performance.now());
    };
    s.born = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? -1e6 : performance.now();
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    loop();
    return () => { ro.disconnect(); cancelAnimationFrame(s.raf); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* re-paint when the data changes (counts, new agents) */
  useEffect(() => { paint(performance.now()); }, [nodes, paint]);

  const glideTo = (i) => {
    const s = st.current;
    const [bx, by] = base(i);
    s.glide = [-bx, -by];
    s.rest = false;
    loop();
  };

  const down = (e) => {
    const s = st.current;
    if (e.button !== undefined && e.button !== 0) return;
    s.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
    s.moved = 0;
    s.rest = false;
    s.glide = null;
    s.vx = 0;
    s.vy = 0;
    box.current.setPointerCapture?.(e.pointerId);
    loop();
  };
  const move = (e) => {
    const s = st.current;
    if (!s.drag || s.drag.id !== e.pointerId) return;
    const now = performance.now();
    const dx = e.clientX - s.drag.x;
    const dy = e.clientY - s.drag.y;
    const dt = Math.max(1, now - s.drag.t);
    s.moved += Math.abs(dx) + Math.abs(dy);
    const lim = gap * (maxRing + 0.4);
    const r = Math.hypot(s.x, s.y);
    const damp = r > lim ? 0.35 : 1; /* rubber band past the edge */
    s.x += dx * damp;
    s.y += dy * damp;
    s.vx = (dx / dt) * 16 * damp;
    s.vy = (dy / dt) * 16 * damp;
    s.drag = { ...s.drag, x: e.clientX, y: e.clientY, t: now };
  };
  const up = (e) => {
    const s = st.current;
    if (!s.drag || s.drag.id !== e.pointerId) return;
    const tapped = s.moved < 6;
    s.drag = null;
    if (tapped) {
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-bubble]");
      const i = hit ? Number(hit.dataset.bubble) : -1;
      if (i >= 0 && all[i].kind !== "ghost") {
        if (i === s.focus && Math.hypot(...base(i).map((v, j) => v + (j ? s.y : s.x))) < 8) onOpen?.(all[i]);
        else glideTo(i);
        return;
      }
    }
    loop();
  };
  const wheel = (e) => {
    const s = st.current;
    s.glide = null;
    s.rest = false;
    s.x -= e.deltaX * 0.6;
    s.y -= e.deltaY * 0.6;
    s.vx = -e.deltaX * 0.12;
    s.vy = -e.deltaY * 0.12;
    loop();
  };
  const key = (e) => {
    const m = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (m) {
      e.preventDefault();
      const s = st.current;
      s.glide = [s.x + m[0] * gap, s.y + m[1] * gap * (SQ3 / 2)];
      s.rest = false;
      loop();
    } else if (e.key === "Enter") onOpen?.(all[st.current.focus]);
  };

  const cur = all[focus];
  return (
    <div className="rg-cloud-wrap">
      <div
        ref={box}
        className="rg-cloud"
        style={{ height }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onWheel={wheel}
        onKeyDown={key}
        tabIndex={0}
        role="application"
        aria-label="Map of your team, firms and agents. Drag or use the arrow keys to move, Enter to open."
        data-lenis-prevent
      >
        <div className="rg-cloud-origin">
          <svg className="rg-cloud-lines" width="1" height="1" aria-hidden="true">
            {edges.map(([a, b], k) => (
              <line key={`${a}-${b}`} ref={(el) => { lines.current[k] = el; }} className={a === focus || b === focus ? "is-hot" : ""} />
            ))}
          </svg>
          {all.map((n, i) => (
            <div
              key={n.key}
              ref={(el) => { els.current[i] = el; }}
              data-bubble={i}
              className={`rg-orb rg-orb--${n.kind}${i === focus ? " is-focus" : ""}`}
              style={{ width: n.size, height: n.size, marginLeft: -n.size / 2, marginTop: -n.size / 2 }}
              aria-hidden="true"
            >
              {n.kind !== "ghost" && (
                <>
                  <b>{n.label}</b>
                  {n.sub && <span>{n.sub}</span>}
                  {n.dot && <i className={`rg-dot rg-dot--${n.dot}`} />}
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="rg-cloud-read" key={cur?.key} aria-live="polite">
        <div className="rg-g2">
          <p className="rg-t12">{cur?.kindLabel}</p>
          <p className="rg-h21">{cur?.title}</p>
          <p className="rg-t13">{cur?.meta}</p>
        </div>
        {cur?.action && <button type="button" className="rg-btn" onClick={() => onOpen?.(cur)}>{cur.action}</button>}
      </div>
    </div>
  );
}
