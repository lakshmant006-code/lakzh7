import React, { useEffect, useMemo, useRef, useState } from "react";
import { FIRMS } from "./data";
import { Menu, G, Glyph, Columns, Orb, useMounted, useNow } from "./Ui";
import Felix from "./Felix";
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
const STEP_S = 3; /* seconds per step, for the live readout */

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
  const [log, setLog] = useState(() => [
    { k: "l-im", at: Date.now() - 20000, text: `traced ${SIGNAL.company}'s Q3 earnings through 7 documents. ${DECISIONS.length} need a decision.`, tone: "retried" },
    { k: "l0", at: Date.now() - 40000, text: "started the morning sweep across every firm." },
    { k: "l1", at: Date.now() - 95000, text: `noticed ${agents.find((g) => g.state === "paused")?.name || "an agent"} has no data connection yet. Holding it.` },
  ]);
  const [pulses, setPulses] = useState([]);
  const prev = useRef(Object.fromEntries(agents.map((g) => [g.id, g.runs])));
  const report = useRef(null);
  const brief = useRef(null);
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
    setPulses((ps) => [...ps, ...fresh.map(([g, r]) => ({ k: r.k, gid: g.id, flag: r.result !== "clean" }))].slice(-12));
  }, [agents]);

  const cur = agents.find((g) => g.id === sel) || agents[0];
  const live = agents.filter((g) => g.state === "live");
  const paused = agents.filter((g) => g.state === "paused");
  const today = agents.reduce((n, g) => n + g.runs, 0);
  const clean = runs.length ? Math.round((runs.filter((r) => r.result !== "flagged").length / runs.length) * 100) : 100;
  const avg = runs.length ? Math.round(runs.reduce((n, r) => n + r.dur, 0) / runs.length) : 0;
  const flagged = runs.filter((r) => r.result === "flagged" && now - r.at < 3600000).length;
  const attention = paused.length + flagged + left.length;

  /* where each agent sits around Felix */
  const nodes = useMemo(() => agents.map((g, i) => {
    const a = -Math.PI / 2 + (i / Math.max(agents.length, 1)) * Math.PI * 2;
    return { g, x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 37 };
  }), [agents]);
  /* the signal sits in the gap between the first two agents, a little further out */
  const sig = useMemo(() => {
    const a = -Math.PI / 2 + (0.5 / Math.max(agents.length, 1)) * Math.PI * 2;
    return { x: 50 + Math.cos(a) * 47, y: 50 + Math.sin(a) * 45 };
  }, [agents.length]);
  const routed = nodes.filter((n) => DECISIONS.some((d) => d.agent === n.g.id) || n.g.id === "g4" || n.g.id === "g1");
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    setArrived(false);
    const t = setTimeout(() => setArrived(true), 650);
    return () => clearTimeout(t);
  }, [wave]);
  const review = () => brief.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const pick = (id, scroll) => {
    setSel(id);
    if (scroll && window.matchMedia("(max-width: 1000px)").matches) report.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
              <div><p className="rg-num24"><b key={today} className="rg-bump">{today}</b></p><p className="rg-t12">Runs today</p></div>
              <div><p className="rg-num24">{clean}%</p><p className="rg-t12">Clean runs</p></div>
              <div><p className="rg-num24">{secs(avg)}</p><p className="rg-t12">Avg run</p></div>
              <div className={attention ? "is-warn" : ""}><p className="rg-num24">{attention}</p><p className="rg-t12">Need you</p></div>
            </div>
          </div>

          <div className="rg-fx-map" role="group" aria-label="Felix and the agents he oversees">
            <svg className="rg-fx-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {nodes.map(({ g, x, y }) => (
                <line key={g.id} x1="50" y1="50" x2={x} y2={y} className={`rg-fx-line is-${g.state}${g.id === cur?.id ? " is-on" : ""}`} vectorEffect="non-scaling-stroke" />
              ))}
              <line x1="50" y1="50" x2={sig.x} y2={sig.y} className={`rg-fx-line is-signal${left.length ? "" : " is-quiet"}`} vectorEffect="non-scaling-stroke" />
            </svg>
            <i key={`in-${wave}`} className="rg-fx-pulse is-flag" style={{ "--x0": `${sig.x}%`, "--y0": `${sig.y}%` }} />
            {arrived && routed.map((n, i) => (
              <i key={`out-${wave}-${n.g.id}`} className={`rg-fx-pulse is-out${waiting[n.g.id] ? " is-flag" : ""}`} style={{ "--x1": `${n.x}%`, "--y1": `${n.y}%`, animationDelay: `${i * 90}ms` }} />
            ))}
            <button type="button" className={`rg-fx-signal${left.length ? "" : " is-quiet"}`} style={{ left: `${sig.x}%`, top: `${sig.y}%` }} onClick={review} aria-label={`${SIGNAL.label}: review what it changed`}>
              <i /><span className="is-long">{SIGNAL.label}</span><span className="is-short">{SIGNAL.short}</span>
            </button>
            {pulses.map((p) => {
              const n = nodes.find((x) => x.g.id === p.gid);
              if (!n) return null;
              return (
                <i key={p.k} className={`rg-fx-pulse${p.flag ? " is-flag" : ""}`} style={{ "--x0": `${n.x}%`, "--y0": `${n.y}%` }}
                  onAnimationEnd={() => setPulses((ps) => ps.filter((x) => x.k !== p.k))} />
              );
            })}
            <span className="rg-fx-center"><Felix size={88} live /></span>
            {nodes.map(({ g, x, y }) => (
              <button key={g.id} type="button" className={`rg-fx-node is-${g.state}${g.id === cur?.id ? " is-on" : ""}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => pick(g.id, true)} aria-label={`${g.name}, ${g.state}`}>
                <Orb seed={g.name} tone={g.orb} size={34} live={g.state === "live"} />
                {waiting[g.id] && <b className="rg-fx-badge" aria-label="Needs a decision">1</b>}
                <span>{g.name}</span>
              </button>
            ))}
          </div>
        </section>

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
                          {g.state === "live" ? <span key={step} className="rg-fx-step">{p.steps[step]}</span> : g.state === "scheduled" ? "Next run 6:00 pm" : "Waiting on a data connection"}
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
          {cur && <Report g={cur} runs={runs.filter((r) => r.gid === cur.id)} on={on} now={now} menu={menuFor(cur)} innerRef={report}
            wait={waiting[cur.id]} onDecide={decide} />}
        </div>

        {/* what the earnings changed, raised by the agents that own each document */}
        <ImpactBrief state={impact} agents={agents} onDecide={decide} onUndo={undo} onAgent={(id) => pick(id, true)}
          onReplay={() => setWave((w) => w + 1)} innerRef={brief} />

        {/* Felix's own log */}
        <section className="rg-card rg-rise" style={{ animationDelay: "160ms" }}>
          <div className="rg-viz-h"><p className="rg-t12m">Felix's log</p><p className="rg-t12">Every run, checked</p></div>
          <ul className="rg-fx-log">
            {log.slice(0, 7).map((e) => (
              <li key={e.k} className={`rg-feed-i${e.tone && e.tone !== "clean" ? ` is-${e.tone}` : ""}`}>
                <Felix size={22} beret={false} />
                <p className="rg-t13 rg-ink"><b>Felix</b> {e.text}</p>
                <span className="rg-t12 rg-nowrap">{agoMs(now - e.at)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Report({ g, runs, on, now, menu, innerRef, wait, onDecide }) {
  const p = profile(g);
  const recent = runs.slice(0, 5);
  const flag = runs.find((r) => r.result === "flagged");
  const cleanPct = runs.length ? Math.round((runs.filter((r) => r.result !== "flagged").length / runs.length) * 100) : p.clean;
  const week = [...p.week.slice(0, 6), g.runs];
  const says = g.state === "paused"
    ? `${g.name} is paused. It's waiting on a data connection from ${FIRMS[g.firm].name}. Resume it once that's connected and I'll pick it back up.`
    : g.state === "scheduled"
      ? `${g.name} is scheduled for 6:00 pm. It ran ${g.runs} times today, ${cleanPct}% clean.`
      : `${g.name} is running smoothly: ${g.runs} runs today, ${cleanPct}% clean, about ${secs(p.dur)} each.${flag ? ` One run at ${clock(flag.at)} was flagged and is in review.` : ""}`;
  return (
    <section ref={innerRef} className="rg-card rg-fx-report rg-rise" style={{ animationDelay: "120ms" }} aria-live="polite">
      <div className="rg-agent-top">
        <Orb seed={g.name} tone={g.orb} size={40} live={g.state === "live"} />
        <div className="rg-g2">
          <p className="rg-t14">{g.name}</p>
          <p className="rg-t12">{FIRMS[g.firm].name} · Report</p>
        </div>
        <span className={`rg-state rg-state--${g.state}`}><i />{g.state}</span>
        <Menu label={`Actions for ${g.name}`} items={menu} />
      </div>
      <div className="rg-fx-says" key={g.id}>
        <Felix size={26} beret={false} />
        <p className="rg-t13 rg-ink">{says}</p>
      </div>
      {wait && (
        <div className="rg-fx-wait" key={`w-${wait.id}`}>
          <p className="rg-t12m">Waiting on you · {wait.doc}</p>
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
