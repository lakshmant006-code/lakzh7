/* The agent lab on /rogo-felix: a detailed mark for every agent, a close-up of one agent's workflow,
   and the DialKit folder to experiment with both. All agents, steps and runs are made up. */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Orb } from "./Ui";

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
  layout: { type: "select", options: ["orbit", "pipeline", "constellation"], default: "orbit" },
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

/* where each step sits in each layout, around the agent at (cx, cy) */
function place(layout, n, W, H, name) {
  const cx = W / 2;
  if (layout === "pipeline") {
    const top = 300, gap = Math.min(66, (H - top - 170) / Math.max(1, n - 1));
    return { center: { x: cx, y: 150 }, pts: Array.from({ length: n }, (_, i) => ({ x: cx - 70, y: top + i * gap })), label: "right" };
  }
  const cy = 330;
  if (layout === "constellation") {
    const r = rng(hash(name) + 17), pts = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.7, d = 105 + r() * 55;
      pts.push({ x: cx + Math.cos(a) * d * 0.95, y: cy + Math.sin(a) * d * 1.15 });
    }
    return { center: { x: cx, y: cy }, pts, label: "below" };
  }
  const R = Math.min(128, W * 0.33);
  return { center: { x: cx, y: cy }, pts: Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R }; }), label: "below" };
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
  useEffect(() => {
    if (waiting) return undefined;
    const id = setTimeout(() => {
      if (step >= steps.length - 1) {
        const flag = Math.random() < 0.15;
        setRuns((r) => [...r.slice(1), flag ? "flag" : "clean"]);
        setDone(flag ? "Run complete · one thing flagged" : "Run complete · clean");
        setTimeout(() => setDone(null), 1600);
        setStep(0);
        return;
      }
      const next = step + 1;
      setStep(next);
      if (steps[next] === NEEDS) setWaiting(true);
    }, step >= steps.length - 1 ? cfg.stepMs * 1.4 : cfg.stepMs);
    return () => clearTimeout(id);
  }, [step, waiting, steps, cfg.stepMs]);

  const { W, H } = size;
  const L = place(layout, steps.length, W, H, agent.name);
  const cur = L.pts[step] || L.center;
  const progress = steps.length > 1 ? step / (steps.length - 1) : 1;
  const chain = layout !== "orbit";
  const tones = [0, 1, 3, 2, 5, 4];

  return (
    <div ref={ref} className={`al-focus${shown ? " is-in" : ""}`} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="al-back" aria-label="Close" onClick={onClose}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="al-seg" role="tablist" aria-label="Workflow view">
        {["orbit", "pipeline", "constellation"].map((k) => (
          <button key={k} type="button" role="tab" aria-selected={layout === k} className={layout === k ? "is-on" : ""} onClick={() => setLayout(k)}>{k[0].toUpperCase() + k.slice(1)}</button>
        ))}
      </div>

      <svg className="al-links" width={W} height={H} aria-hidden="true">
        {chain
          ? L.pts.slice(1).map((p, i) => { const a = L.pts[i], mx = (a.x + p.x) / 2 + (layout === "constellation" ? (p.y - a.y) * 0.25 : 0), my = (a.y + p.y) / 2 - (layout === "constellation" ? (p.x - a.x) * 0.25 : 0);
            return <path key={i} d={`M${a.x} ${a.y}Q${mx} ${my} ${p.x} ${p.y}`} className={i < step ? "is-done" : ""} />; })
          : L.pts.map((p, i) => <line key={i} x1={L.center.x} y1={L.center.y} x2={p.x} y2={p.y} className={i < step ? "is-done" : ""} />)}
        {chain && <line x1={L.center.x} y1={L.center.y + 46} x2={L.pts[0].x} y2={L.pts[0].y} className="is-done" />}
      </svg>

      {/* the agent */}
      <div className="al-center" style={{ transform: `translate(${L.center.x}px, ${L.center.y}px)` }}>
        <AgentMark name={agent.name} tone={agent.tone} size={74} progress={progress} runs={runs} waiting={waiting} satellites={cfg.satellites} />
      </div>
      <div className={`al-title${sub ? " has-firm" : ""}`} style={{ transform: `translate(${W / 2}px, ${layout === "pipeline" ? 222 : 100}px)` }}>
        <p className="al-name">{agent.name}</p>
        {sub && <p className="al-firm">{sub}</p>}
        <p className="al-sub">{waiting ? "Waiting on you" : steps[step] === NEEDS ? "Approved, finishing up" : `Step ${step + 1} of ${steps.length} · ${steps[step]}`}</p>
      </div>

      {/* its steps */}
      {steps.map((s, i) => {
        const p = L.pts[i], state = i < step ? "done" : i === step ? (waiting ? "wait" : "now") : "todo";
        return (
          <div key={s + i} className={`al-step is-${state} al-label-${L.label}`} style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
            {layout === "constellation"
              ? <span className="al-node al-node-orb"><Orb seed={`${agent.name}-${s}`} tone={tones[i % tones.length]} size={26} live={state === "now"} /></span>
              : <span className="al-node">{state === "done" ? <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8.5l2.9 2.9 6.6-6.6" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}</span>}
            <span className="al-label">{s}</span>
          </div>
        );
      })}
      {/* the dot that carries the work to the step it's on */}
      <i className={`al-dot${waiting ? " is-wait" : ""}`} style={{ transform: `translate(${cur.x}px, ${cur.y}px)`, transitionDuration: `${Math.min(700, cfg.stepMs * 0.5)}ms` }} />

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

/* on the Rogo Agents page: the close-up in a window over the page (full screen on a phone) */
export function AgentWorkflow({ agent, firm, onClose }) {
  useEffect(() => {
    const key = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose]);
  return createPortal(
    <div className="al-modal" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }} role="dialog" aria-modal="true" aria-label={`${agent.name} workflow`}>
      <div className="al-sheet"><AgentFocus agent={agent} onClose={onClose} sub={firm} /></div>
    </div>,
    document.body,
  );
}
