/* Live: one agent's run as it happens. Each lane is one of its sub-agents; each bar is a step done in the app it works in,
   handed from lane to lane, scrolling past a fixed playhead. The apps are the ones a deal or credit team works in;
   every run, time and step is made up. */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

export const NEEDS = "Needs you";
export const LANES = {
  Orchestrator: { c: "#1f7a4d", note: "Plans the run and hands work out" },
  Researcher: { c: "#2f6fb5", note: "Pulls sources and filings" },
  Analyst: { c: "#7054c4", note: "Works the numbers" },
  Writer: { c: "#0c7f8c", note: "Drafts and formats" },
  Reviewer: { c: "#b5467c", note: "Checks the work" },
  You: { c: "#c58a2c", note: "Signs off" },
};
/* the apps the agents work in: colour, letter, and the logo in /public/rogo/apps. EDGAR and Capital IQ have no freely
   licensed logo, so they keep a letter tile */
export const APPS = {
  Rogo: ["#2f5d50", "R"], Slack: ["#4a154b", "S", "slack"], Linear: ["#222326", "L", "linear"], Snowflake: ["#29b5e8", "S", "snowflake"],
  Excel: ["#1d6f42", "X", "excel"], Word: ["#2b579a", "W", "word"], PowerPoint: ["#c43e1c", "P", "powerpoint"], Outlook: ["#0f6cbd", "O", "outlook"],
  SharePoint: ["#036c70", "S", "sharepoint"], Salesforce: ["#0b8bd6", "S", "salesforce"],
  EDGAR: ["#3d4f66", "E"], "Capital IQ": ["#9b2c2c", "C"], Approval: ["#c58a2c", "✓"],
};
/* which sub-agent does each step, and the tool it does it in. Now and then a step is just the agent, with no tool */
const ROUTE = {
  "Pull releases": ["Researcher", "Snowflake"], "Check figures": ["Reviewer", "Excel"], "Draft brief": ["Writer", "Word"], Format: ["Writer", "PowerPoint"], Send: ["Orchestrator", "Outlook"],
  "Gather filings": ["Researcher", "EDGAR"], "Spread financials": ["Analyst", "Excel"], "Draft memo": ["Writer", "Word"], "Check covenants": ["Reviewer", "SharePoint"],
  "Scan news": ["Researcher", "Snowflake"], "Match names": ["Analyst", "Salesforce"], Summarise: ["Writer", "Word"], "Send digest": ["Orchestrator", "Slack"],
  "Pull comps": ["Researcher", "Capital IQ"], "Check outliers": ["Reviewer", "Excel"], "Update model": ["Analyst", "Excel"],
  "Read terms": ["Researcher", "SharePoint"], "Track ratios": ["Analyst", "Excel"], "Flag breaches": ["Orchestrator", "Slack"],
  "Collect materials": ["Researcher", "SharePoint"], "Apply template": ["Writer", "PowerPoint"], "Check pages": ["Reviewer", "PowerPoint"], Publish: ["Orchestrator", "SharePoint"],
  [NEEDS]: ["You", "Approval"],
};
/* one mark per kind of agent, drawn like the icons in the sidebar: a thin outline, nothing behind it */
const ROLE_ICONS = {
  Orchestrator: <><circle cx="12" cy="5.5" r="2.5" /><circle cx="5" cy="18.5" r="2.5" /><circle cx="19" cy="18.5" r="2.5" /><path d="M12 8v4M5 16v-2a2 2 0 012-2h10a2 2 0 012 2v2" /></>,
  Researcher: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.2 15.2L20.500 20.500" /></>,
  Analyst: <path d="M5 20v-6M12 20V4M19 20V9.500" />,
  Writer: <path d="M4 20l1.200-4.800L15.800 4.600a2.500 2.500 0 013.600 3.600L8.800 18.800 4 20zM13.600 6.800l3.600 3.600" />,
  Reviewer: <><circle cx="12" cy="12" r="8.500" /><path d="M8.300 12.300l2.600 2.600 4.900-5.300" /></>,
  You: <><circle cx="12" cy="8" r="3.800" /><path d="M4.500 20c.8-3.800 3.700-5.700 7.500-5.700s6.700 1.900 7.500 5.700" /></>,
};
export function RoleIcon({ role, size = 24, live = false }) {
  return (
    <span className={`al-role${live ? " is-live" : ""}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">{ROLE_ICONS[role]}</svg>
    </span>
  );
}
const PACE = 0.6;                /* how long a step takes, against its natural length; lower is quicker */
const GAP = 0, PLAY = 0.58; /* seconds between bars (none: each step runs into the next), where the playhead sits */
export const LEAD = 0.5;          /* a tool sets off this long before its step, so it lands as its candles begin */
/* the first time an agent opens, the clock starts early enough for the chart to put itself together */
const INTRO = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 1.4;
const start0 = () => ({ t: -INTRO, said: -1, ok: -1, fresh: INTRO > 0 });
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function AppTile({ app, size = 14 }) {
  if (!app) return null;
  const [c, l, logo] = APPS[app] || ["#626262", "·"];
  if (logo) return <i className="al-app is-logo" style={{ width: size, height: size }} title={app} aria-hidden="true"><img src={`/rogo/apps/${logo}.svg`} alt="" draggable="false" /></i>;
  return <i className="al-app" style={{ width: size, height: size, background: c, fontSize: size * 0.62 }} title={app} aria-hidden="true">{l}</i>;
}

/* the plan: a short planning bar for the lead, then every step in turn */
export function planRun(steps, share, stepMs) {
  const bars = [{ i: -1, name: "Plan the run", lane: "Orchestrator", app: "Linear", start: 0, dur: 4 * PACE }];
  let t = 4 * PACE + GAP;
  steps.forEach((s, i) => {
    const [lane, app] = ROUTE[s] || ["Analyst", "Excel"];
    const dur = PACE * (s === NEEDS ? 3.5 : clamp((stepMs / 1000) * (1.6 + (share[i] / 100) * steps.length * 0.8), 4.5, 8));
    bars.push({ i, name: s, lane, app, start: t, dur });
    t += dur + GAP;
  });
  const lanes = ["Orchestrator", ...new Set(bars.map((b) => b.lane).filter((l) => l !== "Orchestrator" && l !== "You"))];
  if (bars.some((b) => b.lane === "You")) lanes.push("You");
  return { bars, total: t, lanes };
}

/* one run: the planned bars, and a clock that moves through them and holds while the agent waits on you */
export function useRun({ steps, share, step, waiting, stepMs, onStep, onDone }) {
  const plan = useMemo(() => planRun(steps, share, stepMs), [steps, share, stepMs]);

  /* the clock: runs unless the agent is waiting on you */
  const [t, setT] = useState(-INTRO);
  const st = useRef(null); if (!st.current) st.current = start0();
  const live = useRef({ waiting, onStep, onDone, plan });
  live.current = { waiting, onStep, onDone, plan };
  useEffect(() => {
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = clamp((now - last) / 1000, 0, 0.05);   /* the first frame can be stamped before the clock started */ last = now;
      const s = st.current, { waiting: w, plan: P } = live.current;
      if (s.to != null) {      /* on the way to a step you picked: glide there, then carry on */
        s.t += (s.to - s.t) * (1 - Math.exp(-dt * 5));
        if (Math.abs(s.to - s.t) < 0.04) { s.t = s.to; s.to = null; }
        setT(s.t); raf = requestAnimationFrame(tick); return;
      }
      if (!w) s.t += dt;
      if (s.t >= 0) s.fresh = false;
      const bars = P.bars.filter((b) => b.i >= 0);
      let idx = bars.findIndex((b) => s.t < b.start + b.dur + GAP);
      if (idx < 0) idx = bars.length - 1;
      const b = bars[idx];
      if (b.name === NEEDS && s.ok !== idx && s.t > b.start + 0.5) s.t = b.start + 0.5;   /* hold on the sign-off */
      if (w && b.name === NEEDS) s.ok = idx;                                               /* approved once it lets go */
      if (idx !== s.said) { s.said = idx; live.current.onStep(idx); }
      if (s.t > P.total + 1) { s.t = INTRO ? -LEAD : 0; s.said = 0; s.ok = -1; live.current.onDone(); }
      setT(s.t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  /* sent back: wind the clock back to that step */
  useEffect(() => {
    const s = st.current, b = plan.bars.find((x) => x.i === step);
    if (b && s.to == null && step < s.said) { s.t = b.start; s.said = step; s.ok = -1; }
  }, [step, plan]);
  useEffect(() => { st.current = start0(); }, [plan]);

  /* run the chart up (or back) to the end of a step; the sign-off still waits for you */
  const seek = (b) => { const s = st.current; s.fresh = false; s.to = b.name === NEEDS ? b.start + 0.02 : b.start + b.dur * 0.97; s.said = -1; s.ok = -1; };
  /* `clock` can be below zero while an agent gets ready; everything that only cares about the work gets `t` */
  return { plan, t: Math.max(0, t), clock: t, opening: st.current.fresh, seek };
}

export default function Timeline({ name, steps, plan, t, waiting }) {
  const box = useRef(null);
  const [cw, setCw] = useState(360);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return undefined;
    const fit = () => setCw(el.clientWidth);
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const wide = cw > 480, SPAN = wide ? 13 : 9;   /* seconds in view */
  const pps = cw / SPAN, playX = cw * PLAY, off = playX - t * pps;
  const X = (sec) => sec * pps + off;
  const LH = wide ? 50 : 34, BH = wide ? 32 : 24, laneY = (l) => plan.lanes.indexOf(l) * LH + LH / 2;
  const ticks = [];
  for (let k = Math.max(5, Math.floor((t - SPAN) / 5) * 5); k <= t + SPAN; k += 5) ticks.push(k);
  const bars = plan.bars;
  const prog = clamp(t / plan.total, 0, 1);
  const doneSteps = bars.filter((b) => b.i >= 0 && t >= b.start + b.dur).length;
  const hand = bars.slice(1).map((b, k) => ({ b, a: bars[k] })).filter(({ a, b }) => a.lane !== b.lane);
  const handDone = hand.filter(({ b }) => t >= b.start).length;
  const activeLane = (bars.find((b) => t >= b.start && t < b.start + b.dur + GAP) || bars[0]).lane;
  const priority = /memo|covenant|board/i.test(name) ? "High" : "Normal";

  return (
    <div className={`al-tl${wide ? " is-wide" : ""}`}>
      <div className="al-tl-head">
        <span className="al-tl-live"><i />Live run</span>
        <span className="al-tl-prog"><i style={{ width: `${prog * 100}%` }} /></span>
        <span className="al-tl-pct">{Math.round(prog * 100)}%</span>
      </div>
      <div className="al-tl-body">
        <div className="al-tl-lanes" style={{ paddingTop: 20 }}>
          {plan.lanes.map((l) => (
            <span key={l} className={`al-tl-who${l === activeLane ? " is-on" : ""}`} style={{ height: LH, "--lc": LANES[l].c }}>
              <RoleIcon role={l} size={wide ? 22 : 18} live={l === activeLane} />
              <em role="tooltip"><b>{l}</b>{LANES[l].note}</em>
            </span>
          ))}
        </div>
        <div className="al-tl-chart" ref={box}>
          <div className="al-tl-ticks">
            {ticks.map((k) => <span key={k} style={{ transform: `translateX(${X(k)}px)` }}>{mmss(k)}</span>)}
          </div>
          <div className="al-tl-track" style={{ height: plan.lanes.length * LH }}>
            {ticks.map((k) => <i key={k} className="al-tl-grid" style={{ transform: `translateX(${X(k)}px)` }} />)}
            <svg className="al-tl-links" width={cw} height={plan.lanes.length * LH} aria-hidden="true">
              {hand.map(({ a, b }) => {
                const x0 = X(a.start + a.dur), y0 = laneY(a.lane), x1 = X(b.start), y1 = laneY(b.lane), xm = x0 + Math.max(4, (x1 - x0) / 2), sg = y1 > y0 ? 1 : -1, r = 5;
                return (
                  <g key={`${a.i}-${b.i}`} className={t >= b.start ? "is-done" : ""} style={{ "--lc": LANES[b.lane].c }}>
                    <path d={`M${x0} ${y0}H${xm - r}Q${xm} ${y0} ${xm} ${y0 + sg * r}V${y1 - sg * r}Q${xm} ${y1} ${xm + r} ${y1}H${x1}`} />
                    <circle cx={x0} cy={y0} r="2.6" />
                  </g>
                );
              })}
            </svg>
            {bars.map((b) => {
              const p = clamp((t - b.start) / b.dur, 0, 1), state = p >= 1 ? "done" : p > 0 ? "now" : "todo";
              const hold = b.name === NEEDS && waiting && p > 0;
              return (
                <span key={b.i} className={`al-tl-bar is-${hold ? "wait" : state}`}
                  style={{ transform: `translateX(${X(b.start)}px)`, top: laneY(b.lane) - BH / 2, height: BH, width: b.dur * pps, "--lc": LANES[b.lane].c }}>
                  <i className="al-tl-fill" style={{ width: `${(hold ? 1 : p) * 100}%` }} />
                  <span className="al-tl-l"><AppTile app={b.app} size={wide ? 18 : 14} />{b.name === NEEDS ? "Sign-off" : b.name}</span>
                </span>
              );
            })}
          </div>
          <i className="al-tl-play" style={{ left: playX }} />
        </div>
      </div>
      <div className="al-tl-foot">
        <span><em>Priority</em><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">{[0, 1, 2].map((k) => <rect key={k} x={1 + k * 4} y={8 - k * 3} width="2.4" height={3 + k * 3} rx=".6" fill={k < (priority === "High" ? 3 : 2) ? "#c58a2c" : "#dcdcda"} />)}</svg>{priority}</span>
        <span><em>Handoffs</em>⇄ {handDone}/{hand.length}</span>
        <span><em>Runtime</em>{Math.floor(t)} s</span>
        <span><em>Steps</em>{doneSteps}/{steps.length}</span>
      </div>
    </div>
  );
}
