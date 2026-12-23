/* Candles: one agent's run drawn like a trading chart. Each step gets a stretch of the chart in its own colour, made of several
   thin, square candles; the price is how confident the run is. A candle that closed higher is filled, one that closed lower
   is hollow. Underneath is the tool the step is done in, or the agent when it needs none. All made up. */
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppTile, LANES, NEEDS, RoleIcon, clamp } from "./AgentTimeline";

const STICKS = 8, MOVES = STICKS; /* candles in a stretch, one move each */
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
      return clamp(open + (close - open) * x + (w - walk[MOVES] * x) * (held ? 0.12 : 0.5), LO + 3, 99);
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

/* the drawing, for the big chart and the small ones. `join` puts that many candles into one where there is less room */
function draw(cv, { w, h, candles, t, Y, join, dim }) {
  const dpr = Math.min(3, Math.ceil(window.devicePixelRatio || 1)), g = cv.getContext("2d");
  if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const slot = w / candles.length, n = STICKS / join, step = slot / (n + (n > 2 ? 1.2 : 0.3)), px = (v) => Math.round(v * dpr) / dpr;
  const bw = Math.max(2, Math.round(step * 0.68)), line = w > 480 ? 1.5 : 1;
  for (const c of candles) {
    if (c.bar.start > t) break;
    const at = eased(through(c, t)), x0 = c.k * slot + (slot - step * n) / 2, base = dim != null && dim !== c.k ? 0.25 : 1;
    g.fillStyle = g.strokeStyle = LANES[c.bar.lane].c; g.lineWidth = line;
    for (let i = 0; i < n; i++) {
      const a = i * join, b = a + join;
      if (at <= a) break;
      const s = span(c.path, a, b, at), grown = clamp((at - a) / join, 0, 1), [up, down] = c.wick[a];
      const x = px(x0 + i * step + (step - bw) / 2), mid = px(x + (bw - line) / 2), top = Y(Math.max(s.open, s.close)), end = Math.max(top + line, Y(Math.min(s.open, s.close)));
      const hi = Math.min(top, Y(Math.min(100, s.high + up * grown))), lo = Math.max(end, Y(s.low - down * grown));
      g.globalAlpha = base * Math.min(1, grown * 4);                                /* each one fades in as it starts */
      g.fillRect(mid, hi, line, top - hi); g.fillRect(mid, end, line, lo - end);
      if (s.close >= s.open) g.fillRect(x, top, bw, end - top);
      else g.strokeRect(x + line / 2, top + line / 2, bw - line, Math.max(0.5, end - top - line));
    }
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

export default function Candles({ name, plan, t, waiting }) {
  const candles = useMemo(() => makeCandles(name, plan.bars), [name, plan]);
  const [box, dim] = useSize(380, 190), cv = useRef(null);
  const [picked, setPicked] = useState(null);   /* the stretch under the pointer */

  const wide = dim.w > 480, AX = wide ? 44 : 34, cw = Math.max(80, dim.w - AX), axisH = wide ? 88 : 50, base = Math.max(40, dim.h - axisH);
  const slot = cw / candles.length, X = (k) => (k + 0.5) * slot, Y = (v) => 14 + (1 - (v - LO) / (HI - LO)) * (base - 14);
  const seen = candles.filter((c) => c.bar.start <= t).map((c) => ({ ...c, ...formed(c, through(c, t)), c: LANES[c.bar.lane].c }));
  const last = seen[seen.length - 1], shown = seen.find((c) => c.k === picked) || last;
  useLayoutEffect(() => { if (cv.current) draw(cv.current, { w: cw, h: base, candles, t, Y, join: wide ? 1 : 2, dim: shown === last ? null : shown.k }); });

  return (
    <div className={`al-cd${waiting ? " is-wait" : ""}${wide ? " is-wide" : ""}`}>
      <div className="al-cd-head">
        <p><b>{last.close.toFixed(0)}%</b><em>confident</em></p>
      </div>
      <div className="al-cd-chart" ref={box} onPointerLeave={() => setPicked(null)}
        onPointerMove={(e) => setPicked(Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left) / slot))}>
        <svg width={dim.w} height={dim.h} aria-hidden="true">
          {[25, 50, 75].map((v) => <line key={v} x1="0" x2={cw} y1={Y(v)} y2={Y(v)} className="al-cd-grid" />)}
          <line x1="0" x2={cw} y1={base} y2={base} className="al-cd-base" />
        </svg>
        <canvas ref={cv} style={{ width: cw, height: base }} role="img" aria-label={`Confidence ${last.close.toFixed(0)} percent, ${last.bar.lane} working`} />
        <svg width={dim.w} height={dim.h} aria-hidden="true">
          <g className="al-cd-level"><line x1="0" x2={cw} y1={Y(LEVEL)} y2={Y(LEVEL)} /><text x="0" y={Y(LEVEL) - 6}>Sign-off</text></g>
          {/* only the step you point at says what it added */}
          {picked != null && shown.k === picked && <text x={X(shown.k)} y={Math.max(11, Y(Math.min(100, shown.high + 6)) - 6)} className="al-cd-d" style={{ fill: shown.c }}>{signed(shown.close - shown.open)}</text>}
          <line x1={(last.k + through(last, t)) * slot} x2={cw} y1={Y(last.close)} y2={Y(last.close)} className="al-cd-now" style={{ stroke: last.c }} />
          <g className="al-cd-tag" transform={`translate(${cw + 1} ${Y(last.close)})`}><rect y="-8.5" width={AX - 1} height="17" style={waiting ? undefined : { fill: last.c }} /><text x={(AX - 1) / 2} y="3.6">{last.close.toFixed(0)}</text></g>
        </svg>
        <div className="al-cd-apps" style={{ width: cw }}>
          {candles.map((c) => <span key={c.k} className={c.bar.start > t ? "is-todo" : c === candles[last.k] ? "is-on" : ""} style={{ "--lc": LANES[c.bar.lane].c }}>{c.bar.app && c.bar.name !== NEEDS ? <AppTile app={c.bar.app} size={wide ? 32 : 24} /> : <RoleIcon role={c.bar.lane} size={wide ? 32 : 24} live={c === candles[last.k] && t < c.bar.start + c.bar.dur && !waiting} />}<b>{c.bar.name === NEEDS || !c.bar.app ? c.bar.lane : c.bar.app}</b>{wide && <em>{c.bar.name === NEEDS ? "Sign-off" : c.bar.name}</em>}</span>)}
        </div>
      </div>
    </div>
  );
}

/* the same chart, small: one agent in the row of agents running side by side */
export function MiniCandles({ candles, t }) {
  const [box, { w, h }] = useSize(120, 44), cv = useRef(null);
  useLayoutEffect(() => { if (cv.current) draw(cv.current, { w, h, candles, t, Y: (v) => 2 + (1 - (v - LO) / (HI - LO)) * (h - 4), join: 4 }); });
  return <span className="al-mini" ref={box} aria-hidden="true"><canvas ref={cv} style={{ width: w, height: h }} /></span>;
}
export const closeAt = (candles, t) => { const c = [...candles].reverse().find((x) => x.bar.start <= t) || candles[0]; return formed(c, through(c, t)).close; };
