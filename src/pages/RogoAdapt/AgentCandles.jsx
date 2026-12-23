/* Candles: one agent's run drawn like a trading chart, kept light. Each agent's turn is a stretch of thin candles, deep green when
   the run got more confident and pale when it got less. A warm line follows the average, and behind it all hangs a veil of
   hairlines and dots. Point at a stretch to read what that agent did. All made up. */
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppTile, NEEDS, RoleIcon, clamp } from "./AgentTimeline";

const UP = "#1c7a55", DOWN = "#a5cfba", LINE = "#ee8a5b";
const STICKS = 12, MOVES = STICKS; /* candles in a stretch, one move each */
const LEVEL = 90, LO = 8, HI = 103;              /* sign-off level, the scale */
const seedOf = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const dice = (x) => () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };

/* every stretch's path up front, so a rewind or a view switch shows the same chart */
export function makeCandles(name, bars) {
  const r = dice(seedOf(name) + 41), gate = bars.findIndex((b) => b.name === NEEDS), rises = (b) => b.lane !== "Reviewer" && b.name !== NEEDS;
  const weight = bars.map(() => 0.5 + r());                                    /* some tools add more than others */
  let v = 22;
  return bars.map((bar, k) => {
    const open = v, held = k === gate, before = gate < 0 || k < gate;
    let close;
    if (held) close = k === bars.length - 1 ? 98 : 95;                         /* your sign-off settles it */
    else if (!rises(bar)) close = open - (5 + r() * 3);                        /* the check turned something up */
    else close = open + ((before && gate >= 0 ? 92 : 98) - open) * weight[k] / weight.reduce((a, w, i) => a + (i >= k && rises(bars[i]) && (!before || gate < 0 || i < gate) ? w : 0), 0);
    /* a walk that keeps going the way it was going for a while, then pinned to where it has to end */
    const walk = [0]; let pull = 0;
    for (let j = 1; j <= MOVES; j++) { pull = pull * 0.4 + (r() - 0.5) * 17; walk.push(walk[j - 1] + pull); }
    const path = walk.map((w, j) => {
      const x = j / MOVES;
      return clamp(open + (close - open) * x + (w - walk[MOVES] * x) * (held ? 0.12 : 1.3), LO + 3, 99);
    });
    v = close;
    return { k, bar, path, wick: Array.from({ length: STICKS }, () => [r() ** 2 * (held ? 1 : 7), r() ** 2 * (held ? 1 : 7)]) };
  });
}
/* the path from move a to move b, as it stands x moves in */
function span(path, a, b, x) {
  const end = clamp(x, a, b), j = Math.min(MOVES - 1, Math.floor(end));
  const close = path[j] + (path[j + 1] - path[j]) * (end - j), seen = [...path.slice(a, Math.max(a, j) + 1), close];
  return { open: path[a], close, high: Math.max(...seen), low: Math.min(...seen) };
}
/* every candle starts gently and settles gently */
const eased = (f) => { const u = clamp(f, 0, 1) * MOVES, i = Math.floor(u), x = u - i; return i + x * x * x * (x * (x * 6 - 15) + 10); };
const formed = (c, f) => span(c.path, 0, MOVES, eased(f));
const through = (c, t) => clamp((t - c.bar.start) / c.bar.dur, 0, 1);
const signed = (v) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1)}`;

/* the same scatter every time for the same spot */
const speck = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* the drawing, for the big chart and the small ones. `join` puts that many candles into one where there is less room;
   `airy` adds the veil and the line */
function draw(cv, { w, h, candles, t, Y, join, dim, airy }) {
  const dpr = Math.min(3, Math.ceil(window.devicePixelRatio || 1)), g = cv.getContext("2d");
  if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const slot = w / candles.length, n = STICKS / join, step = slot / n, bw = Math.max(1.5, step * 0.64), now = performance.now() / 1000;
  const all = [];
  for (const c of candles) {
    if (c.bar.start > t) break;
    const at = eased(through(c, t));
    for (let i = 0; i < n; i++) {
      const a = i * join; if (at <= a) break;
      const s = span(c.path, a, a + join, at), grown = clamp((at - a) / join, 0, 1), [up, down] = c.wick[a];
      all.push({ ...s, k: c.k, grown, x: c.k * slot + (i + 0.5) * step, hi: Math.min(100, s.high + up * grown), lo: s.low - down * grown });
    }
  }
  const shade = (c) => (dim != null && dim !== c.k ? 0.36 : 1) * Math.min(1, c.grown * 3);

  if (airy) {
    g.fillStyle = "#2c4a3e";
    all.forEach((c, i) => {
      for (let j = 0; j < 3; j++) {
        const id = i * 3 + j, x = c.x + (j - 1) * step / 3, breath = 0.86 + 0.14 * Math.sin(now * 0.7 + id * 0.45), tall = speck(id) ** 3;
        const top = Y(c.hi) - (8 + tall * 92) * breath * c.grown, low = Y(c.lo) + (10 + speck(id + 900) ** 2 * 84) * breath * c.grown, a = shade(c);
        g.globalAlpha = 0.17 * a; g.fillRect(x, top, 0.6, low - top);
        for (let y = top, m = 0; y < low; y += 7 + speck(id + m) * 9, m++) { g.globalAlpha = (m === 0 ? 0.65 : 0.16 + 0.32 * speck(id * 7 + m)) * a; g.fillRect(x - 0.5, y, 1.4, 1.4); }
      }
    });
  }
  const thin = airy ? 1 : 0.8;
  for (const c of all) {
    const rise = c.close >= c.open, top = Y(Math.max(c.open, c.close)), end = Math.max(top + 1.2, Y(Math.min(c.open, c.close)));
    g.fillStyle = rise ? UP : DOWN; g.globalAlpha = shade(c) * 0.75;
    g.fillRect(c.x - thin / 2, Y(c.hi), thin, Y(c.lo) - Y(c.hi));
    g.globalAlpha = shade(c); g.fillRect(c.x - bw / 2, top, bw, end - top);
  }
  if (airy && all.length > 1) {
    /* the line: a running average, so it glides where the candles jump */
    let avg = all[0].open; const pts = all.map((c) => { avg += (c.close - avg) * 0.24 * c.grown; return [c.x + step * (c.grown - 1) * 0.5, Y(avg) - 4]; });
    const path = () => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); };
    g.strokeStyle = LINE; g.lineJoin = g.lineCap = "round";
    [[9, 0.1], [4.5, 0.14], [1.6, 1]].forEach(([width, a]) => { g.lineWidth = width; g.globalAlpha = a; path(); g.stroke(); });
    /* small lights drifting along it */
    g.fillStyle = LINE;
    for (let d = 0; d < 5; d++) {
      const u = ((now * 0.055 + d / 5) % 1) * (pts.length - 1), i = Math.floor(u), f = u - i, p = pts[i], q = pts[i + 1] || p, a = Math.sin(Math.PI * u / (pts.length - 1));
      g.globalAlpha = 0.22 * a; g.beginPath(); g.arc(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 5, 0, 7); g.fill();
      g.globalAlpha = a; g.beginPath(); g.arc(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 1.9, 0, 7); g.fill();
    }
    const [ex, ey] = pts[pts.length - 1], beat = 0.5 + 0.5 * Math.sin(now * 2.2);
    g.globalAlpha = 0.16; g.beginPath(); g.arc(ex, ey, 7 + beat * 4, 0, 7); g.fill();
    g.globalAlpha = 1; g.beginPath(); g.arc(ex, ey, 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
function useSize(w, h) {
  const ref = useRef(null), [dim, setDim] = useState({ w, h });
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const fit = () => setDim({ w: el.clientWidth || w, h: el.clientHeight || h });
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, dim];
}

export default function Candles({ name, plan, t, waiting, say, hot, onHot }) {
  const candles = useMemo(() => makeCandles(name, plan.bars), [name, plan]);
  const [box, { w, h }] = useSize(380, 190), cv = useRef(null);

  const wide = w > 480, slot = w / candles.length, Y = (v) => 30 + (1 - (v - LO) / (HI - LO)) * (h - 60);
  const seen = candles.filter((c) => c.bar.start <= t), last = seen[seen.length - 1], now = formed(last, through(last, t));
  const c = seen.find((x) => x.k === hot), at = c && formed(c, through(c, t));      /* the stretch being pointed at, here or in the list */
  useLayoutEffect(() => { if (cv.current) draw(cv.current, { w, h, candles, t, Y, join: wide ? 1 : 2, dim: c ? c.k : null, airy: true }); });

  return (
    <div className={`al-cd${waiting ? " is-wait" : ""}${wide ? " is-wide" : ""}`}>
      <div className="al-cd-head"><p><b>{now.close.toFixed(0)}%</b><em>confident</em></p></div>
      <div className="al-cd-chart" ref={box} onPointerLeave={() => onHot(null)}
        onPointerMove={(e) => onHot(Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left) / slot))}>
        <svg width={w} height={h} aria-hidden="true"><g className="al-cd-level"><line x1="0" x2={w} y1={Y(LEVEL)} y2={Y(LEVEL)} /><text x={w} y={Y(LEVEL) - 7} textAnchor="end">Sign-off</text></g></svg>
        <canvas ref={cv} style={{ width: w, height: h }} role="img" aria-label={`Confidence ${now.close.toFixed(0)} percent, ${last.bar.lane} working`} />
        {c && (
          <div className="al-cd-tip" role="tooltip" style={{ left: clamp((c.k + 0.5) * slot, 112, Math.max(112, w - 112)), top: Y(at.high) > 170 ? Y(at.high) - 150 : Math.min(h - 100, Y(at.low) + 40) }}>
            <p><RoleIcon role={c.bar.lane} size={15} />{c.bar.lane}{c.bar.name !== NEEDS && c.bar.app && <i><AppTile app={c.bar.app} size={13} />{c.bar.app}</i>}</p>
            <span>{say(c.bar)}</span>
            {Math.abs(at.close - at.open) >= 0.05 && <b>{signed(at.close - at.open)} confidence</b>}
          </div>
        )}
      </div>
    </div>
  );
}

/* the same chart, small: one agent in the row of agents running side by side */
export function MiniCandles({ candles, t }) {
  const [box, { w, h }] = useSize(120, 44), cv = useRef(null);
  useLayoutEffect(() => { if (cv.current) draw(cv.current, { w, h, candles, t, Y: (v) => 2 + (1 - (v - LO) / (HI - LO)) * (h - 4), join: 6 }); });
  return <span className="al-mini" ref={box} aria-hidden="true"><canvas ref={cv} style={{ width: w, height: h }} /></span>;
}
export const closeAt = (candles, t) => { const c = [...candles].reverse().find((x) => x.bar.start <= t) || candles[0]; return formed(c, through(c, t)).close; };
