/* The agent lab on /rogo-felix: a detailed mark for every agent, a close-up of one agent's workflow,
   and the DialKit folder to experiment with both. All agents, steps and runs are made up. */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Orb } from "./Ui";
import Timeline from "./AgentTimeline";
import Candles from "./AgentCandles";

/* each agent's own workflow; "Needs you" is where it stops for a person */
export const WORKFLOWS = {
  "Weekly macro brief": ["Pull releases", "Check figures", "Draft brief", "Format", "Send"],
  "Credit memo drafter": ["Gather filings", "Spread financials", "Draft memo", "Check covenants", "Needs you"],
  "Coverage digest": ["Scan news", "Match names", "Summarise", "Send digest"],
  "Comps refresher": ["Pull comps", "Check outliers", "Update model", "Needs you"],
  "Covenant watcher": ["Read terms", "Track ratios", "Flag breaches"],
  "Board pack formatter": ["Collect materials", "Apply template", "Check pages", "Needs you", "Publish"],
  "Earnings watcher": ["Wait for release", "Pull numbers", "Compare estimates", "Alert"],
  "Deal screener": ["Pull pipeline", "Score fit", "Shortlist", "Needs you"],
  "Model checker": ["Open model", "Trace formulas", "Flag errors"],
  "News digest": ["Scan sources", "Remove repeats", "Summarise", "Send"],
};
const SPARE = ["Gather inputs", "Check sources", "Draft", "Review", "Format", "Deliver", "Log"];
const NEEDS = "Needs you";
export const AGENT_NAMES = Object.keys(WORKFLOWS);

/* the lab's dials (a folder in the Felix panel) and their defaults */
export const WORKFLOW_DIALS = {
  openAgent: { type: "action", label: "Open agent" },
  closeAgent: { type: "action", label: "Close agent" },
  agent: { type: "select", options: AGENT_NAMES, default: "Credit memo drafter" },
  layout: { type: "select", options: ["orbit", "pipeline", "waterfall", "ledger"], default: "orbit" },
  stepMs: [1300, 400, 4000, 50],
  steps: { type: "stepper", default: 0, min: 0, max: 7 },          /* 0: the agent's own steps */
  needsYou: true,
  detailMarks: true,
  satellites: true,
  tapToOpen: true,
};
export const WORKFLOW_DEFAULTS = { agent: "Credit memo drafter", layout: "orbit", stepMs: 1300, steps: 0, needsYou: true, detailMarks: true, satellites: true, tapToOpen: true };

const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const stepsFor = (name, count = 0, needsYou = true) => {
  let s = [...(WORKFLOWS[name] || SPARE.slice(0, 4))];
  if (!needsYou) s = s.filter((x) => x !== NEEDS);
  if (count > 0) {
    if (s.length > count) s = s.slice(0, count);
    let k = 0;
    while (s.length < count) { const n = SPARE[k++ % SPARE.length]; if (!s.includes(n)) s.splice(s.length - (s[s.length - 1] === NEEDS ? 1 : 0), 0, n); else if (k > 20) s.push(n + " " + k); }
  }
  return s;
};
/* twelve recent runs: mostly clean, now and then flagged */
export const runsFor = (name) => { const r = rng(hash(name)); return Array.from({ length: 12 }, () => (r() < 0.16 ? "flag" : "clean")); };

const GREEN = "#2f5d50", SAGE = "#6f9a88", AMBER = "#c58a2c", IDLE = "#e4e4e3";

/* 2. the detailed mark: the agent's orb, a ring that fills as a run goes, a ring of its last twelve runs,
   and a small satellite for each step circling it */
export function AgentMark({ name, tone, size = 36, detail = true, satellites = true, progress = null, runs = null, live = true, waiting = false }) {
  const steps = (WORKFLOWS[name] || SPARE).length;
  const h = hash(name);
  const pad = Math.round(size * 0.42), S = size + pad * 2, c = S / 2;
  const r1 = size / 2 + size * 0.1, r2 = size / 2 + size * 0.22, r3 = size / 2 + size * 0.36;
  const sw = Math.max(1.2, size * 0.045);
  const C1 = 2 * Math.PI * r1;
  const hist = runs || runsFor(name);
  const loop = 3.5 + (h % 5);                                   /* seconds per run, for marks that just run on their own */
  return (
    <span className={`al-mark${waiting ? " is-waiting" : ""}`} style={{ width: size, height: size }}>
      <Orb seed={name} tone={tone} size={size} live={live} />
      {detail && (
        <svg className="al-mark-svg" width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ left: -pad, top: -pad }} aria-hidden="true">
          <circle cx={c} cy={c} r={r1} fill="none" stroke="rgba(47,93,80,.12)" strokeWidth={sw} />
          <circle
            className={progress == null ? "al-fill-loop" : "al-fill"}
            cx={c} cy={c} r={r1} fill="none" stroke={waiting ? AMBER : GREEN} strokeWidth={sw} strokeLinecap="round"
            strokeDasharray={C1}
            strokeDashoffset={progress == null ? undefined : C1 * (1 - progress)}
            style={{ "--c": C1, "--loop": `${loop}s`, transform: `rotate(-90deg)`, transformOrigin: `${c}px ${c}px` }}
          />
          {hist.map((k, i) => {
            const a0 = (-90 + i * 30 + 4) * (Math.PI / 180), a1 = (-90 + i * 30 + 26) * (Math.PI / 180);
            return <path key={i} d={`M${c + r2 * Math.cos(a0)} ${c + r2 * Math.sin(a0)}A${r2} ${r2} 0 0 1 ${c + r2 * Math.cos(a1)} ${c + r2 * Math.sin(a1)}`}
              fill="none" stroke={k === "flag" ? AMBER : k === "clean" ? SAGE : IDLE} strokeWidth={sw * 1.1} strokeLinecap="round" opacity={k === "clean" ? 0.75 : 1} />;
          })}
          {satellites && (
            <g className="al-sats" style={{ transformOrigin: `${c}px ${c}px`, "--spin": `${14 + (h % 9)}s` }}>
              {Array.from({ length: steps }, (_, i) => {
                const a = (i / steps) * Math.PI * 2 + (h % 360) * (Math.PI / 180);
                return <circle key={i} cx={c + r3 * Math.cos(a)} cy={c + r3 * Math.sin(a)} r={Math.max(1.3, size * 0.045)} fill={i === 0 ? GREEN : "#9fbdb0"} />;
              })}
            </g>
          )}
        </svg>
      )}
    </span>
  );
}

/* on a phone the tabs sit lower, under the status bar, so the two chart views start lower too */
const drop = () => (window.innerWidth <= 560 ? 40 : 0);

/* where each step sits in each layout, around the agent at (cx, cy) */
function place(layout, n, W, H, name) {
  const cx = W / 2;
  if (layout === "pipeline") {
    const top = 300, gap = Math.min(66, (H - top - 170) / Math.max(1, n - 1));
    return { center: { x: cx, y: 150 }, pts: Array.from({ length: n }, (_, i) => ({ x: cx - 70, y: top + i * gap })), label: "right" };
  }
  const cy = 330;
  if (layout === "live" || layout === "candles") return { center: { x: cx, y: 112 + drop() }, pts: [], label: "below" };
  if (layout === "waterfall" || layout === "ledger") return { center: { x: cx, y: 150 }, pts: [], label: "below" };
  const R = Math.min(128, W * 0.33);
  return { center: { x: cx, y: cy }, pts: Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R }; }), label: "below" };
}

const pct = (v) => `${v.toFixed(1)}%`;
const hms = (d) => (d ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) : "");
const stateOf = (i, step, waiting) => (i < step ? "done" : i === step ? (waiting ? "wait" : "now") : "todo");

/* Waterfall: a bridge chart, each step a floating bar adding its share to the finished work, then the total */
function Waterfall({ steps, share, step, waiting, stepMs }) {
  let run = 0;
  const cols = steps.map((s, i) => { const from = run; run += share[i]; return { s, i, from, v: share[i], st: stateOf(i, step, waiting) }; });
  const built = cols.filter((c) => c.st === "done").reduce((a, c) => a + c.v, 0);
  return (
    <div className="al-wf" style={{ "--n": steps.length + 1 }}>
      <div className="al-wf-grid" aria-hidden="true">{[100, 50, 0].map((g) => <span key={g} style={{ bottom: `${g}%` }}><i>{g}%</i></span>)}</div>
      {cols.map((c) => (
        <div key={c.s + c.i} className={`al-wf-col is-${c.st}${c.s === NEEDS ? " is-gate" : ""}`}>
          <div className="al-wf-plot">
            <span className="al-wf-bar" style={{ bottom: `${c.from}%`, height: `${c.v}%` }}>
              <i key={c.st === "now" ? `n${step}` : c.st} style={{ animationDuration: `${stepMs}ms` }} />
              <b>{c.s === NEEDS ? "✓" : `+${Math.round(c.v)}`}</b>
            </span>
            {c.i < cols.length && <span className="al-wf-link" style={{ bottom: `${c.from + c.v}%` }} />}
          </div>
          <p className="al-wf-l">{c.s}</p>
        </div>
      ))}
      <div className="al-wf-col is-total">
        <div className="al-wf-plot">
          <span className="al-wf-bar" style={{ bottom: 0, height: "100%" }}><i style={{ height: `${built}%` }} /><b>{Math.round(built)}%</b></span>
        </div>
        <p className="al-wf-l">Total</p>
      </div>
    </div>
  );
}

/* Ledger: each step posted like an entry, with the time it posted and a running balance of work done */
function Ledger({ steps, share, step, waiting, posted }) {
  let bal = 0;
  return (
    <div className="al-lg" role="table" aria-label="Workflow ledger">
      <div className="al-lg-r al-lg-h" role="row"><span>No.</span><span>Entry</span><span>Posted</span><span>Balance</span></div>
      {steps.map((s, i) => {
        const st = stateOf(i, step, waiting);
        if (st === "done") bal += share[i];
        return (
          <div key={s + i} role="row" className={`al-lg-r is-${st}`}>
            <span className="al-lg-no">{String(i + 1).padStart(3, "0")}</span>
            <span className="al-lg-e">{s}</span>
            <span className="al-lg-t">{st === "done" ? hms(posted[i]) : st === "now" ? "Posting…" : st === "wait" ? "Awaiting sign-off" : "Pending"}</span>
            <span className="al-lg-b">{st === "done" ? pct(bal) : "—"}</span>
          </div>
        );
      })}
      <div className="al-lg-r al-lg-tot" role="row"><span /><span>Balance carried</span><span /><span>{pct(bal)}</span></div>
    </div>
  );
}

/* 1. one agent, close up: its steps laid out around it, a dot travelling to the step it's on, and a stop where it needs you */
export function AgentFocus({ agent, cfg = WORKFLOW_DEFAULTS, onClose, sub }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ W: 393, H: 852 });
  const [layout, setLayout] = useState(cfg.layout);
  const steps = useMemo(() => stepsFor(agent.name, cfg.steps, cfg.needsYou), [agent.name, cfg.steps, cfg.needsYou]);
  const [step, setStep] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [runs, setRuns] = useState(() => runsFor(agent.name));
  const [done, setDone] = useState(null);       /* a short "run complete" note */
  const [shown, setShown] = useState(false);

  useEffect(() => setLayout(cfg.layout), [cfg.layout]);
  useLayoutEffect(() => {
    const el = ref.current?.parentElement; if (!el) return undefined;
    const fit = () => setSize({ W: el.clientWidth, H: el.clientHeight });
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    const id = requestAnimationFrame(() => setShown(true));
    return () => { ro.disconnect(); cancelAnimationFrame(id); };
  }, []);
  useEffect(() => { setStep(0); setWaiting(false); setRuns(runsFor(agent.name)); }, [agent.name, steps.length]);

  /* the run: one step every stepMs, stop at "Needs you", then start again */
  const finish = () => {
    const flag = Math.random() < 0.15;
    setRuns((r) => [...r.slice(1), flag ? "flag" : "clean"]);
    setDone(flag ? "Run complete · one thing flagged" : "Run complete · clean");
    setTimeout(() => setDone(null), 1600);
    setStep(0);
  };
  useEffect(() => {
    if (waiting || layout === "live" || layout === "candles") return undefined;   /* these two run their own clock */
    const id = setTimeout(() => {
      if (step >= steps.length - 1) { finish(); return; }
      const next = step + 1;
      setStep(next);
      if (steps[next] === NEEDS) setWaiting(true);
    }, step >= steps.length - 1 ? cfg.stepMs * 1.4 : cfg.stepMs);
    return () => clearTimeout(id);
  }, [step, waiting, steps, cfg.stepMs, layout]);

  const { W, H } = size;
  const L = place(layout, steps.length, W, H, agent.name);
  const cur = L.pts[step] || L.center;
  const progress = steps.length > 1 ? step / (steps.length - 1) : 1;
  const flat = layout === "waterfall" || layout === "ledger" || layout === "live" || layout === "candles";   /* the two finance views draw their own steps */
  const chain = layout === "pipeline";
  /* what each step adds to the finished piece of work, in percent (the approval adds little but has to happen) */
  const share = useMemo(() => {
    const r = rng(hash(agent.name) + 3), raw = steps.map((x) => (x === NEEDS ? 0.25 : 0.6 + r()));
    const sum = raw.reduce((a, b) => a + b, 0);
    return raw.map((x) => (x / sum) * 100);
  }, [agent.name, steps]);
  const [posted, setPosted] = useState({});             /* when each step was posted, for the ledger */
  useEffect(() => { setPosted((m) => (step === 0 ? { 0: m[0] } : { ...m, [step - 1]: m[step - 1] || new Date() })); }, [step]);
  const run = { name: agent.name, steps, share, step, waiting, stepMs: cfg.stepMs, onDone: finish,
    onStep: (i) => { setStep(i); if (steps[i] === NEEDS) setWaiting(true); } };

  return (
    <div ref={ref} className={`al-focus is-${layout}${shown ? " is-in" : ""}`} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="al-back" aria-label="Close" onClick={onClose}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="al-seg" role="tablist" aria-label="Workflow view">
        {["candles", "live", "orbit", "pipeline", "waterfall", "ledger"].map((k) => (
          <button key={k} type="button" role="tab" aria-selected={layout === k} className={layout === k ? "is-on" : ""} onClick={() => setLayout(k)}>{k[0].toUpperCase() + k.slice(1)}</button>
        ))}
      </div>

      {!flat && <svg className="al-links" width={W} height={H} aria-hidden="true">
        {chain
          ? L.pts.slice(1).map((p, i) => { const a = L.pts[i], mx = (a.x + p.x) / 2 + (layout === "constellation" ? (p.y - a.y) * 0.25 : 0), my = (a.y + p.y) / 2 - (layout === "constellation" ? (p.x - a.x) * 0.25 : 0);
            return <path key={i} d={`M${a.x} ${a.y}Q${mx} ${my} ${p.x} ${p.y}`} className={i < step ? "is-done" : ""} />; })
          : L.pts.map((p, i) => <line key={i} x1={L.center.x} y1={L.center.y} x2={p.x} y2={p.y} className={i < step ? "is-done" : ""} />)}
        {chain && <line x1={L.center.x} y1={L.center.y + 46} x2={L.pts[0].x} y2={L.pts[0].y} className="is-done" />}
      </svg>}

      {/* the agent */}
      <div className="al-center" style={{ transform: `translate(${L.center.x}px, ${L.center.y}px)` }}>
        <AgentMark name={agent.name} tone={agent.tone} size={74} progress={progress} runs={runs} waiting={waiting} satellites={cfg.satellites} />
      </div>
      <div className={`al-title${sub ? " has-firm" : ""}`} style={{ transform: `translate(${W / 2}px, ${layout === "orbit" ? 100 : layout === "live" || layout === "candles" ? 178 + drop() : 222}px)` }}>
        <p className="al-name">{agent.name}</p>
        {sub && <p className="al-firm">{sub}</p>}
        <p className="al-sub">{waiting ? "Waiting on you" : steps[step] === NEEDS ? "Approved, finishing up" : `Step ${step + 1} of ${steps.length} · ${steps[step]}`}</p>
      </div>

      {/* its steps */}
      {layout === "live" && <Timeline {...run} />}
      {layout === "candles" && <Candles {...run} />}
      {flat && layout === "waterfall" && <Waterfall steps={steps} share={share} step={step} waiting={waiting} stepMs={cfg.stepMs} />}
      {flat && layout === "ledger" && <Ledger steps={steps} share={share} step={step} waiting={waiting} posted={posted} />}
      {!flat && steps.map((s, i) => {
        const p = L.pts[i], state = i < step ? "done" : i === step ? (waiting ? "wait" : "now") : "todo";
        return (
          <div key={s + i} className={`al-step is-${state} al-label-${L.label}`} style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
            <span className="al-node">{state === "done" ? <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8.5l2.9 2.9 6.6-6.6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}</span>
            <span className="al-label">{s}</span>
          </div>
        );
      })}
      {/* the dot that carries the work to the step it's on */}
      {!flat && <i className={`al-dot${waiting ? " is-wait" : ""}`} style={{ transform: `translate(${cur.x}px, ${cur.y}px)`, transitionDuration: `${Math.min(700, cfg.stepMs * 0.5)}ms` }} />}

      {/* stopped for a person */}
      <div className={`al-ask${waiting ? " is-in" : ""}`}>
        <p className="al-ask-t">{agent.name} needs you</p>
        <p className="al-ask-s">It finished “{steps[Math.max(0, step - 1)]}”. Approve to let it carry on.</p>
        <div className="al-ask-b">
          <button type="button" className="is-main" onClick={() => setWaiting(false)}>Approve</button>
          <button type="button" onClick={() => { setWaiting(false); setStep(Math.max(0, step - 2)); }}>Send back</button>
        </div>
      </div>
      <p className={`al-done${done ? " is-in" : ""}`}>{done}</p>
    </div>
  );
}

const LIVE_CFG = { ...WORKFLOW_DEFAULTS, layout: "candles" };
/* on the Rogo Agents page: the close-up in a window over the page (full screen on a phone) */
export function AgentWorkflow({ agent, firm, onClose }) {
  useEffect(() => {
    const key = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return createPortal(
    <div className="al-modal" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-modal="true" aria-label={`${agent.name} workflow`}>
      <div className="al-sheet"><AgentFocus agent={agent} cfg={LIVE_CFG} onClose={onClose} sub={firm} /></div>
    </div>,
    document.body,
  );
}
