import React, { useEffect, useState } from "react";
import { G, Glyph, Orb, Disclosure } from "./Ui";
import Felix from "./Felix";

/* Impact, inside the Agents page: what a piece of new information changes, raised by the agents
   that own each document and routed by Felix. Built around the financial documents; the agents are
   who raised it, not the point. Company and figures are fictional. */

export const SIGNAL = { label: "Kestrel Q3 earnings", short: "Q3 earnings", company: "Kestrel Packaging", at: "6:42 AM" };

export const CHAIN = [
  { label: "Revenue", value: "$5.71B", note: "5.6% lower", tone: "down" },
  { label: "Valuation", value: "$3.78B", note: "7.8% lower", tone: "down" },
  { label: "Leverage", value: "3.6x", note: "Above the 3.5x limit", tone: "warn" },
  { label: "Deal price", value: "Under $3.7B", note: "Was up to $4.0B", tone: "warn" },
];

/* each decision belongs to the agent that owns the document */
export const DECISIONS = [
  { id: "memo", agent: "g2", doc: "Deal memo", ask: "Lower the recommended price to $3.7B?",
    was: "Proceed at up to $4.0B", now: "Proceed below $3.7B, with a covenant reset",
    why: "At $4.0B, leverage would go above the 3.5x covenant.", relied: "Your IC pre-read from Oct 2 still says up to $4.0B.",
    yes: "Update the memo", no: "Keep $4.0B", done: "updated the deal memo to under $3.7B", kept: "kept the deal memo at $4.0B" },
  { id: "credit", agent: "g5", doc: "Financing", ask: "Tell the financing team about the covenant?",
    was: "3.1x, inside the 3.5x limit", now: "3.6x, above the limit",
    why: "Lower revenue means lower earnings, so the same debt is a bigger multiple.", relied: "The term sheet assumes leverage under 3.5x.",
    yes: "Send the note", no: "Not now", done: "sent the covenant note to financing", kept: "held the covenant note" },
  { id: "digest", agent: "g3", doc: "Coverage digest", ask: "Flag Kestrel's leverage in tomorrow's digest?",
    was: "Kestrel listed as stable", now: "Kestrel flagged: leverage 3.6x",
    why: "The desk reads the digest at 8 AM, before the IC meeting.",
    yes: "Add the flag", no: "Skip", done: "added the leverage flag to the digest", kept: "left the digest as it was" },
  { id: "pitch", agent: "g6", doc: "Board pack", ask: "Approve the 3 redrafted pages?",
    was: "Old valuation range on pages 6, 9 and 14", now: "New range and model numbers, in house style",
    why: "Nothing goes to the board until you approve.",
    yes: "Approve pages", no: "Review later", done: "approved the 3 board pack pages", kept: "left the board pack for later" },
];

export const HANDLED = [
  { agent: "g4", doc: "Comps table", text: "Kestrel's Q3 pulled in. Revenue estimate now $5.71B" },
  { agent: "g4", doc: "Valuation", text: "Still undervalued, by 9% instead of 18%" },
  { agent: "g1", doc: "Weekly macro brief", text: "Added a line on Kestrel's miss" },
];

export const openDecisions = (state) => DECISIONS.filter((d) => !state[d.id]);
export const impactNeeds = (state) => openDecisions(state).length;

/* one decision. `compact` is the version inside an agent's report */
export function DecisionCard({ d, agent, open = true, compact = false, onDecide, onAgent }) {
  const paused = agent?.state === "paused";
  return (
    <article className={`rg-card rg-im-q${open ? " is-open" : ""}${compact ? " is-compact" : ""}`}>
      {!compact && (
        <button type="button" className="rg-im-by" onClick={() => agent && onAgent?.(agent.id)} disabled={!agent}>
          {agent ? <Orb seed={agent.name} tone={agent.orb} size={20} live={agent.state === "live"} /> : <Felix size={20} beret={false} />}
          <span>{agent ? (agent.name === d.doc ? agent.name : `${agent.name} · ${d.doc}`) : `Felix · ${d.doc}`}</span>
        </button>
      )}
      <p className="rg-im-ask">{d.ask}</p>
      <div className="rg-im-wn">
        <div><p className="rg-t12">Before</p><p className="rg-im-was">{d.was}</p></div>
        <Glyph d={G.arrow} size={14} />
        <div><p className="rg-t12">After</p><p className="rg-im-now">{d.now}</p></div>
      </div>
      {!compact && <>
      <p className="rg-t13"><b className="rg-ink">Why:</b> {d.why}</p>
      {paused && (
        <p className="rg-im-felix"><Felix size={18} beret={false} />{agent.name} is paused, so I checked this one myself.</p>
      )}
      {d.relied && <p className="rg-im-relied"><Glyph d="M8 5v3.5M8 11h.01M8 1.8 14.5 13.5h-13z" size={14} />{d.relied}</p>}
      </>}
      <div className="rg-im-actions">
        <button type="button" className="rg-btn rg-btn--primary" onClick={() => onDecide(d, "done")}>{d.yes}</button>
        <button type="button" className="rg-btn rg-btn--ghost" onClick={() => onDecide(d, "kept")}>{d.no}</button>
      </div>
    </article>
  );
}

/* the briefing: what happened, how it flows into the deal, decisions, what was handled */
export function ImpactBrief({ state, agents, onDecide, onUndo, onAgent, onReplay, innerRef }) {
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const left = openDecisions(state);
  const [focus, setFocus] = useState(null); /* the decision you tapped in the waiting list, else the first open one */
  const next = left.some((d) => d.id === focus) ? focus : left[0]?.id;
  const byId = (id) => agents.find((g) => g.id === id);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(CHAIN.length); return undefined; }
    setShown(0);
    const ids = CHAIN.map((_, i) => setTimeout(() => setShown(i + 1), 500 + i * 450));
    return () => ids.forEach(clearTimeout);
  }, [run]);

  return (
    <section ref={innerRef} className="rg-card rg-im-brief rg-rise" style={{ animationDelay: "60ms" }}>
      <div className="rg-im-top">
        <span className="rg-im-signal"><i />{SIGNAL.short}</span>
        <p className="rg-t12">{SIGNAL.company} · {SIGNAL.at}</p>
        <button type="button" className="rg-linkbtn" onClick={() => { setRun((n) => n + 1); onReplay?.(); }}><Glyph d={G.refresh} size={13} /> Replay</button>
      </div>
      <h2 className="rg-im-title">Kestrel's revenue came in 6% below plan.</h2>
      <p className="rg-im-sub">
        I followed it through your deal.{" "}
        {left.length ? <><b>{left.length} {left.length === 1 ? "decision needs" : "decisions need"} you</b>; the rest is handled.</> : <b>You're all caught up.</b>}
      </p>

      <ol className="rg-im-chain" aria-label="How the revenue miss flows into the deal">
        {CHAIN.map((c, i) => (
          <li key={c.label} className={`rg-im-step is-${c.tone}${i < shown ? " is-on" : ""}`}>
            <p className="rg-t12">{c.label}</p>
            <p className="rg-im-val">{c.value}</p>
            <p className="rg-im-note">{c.tone === "down" ? <Glyph d="M8 3v10M4 9l4 4 4-4" size={12} /> : <i />}{c.note}</p>
          </li>
        ))}
      </ol>

      <div className="rg-im-h">
        <p className="rg-t12m">Your decisions</p>
        <p className="rg-t12">{left.length ? `${DECISIONS.length - left.length} of ${DECISIONS.length} done` : "All done"}</p>
      </div>
      <div className="rg-im-list">
        {DECISIONS.map((d) => {
          const st = state[d.id];
          const g = byId(d.agent);
          if (st) {
            return (
              <div key={d.id} className="rg-im-done">
                <span className={`rg-im-tick${st === "kept" ? " is-kept" : ""}`}>{st === "done" ? <Glyph d={G.check} size={12} /> : <i />}</span>
                <p className="rg-t13 rg-ink"><b>{d.doc}</b> · {st === "done" ? d.done : d.kept}</p>
                <button type="button" className="rg-linkbtn" onClick={() => onUndo(d)}>Undo</button>
              </div>
            );
          }
          if (d.id === next) return <DecisionCard key={d.id} d={d} agent={g} onDecide={onDecide} onAgent={onAgent} />;
          /* the rest wait as one line each; tap one to open it */
          return (
            <button key={d.id} type="button" className="rg-im-next" onClick={() => setFocus(d.id)}>
              {g ? <Orb seed={g.name} tone={g.orb} size={20} live={g.state === "live"} /> : <Felix size={20} beret={false} />}
              <span className="rg-im-next-t"><span className="rg-t12">Waiting · {d.doc}</span><span className="rg-t13 rg-ink">{d.ask}</span></span>
              <Glyph d={G.arrow} size={14} />
            </button>
          );
        })}
      </div>

      {/* progressive disclosure: what Felix and the agents already took care of, folded by default */}
      <Disclosure className="rg-im-disc" head="Handled automatically" meta={`${HANDLED.length} updates · no action needed`}>
        <div className="rg-im-handled">
          {HANDLED.map((h) => {
            const g = byId(h.agent);
            return (
              <div key={h.doc} className="rg-im-hrow">
                <span className="rg-im-tick"><Glyph d={G.check} size={12} /></span>
                <p className="rg-t13 rg-ink"><b>{h.doc}</b> · {h.text}</p>
                {g ? (
                  <button type="button" className="rg-im-hby" onClick={() => onAgent?.(g.id)}><Orb seed={g.name} tone={g.orb} size={16} live={g.state === "live"} />{g.name}</button>
                ) : <span className="rg-t12">Felix</span>}
              </div>
            );
          })}
        </div>
      </Disclosure>
    </section>
  );
}
