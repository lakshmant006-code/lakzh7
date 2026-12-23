/* Candles: one agent's run drawn like a trading chart, kept light. Each agent's turn is a stretch of thin candles, deep green when
   the run got more confident and pale when it got less. A plain line follows the average. When a
   tool starts, its logo hops onto its first candle. The agents sit on the left like the prices on a chart: each is the logo of the tool it works in, at the level its work gets to, with a
   dotted line running out from it. Point at anything to read what that agent did; pick a dot to run the chart there. All made up. */
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppTile, LEAD, NEEDS, RoleIcon, clamp } from "./AgentTimeline";

const UP = "#1c7a55", DOWN = "#a5cfba", LINE = "#ee8a5b";
const STICKS = 12, MOVES = STICKS; /* candles in a stretch, one move each */
const SIGN = 20, ROOF = 36, TOP = 62;            /* sign-off has the top of the chart to itself; hairlines stop at the roof, candles stay under the top */
const LO = 8, HI = 103;                          /* the scale */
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
const smooth = (x) => { const u = clamp(x, 0, 1); return u * u * u * (u * (u * 6 - 15) + 10); };
const formed = (c, f) => span(c.path, 0, MOVES, clamp(f, 0, 1) * MOVES);
const through = (c, t) => clamp((t - c.bar.start) / c.bar.dur, 0, 1);
const signed = (v) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1)}`;

/* the same scatter every time for the same spot */
const speck = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* every candle as it stands at t, and the average the line follows */
function sticks({ w, candles, t, Y, join }) {
  const slot = w / candles.length, n = STICKS / join, step = slot / n, bw = Math.max(1.5, step * 0.64);
  const all = [], avgs = []; let avg = candles[0].path[0];
  /* one wave rolls through the whole run without stopping at a step's edge: `done` is how many candles in it is */
  const WAVE = Math.min(3.2, n * 0.6), done = candles.reduce((m, c) => m + through(c, t), 0) * n, front = done + (WAVE - 1) * smooth(t / 0.9), head = done - 0.5;
  for (const c of candles) for (let i = 0; i < n; i++) {
    const a = i * join, s = span(c.path, a, a + join, a + join), x = c.k * slot + (i + 0.5) * step;
    avg += (s.close - avg) * 0.24; avgs.push([x, Y(avg) - 4]);
    const q = smooth((front - c.k * n - i) / WAVE); if (q <= 0) continue;
    const [up, down] = c.wick[a], to = (v) => s.open + (v - s.open) * q;
    all.push({ open: s.open, close: to(s.close), k: c.k, grown: q, x, hi: Math.min(100, to(s.high + up)), lo: to(s.low - down) });
  }
  return { all, avgs, head, step, bw };
}
/* the drawing, for the big chart and the small ones. `join` puts that many candles into one where there is less room;
   `line` adds the line and, behind the candles, a veil of hairlines and dots */
function draw(cv, { w, h, candles, t, Y, join, dim, line }) {
  const dpr = Math.min(3, Math.ceil(window.devicePixelRatio || 1)), g = cv.getContext("2d");
  if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const { all, avgs, head, step, bw } = sticks({ w, candles, t, Y, join }), now = performance.now() / 1000;
  const shade = (c) => (dim != null && dim !== c.k ? 0.36 : 1) * Math.min(1, c.grown * 3);

  if (line) {
    g.fillStyle = "#2c4a3e";
    all.forEach((c, i) => {
      for (let j = 0; j < 3; j++) {
        const id = i * 3 + j, x = c.x + (j - 1) * step / 3, breath = 0.86 + 0.14 * Math.sin(now * 0.7 + id * 0.45), tall = speck(id) ** 3;
        const top = Math.max(Math.min(ROOF, Y(c.hi)), Y(c.hi) - (8 + tall * 92) * breath * c.grown), low = Y(c.lo) + (10 + speck(id + 900) ** 2 * 84) * breath * c.grown, a = shade(c);
        g.globalAlpha = 0.17 * a; g.fillRect(x, top, 0.6, low - top);
        for (let y = top, m = 0; y < low; y += 7 + speck(id + m) * 9, m++) { g.globalAlpha = (m === 0 ? 0.65 : 0.16 + 0.32 * speck(id * 7 + m)) * a; g.fillRect(x - 0.5, y, 1.4, 1.4); }
      }
    });
  }
  const thin = line ? 1 : 0.8;
  for (const c of all) {
    const rise = c.close >= c.open, top = Y(Math.max(c.open, c.close)), end = Math.max(top + 1.2, Y(Math.min(c.open, c.close)));
    g.fillStyle = rise ? UP : DOWN; g.globalAlpha = shade(c) * 0.75;
    g.fillRect(c.x - thin / 2, Y(c.hi), thin, Y(c.lo) - Y(c.hi));
    g.globalAlpha = shade(c); g.fillRect(c.x - bw / 2, top, bw, end - top);
  }
  if (line && head > 0.5) {
    /* the line: a running average, so it glides where the candles jump */
    const j = Math.floor(head), e = avgs[j], z = avgs[Math.min(j + 1, avgs.length - 1)], pts = [...avgs.slice(0, j + 1), [e[0] + (z[0] - e[0]) * (head - j), e[1] + (z[1] - e[1]) * (head - j)]];
    const path = () => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); };
    g.strokeStyle = LINE; g.lineJoin = g.lineCap = "round";
    g.lineWidth = 1.6; g.globalAlpha = 1; path(); g.stroke();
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

export default function Candles({ name, plan, clock: t, opening, waiting, say, onSeek }) {
  const candles = useMemo(() => makeCandles(name, plan.bars), [name, plan]);
  const [box, { w, h }] = useSize(380, 190), cv = useRef(null);
  const [entering] = useState(opening);      /* opened just now, rather than switched to */
  const [hot, setHot] = useState(null);      /* { k, chart }: the agent being pointed at, and whether that was on the chart */

  const wide = w > 480, slot = w / candles.length, D = wide ? 26 : 22, Y = (v) => TOP + (1 - (v - LO) / (HI - LO)) * (h - TOP - 24);
  const last = [...candles].reverse().find((c) => c.bar.start <= t) || candles[0], now = formed(last, through(last, t));
  const c = hot && candles.find((x) => x.k === hot.k), begun = c && c.bar.start <= t, at = begun && formed(c, through(c, t));
  useLayoutEffect(() => { if (cv.current) draw(cv.current, { w, h, candles, t, Y, join: wide ? 1 : 2, dim: begun ? c.k : null, line: true }); });

  /* where each agent's dot sits: at the level it gets to, nudged apart where two would touch */
  const dots = useMemo(() => {
    const list = candles.map((x) => ({ k: x.k, level: x.bar.name === NEEDS ? SIGN : Y(x.path[MOVES]) })).sort((a, b) => a.level - b.level);
    list.forEach((x, i) => { x.y = i ? Math.max(x.level, list[i - 1].y + D + 5) : Math.max(D / 2, x.level); });
    return Object.fromEntries(list.map((x) => [x.k, x]));
  }, [candles, h, D]);
  const levels = useMemo(() => candles.map((x) => dots[x.k]), [dots]);
  const told = c || last, lines = opening ? clamp((t + 0.3) / 0.3, 0, 1) : 1;      /* the real lines take over once the dots are in place */

  /* each logo rests above whatever will be tallest around its first candle, worked out once so it never shifts under way */
  const S = wide ? 18 : 15;
  const perches = useMemo(() => {
    const { all, step } = sticks({ w, candles, t: 1e6, Y, join: wide ? 1 : 2 });
    return candles.map((x) => { const cx = x.k * slot + step / 2; return { x: cx, y: Math.max(S / 2, Math.min(...all.filter((q) => Math.abs(q.x - cx) < S / 2 + step / 2).map((q) => Y(q.hi))) - S / 2 - 3) }; });
  }, [candles, w, h]);

  return (
    <div className={`al-cd${waiting ? " is-wait" : ""}${wide ? " is-wide" : ""}${entering ? " is-entering" : ""}`}>
      <div className="al-cd-head"><p><b>{now.close.toFixed(0)}%</b><em>confident</em></p>
        <p className="al-cd-told" key={told.k}><b>{told.bar.lane}</b> {told.bar.start <= Math.max(t, 0) ? say(told.bar) : told.bar.name === NEEDS ? "Signs it off" : told.bar.name}</p>
      </div>
      <div className="al-cd-ax" style={{ height: h }}>
        {candles.map((x) => {
          const p = through(x, t), state = p >= 1 ? "done" : x === last ? "now" : "todo";
          return (
            <button key={x.k} type="button" className={`al-cd-dot is-${state}${c === x ? " is-hot" : ""}`} style={{ width: D, height: D, transform: `translateY(${dots[x.k].y - D / 2}px)`, "--d": `${0.35 + x.k * 0.07}s` }} aria-label={`${x.bar.lane}: ${x.bar.name === NEEDS ? "sign-off" : x.bar.name}`} aria-current={state === "now" ? "step" : undefined}
              onClick={() => onSeek(x.bar)} onPointerEnter={() => setHot({ k: x.k })} onPointerLeave={() => setHot(null)} onFocus={() => setHot({ k: x.k })} onBlur={() => setHot(null)}>
              {state === "now" && <i className="al-cd-halo" />}
              {state === "now" && <svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12.2" pathLength="1" strokeDasharray={`${p} 1`} /></svg>}
              {x.bar.app && x.bar.name !== NEEDS ? <AppTile app={x.bar.app} size={wide ? 16 : 14} /> : <RoleIcon role={x.bar.lane} size={wide ? 16 : 14} />}
            </button>
          );
        })}
      </div>
      <div className="al-cd-chart" ref={box} onPointerLeave={() => setHot(null)}
        onPointerMove={(e) => setHot({ k: Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left) / slot), chart: true })}>
        <svg width={w} height={h} style={{ opacity: lines }} aria-hidden="true">
          {candles.map((x) => {
            const { y, level } = dots[x.k], from = `M-6 ${y}C8 ${y} 4 ${level} 20 ${level}H`, p = smooth(through(x, t)), on = c === x || (!c && x === last);
            return (
              <g key={x.k} className={`al-cd-lvl${on ? " is-on" : ""}`}>
                <path d={`${from}${w}`} />
                {p > 0 && <path className="is-run" d={`${from}${20 + ((x.k + 1) * slot - 20) * p}`} />}
                {x.bar.name === NEEDS && <text x={w} y={level - 7} textAnchor="end">Sign-off</text>}
              </g>
            );
          })}
        </svg>
        <canvas ref={cv} style={{ width: w, height: h }} role="img" aria-label={`Confidence ${now.close.toFixed(0)} percent, ${last.bar.lane} working`} />
        {opening && lines < 1 && <Gather w={w} h={h} levels={levels} s={t + 1.4} fade={1 - lines} />}
        {candles.filter((x) => t > x.bar.start - LEAD).map((x) => <Hopper key={x.k} bar={x.bar} t={t} from={{ x: -12 - D / 2, y: dots[x.k].y }} to={perches[x.k]} size={S} faded={begun && c !== x} />)}
        {begun && hot.chart && (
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

/* an iOS-style spring: where it is s seconds after letting go, on its way from 0 to 1. `response` is how quick it is, and
   damping just under 1 means it settles with a breath instead of a bounce */
const spring = (s, response, damping) => {
  if (s <= 0) return 0;
  const w0 = 2 * Math.PI / response, wd = w0 * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w0 * s) * (Math.cos(wd * s) + damping * w0 / wd * Math.sin(wd * s));
};
/* a tool starting work: its logo lifts off the left, glides along one curve that ends right above the first candle of its
   stretch, and settles down onto it. One spring drives all of it, so there is no seam between flying and landing. It
   follows the clock, so jumping around the run plays it forwards or backwards */
function Hopper({ bar, t, from, to, size, faded }) {
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const far = Math.abs(to.x - from.x), p = still ? 1 : spring(t - bar.start + LEAD, 0.7 + Math.min(0.22, far / 3600), 0.86), q = Math.min(p, 1), o = 1 - q;
  const top = Math.max(size * 0.2, Math.min(from.y, to.y) - 40 - Math.min(26, far / 20)), lean = from.x + (to.x - from.x) * 0.22;
  const at = (a, b, c, e) => o * o * o * a + 3 * o * o * q * b + 3 * o * q * q * c + q * q * q * e;
  const x = at(from.x, lean, to.x, to.x), y = at(from.y, top, top, to.y) + Math.max(0, p - 1) * 160;      /* the little overshoot sinks into the candle */
  const air = Math.sin(Math.PI * q);
  return (
    <span className="al-hop" style={{ width: size, height: size, opacity: faded ? 0.3 : Math.min(1, q * 12), transform: `translate3d(${x - size / 2}px, ${y - size / 2}px, 0) rotate(${air * -5}deg) scale(${1 + air * 0.22})`, filter: air > 0.02 ? `drop-shadow(0 ${air * 7}px ${air * 6}px rgba(28, 60, 45, ${air * 0.22}))` : undefined }} aria-hidden="true">
      {bar.app && bar.name !== NEEDS ? <AppTile app={bar.app} size={size} /> : <RoleIcon role={bar.lane} size={size} />}
    </span>
  );
}

/* the opening: loose dots drift in from all over and find their places as the dotted level lines */
const DOTS = ["#1c7a55", "#a5cfba", "#ee8a5b", "#2c4a3e"], PAD = { l: 70, t: 90, r: 26, b: 20 };
function Gather({ w, h, levels, s, fade }) {
  const cv = useRef(null), W = w + PAD.l + PAD.r, H = h + PAD.t + PAD.b;
  const dots = useMemo(() => levels.flatMap(({ y, level }, k) => Array.from({ length: Math.floor(w / 11) + 3 }, (_, i) => {
    const id = k * 997 + i, u = Math.min(1, i / 4), o = 1 - u, x = i < 4 ? -6 * o ** 3 + 24 * o * o * u + 12 * o * u * u + 20 * u ** 3 : 20 + (i - 4) * 11, y1 = i < 4 ? y * (o ** 3 + 3 * o * o * u) + level * (3 * o * u * u + u ** 3) : level;
    return { x, y: y1, a: speck(id) * W - PAD.l, b: speck(id + 5000) * H - PAD.t, bend: (speck(id + 9000) - 0.5) * 150, wait: Math.max(0, x / w) * 0.3 + speck(id + 700) * 0.14, r: 0.9 + speck(id + 300) * 1.5, c: DOTS[Math.floor(speck(id + 77) * 4)] };
  })), [w, h, levels]);
  useLayoutEffect(() => {
    const el = cv.current, dpr = Math.min(3, Math.ceil(window.devicePixelRatio || 1)), g = el.getContext("2d");
    if (el.width !== W * dpr || el.height !== H * dpr) { el.width = W * dpr; el.height = H * dpr; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(PAD.l, PAD.t);
    for (const p of dots) {
      const q = Math.min(1, spring(s - p.wait, 0.78, 0.92)), side = Math.sin(Math.PI * q) * p.bend, dx = p.x - p.a, dy = p.y - p.b, len = Math.hypot(dx, dy) || 1;
      g.fillStyle = p.c; g.globalAlpha = Math.min(1, s * 5) * (0.9 - 0.5 * q ** 6) * fade;
      g.beginPath(); g.arc(p.a + dx * q - dy / len * side, p.b + dy * q + dx / len * side, p.r + (0.7 - p.r) * q ** 6, 0, 7); g.fill();
    }
  });
  return <canvas className="al-cd-gather" ref={cv} style={{ left: -PAD.l, top: -PAD.t, width: W, height: H }} aria-hidden="true" />;
}

/* the same chart, small: one agent in the row of agents running side by side */
export function MiniCandles({ candles, t }) {
  const [box, { w, h }] = useSize(120, 44), cv = useRef(null);
  useLayoutEffect(() => { if (cv.current) draw(cv.current, { w, h, candles, t, Y: (v) => 2 + (1 - (v - LO) / (HI - LO)) * (h - 4), join: 6 }); });
  return <span className="al-mini" ref={box} aria-hidden="true"><canvas ref={cv} style={{ width: w, height: h }} /></span>;
}
export const closeAt = (candles, t) => { const c = [...candles].reverse().find((x) => x.bar.start <= t) || candles[0]; return formed(c, through(c, t)).close; };
