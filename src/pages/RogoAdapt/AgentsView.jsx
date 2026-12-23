import React, { useEffect, useMemo, useRef, useState } from "react";
import { FIRMS } from "./data";
import { Menu, G, Glyph, Columns, Orb, useMounted, useNow } from "./Ui";
import Felix, { felixTurn } from "./Felix";
import { AgentMark, AgentPanel } from "./AgentLab";
import "./AgentLab.css";
import { ImpactBrief, DecisionCard, DECISIONS, SIGNAL, openDecisions } from "./Impact";

/* Agents: Felix's ecosystem. Felix is the lead agent who oversees every other agent.
   The page shows the whole fleet live (what each agent is doing this second), Felix's own log,
   and a report for whichever agent you pick. All data is fictional and generated on the client. */

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const STEPS = {
  g1: ["Pulling rate and CPI releases", "Reading central bank notes", "Drafting the brief", "Checking figures against sources"],
  g2: ["Reading the borrower's filings", "Spreading the financials", "Drafting the memo", "Marking covenant terms"],
  g3: ["Scanning coverage news", "Matching names to the coverage list", "Writing the digest", "Sending to the desk"],
  g4: ["Refreshing market data", "Updating the comps table", "Checking for outliers"],
  g5: ["Reading credit agreements", "Testing covenant levels", "Watching for breaches"],
  g6: ["Collecting board materials", "Applying the house template", "Checking pages and figures"],
  default: ["Gathering inputs", "Running the method", "Checking the output", "Delivering"],
};
const STEP_S = 3;
/* opening timeline (ms): Felix spins in over ~1s; agents leave him from `first`, one every `gap`, each flying for `fly` */
const INTRO = { first: 1300, gap: 120, fly: 750, wait: 220, turn: 1050 }; /* he grows, turns once, then the agents open */
const introMs = (n) => INTRO.first + Math.max(0, n - 1) * INTRO.gap + INTRO.fly + 150; /* seconds per step, for the live readout */

const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 11);
const profile = (g) => {
  const h = hash(g.id + g.name);
  return {
    h,
    steps: STEPS[g.id] || STEPS.default,
    dur: 24 + (h % 52),
    clean: 93 + (h % 7),
    week: DAYS.map((_, i) => 8 + ((h >>> (i + 2)) % 34)),
  };
};
const secs = (s) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);
const clock = (t) => new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const agoMs = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return s < 10 ? "now" : s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m` : `${Math.floor(s / 3600)}h`; };

/* one run's outcome: mostly clean, now and then a retry or a flag Felix sends to review */
const outcome = (seed) => (seed % 23 === 0 ? "flagged" : seed % 11 === 0 ? "retried" : "clean");
const logLine = (g, r) =>
  r.result === "flagged" ? `flagged ${g.name}: one figure didn't match its source. Sent to review.`
  : r.result === "retried" ? `retried ${g.name} after a slow source. The second run passed.`
  : `checked ${g.name}. Clean in ${secs(r.dur)}.`;

function seedRuns(agents) {
  const now = Date.now();
  const out = [];
  agents.forEach((g) => {
    if (!g.runs) return;
    const p = profile(g);
    for (let i = 0; i < 4; i++) {
      const s = p.h + i * 7;
      out.push({ k: `${g.id}-s${i}`, gid: g.id, at: now - (g.last + i * (180 + (s % 600))) * 1000, dur: p.dur + ((s >> 3) % 15) - 6, result: i === 2 ? outcome(p.h) : "clean" });
    }
  });
  return out.sort((a, b) => b.at - a.at);
}

export default function AgentsView({ agents, onAgent, impact = {}, setImpact = () => {}, toast = () => {} }) {
  const on = useMounted(60);
  const now = useNow(1000);
  const [sel, setSel] = useState(() => (agents.find((g) => g.state === "live") || agents[0])?.id);
  const [runs, setRuns] = useState(() => seedRuns(agents));
  const [flow, setFlow] = useState(null);   /* the agent whose run is open under the map */
  const [log, setLog] = useState(() => [
    { k: "l-im", at: Date.now() - 20000, text: `traced ${SIGNAL.company}'s Q3 earnings through 7 documents. ${DECISIONS.length} need a decision.`, tone: "retried" },
    { k: "l0", at: Date.now() - 40000, text: "started the morning sweep across every firm." },
    { k: "l1", at: Date.now() - 95000, text: `noticed ${agents.find((g) => g.state === "paused")?.name || "an agent"} has no data connection yet. Holding it.` },
  ]);
  const [pulses, setPulses] = useState([]);
  const prev = useRef(Object.fromEntries(agents.map((g) => [g.id, g.runs])));
  const report = useRef(null);
  /* the opening: Felix grows and turns, then the agents pop out of him on their strings */
  const intro = useRef(null);
  const orbit = useRef({ phase: 0, speed: 1, ex: 0, ey: 0 }); /* kept across re-renders, so runs don't reset it */
  const brief = useRef(null);
  const [allLog, setAllLog] = useState(false);
  const [wave, setWave] = useState(0);

  /* the earnings signal: lands on Felix, then Felix routes it to the agents it affects */
  const left = openDecisions(impact);
  const waiting = Object.fromEntries(left.map((d) => [d.agent, d]));
  const decide = (d, st) => {
    setImpact((m) => ({ ...m, [d.id]: st }));
    setLog((ls) => [{ k: `im-${d.id}-${Date.now()}`, at: Date.now(), text: `${st === "done" ? d.done : d.kept}.` }, ...ls].slice(0, 30));
    toast(st === "done" ? `Done: ${d.yes.toLowerCase()}` : `Noted: ${d.no.toLowerCase()}`);
  };
  const undo = (d) => setImpact((m) => { const n = { ...m }; delete n[d.id]; return n; });

  /* every time an agent finishes a run: record it, let Felix log it, and send a pulse to Felix */
  useEffect(() => {
    const fresh = [];
    agents.forEach((g) => {
      const before = prev.current[g.id] ?? g.runs;
      if (g.runs > before) {
        const p = profile(g);
        const s = p.h + g.runs * 13;
        fresh.push([g, { k: `${g.id}-${g.runs}`, gid: g.id, at: Date.now(), dur: p.dur + (s % 15) - 6, result: outcome(s) }]);
      }
      prev.current[g.id] = g.runs;
    });
    if (!fresh.length) return;
    setRuns((rs) => [...fresh.map(([, r]) => r), ...rs].slice(0, 80));
    setLog((ls) => [...fresh.map(([g, r]) => ({ k: r.k, at: r.at, text: logLine(g, r), tone: r.result })), ...ls].slice(0, 30));
    const t0 = performance.now();
    if (!(gaze.current.lock && gaze.current.until > t0)) gaze.current = { gid: fresh[fresh.length - 1][0].id, until: t0 + 1800 };
    setPulses((ps) => [...ps, ...fresh.map(([g, r]) => ({ k: r.k, gid: g.id, flag: r.result !== "clean", ...(pos.current[g.id] || {}) }))].slice(-12));
  }, [agents]);

  const cur = agents.find((g) => g.id === sel) || agents[0];
  const live = agents.filter((g) => g.state === "live");
  const paused = agents.filter((g) => g.state === "paused");
  const today = agents.reduce((n, g) => n + g.runs, 0);
  const clean = runs.length ? Math.round((runs.filter((r) => r.result !== "flagged").length / runs.length) * 100) : 100;
  const avg = runs.length ? Math.round(runs.reduce((n, r) => n + r.dur, 0) / runs.length) : 0;
  const flagged = runs.filter((r) => r.result === "flagged" && now - r.at < 3600000).length;
  const attention = paused.length + flagged + left.length;
  /* context for each number: yesterday, the target, the usual pace */
  const yday = agents.reduce((n, g) => n + profile(g).week[5], 0);
  const vsYday = yday ? Math.round(((today - yday) / yday) * 100) : 0;
  const usual = live.length ? Math.round(live.reduce((n, g) => n + profile(g).dur, 0) / live.length) : avg;
  const TARGET = 98;
  const yName = new Date(Date.now() - 864e5).toLocaleDateString([], { weekday: "short" });
  const needParts = [left.length && `${left.length} ${left.length === 1 ? "decision" : "decisions"}`, paused.length && `${paused.length} paused`, flagged && `${flagged} flagged`].filter(Boolean);

  /* where each agent sits around Felix */
  const nodes = useMemo(() => agents.map((g, i) => {
    const a = -Math.PI / 2 + (i / Math.max(agents.length, 1)) * Math.PI * 2 + orbit.current.phase;
    return { g, x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 37 };
  }), [agents]);
  /* the signal is docked in the map's top-right corner, clear of the orbit */
  const sig = { x: 90, y: 3.5 };

  /* the agents drift slowly around Felix. Positions are written straight to the DOM each frame,
     so React doesn't re-render; hovering the map eases the orbit to a stop so a click lands. */
  const map = useRef(null);
  const pos = useRef({});
  const hold = useRef(false);
  const eyes = useRef(null);
  const gaze = useRef({ gid: null, until: 0 }); /* who Felix is looking at right now */
  const selRef = useRef(sel);
  selRef.current = sel;
  useEffect(() => {
    const el = map.current;
    if (!el) return undefined;
    const n = agents.length || 1;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const o = orbit.current;
    if (calm) o.speed = 0;
    let last = performance.now(), raf = 0;
    /* Felix's eyes: look at the agent that just reported (or the signal), else at the one you picked */
    /* the 3D turn: Felix's eyes travel round his sphere once, foreshortening at the edges and
       disappearing round the back, then settle at the front with a small overshoot */
    let turning = !calm;
    const turn = (e, t) => {
      if (felixTurn(e, Math.max(0, (t - intro.current - INTRO.wait) / INTRO.turn))) return true;
      turning = false;
      return false;
    };
    const look = (t) => {
      const e = eyes.current;
      if (!e) return;
      if (turning && turn(e, t)) return;
      const gz = gaze.current;
      const target = gz.until > t ? (gz.gid === "signal" ? sig : pos.current[gz.gid]) : pos.current[selRef.current];
      let tx = 0, ty = 0;
      if (target) {
        const w = el.clientWidth, h = el.clientHeight;
        const dx = (target.x - 50) * w, dy = (target.y - 50) * h, d = Math.hypot(dx, dy) || 1;
        const r = e.parentElement.clientWidth * 0.15;
        tx = (dx / d) * r; ty = (dy / d) * r * 0.8;
      }
      const k = calm ? 1 : 0.07;
      o.ex += (tx - o.ex) * k; o.ey += (ty - o.ey) * k;
      e.style.setProperty("--gx", `${o.ex.toFixed(2)}px`);
      e.style.setProperty("--gy", `${o.ey.toFixed(2)}px`);
    };
    if (intro.current === null) intro.current = calm ? -Infinity : performance.now();
    const backOut = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; /* easeOutBack: a small spring past the mark */
    let opening = true;
    const place = (t = performance.now()) => {
      let busy = false;
      agents.forEach((g, i) => {
        /* each agent leaves Felix in turn and flies out to its spot, its line trailing like a string */
        const u = Math.min(1, Math.max(0, (t - intro.current - INTRO.first - i * INTRO.gap) / INTRO.fly));
        if (u < 1) busy = true;
        const k = backOut(u);
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + o.phase;
        const x = 50 + Math.cos(a) * 38 * k, y = 50 + Math.sin(a) * 37 * k;
        pos.current[g.id] = { x, y };
        const node = el.querySelector(`[data-orbit="${g.id}"]`);
        const line = el.querySelector(`[data-orbit-line="${g.id}"]`);
        if (node) {
          node.style.left = `${x}%`; node.style.top = `${y}%`;
          if (opening) {
            node.style.opacity = u < 1 ? Math.min(1, u * 4) : "";
            node.style.scale = u < 1 ? (0.4 + 0.6 * Math.min(1.08, k)).toFixed(3) : "";
            node.style.setProperty("--lab", u < 1 ? Math.max(0, (u - 0.65) / 0.35).toFixed(3) : 1);
          }
        }
        if (line) { line.setAttribute("x2", x); line.setAttribute("y2", y); if (opening) line.style.opacity = u < 1 ? Math.min(1, u * 3) : ""; }
      });
      if (!busy) opening = false;
      return busy;
    };
    const tick = (t) => {
      const dt = Math.min(t - last, 64);
      last = t;
      o.speed += ((hold.current || calm ? 0 : 1) - o.speed) * Math.min(1, dt / 260);
      if (o.speed < 0.002) o.speed = hold.current || calm ? 0 : o.speed;
      if (o.speed > 0) o.phase += o.speed * dt * ((Math.PI * 2) / 140000);
      if (o.speed > 0 || opening) place(t);
      look(t);
      raf = requestAnimationFrame(tick);
    };
    place(performance.now());
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [agents]);
  const at = (gid, fallback) => pos.current[gid] || fallback;
  const routed = nodes.filter((n) => DECISIONS.some((d) => d.agent === n.g.id) || n.g.id === "g4" || n.g.id === "g1");
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    setArrived(false);
    /* on first load, wait for the opening to finish before the earnings signal arrives */
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lead = wave === 0 && !calm ? introMs(agents.length) : 0;
    let t2;
    const t1 = setTimeout(() => {
      gaze.current = { gid: "signal", until: performance.now() + 900 };
      t2 = setTimeout(() => setArrived(true), 650);
    }, lead);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [wave]);
  const review = () => {
    const go = () => brief.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!flow) { go(); return; }
    setFlow(null); setTimeout(go, 520);   /* the rest of the page comes back once the panel has folded */
  };

  const pick = (id, scroll) => {
    setSel(id);
    /* a click wins: Felix turns to that agent and keeps following it as it orbits */
    gaze.current = { gid: id, until: performance.now() + 5000, lock: true };
    const el = report.current;
    if (scroll && el) {
      const b = el.getBoundingClientRect();
      if (b.top < 0 || b.top > window.innerHeight - 160) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
  const menuFor = (g) => [
    { label: "Run now", icon: G.bolt, disabled: g.state === "paused", onSelect: () => onAgent(g.id, "run") },
    g.state === "paused"
      ? { label: "Resume", icon: G.play, onSelect: () => onAgent(g.id, "resume") }
      : { label: "Pause", icon: G.pause, onSelect: () => onAgent(g.id, "pause") },
    { sep: true },
    { label: "Remove agent", icon: G.trash, danger: true, onSelect: () => onAgent(g.id, "remove") },
  ];

  const note = left.length
    ? `${SIGNAL.company}'s Q3 revenue came in 6% below plan. I traced it through your deal: ${left.length} ${left.length === 1 ? "decision needs" : "decisions need"} you.`
    : paused.length
    ? `${live.length} of ${agents.length} agents are running. ${paused[0].name} is waiting on a data connection, so I'm holding it.`
    : `All ${agents.length} agents are healthy. ${live.length} are running right now.`;

  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in rg-fx">
        <div className="rg-head">
          <p className="rg-h37">Agents</p>
          <button type="button" className="rg-btn" disabled={!live.length} onClick={() => onAgent(null, "runAll")}><Glyph d={G.bolt} /> Run all live</button>
        </div>

        {/* Felix and the agents he oversees */}
        <section className="rg-card rg-fx-hero rg-rise">
          <div className="rg-fx-intro">
            <div className="rg-fx-who">
              <Felix size={64} live />
              <div className="rg-g2">
                <p className="rg-h23">Felix</p>
                <p className="rg-t13">Lead agent · oversees {agents.length} agents</p>
              </div>
            </div>
            <p className="rg-fx-note" key={note}>{note}</p>
            {left.length > 0 && <button type="button" className="rg-btn rg-fx-review" onClick={review}>Review {left.length === 1 ? "decision" : "decisions"} <Glyph d={G.arrow} size={14} /></button>}
            <div className="rg-fx-kpis">
              <div title="Runs finished by every agent since midnight, compared with the same time yesterday">
                <p className="rg-t12">Runs today</p><p className="rg-num24"><b key={today} className="rg-bump">{today}</b></p>
                <p className="rg-fx-ctx">{vsYday >= 0 ? "▲" : "▼"} {Math.abs(vsYday)}% vs {yName}</p>
              </div>
              <div title={`Runs that passed Felix's checks without a flag. The target is ${TARGET}%.`}>
                <p className="rg-t12">Clean runs</p><p className="rg-num24">{clean}%</p>
                <p className={`rg-fx-ctx${clean < TARGET ? " is-warn" : ""}`}>{clean < TARGET ? `Below ${TARGET}% target` : `Target ${TARGET}%`}</p>
              </div>
              <div title="Average time per run across recent runs, compared with each agent's usual pace">
                <p className="rg-t12">Avg run</p><p className="rg-num24">{secs(avg)}</p>
                <p className="rg-fx-ctx">Usually {secs(usual)}</p>
              </div>
              <div className={attention ? "is-warn" : ""} title={`Need you: ${needParts.join(", ") || "nothing right now"}. Counts decisions waiting on you, paused agents and runs flagged in the last hour.`}>
                <p className="rg-t12">Need you</p><p className="rg-num24">{attention}</p>
                <p className={`rg-fx-ctx${attention ? " is-warn" : ""}`}>{needParts.length ? `${needParts[0]}${needParts.length > 1 ? ` +${attention - (left.length || paused.length)}` : ""}` : "All clear"}</p>
              </div>
            </div>
          </div>

          <div ref={map} className="rg-fx-map" role="group"
            onPointerEnter={() => { hold.current = true; }} onPointerLeave={() => { hold.current = false; }}
            onFocus={() => { hold.current = true; }} onBlur={() => { hold.current = false; }} aria-label="Felix and the agents he oversees">
            <svg className="rg-fx-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {nodes.map(({ g, x, y }) => (
                <line key={g.id} data-orbit-line={g.id} x1="50" y1="50" x2={x} y2={y} className={`rg-fx-line is-${g.state}${g.id === cur?.id ? " is-on" : ""}`} vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <i key={`in-${wave}`} className="rg-fx-pulse is-flag" style={{ "--x0": `${sig.x}%`, "--y0": `${sig.y}%`, animationDelay: wave === 0 ? `${introMs(agents.length)}ms` : undefined, animationFillMode: "both" }} />
            {arrived && routed.map((n, i) => (
              <i key={`out-${wave}-${n.g.id}`} className={`rg-fx-pulse is-out${waiting[n.g.id] ? " is-flag" : ""}`} style={{ "--x1": `${at(n.g.id, n).x}%`, "--y1": `${at(n.g.id, n).y}%`, animationDelay: `${i * 90}ms` }} />
            ))}
            <button type="button" className={`rg-fx-signal${left.length ? "" : " is-quiet"}`} onClick={review} aria-label={`${SIGNAL.label}: review what it changed`}>
              <i /><span className="is-long">{SIGNAL.label}</span><span className="is-short">{SIGNAL.short}</span>
            </button>
            {pulses.map((p) => {
              const n = nodes.find((x) => x.g.id === p.gid);
              if (!n) return null;
              return (
                <i key={p.k} className={`rg-fx-pulse${p.flag ? " is-flag" : ""}`} style={{ "--x0": `${p.x ?? n.x}%`, "--y0": `${p.y ?? n.y}%` }}
                  onAnimationEnd={() => setPulses((ps) => ps.filter((x) => x.k !== p.k))} />
              );
            })}
            <span className="rg-fx-center"><Felix size={88} live eyes eyesRef={eyes} /></span>
            {nodes.map(({ g, x, y }) => (
              <button key={g.id} data-orbit={g.id} type="button" className={`rg-fx-node is-${g.state}${g.id === cur?.id ? " is-on" : ""}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => { pick(g.id, false); setFlow((f) => (f?.id === g.id ? null : g)); }} aria-expanded={flow?.id === g.id} aria-label={`${g.name}, ${g.state}: show its workflow`}>
                <AgentMark name={g.name} tone={g.orb} size={34} live={g.state === "live"} />
                {waiting[g.id] && <b className="rg-fx-badge" aria-label="Needs a decision">1</b>}
                <span>{g.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* the picked agent at work, dropping down under the map */}
        <AgentPanel agent={flow && { name: flow.name, tone: flow.orb }} firm={FIRMS[flow?.firm]?.name}
          agents={agents.filter((g) => g.state === "live" || g.id === flow?.id)} onPick={(g) => { pick(g.id, false); setFlow(g); }} onClose={() => setFlow(null)} />

        {/* with an agent open, it's just the map and that agent; the rest steps aside until it's closed */}
        <div className={`rg-fx-rest${flow ? " is-away" : ""}`}>
        <div className="rg-fx-grid">
          {/* the fleet, live */}
          <section className="rg-card rg-rise" style={{ animationDelay: "80ms" }}>
            <div className="rg-viz-h"><p className="rg-t12m">Fleet</p><p className="rg-t12">{live.length} running · {agents.length - live.length} idle</p></div>
            <div className="rg-fx-fleet">
              {agents.map((g) => {
                const p = profile(g);
                const t = now / 1000 + (p.h % 17);
                const step = Math.floor(t / STEP_S) % p.steps.length;
                const prog = ((t % (STEP_S * p.steps.length)) / (STEP_S * p.steps.length)) * 100;
                return (
                  <div key={g.id} className={`rg-fx-row${g.id === cur?.id ? " is-on" : ""}${g.fresh ? " is-fresh" : ""}`}>
                    <button type="button" className="rg-fx-row-main" onClick={() => pick(g.id, true)}>
                      <Orb seed={g.name} tone={g.orb} size={32} live={g.state === "live"} />
                      <span className="rg-text">
                        <span className="rg-row-t">{g.name}</span>
                        <span className="rg-row-m">
                          {g.state === "live" ? <span key={step} className="rg-fx-step">{p.steps[step]}</span> : g.state === "scheduled" ? "Next run 6:00 PM" : "Waiting on a data connection"}
                        </span>
                        {g.state === "live" && <span className="rg-fx-prog"><i style={{ width: `${prog}%` }} /></span>}
                      </span>
                      <span className="rg-fx-runs"><b key={g.runs} className="rg-bump">{g.runs}</b><span>runs</span></span>
                      {waiting[g.id] ? <span className="rg-fx-needs">Needs you</span> : <span className={`rg-state rg-state--${g.state}`}><i />{g.state}</span>}
                    </button>
                    <Menu label={`Actions for ${g.name}`} items={menuFor(g)} />
                  </div>
                );
              })}
            </div>
          </section>

          {/* the report for the picked agent */}
          {cur && <Report g={cur} runs={runs.filter((r) => r.gid === cur.id)} on={on} now={now} menu={menuFor(cur)} innerRef={report} onFlow={() => setFlow(cur)}
            wait={waiting[cur.id]} onDecide={decide} />}
        </div>

        {/* below Fleet, so a click on the map lands on the agent's report right away */}
        {/* what the earnings changed, raised by the agents that own each document */}
        <ImpactBrief state={impact} agents={agents} onDecide={decide} onUndo={undo} onAgent={(id) => pick(id, true)}
          onReplay={() => setWave((w) => w + 1)} innerRef={brief} />

        {/* Felix's own log */}
        <section className="rg-card rg-rise" style={{ animationDelay: "160ms" }}>
          <div className="rg-viz-h"><p className="rg-t12m">Felix's log</p><p className="rg-t12">Every run, checked</p></div>
          <ul className="rg-fx-log" id="rg-fx-log">
            {log.slice(0, allLog ? 15 : 4).map((e) => (
              <li key={e.k} className={`rg-feed-i${e.tone && e.tone !== "clean" ? ` is-${e.tone}` : ""}`}>
                <Felix size={22} beret={false} />
                <p className="rg-t13 rg-ink"><b>Felix</b> {e.text}</p>
                <span className="rg-t12 rg-nowrap">{agoMs(now - e.at)}</span>
              </li>
            ))}
          </ul>
          {log.length > 4 && (
            <button type="button" className="rg-linkbtn rg-fx-more" aria-expanded={allLog} aria-controls="rg-fx-log" onClick={() => setAllLog((v) => !v)}>
              {allLog ? "Show less" : `Show ${Math.min(log.length, 15) - 4} more`}
            </button>
          )}
        </section>
        </div>
      </div>
    </div>
  );
}

function Report({ g, runs, on, now, menu, innerRef, wait, onDecide, onFlow }) {
  const p = profile(g);
  const recent = runs.slice(0, 5);
  const flag = runs.find((r) => r.result === "flagged");
  const cleanPct = runs.length ? Math.round((runs.filter((r) => r.result !== "flagged").length / runs.length) * 100) : p.clean;
  const week = [...p.week.slice(0, 6), g.runs];
  const says = g.state === "paused"
    ? "Paused until its data connection is set up."
    : g.state === "scheduled"
      ? "Next run at 6:00 PM."
      : flag ? `One run at ${clock(flag.at)} was flagged and is in review.` : null; /* nothing to add when it's healthy */
  return (
    <section ref={innerRef} className="rg-card rg-fx-report rg-rise" style={{ animationDelay: "120ms" }} aria-live="polite">
      <div className="rg-agent-top">
        <Orb seed={g.name} tone={g.orb} size={40} live={g.state === "live"} />
        <div className="rg-g2">
          <p className="rg-t14">{g.name}</p>
          <p className="rg-t12">{FIRMS[g.firm].name}</p>
        </div>
        <button type="button" className="rg-btn rg-btn--ghost al-open" onClick={onFlow}>Workflow</button>
        <span className={`rg-state rg-state--${g.state}`}><i />{g.state}</span>
        <Menu label={`Actions for ${g.name}`} items={menu} />
      </div>
      {says && <div className="rg-fx-says" key={g.id}>
        <Felix size={26} beret={false} />
        <p className="rg-t13 rg-ink">{says}</p>
      </div>}
      {wait && (
        <div className="rg-fx-wait" key={`w-${wait.id}`}>
          <p className="rg-t12m">Waiting on you</p>
          <DecisionCard d={wait} agent={g} compact onDecide={onDecide} />
        </div>
      )}
      <div className="rg-fx-stats">
        <div><p className="rg-num24"><b key={g.runs} className="rg-bump">{g.runs}</b></p><p className="rg-t12">Runs today</p></div>
        <div><p className="rg-num24">{cleanPct}%</p><p className="rg-t12">Clean</p></div>
        <div><p className="rg-num24">{secs(p.dur)}</p><p className="rg-t12">Avg run</p></div>
      </div>
      <div className="rg-col8">
        <p className="rg-t12m">Runs this week</p>
        <Columns values={week} on={on} hi={6} labels={DAYS} height={84} />
      </div>
      <div className="rg-col8">
        <p className="rg-t12m">Recent runs</p>
        {recent.length ? (
          <ul className="rg-fx-runlist">
            {recent.map((r) => (
              <li key={r.k} className="rg-fx-run">
                <span className={`rg-fx-res is-${r.result}`}>{r.result === "clean" ? "Clean" : r.result === "retried" ? "Retried" : "Flagged"}</span>
                <span className="rg-t13 rg-ink">{clock(r.at)}</span>
                <span className="rg-t12">{secs(r.dur)}</span>
                <span className="rg-t12 rg-nowrap">{agoMs(now - r.at) === "now" ? "just now" : `${agoMs(now - r.at)} ago`}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rg-t13">No runs yet today.</p>
        )}
      </div>
    </section>
  );
}
