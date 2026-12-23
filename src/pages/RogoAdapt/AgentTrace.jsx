/* Trace: one agent's run as a conversation. You, the sub-agents and the tools each get a column; every line is one of them
   asking another for something (solid) or handing it back (dashed). A tool only has a column if somebody calls it.
   Everything in it is made up. */
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppTile, LANES, NEEDS, RoleIcon, clamp } from "./AgentTimeline";

const BRIEF = {
  "Weekly macro brief": "Write this week's macro brief", "Credit memo drafter": "Draft the credit memo", "Coverage digest": "Send the coverage digest",
  "Comps refresher": "Refresh the comps", "Covenant watcher": "Watch the covenants", "Board pack formatter": "Get the board pack ready",
};
/* what each step hands back; a step that uses a tool also has what it asks the tool and what the tool answers */
const SAYS = {
  "Plan the run": ["Planned", 'create_issues("run")', "Issues created"],
  "Pull releases": ["CPI, payrolls, retail sales", 'query("macro releases")', "14 series"], "Check figures": ["All figures tie", 'compare("figures", "source")', "All tie"], "Draft brief": ["Draft, 2 pages", "new_document()", "Draft saved"],
  Format: ["Formatted, 6 slides", 'apply("house style")', "6 slides"], Send: ["Sent", 'send("macro list")', "Sent"],
  "Gather filings": ["10-K and two 10-Qs", 'search("10-K, 10-Q")', "3 filings"], "Spread financials": ["5 years spread", 'fill("financials")', "Balances tie"], "Draft memo": ["Memo, 8 pages", "new_document()", "Draft saved"], "Check covenants": ["1 covenant is tight", 'open("credit agreement")', "6 covenants"],
  "Scan news": ["23 stories", 'query("news, last 24h")', "23 stories"], "Match names": ["9 names matched", 'find("coverage list")', "9 accounts"], Summarise: ["9 summaries", "new_document()", "Draft saved"], "Send digest": ["Posted", 'post("#coverage")', "Posted"],
  "Pull comps": ["12 peers", 'screen("peers")', "12 peers"], "Check outliers": ["2 outliers removed", 'filter("outliers")', "2 found"], "Update model": ["Model updated", 'fill("comps")', "Recalculated"],
  "Read terms": ["6 covenants", 'open("credit agreement")', "6 covenants"], "Track ratios": ["1 ratio is close", 'fill("ratios")', "Recalculated"], "Flag breaches": ["Alert posted", 'post("#credit-risk")', "Posted"],
  "Collect materials": ["11 files", 'open("board folder")', "11 files"], "Apply template": ["24 slides", 'apply("board template")', "24 slides"], "Check pages": ["2 pages fixed", 'review("24 slides")', "2 to fix"], Publish: ["Published", 'upload("board pack")', "Published"],
};

function eventsFor(name, bars) {
  const out = [], add = (at, from, to, text, back, who) => out.push({ at, from, to, text, back: !!back, who, n: out.length });
  add(0, "You", "Orchestrator", BRIEF[name] || "Start the run", false, "You");
  bars.forEach((b) => {
    const [result = "Done", call = "run()", answer = "Done"] = SAYS[b.name] || [], at = (f) => b.start + b.dur * f;
    if (b.name === NEEDS) { add(b.start, "Orchestrator", "You", "Ready for your sign-off", false, "You"); add(at(1), "You", "Orchestrator", "Approved", true, "You"); return; }
    const lead = b.lane === "Orchestrator";
    if (!lead) add(b.start, "Orchestrator", b.lane, b.name, false, b.lane);
    if (b.app) { add(at(lead ? 0.2 : 0.22), b.lane, b.app, call, false, b.lane); add(at(lead ? 1 : 0.66), b.app, b.lane, answer, true, b.lane); }
    if (!lead) add(at(1), b.lane, "Orchestrator", result, true, b.lane);
  });
  return out;
}

export default function Trace({ name, plan, t, waiting }) {
  const box = useRef(null), [w, setW] = useState(760), [h, setH] = useState(420), [tip, setTip] = useState(null);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return undefined;
    const fit = () => { setW(el.clientWidth); setH(el.clientHeight); };
    fit(); const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const events = useMemo(() => eventsFor(name, plan.bars), [name, plan]);
  const agents = ["You", ...plan.lanes.filter((l) => l !== "You")], cols = [...agents, ...new Set(plan.bars.map((b) => b.app).filter((a) => a && a !== "Approval"))];

  const wide = w > 620, pad = wide ? 30 : 0, cw = (w - pad) / cols.length, X = (c) => pad + (cols.indexOf(c) + 0.5) * cw, ROW = 28, Y = (n) => n * ROW + 24;
  const seen = events.filter((e) => e.at <= t + 1e-3), latest = seen[seen.length - 1];
  const bar = [...plan.bars].reverse().find((b) => b.start <= t), busy = bar && t < bar.start + bar.dur ? bar : null;
  const using = latest && !latest.back && !LANES[latest.to] ? latest.to : null;      /* a tool that has been asked and hasn't answered */
  const shift = Math.max(0, Y(latest.n) + 26 - h);                                    /* follow the newest line down */

  /* how long each column was at it: from being asked to handing back */
  const spans = [];
  cols.slice(1).forEach((c) => {
    if (c === "Orchestrator") { spans.push({ c, a: 0, b: latest.n + (t < plan.total ? 0.6 : 0.2) }); return; }
    let from = null;
    seen.forEach((e) => { if (e.to === c && !e.back) from = e.n; else if (e.from === c && e.back && from != null) { spans.push({ c, a: from, b: e.n }); from = null; } });
    if (from != null) spans.push({ c, a: from, b: latest.n + 0.6 });
  });
  const color = (c) => LANES[c]?.c || "#8b8b86", tipped = seen.find((e) => e.n === tip);

  return (
    <div className={`al-tr${wide ? " is-wide" : ""}${wide && cw < 112 ? " is-tight" : ""}`}>
      <div className="al-tr-cols">
        {cols.map((c) => {
          const on = c === using || (LANES[c] && (c === busy?.lane || (c === "You" && waiting)));
          return <span key={c} className={`al-tr-col${on ? " is-on" : ""}`} style={{ left: X(c), "--lc": color(c) }} title={c}>{LANES[c] ? <RoleIcon role={c} size={18} live={on} /> : <AppTile app={c} size={16} />}{wide && c}</span>;
        })}
      </div>
      <div className="al-tr-body" ref={box}>
        <div className="al-tr-in" style={{ transform: `translateY(${-shift}px)`, height: Y(events.length) }}>
          {cols.map((c) => <i key={c} className="al-tr-life" style={{ left: X(c) }} />)}
          {spans.map((s) => <i key={s.c + s.a} className="al-tr-span" style={{ left: X(s.c) - 3, top: Y(s.a), height: Math.max(4, (s.b - s.a) * ROW), "--lc": color(s.c) }} />)}
          {seen.map((e) => {
            const a = X(e.from), b = X(e.to), p = clamp((t - e.at) / 0.8, 0, 1), done = p >= 1 || (waiting && e === latest), half = e.text.length * 3.3 + 12;
            return (
              <React.Fragment key={e.n}>
                {wide && <b className="al-tr-n" style={{ top: Y(e.n) - 8 }}>{e.n + 1}</b>}
                <i className={`al-tr-line${e.back ? " is-back" : ""}${b < a ? " is-left" : ""}`} style={{ left: Math.min(a, b), width: Math.abs(b - a), top: Y(e.n), "--lc": color(e.who), transform: `scaleX(${done ? 1 : p * p * (3 - 2 * p)})` }} />
                <button type="button" className={`al-tr-say${e.back ? " is-back" : ""}`} style={{ left: clamp((a + b) / 2, half, Math.max(half, w - half)), top: Y(e.n) - 20, "--lc": color(e.who) }}
                  onPointerEnter={() => setTip(e.n)} onPointerLeave={() => setTip(null)} onFocus={() => setTip(e.n)} onBlur={() => setTip(null)}>{e.text}</button>
              </React.Fragment>
            );
          })}
          {tipped && (
            <div className="al-tr-tip" role="tooltip" style={{ left: clamp((X(tipped.from) + X(tipped.to)) / 2, 112, w - 112), top: Y(tipped.n) + (Y(tipped.n) - shift > h - 90 ? -96 : 8) }}>
              <p>{tipped.from} → {tipped.to}</p><b>{tipped.text}</b><span>{tipped.back ? "Handed back" : LANES[tipped.to] ? "Asked" : "Used a tool"} at {tipped.at.toFixed(1)}s</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
