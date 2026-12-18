import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { G, Glyph } from "./Ui";
import Felix from "./Felix";

/* Impact: propagation. When new financial information arrives, show how it moves through every
   artifact that depends on it, which conclusions still hold, and which decisions need a second look.
   Designed around the financial objects, not the agents; agents appear only as a quiet credit line.
   The company, figures and decisions are fictional. */

export const IMPACT_OBJECTS = [
  { id: "src", tier: 0, kind: "New data", name: "Q3 earnings release", sub: "Kestrel Packaging · filed 6:42 am", before: "Expected $1.51B", after: "$1.42B revenue", delta: "−6.0%", verdict: "source",
    note: "Revenue missed our model by 6%. EBITDA margin came in at 18.2% against 19.5%.", by: "Picked up by the monitoring agent" },
  { id: "rev", tier: 1, kind: "Assumption", name: "FY26 revenue", from: ["src"], before: "$6.05B", after: "$5.71B", delta: "−5.6%", verdict: "updated",
    note: "Q3 run-rate carried into Q4. Management guidance is unchanged, so this is the cautious case.", by: "Revised by the modeling agent · checked by verification" },
  { id: "val", tier: 2, kind: "Valuation", name: "DCF and comps", from: ["rev"], before: "EV $4.10B", after: "EV $3.78B", delta: "−7.8%", verdict: "holds",
    was: "Undervalued against peers by about 18%.", now: "Undervalued by about 9%. Still below peers.", by: "Valuation agent · checked by verification" },
  { id: "credit", tier: 2, kind: "Credit", name: "Leverage analysis", from: ["rev"], before: "3.1x debt / EBITDA", after: "3.6x", delta: "+0.5x", verdict: "changed",
    was: "Inside the 3.5x covenant with room to spare.", now: "Above the 3.5x covenant. Financing would need a reset.", by: "Credit agent · checked by risk" },
  { id: "model", tier: 2, kind: "Model", name: "Operating model", from: ["rev"], before: "FY26 EBITDA $1.18B", after: "$1.04B", delta: "−11.9%", verdict: "updated",
    note: "Updated under your standing approval for model refreshes.", by: "Modeling agent" },
  { id: "memo", tier: 3, kind: "Deliverable", name: "Deal memo", from: ["val", "credit"], before: "Proceed up to $4.0B", after: "Proceed below $3.7B", delta: "−$300M", verdict: "changed",
    was: "Recommend proceeding at up to $4.0B.", now: "Proceed only below $3.7B, and only with a covenant reset.", by: "Synthesis agent · compliance check passed" },
  { id: "risk", tier: 3, kind: "Deliverable", name: "Risk report", from: ["credit"], before: "No flags on target", after: "1 leverage flag", delta: "+1 flag", verdict: "review",
    was: "Portfolio concentration within limits.", now: "Concentration still within limits. New leverage flag on the target.", by: "Risk agent" },
  { id: "pitch", tier: 3, kind: "Deliverable", name: "Client pitchbook", from: ["val", "model"], before: "18 pages", after: "3 pages redrafted", delta: "pp. 6, 9, 14", verdict: "review",
    note: "Valuation range and model outputs redrafted in house style. Nothing goes to the client until you approve.", by: "Pitchbook agent · standards applied" },
];
const DECISIONS = [
  { id: "d1", obj: "memo", title: "IC pre-read", meta: "Circulated Oct 2 · recommends up to $4.0B", risk: true },
  { id: "d2", obj: "credit", title: "Financing term sheet", meta: "Assumes leverage under 3.5x", risk: true },
  { id: "d3", obj: "val", title: "Board update", meta: "Calls the target undervalued", risk: false },
];
const TIERS = ["New data", "Revised", "Analyses", "Deliverables"];
const VERDICT = {
  source: "New data",
  holds: "Still holds",
  updated: "Updated",
  review: "Draft ready",
  changed: "Conclusion changed",
  approved: "Approved",
  kept: "Kept previous",
};
const SHORT = { source: "New", holds: "Holds", updated: "Updated", review: "Draft ready", changed: "Changed", approved: "Approved", kept: "Kept" };
const NEEDS = (v) => v === "changed" || v === "review";

const byId = Object.fromEntries(IMPACT_OBJECTS.map((o) => [o.id, o]));
const kids = (id) => IMPACT_OBJECTS.filter((o) => o.from?.includes(id)).map((o) => o.id);
const up = (id, acc = new Set()) => { acc.add(id); (byId[id].from || []).forEach((p) => up(p, acc)); return acc; };
const down = (id, acc = new Set()) => { acc.add(id); kids(id).forEach((c) => down(c, acc)); return acc; };

export const impactNeeds = (state) => IMPACT_OBJECTS.filter((o) => NEEDS(state[o.id] || o.verdict)).length;

export default function PropagationView({ state, setState, toast }) {
  const verdict = (o) => state[o.id] || o.verdict;
  const [sel, setSel] = useState("memo");
  const [hover, setHover] = useState(null);
  const [stage, setStage] = useState(-1);
  const [run, setRun] = useState(0);
  const graph = useRef(null);
  const cards = useRef({});
  const inspector = useRef(null);
  const [paths, setPaths] = useState([]);

  /* the ripple: each tier lights up in turn */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setStage(TIERS.length); return undefined; }
    setStage(-1);
    const ids = TIERS.map((_, i) => setTimeout(() => setStage(i), 250 + i * 650));
    ids.push(setTimeout(() => setStage(TIERS.length), 250 + TIERS.length * 650));
    return () => ids.forEach(clearTimeout);
  }, [run]);

  /* links, measured from the cards so they stay attached at every size */
  const measure = useCallback(() => {
    const g = graph.current;
    if (!g) return;
    const gb = g.getBoundingClientRect();
    const out = [];
    IMPACT_OBJECTS.forEach((o) => (o.from || []).forEach((p) => {
      const a = cards.current[p]?.getBoundingClientRect();
      const b = cards.current[o.id]?.getBoundingClientRect();
      if (!a || !b) return;
      const x1 = a.left + a.width / 2 - gb.left, y1 = a.bottom - gb.top;
      const x2 = b.left + b.width / 2 - gb.left, y2 = b.top - gb.top;
      const k = (y2 - y1) * 0.55;
      out.push({ p, c: o.id, tier: o.tier, d: `M${x1},${y1} C${x1},${y1 + k} ${x2},${y2 - k} ${x2},${y2}` });
    }));
    setPaths(out);
  }, []);
  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (graph.current) ro.observe(graph.current);
    return () => ro.disconnect();
  }, [measure]);

  const focus = hover || sel;
  const A = useMemo(() => up(focus), [focus]);
  const D = useMemo(() => down(focus), [focus]);
  const inLine = (id) => A.has(id) || D.has(id);
  const onPath = (p, c) => (A.has(p) && A.has(c)) || (D.has(p) && D.has(c));

  const cur = byId[sel];
  const v = verdict(cur);
  const touched = IMPACT_OBJECTS.filter((o) => o.tier > 0);
  const need = touched.filter((o) => NEEDS(verdict(o))).length;
  const holds = touched.filter((o) => verdict(o) === "holds").length;
  const auto = touched.filter((o) => verdict(o) === "updated").length;
  const done = touched.filter((o) => ["approved", "kept"].includes(verdict(o))).length;
  const decide = (id, to) => {
    setState((s) => ({ ...s, [id]: to }));
    toast(to === "approved" ? "Update approved" : to === "kept" ? "Kept the previous version" : "Update undone", byId[id].name);
  };
  const pick = (id) => {
    setSel(id);
    if (window.matchMedia("(max-width: 1100px)").matches) inspector.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const lineage = [...A].filter((id) => id !== sel).map((id) => byId[id]).sort((a, b) => a.tier - b.tier);
  const affects = [...D].filter((id) => id !== sel).map((id) => byId[id]).sort((a, b) => a.tier - b.tier);

  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in rg-im">
        <div className="rg-head">
          <p className="rg-h37">Impact</p>
          <button type="button" className="rg-btn rg-btn--ghost" onClick={() => setRun((n) => n + 1)}><Glyph d={G.refresh} /> Replay</button>
        </div>

        {/* what happened, in Felix's words */}
        <section className="rg-card rg-im-event rg-rise">
          <Felix size={44} live />
          <div className="rg-im-event-t">
            <p className="rg-t12">New earnings · Kestrel Packaging · 6:42 am</p>
            <p className="rg-t14r rg-ink">
              Q3 revenue came in 6% below our model. That touches {touched.length} documents: {auto} updated automatically, {holds} still {holds === 1 ? "holds" : "hold"}, and {need ? `${need} ${need === 1 ? "needs" : "need"} you` : "nothing else needs you"}{done ? ` (${done} reviewed)` : ""}.
            </p>
          </div>
          <div className="rg-im-count"><b key={need} className="rg-bump">{need}</b><span>need you</span></div>
        </section>

        <div className="rg-im-grid">
          <div className="rg-col16">
            {/* the propagation map */}
            <section className="rg-card rg-im-map rg-rise" style={{ animationDelay: "60ms" }}>
              <div className="rg-viz-h"><p className="rg-t12m">How the change moved</p><p className="rg-t12">Hover to trace, select to inspect</p></div>
              <div className="rg-im-graph" ref={graph} onMouseLeave={() => setHover(null)}>
                <svg className="rg-im-links" aria-hidden="true">
                  {paths.map((l) => (
                    <path key={`${l.p}-${l.c}-${run}`} d={l.d} pathLength="1"
                      className={`rg-im-link${stage >= l.tier ? " is-on" : ""}${onPath(l.p, l.c) ? " is-path" : " is-dim"}`} />
                  ))}
                </svg>
                {TIERS.map((t, i) => (
                  <div key={t} className="rg-im-tier" data-n={IMPACT_OBJECTS.filter((o) => o.tier === i).length}>
                    <p className="rg-im-tier-l">{t}</p>
                    <div className="rg-im-row">
                      {IMPACT_OBJECTS.filter((o) => o.tier === i).map((o) => {
                        const ov = verdict(o);
                        return (
                          <button key={o.id} type="button" ref={(el) => { cards.current[o.id] = el; }}
                            className={`rg-im-obj is-${ov}${stage >= o.tier ? " is-on" : ""}${stage === o.tier ? " is-hit" : ""}${o.id === sel ? " is-sel" : ""}${inLine(o.id) ? "" : " is-dim"}`}
                            onMouseEnter={() => setHover(o.id)} onFocus={() => setHover(o.id)} onBlur={() => setHover(null)} onClick={() => pick(o.id)}
                            aria-pressed={o.id === sel}>
                            <span className="rg-im-obj-h"><span className="rg-t12">{o.kind}</span><span className={`rg-im-v is-${ov}`}>{ov === "approved" || ov === "updated" ? <Glyph d={G.check} size={11} /> : <i />}{SHORT[ov]}</span></span>
                            <span className="rg-t14">{o.name}</span>
                            <span className="rg-im-delta"><b>{o.after}</b><span>{o.delta}</span></span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="rg-im-legend" aria-hidden="true">
                {["holds", "updated", "review", "changed"].map((k) => <span key={k} className={`rg-im-v is-${k}`}><i />{VERDICT[k]}</span>)}
              </div>
            </section>

            {/* decisions made on the old numbers */}
            <section className="rg-card rg-rise" style={{ animationDelay: "120ms" }}>
              <div className="rg-viz-h"><p className="rg-t12m">Decisions made on the old numbers</p><p className="rg-t12">{DECISIONS.filter((d) => d.risk && NEEDS(verdict(byId[d.obj]))).length} to revisit</p></div>
              <div className="rg-im-decs">
                {DECISIONS.map((d) => {
                  const open = d.risk && NEEDS(verdict(byId[d.obj]));
                  return (
                    <button key={d.id} type="button" className="rg-im-dec" onClick={() => pick(d.obj)}>
                      <span className="rg-text"><span className="rg-row-t">{d.title}</span><span className="rg-row-m">{d.meta}</span></span>
                      <span className={`rg-im-v ${open ? "is-changed" : d.risk ? "is-approved" : "is-holds"}`}><i />{open ? "Revisit" : d.risk ? "Resolved" : "Still valid"}</span>
                      <span className="rg-t12 rg-nowrap">{byId[d.obj].name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* the selected document */}
          <section ref={inspector} className="rg-card rg-im-insp rg-rise" style={{ animationDelay: "90ms" }} aria-live="polite">
            <div key={sel} className="rg-im-insp-in">
              <div className="rg-col4">
                <p className="rg-t12">{cur.kind}</p>
                <p className="rg-h21">{cur.name}</p>
                {cur.sub && <p className="rg-t12">{cur.sub}</p>}
              </div>
              <span className={`rg-im-v is-${v}`}>{v === "approved" || v === "updated" ? <Glyph d={G.check} size={11} /> : <i />}{VERDICT[v]}</span>

              <div className="rg-im-ba">
                <p className="rg-t12">Before</p><p className="rg-im-ba-was">{cur.before}</p>
                <p className="rg-t12">Now</p><p className="rg-im-ba-now">{cur.after}<span className="rg-im-chg">{cur.delta}</span></p>
              </div>

              {cur.was ? (
                <div className="rg-col8">
                  <p className="rg-t12m">Conclusion</p>
                  <p className="rg-im-was">{cur.was}</p>
                  <p className={`rg-im-now${cur.verdict === "changed" ? " is-changed" : ""}`}>{cur.now}</p>
                </div>
              ) : cur.note ? (
                <p className="rg-t13">{cur.note}</p>
              ) : null}

              {lineage.length > 0 && (
                <div className="rg-col8">
                  <p className="rg-t12m">Traced from</p>
                  <div className="rg-im-trace">
                    {lineage.map((o, i) => (
                      <React.Fragment key={o.id}>
                        {i > 0 && lineage[i - 1].tier !== o.tier && <Glyph d={G.right} size={11} />}
                        <button type="button" className="rg-chip" onClick={() => pick(o.id)}>{o.name}</button>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
              {affects.length > 0 && (
                <div className="rg-col8">
                  <p className="rg-t12m">Flows into</p>
                  <div className="rg-im-trace">{affects.map((o) => <button key={o.id} type="button" className="rg-chip" onClick={() => pick(o.id)}>{o.name}</button>)}</div>
                </div>
              )}
              {DECISIONS.filter((d) => d.obj === sel).map((d) => (
                <div key={d.id} className="rg-im-relied">
                  <p className="rg-t12m">Relied on by</p>
                  <p className="rg-t13 rg-ink"><b>{d.title}</b> · {d.meta}</p>
                </div>
              ))}

              <div className="rg-im-actions">
                {NEEDS(v) ? (
                  <>
                    <button type="button" className="rg-btn rg-btn--primary" onClick={() => decide(sel, "approved")}><Glyph d={G.check} /> {cur.verdict === "review" ? "Approve draft" : "Accept new conclusion"}</button>
                    <button type="button" className="rg-btn" onClick={() => decide(sel, "kept")}>Keep previous</button>
                  </>
                ) : v === "approved" || v === "kept" ? (
                  <button type="button" className="rg-btn rg-btn--ghost" onClick={() => decide(sel, cur.verdict)}>Undo</button>
                ) : v === "updated" ? (
                  <p className="rg-t13">Updated automatically. Nothing to do.</p>
                ) : v === "holds" ? (
                  <p className="rg-t13">The conclusion still holds. Nothing to do.</p>
                ) : (
                  <p className="rg-t13">This is where the change started.</p>
                )}
              </div>
              <p className="rg-im-by">{cur.by}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
