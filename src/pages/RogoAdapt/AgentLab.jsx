/* The agent lab on /rogo-felix: a detailed mark for every agent, a close-up of one agent's workflow,
   and the DialKit folder to experiment with both. All agents, steps and runs are made up. */
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Orb } from "./Ui";
import Timeline, { AppTile, RoleIcon, clamp, mmss, planRun, useRun } from "./AgentTimeline";
import Trace from "./AgentTrace";
import Candles, { MiniCandles, closeAt, makeCandles } from "./AgentCandles";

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

const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export const stepsFor = (name) => WORKFLOWS[name] || SPARE.slice(0, 4);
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

/* where each step sits in the two diagram views: around the agent, or in a line from it (down the page when narrow) */
function place(layout, n, W, H) {
  const list = (f) => Array.from({ length: n }, (_, i) => f(i));
  if (layout === "pipeline") {
    if (W > 520) { const x0 = 220, gap = (W - x0 - 70) / Math.max(1, n - 1); return { center: { x: 88, y: H / 2 }, pts: list((i) => ({ x: x0 + i * gap, y: H / 2 })), label: "below" }; }
    const y0 = 148, gap = (H - y0 - 24) / Math.max(1, n - 1);
    return { center: { x: W / 2, y: 56 }, pts: list((i) => ({ x: W / 2 - 60, y: y0 + i * gap })), label: "right" };
  }
  const c = { x: W / 2, y: H / 2 - 6 }, rx = Math.min(250, W * 0.36), ry = Math.min(160, H * 0.37);
  return { center: c, pts: list((i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return { x: c.x + Math.cos(a) * rx, y: c.y + Math.sin(a) * ry }; }), label: "below" };
}

const pct = (v) => `${v.toFixed(1)}%`;
const hms = (d) => (d ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) : "");
const stateOf = (i, step, waiting) => (i < step ? "done" : i === step ? (waiting ? "wait" : "now") : "todo");

/* Waterfall: a bridge chart, each step a floating bar adding its share to the finished work, then the total */
function Waterfall({ steps, share, step, waiting, plan, t }) {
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
              <i style={c.st === "now" ? { height: `${clamp((t - plan.bars[c.i + 1].start) / plan.bars[c.i + 1].dur, 0, 1) * 100}%` } : undefined} />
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

/* the run in words: what is being said while a step is on, and what is left once it's done */
const STORY = {
  "Plan the run": ["Splitting the work into tasks in Linear", "Split the work into tasks in Linear"],
  "Pull releases": ["Pulling this week's data from Snowflake", "Pulled 14 series from Snowflake"], "Check figures": ["Reviewer is tying figures to source", "Reviewer tied every figure to source"],
  "Draft brief": ["Writing the brief in Word", "Wrote a 2-page brief in Word"], Format: ["Laying it out in PowerPoint", "Laid out 6 slides in PowerPoint"], Send: ["Addressing the email in Outlook", "Sent it to the macro list"],
  "Gather filings": ["Searching EDGAR for recent filings", "Found a 10-K and two 10-Qs"], "Spread financials": ["Entering five years into Excel", "Spread five years, balances tie"],
  "Draft memo": ["Writing the memo in Word", "Wrote an 8-page memo in Word"], "Check covenants": ["Reviewer is testing each covenant", "Reviewer found one tight covenant"],
  "Scan news": ["Reading the last 24 hours of news", "Read 23 stories from last night"], "Match names": ["Matching names to Salesforce accounts", "Matched 9 coverage accounts"],
  Summarise: ["Writer is summarising each story", "Writer kept it to 9 short summaries"], "Send digest": ["Posting the digest in Slack", "Posted to #coverage in Slack"],
  "Pull comps": ["Screening Capital IQ for peers", "Found 12 peers in Capital IQ"], "Check outliers": ["Reviewer is looking for outliers", "Reviewer removed 2 outliers"], "Update model": ["Updating multiples in Excel", "Updated the model in Excel"],
  "Read terms": ["Reading the agreement in SharePoint", "Found 6 covenants to watch"], "Track ratios": ["Working out the ratios in Excel", "One ratio is close to its limit"], "Flag breaches": ["Writing an alert in Slack", "Alerted the credit team in Slack"],
  "Collect materials": ["Collecting files from SharePoint", "Collected 11 files from SharePoint"], "Apply template": ["Applying the template in PowerPoint", "Built 24 slides in PowerPoint"],
  "Check pages": ["Reviewer is reading every page", "Reviewer fixed 2 pages"], Publish: ["Uploading the pack to SharePoint", "Published the pack to SharePoint"],
  [NEEDS]: ["Waiting for you to approve it", "You approved it"],
};
/* the sentence types itself out as the step starts */
const story = (b, t) => {
  const [doing, done] = STORY[b.name] || [`Working on it in ${b.app}`, "Finished"];
  if (t >= b.start + b.dur) return done;
  return b.name === NEEDS ? doing : doing.slice(0, Math.ceil(clamp((t - b.start) / 1.6, 0, 1) * doing.length));
};
const VIEWS = ["candles", "trace", "live"];
const STEP_MS = 2300;
let lastView = VIEWS[0];   /* moving to another agent keeps the view you were in */
const CHECK = <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.3 8.5l2.9 2.9 6.6-6.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/* what each step adds to the finished piece of work, in percent (the approval adds little but has to happen) */
function shareFor(name, steps) {
  const r = rng(hash(name) + 3), raw = steps.map((x) => (x === NEEDS ? 0.25 : 0.6 + r()));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((x) => (x / sum) * 100);
}

/* every running agent at the same time, like a watchlist: each has its own candles and price; pick one to open it large.
   The open one follows the big chart. The others run up to their sign-off, hold there, then start the next run */
const HOLD = 5;
/* the tool in use, or the agent itself when it needs none */
const NowIcon = ({ bar, live }) => (bar.app && bar.name !== NEEDS ? <AppTile app={bar.app} size={14} /> : <RoleIcon role={bar.lane} size={16} live={live} />);
function Watchlist({ agents, open, t, onPick }) {
  const list = useMemo(() => agents.map((g) => {
    const steps = stepsFor(g.name), plan = planRun(steps, shareFor(g.name, steps), STEP_MS), gate = plan.bars.find((b) => b.name === NEEDS);
    return { g, bars: plan.bars, candles: makeCandles(g.name, plan.bars), end: gate ? gate.start : plan.total, gate: !!gate, from: hash(g.name) % 17 };
  }), [agents.map((g) => g.name).join()]);
  const clock = performance.now() / 1000;      /* the panel redraws every frame, so this moves on its own */
  return (
    <div className="al-watch" role="group" aria-label="Agents running now">
      {list.map(({ g, bars, candles, end, gate, from }) => {
        const on = g.name === open, at = on ? t : Math.min(end, (clock + from) % (end + HOLD)), v = closeAt(candles, at), held = !on && at >= end;
        return (
          <button key={g.name} type="button" className={on ? "is-on" : ""} aria-pressed={on} onClick={() => !on && onPick(g)}>
            <span className="al-watch-n"><NowIcon bar={[...bars].reverse().find((b) => b.start <= at)} live={!held} /><span>{g.name}</span></span>
            <span className="al-watch-v"><b>{v.toFixed(0)}%</b>{held && gate && <i>Needs you</i>}</span>
            <MiniCandles candles={candles} t={at} />
          </button>
        );
      })}
    </div>
  );
}

/* 1. one agent at work: a big view of the run on the left, and what each sub-agent is doing, app by app, on the right.
   Every view reads the same clock, so switching never restarts the run */
function AgentRun({ agent, firm, agents, onPick, onClose }) {
  const stage = useRef(null);
  const [{ W, H }, setSize] = useState({ W: 640, H: 440 });
  const [layout, setLayout] = useState(lastView);
  const steps = useMemo(() => stepsFor(agent.name), [agent.name]);
  const [step, setStep] = useState(0);
  const [waiting, setWaiting] = useState(false);
  const [runs, setRuns] = useState(() => runsFor(agent.name));
  const [done, setDone] = useState(null);       /* a short "run complete" note */
  const [posted, setPosted] = useState({});     /* when each step was posted, for the ledger */
  useLayoutEffect(() => {
    const el = stage.current; if (!el) return undefined;
    const fit = () => setSize({ W: el.clientWidth, H: el.clientHeight });
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (!done) return undefined; const id = setTimeout(() => setDone(null), 1800); return () => clearTimeout(id); }, [done]);
  useEffect(() => { setPosted((m) => (step === 0 ? {} : { ...m, [step - 1]: m[step - 1] || new Date() })); }, [step]);

  const share = useMemo(() => shareFor(agent.name, steps), [agent.name, steps]);
  const [hot, setHot] = useState(null);          /* the agent being pointed at, in the list or the chart */
  const { plan, t, seek } = useRun({
    steps, share, step, waiting, stepMs: STEP_MS,
    onStep: (i) => { setStep(i); if (steps[i] === NEEDS) setWaiting(true); },
    onDone: () => {
      const flag = Math.random() < 0.15;
      setRuns((r) => [...r.slice(1), flag ? "flag" : "clean"]);
      setDone(flag ? "Run complete · one thing flagged" : "Run complete · clean");
      setStep(0);
    },
  });

  const flat = layout !== "orbit" && layout !== "pipeline", chain = layout === "pipeline";
  const L = place(layout, steps.length, W, H), cur = L.pts[step] || L.center;
  const mark = { name: agent.name, tone: agent.tone, progress: clamp(t / plan.total, 0, 1), runs, waiting };
  const view = { name: agent.name, steps, share, step, waiting, plan, t };

  return (
    <>
      <header className="al-head">
        <AgentMark {...mark} size={44} />
        <div className="al-who">
          <p className="al-name">{agent.name}</p>
          <p className="al-sub">{firm} · {done || (waiting ? "Waiting on you" : steps[step] === NEEDS ? "Approved, finishing up" : `Step ${step + 1} of ${steps.length} · ${steps[step]}`)}</p>
        </div>
        <div className="al-seg" role="tablist" aria-label="Workflow view">
          {VIEWS.map((k) => <button key={k} type="button" role="tab" aria-selected={layout === k} className={layout === k ? "is-on" : ""} onClick={() => { lastView = k; setLayout(k); }}>{k[0].toUpperCase() + k.slice(1)}</button>)}
        </div>
        <button type="button" className="al-close" aria-label={`Close ${agent.name}`} onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </header>
      <Watchlist agents={agents} open={agent.name} t={t} onPick={onPick} />
      <div className="al-main">
        <div className="al-side">
          <div className="al-side-h"><p>Agents</p><span>{mmss(t)}</span></div>
          <ol className="al-feed">
            {plan.bars.map((b) => {
              const p = clamp((t - b.start) / b.dur, 0, 1), now = p > 0 && p < 1, state = p >= 1 ? "done" : now ? (b.name === NEEDS && waiting ? "wait" : "now") : "todo";
              return (
                <li key={b.i} className={`is-${state}${hot === b.i + 1 ? " is-hot" : ""}`} aria-current={now ? "step" : undefined}>
                  <button type="button" onClick={() => { if (state === "wait") return; setWaiting(false); seek(b); }} onPointerEnter={() => setHot(b.i + 1)} onPointerLeave={() => setHot(null)}>
                    <RoleIcon role={b.lane} size={18} live={state === "now"} />
                    <span className="al-feed-b"><b>{b.lane}</b><span>{state === "todo" ? (b.name === NEEDS ? "Sign-off" : b.name) : story(b, t)}</span></span>
                    {b.app && b.name !== NEEDS && <AppTile app={b.app} size={14} />}
                    <i className="al-feed-p" style={{ transform: `scaleX(${p})` }} />
                  </button>
                </li>
              );
            })}
          </ol>
          <div className={`al-ask${waiting ? " is-in" : ""}`} aria-live="polite" inert={waiting ? undefined : ""}>
            <p className="al-ask-t">{agent.name} needs you</p>
            <p className="al-ask-s">It finished “{steps[Math.max(0, step - 1)]}”. Approve to let it carry on.</p>
            <div className="al-ask-b">
              <button type="button" className="is-main" onClick={() => setWaiting(false)}>Approve</button>
              <button type="button" onClick={() => { setWaiting(false); setStep(Math.max(0, step - 2)); }}>Send back</button>
            </div>
          </div>
        </div>
        <div className={`al-stage is-${layout}`} ref={stage}>
          {layout === "candles" && <Candles {...view} say={(b) => story(b, t)} hot={hot} onHot={setHot} />}
          {layout === "trace" && <Trace {...view} />}
          {layout === "live" && <Timeline {...view} />}
          {layout === "waterfall" && <Waterfall {...view} />}
          {layout === "ledger" && <Ledger {...view} posted={posted} />}
          {!flat && <>
            <svg className="al-links" width={W} height={H} aria-hidden="true">
              {chain && <line x1={L.center.x} y1={L.center.y} x2={L.pts[0].x} y2={L.pts[0].y} className="is-done" />}
              {L.pts.map((p, i) => { const a = chain ? L.pts[i - 1] : L.center; return a && <line key={i} x1={a.x} y1={a.y} x2={p.x} y2={p.y} className={i < step + (chain ? 1 : 0) ? "is-done" : ""} />; })}
            </svg>
            <div className="al-center" style={{ transform: `translate(${L.center.x}px, ${L.center.y}px)` }}><AgentMark {...mark} size={74} /></div>
            {steps.map((s, i) => {
              const p = L.pts[i], state = stateOf(i, step, waiting);
              return (
                <div key={s} className={`al-step is-${state} al-label-${L.label}`} style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
                  <span className="al-node">{state === "done" ? CHECK : i + 1}</span>
                  <span className="al-label">{s}</span>
                </div>
              );
            })}
            <i className={`al-dot${waiting ? " is-wait" : ""}`} style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }} />
          </>}
        </div>
      </div>
    </>
  );
}

/* the panel that drops down under the agents; pass agent={null} to fold it away */
export function AgentPanel({ agent, firm, agents, onPick, onClose }) {
  const box = useRef(null);
  const [kept, setKept] = useState(null);       /* stays while it folds */
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (agent) { setKept({ agent, firm }); return undefined; }
    setOpen(false);
    const id = setTimeout(() => setKept(null), 480);
    return () => clearTimeout(id);
  }, [agent?.name]);
  const there = !!kept && !!agent;
  useEffect(() => {
    if (!there) return undefined;
    let id = requestAnimationFrame(() => {
      setOpen(true);
      /* bring the whole panel into view, but never scroll past its top */
      const el = box.current, page = el?.closest(".rg-page"); if (!page) return;
      const top = el.getBoundingClientRect().top - page.getBoundingClientRect().top + 24, need = top + el.firstChild.scrollHeight + 16 - page.clientHeight;
      const by = top < 0 ? top - 16 : Math.min(need, top - 16);
      if (top >= 0 && by <= 0) return;
      /* the page only gets longer as the panel unfolds, so scroll along with it rather than asking for the end up front */
      const from = page.scrollTop, t0 = performance.now(), ms = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 620;
      const go = (n) => { const x = clamp((n - t0) / ms, 0, 1); page.scrollTop = from + by * (1 - (1 - x) ** 3); if (x < 1) id = requestAnimationFrame(go); };
      id = requestAnimationFrame(go);
    });
    return () => cancelAnimationFrame(id);
  }, [there, kept?.agent.name]);
  if (!kept) return null;
  return (
    <div ref={box} className={`al-drop${open ? " is-open" : ""}`}>
      <div className="al-drop-in">
        <section className="al-panel" aria-label={`${kept.agent.name} workflow`} onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
          <AgentRun key={kept.agent.name} agent={kept.agent} firm={kept.firm} agents={agents} onPick={onPick} onClose={onClose} />
        </section>
      </div>
    </div>
  );
}
