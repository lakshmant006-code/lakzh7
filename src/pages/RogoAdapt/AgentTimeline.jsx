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
  "Pull releases": ["Researcher", "Snowflake"], "Check figures": ["Reviewer"], "Draft brief": ["Writer", "Word"], Format: ["Writer", "PowerPoint"], Send: ["Orchestrator", "Outlook"],
  "Gather filings": ["Researcher", "EDGAR"], "Spread financials": ["Analyst", "Excel"], "Draft memo": ["Writer", "Word"], "Check covenants": ["Reviewer"],
  "Scan news": ["Researcher", "Snowflake"], "Match names": ["Analyst", "Salesforce"], Summarise: ["Writer"], "Send digest": ["Orchestrator", "Slack"],
  "Pull comps": ["Researcher", "Capital IQ"], "Check outliers": ["Reviewer"], "Update model": ["Analyst", "Excel"],
  "Read terms": ["Researcher", "SharePoint"], "Track ratios": ["Analyst", "Excel"], "Flag breaches": ["Orchestrator", "Slack"],
  "Collect materials": ["Researcher", "SharePoint"], "Apply template": ["Writer", "PowerPoint"], "Check pages": ["Reviewer"], Publish: ["Orchestrator", "SharePoint"],
  [NEEDS]: ["You", "Approval"],
};
/* one drawn mark per kind of agent, no frame: a soft shape with crisp lines over it, in that agent's colour */
const ROLE_ICONS = {
  Orchestrator: [<circle cx="12" cy="5.5" r="3" />, <><circle cx="12" cy="5.5" r="3" /><circle cx="5" cy="18.500" r="2.500" /><circle cx="12" cy="18.500" r="2.500" /><circle cx="19" cy="18.500" r="2.500" /><path d="M12 8.500V16M5 16v-1.500a2.500 2.500 0 012.500-2.500h9a2.500 2.500 0 012.500 2.500V16" /></>],
  Researcher: [<circle cx="10.500" cy="10.500" r="7" />, <><circle cx="10.500" cy="10.500" r="7" /><path d="M15.700 15.700L21 21M7.500 9.200h6M7.500 12.200h3.800" /></>],
  Analyst: [<path d="M4 14h4v7H4zM10 11h4v10h-4zM16 7.500h4V21h-4z" />, <path d="M4 21v-6M12 21v-9M20 21V9.500M3.500 9.500L9 5l4 2.500L20.500 3" />],
  Writer: [<path d="M4 20l1.200-5L15.500 4.700a2.700 2.700 0 013.800 3.800L9 18.800 4 20z" />, <path d="M4 20l1.200-5L15.500 4.700a2.700 2.700 0 013.800 3.800L9 18.800 4 20zM13.500 6.700l3.800 3.800M14 20.500h6.500" />],
  Reviewer: [<path d="M12 3l7.500 2.800v5.400c0 4.600-3 7.900-7.500 9.800-4.500-1.900-7.500-5.200-7.500-9.800V5.800L12 3z" />, <path d="M12 3l7.500 2.800v5.400c0 4.600-3 7.900-7.500 9.800-4.500-1.900-7.500-5.200-7.500-9.800V5.800L12 3zM8.600 11.900l2.500 2.500 4.500-4.800" />],
  You: [<circle cx="12" cy="8" r="4.200" />, <><circle cx="12" cy="8" r="4.200" /><path d="M4 20.500c.9-4 4-6 8-6s7.100 2 8 6" /></>],
};
export function RoleIcon({ role, size = 24, live = false }) {
  const [soft, lines] = ROLE_ICONS[role];
  return (
    <span className={`al-role${live ? " is-live" : ""}`} style={{ width: size, height: size, "--lc": LANES[role].c }} aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round"><g className="al-role-s" fill="currentColor">{soft}</g><g fill="none" stroke="currentColor" strokeWidth={size < 20 ? 2 : 1.6}>{lines}</g></svg>
    </span>
  );
}
const GAP = 0.5, PLAY = 0.58; /* seconds between bars, where the playhead sits */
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
  const bars = [{ i: -1, name: "Plan the run", lane: "Orchestrator", app: "Linear", start: 0, dur: 4 }];
  let t = 4 + GAP;
  steps.forEach((s, i) => {
    const [lane, app] = ROUTE[s] || ["Analyst", "Excel"];
    const dur = s === NEEDS ? 3.5 : clamp((stepMs / 1000) * (1.6 + (share[i] / 100) * steps.length * 0.8), 4.5, 8);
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
  const [t, setT] = useState(0);
  const st = useRef({ t: 0, said: -1, ok: -1 });
  const live = useRef({ waiting, onStep, onDone, plan });
  live.current = { waiting, onStep, onDone, plan };
  useEffect(() => {
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = clamp((now - last) / 1000, 0, 0.05);   /* the first frame can be stamped before the clock started */ last = now;
      const s = st.current, { waiting: w, plan: P } = live.current;
      if (!w) s.t += dt;
      const bars = P.bars.filter((b) => b.i >= 0);
      let idx = bars.findIndex((b) => s.t < b.start + b.dur + GAP);
      if (idx < 0) idx = bars.length - 1;
      const b = bars[idx];
      if (b.name === NEEDS && s.ok !== idx && s.t > b.start + 0.5) s.t = b.start + 0.5;   /* hold on the sign-off */
      if (w && b.name === NEEDS) s.ok = idx;                                               /* approved once it lets go */
      if (idx !== s.said) { s.said = idx; live.current.onStep(idx); }
      if (s.t > P.total + 1) { s.t = 0; s.said = 0; s.ok = -1; live.current.onDone(); }
      setT(s.t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  /* sent back: wind the clock back to that step */
  useEffect(() => {
    const s = st.current, b = plan.bars.find((x) => x.i === step);
    if (b && step < s.said) { s.t = b.start; s.said = step; s.ok = -1; }
  }, [step, plan]);
  useEffect(() => { st.current = { t: 0, said: -1, ok: -1 }; }, [plan]);

  return { plan, t };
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
