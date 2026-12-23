/* Candles: one agent's run drawn like a trading chart, one candle per tool. The candle opens at how confident the agent
   was when it picked the tool up and closes where the tool left it, so you can see what each app added, or took away when
   a check found something. The bars underneath are how much it read there. All made up. */
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Orb } from "./Ui";
import { APPS, AppTile, LANES, NEEDS, clamp, mmss, useRun } from "./AgentTimeline";

const MOVES = 16, LEVEL = 90, LO = 12, HI = 101; /* moves in a candle, sign-off level, the scale */
/* what it is doing inside each app, in order */
const DOING = {
  Rogo: ["Reading the brief", "Splitting up the work"],
  EDGAR: ["Opening the 10-K", "Reading the debt notes", "Saving the filings"],
  FactSet: ["Querying the latest data", "Pulling the series", "Saving the sources"],
  "Capital IQ": ["Screening for peers", "Pulling multiples", "Saving the comp set"],
  Excel: ["Opening the workbook", "Tying figures to source", "Recalculating"],
  Word: ["Opening the template", "Writing the draft", "Adding citations"],
  PowerPoint: ["Opening the deck", "Applying the house style", "Checking each page"],
  Outlook: ["Addressing the email", "Attaching the file", "Sending"],
  SharePoint: ["Opening the deal folder", "Reading documents", "Logging versions"],
  Teams: ["Opening the channel", "Writing the alert", "Posting"],
  Salesforce: ["Opening the account list", "Matching names", "Saving matches"],
  Approval: ["Waiting for your sign-off", "Signed off"],
};
const seedOf = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const dice = (x) => () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };

/* every candle's path up front, so a rewind or a view switch shows the same chart */
function makeCandles(name, bars) {
  const r = dice(seedOf(name) + 41), gate = bars.findIndex((b) => b.name === NEEDS), rises = (b) => b.lane !== "Reviewer" && b.name !== NEEDS;
  const weight = bars.map(() => 0.5 + r());                                    /* some tools add more than others */
  let v = 22;
  return bars.map((bar, k) => {
    const open = v, held = k === gate, before = gate < 0 || k < gate;
    let close;
    if (held) close = k === bars.length - 1 ? 98 : 95;                         /* your sign-off settles it */
    else if (!rises(bar)) close = open - (5 + r() * 3);                        /* the check turned something up */
    else close = open + ((before && gate >= 0 ? 92 : 98) - open) * weight[k] / weight.reduce((a, w, i) => a + (i >= k && rises(bars[i]) && (!before || gate < 0 || i < gate) ? w : 0), 0);
    const path = Array.from({ length: MOVES + 1 }, (_, j) => {
      const x = j / MOVES, go = held ? clamp((x - 0.3) / 0.7, 0, 1) : x;
      return clamp(open + (close - open) * go * go * (3 - 2 * go) + (r() - 0.55) * (held ? 1 : 13) * Math.sin(Math.PI * x), LO + 2, 99.5);
    });
    v = close;
    return { k, bar, path, vol: held ? 0.1 : 0.35 + r() * 0.65 };
  });
}
/* a candle as it stands f (0 to 1) of the way through its tool */
function formed(c, f) {
  const x = clamp(f, 0, 1) * MOVES, j = Math.min(MOVES - 1, Math.floor(x));
  const close = c.path[j] + (c.path[j + 1] - c.path[j]) * (x - j), seen = [...c.path.slice(0, j + 1), close];
  return { open: c.path[0], close, high: Math.max(...seen), low: Math.min(...seen), vol: c.vol * clamp(f, 0, 1) };
}
const signed = (v) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(1)}`;

export default function Candles(props) {
  const { name, steps, waiting } = props;
  const { plan, t } = useRun(props);
  const candles = useMemo(() => makeCandles(name, plan.bars), [name, plan]);
  const box = useRef(null);
  const [dim, setDim] = useState({ w: 380, h: 190 });
  const [picked, setPicked] = useState(null);   /* the tool under the pointer */
  useLayoutEffect(() => {
    const el = box.current; if (!el) return undefined;
    const fit = () => setDim({ w: el.clientWidth, h: el.clientHeight });
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const AX = 34, cw = Math.max(80, dim.w - AX), axisH = 40, volH = Math.min(24, dim.h * 0.12), ph = Math.max(40, dim.h - axisH - volH - 6), base = dim.h - axisH;
  const slot = cw / candles.length, body = Math.min(34, slot * 0.58), X = (k) => (k + 0.5) * slot;
  const Y = (v) => 14 + (1 - (v - LO) / (HI - LO)) * (ph - 14);
  const seen = candles.filter((c) => c.bar.start <= t).map((c) => ({ ...c, ...formed(c, (t - c.bar.start) / c.bar.dur) }));
  const last = seen[seen.length - 1], shown = seen.find((c) => c.k === picked) || last, { bar } = shown;
  const up = shown.close >= shown.open, move = last.close - last.open, flat = Math.abs(move) < 0.05;
  const say = DOING[bar.app] || DOING.Excel;
  const doing = bar.name === NEEDS ? say[waiting ? 0 : 1] : say[Math.floor(clamp((t - bar.start) / bar.dur, 0, 0.999) * say.length)];

  return (
    <div className={`al-cd${waiting ? " is-wait" : ""}`}>
      <div className="al-cd-head">
        <p><em>Confidence</em><b>{last.close.toFixed(1)}</b>{!flat && <i className={move >= 0 ? "is-up" : "is-down"}>{move >= 0 ? "▲" : "▼"} {Math.abs(move).toFixed(1)}</i>}</p>
        <p className="al-cd-ohlc">{[["O", shown.open], ["H", shown.high], ["L", shown.low], ["C", shown.close]].map(([k, v]) => <span key={k}>{k} <b className={up ? "is-up" : "is-down"}>{v.toFixed(1)}</b></span>)}</p>
      </div>
      <div className="al-cd-chart" ref={box} onPointerLeave={() => setPicked(null)}
        onPointerMove={(e) => setPicked(Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left) / slot))}>
        <svg width={dim.w} height={dim.h} role="img" aria-label={`Confidence ${last.close.toFixed(0)} percent, ${last.bar.lane} working in ${last.bar.app}`}>
          <defs>
            {candles.map((c) => (
              <linearGradient key={c.k} id={`al-cd-g${c.k}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={`color-mix(in srgb, ${APPS[c.bar.app][0]} 38%, #fff)`} />
                <stop offset="1" stopColor={APPS[c.bar.app][0]} />
              </linearGradient>
            ))}
          </defs>
          {[20, 40, 60, 80].map((v) => <g key={v}><line x1="0" x2={cw} y1={Y(v)} y2={Y(v)} className="al-cd-grid" />{Math.abs(Y(v) - Y(last.close)) > 12 && <text x={cw + 7} y={Y(v) + 3} className="al-cd-t">{v}</text>}</g>)}
          <g className="al-cd-level"><line x1="0" x2={cw} y1={Y(LEVEL)} y2={Y(LEVEL)} /><text x="0" y={Y(LEVEL) - 4}>Sign-off level</text></g>
          {/* each candle opens where the last one closed */}
          {seen.slice(1).map((c, i) => <line key={c.k} x1={X(seen[i].k) + body / 2} x2={X(c.k) - body / 2} y1={Y(c.open)} y2={Y(c.open)} className="al-cd-join" />)}
          {seen.map((c) => {
            const x = X(c.k), y0 = Y(Math.max(c.open, c.close)), h = Math.max(3, Y(Math.min(c.open, c.close)) - y0), g = `url(#al-cd-g${c.k})`, col = APPS[c.bar.app][0], rise = c.close >= c.open, on = c === last;
            return (
              <g key={c.k} className="al-cd-c" opacity={shown !== last && shown !== c ? 0.35 : 1}>
                {on && <rect x={x - body / 2 - 4} y={y0 - 4} width={body + 8} height={h + 8} rx="9" fill={col} className="al-cd-glow" />}
                <line x1={x} x2={x} y1={Y(c.high)} y2={Y(c.low)} stroke={col} strokeWidth="1.6" strokeLinecap="round" />
                <rect x={x - body / 2} y={y0} width={body} height={h} rx={Math.min(5, h / 2)} fill={g} />
                {Math.abs(c.close - c.open) >= 0.05 && <text x={x} y={Y(c.high) - 6} className={`al-cd-d${rise ? "" : " is-down"}`}>{signed(c.close - c.open)}</text>}
                <rect x={x - body / 2} y={base - c.vol * volH} width={body} height={c.vol * volH} rx="2" fill={col} opacity=".2" />
              </g>
            );
          })}
          <line x1="0" x2={cw} y1={base} y2={base} className="al-cd-base" />
          <line x1={X(last.k) + body / 2} x2={cw} y1={Y(last.close)} y2={Y(last.close)} className="al-cd-now" />
          <g className="al-cd-tag" transform={`translate(${cw + 1} ${Y(last.close)})`}><rect y="-8.5" width={AX - 1} height="17" rx="4" /><text x={(AX - 1) / 2} y="3.6">{last.close.toFixed(1)}</text></g>
        </svg>
        <div className="al-cd-apps" style={{ width: cw }}>
          {candles.map((c) => <span key={c.k} className={c.bar.start > t ? "is-todo" : c === candles[last.k] ? "is-on" : ""}><AppTile app={c.bar.app} size={16} />{c.bar.name === NEEDS ? "You" : c.bar.app}</span>)}
        </div>
      </div>
      <div className="al-cd-foot">
        <Orb seed={`lane-${bar.lane}`} tone={LANES[bar.lane].tone} size={20} live />
        <p><b>{bar.lane}</b> {shown === last ? doing : bar.name}</p>
        <span>{mmss(shown === last ? t : bar.start)}</span>
        <span>{plan.bars.filter((b) => b.i >= 0 && t >= b.start + b.dur).length}/{steps.length} steps</span>
      </div>
    </div>
  );
}
