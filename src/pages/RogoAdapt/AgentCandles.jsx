/* Candles: one agent's run drawn like a trading chart. Each sub-agent gets a stretch of the chart in its own colour, made of
   several thin, square candles; the price is how confident the run is. A candle that closed higher is filled with square
   pixel dithering, one that closed lower is hollow. All made up. */
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppTile, LANES, NEEDS, RoleIcon, clamp } from "./AgentTimeline";

const STICKS = 8, SUB = 4, MOVES = STICKS * SUB; /* candles in a stretch, moves in a candle */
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
    for (let j = 1; j <= MOVES; j++) { pull = pull * 0.72 + (r() - 0.5) * 9; walk.push(walk[j - 1] + pull); }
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
const formed = (c, f) => span(c.path, 0, MOVES, clamp(f, 0, 1) * MOVES);
const through = (c, t) => clamp((t - c.bar.start) / c.bar.dur, 0, 1);
const signed = (v) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1)}`;
const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ordered dithering: a square is on when the shade at that spot beats this grid */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
function dither(g, x, y, cols, rows, px, shade) {
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (shade(i, j) > BAYER[(((y / px + j) & 3) << 2) | ((x / px + i) & 3)]) g.fillRect(x + i * px, y + j * px, px, px);
  }
}

/* the drawing, for the big chart and the small ones. `join` puts that many candles into one where there is less room */
function draw(cv, { w, h, candles, t, Y, px, join, dim }) {
  const dpr = Math.min(3, Math.ceil(window.devicePixelRatio || 1)), g = cv.getContext("2d");
  if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const snap = (v) => Math.round(v / px) * px, slot = w / candles.length, n = STICKS / join, step = slot / (n + (n > 2 ? 0.8 : 0.3));
  const cols = Math.max(3, Math.floor((step * 0.86) / px)), bw = cols * px, line = px > 1 && w > 480 ? 1.5 : 1, now = still ? 0 : performance.now() / 1000;
  for (const c of candles) {
    if (c.bar.start > t) break;
    const f = through(c, t), x0 = c.k * slot + (slot - step * n) / 2, live = t < c.bar.start + c.bar.dur;
    g.fillStyle = g.strokeStyle = LANES[c.bar.lane].c;
    g.globalAlpha = dim != null && dim !== c.k ? 0.25 : 1;
    for (let i = 0; i < n; i++) {
      const a = i * join * SUB, b = a + join * SUB, at = f * MOVES;
      if (at < a || (at === a && i > 0)) break;
      const s = span(c.path, a, b, at), grown = clamp((at - a) / (b - a), 0, 1), [up, down] = c.wick[i * join], on = live && at < b;
      const x = snap(x0 + i * step + (step - bw) / 2), rise = s.close >= s.open, mid = x + bw / 2 - line / 2;
      const top = snap(Y(Math.max(s.open, s.close))), rows = Math.max(1, Math.round((Y(Math.min(s.open, s.close)) - top) / px)), end = top + rows * px;
      const hi = Math.min(top, Y(Math.min(100, s.high + up * grown))), lo = Math.max(end, Y(s.low - down * grown));
      g.fillRect(mid, hi, line, top - hi); g.fillRect(mid, end, line, lo - end);
      if (rise) dither(g, x, top, cols, rows, px, (_, j) => 1.02 - 0.72 * (j / Math.max(3, rows)) + (on ? 0.22 * Math.sin(now * 7 - j * 0.8) : 0));
      g.lineWidth = line; g.strokeRect(x + line / 2, top + line / 2, bw - line, Math.max(0.5, rows * px - line));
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

  const wide = dim.w > 480, AX = wide ? 44 : 34, cw = Math.max(80, dim.w - AX), axisH = wide ? 84 : 48, base = Math.max(40, dim.h - axisH);
  const slot = cw / candles.length, X = (k) => (k + 0.5) * slot, Y = (v) => 14 + (1 - (v - LO) / (HI - LO)) * (base - 14);
  const seen = candles.filter((c) => c.bar.start <= t).map((c) => ({ ...c, ...formed(c, through(c, t)), c: LANES[c.bar.lane].c }));
  const last = seen[seen.length - 1], shown = seen.find((c) => c.k === picked) || last;
  const up = shown.close >= shown.open, move = last.close - last.open, flat = Math.abs(move) < 0.05;
  useLayoutEffect(() => { if (cv.current) draw(cv.current, { w: cw, h: base, candles, t, Y, px: 2, join: wide ? 1 : 2, dim: shown === last ? null : shown.k }); });

  return (
    <div className={`al-cd${waiting ? " is-wait" : ""}${wide ? " is-wide" : ""}`}>
      <div className="al-cd-head">
        <p><em>Confidence</em><b>{last.close.toFixed(1)}</b>{!flat && <i className={move >= 0 ? "is-up" : "is-down"}>{move >= 0 ? "▲" : "▼"} {Math.abs(move).toFixed(1)}</i>}</p>
        <p className="al-cd-ohlc">{[["O", shown.open], ["H", shown.high], ["L", shown.low], ["C", shown.close]].map(([k, v]) => <span key={k}>{k} <b className={up ? "is-up" : "is-down"}>{v.toFixed(1)}</b></span>)}</p>
      </div>
      <div className="al-cd-chart" ref={box} onPointerLeave={() => setPicked(null)}
        onPointerMove={(e) => setPicked(Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left) / slot))}>
        <svg width={dim.w} height={dim.h} aria-hidden="true">
          {[20, 40, 60, 80].map((v) => <g key={v}><line x1="0" x2={cw} y1={Y(v)} y2={Y(v)} className="al-cd-grid" />{Math.abs(Y(v) - Y(last.close)) > 12 && <text x={cw + 7} y={Y(v) + 3} className="al-cd-t">{v}</text>}</g>)}
          {candles.slice(1).map((c) => <line key={c.k} x1={c.k * slot} x2={c.k * slot} y1="14" y2={base} className="al-cd-grid" />)}
          <line x1="0" x2={cw} y1={base} y2={base} className="al-cd-base" />
        </svg>
        <canvas ref={cv} style={{ width: cw, height: base }} role="img" aria-label={`Confidence ${last.close.toFixed(0)} percent, ${last.bar.lane} working`} />
        <svg width={dim.w} height={dim.h} aria-hidden="true">
          <g className="al-cd-level"><line x1="0" x2={cw} y1={Y(LEVEL)} y2={Y(LEVEL)} /><text x="0" y={Y(LEVEL) - 4}>Sign-off level</text></g>
          {seen.map((c) => Math.abs(c.close - c.open) >= 0.05 && <text key={c.k} x={X(c.k)} y={Math.max(11, Y(Math.min(100, c.high + 5)) - 4)} className="al-cd-d" style={{ fill: c.c }} opacity={shown !== last && shown.k !== c.k ? 0.35 : 1}>{signed(c.close - c.open)}</text>)}
          <line x1={(last.k + through(last, t)) * slot} x2={cw} y1={Y(last.close)} y2={Y(last.close)} className="al-cd-now" style={{ stroke: last.c }} />
          <g className="al-cd-tag" transform={`translate(${cw + 1} ${Y(last.close)})`}><rect y="-8.5" width={AX - 1} height="17" style={waiting ? undefined : { fill: last.c }} /><text x={(AX - 1) / 2} y="3.6">{last.close.toFixed(1)}</text></g>
        </svg>
        <div className="al-cd-apps" style={{ width: cw }}>
          {candles.map((c) => <span key={c.k} className={c.bar.start > t ? "is-todo" : c === candles[last.k] ? "is-on" : ""} style={{ "--lc": LANES[c.bar.lane].c }}><u><RoleIcon role={c.bar.lane} size={wide ? 30 : 24} live={c === candles[last.k] && t < c.bar.start + c.bar.dur && !waiting} />{c.bar.name !== NEEDS && <AppTile app={c.bar.app} size={wide ? 17 : 14} />}</u><b>{c.bar.lane}</b>{wide && <em>{c.bar.name === NEEDS ? "Sign-off" : c.bar.name}</em>}</span>)}
        </div>
      </div>
    </div>
  );
}

/* the same chart, small: one agent in the row of agents running side by side */
export function MiniCandles({ candles, t }) {
  const [box, { w, h }] = useSize(120, 44), cv = useRef(null);
  useLayoutEffect(() => { if (cv.current) draw(cv.current, { w, h, candles, t, Y: (v) => 2 + (1 - (v - LO) / (HI - LO)) * (h - 4), px: w > 100 ? 2 : 1, join: 4 }); });
  return <span className="al-mini" ref={box} aria-hidden="true"><canvas ref={cv} style={{ width: w, height: h }} /></span>;
}
export const closeAt = (candles, t) => { const c = [...candles].reverse().find((x) => x.bar.start <= t) || candles[0]; return formed(c, through(c, t)).close; };
