import React, { useEffect, useState } from "react";
import { G, Glyph } from "./Ui";
import Felix from "./Felix";

/* Impact: what a piece of new information changes, written as a short briefing.
   1. what happened, 2. how it flows into the deal, 3. decisions for you, 4. what was handled.
   Built around the financial documents, not the agents. Company and figures are fictional. */

const CHAIN = [
  { label: "Revenue", value: "$5.71B", note: "5.6% lower", tone: "down" },
  { label: "Valuation", value: "$3.78B", note: "7.8% lower", tone: "down" },
  { label: "Leverage", value: "3.6x", note: "Above the 3.5x limit", tone: "warn" },
  { label: "Deal price", value: "Under $3.7B", note: "Was up to $4.0B", tone: "warn" },
];

const DECISIONS = [
  { id: "memo", doc: "Deal memo", ask: "Lower the recommended price to $3.7B?",
    was: "Proceed at up to $4.0B", now: "Proceed below $3.7B, with a covenant reset",
    why: "At $4.0B, leverage would go above the 3.5x covenant.", relied: "Your IC pre-read from Oct 2 still says up to $4.0B.",
    yes: "Update the memo", no: "Keep $4.0B", done: "Memo now recommends under $3.7B", kept: "Memo still says up to $4.0B" },
  { id: "credit", doc: "Financing", ask: "Tell the financing team about the covenant?",
    was: "3.1x, inside the 3.5x limit", now: "3.6x, above the limit",
    why: "Lower revenue means lower earnings, so the same debt is a bigger multiple.", relied: "The term sheet assumes leverage under 3.5x.",
    yes: "Send the note", no: "Not now", done: "Note sent to financing", kept: "Financing not told yet" },
  { id: "risk", doc: "Risk report", ask: "Add a leverage flag to the risk report?",
    was: "No flags on Kestrel", now: "One leverage flag",
    why: "Portfolio concentration is still fine. Only the leverage line changes.",
    yes: "Add the flag", no: "Skip", done: "Flag added", kept: "Risk report unchanged" },
  { id: "pitch", doc: "Client pitchbook", ask: "Approve the 3 redrafted pages?",
    was: "Old valuation range on pages 6, 9 and 14", now: "New range and model numbers, in house style",
    why: "Nothing goes to the client until you approve.",
    yes: "Approve pages", no: "Review later", done: "Pages approved", kept: "Left for later" },
];

const HANDLED = [
  { doc: "Revenue estimate", text: "Updated from $6.05B to $5.71B", by: "Modeling agent" },
  { doc: "Operating model", text: "EBITDA updated from $1.18B to $1.04B", by: "Modeling agent" },
  { doc: "Valuation", text: "Still says undervalued, by 9% instead of 18%", by: "Valuation agent · verified" },
];

export const impactNeeds = (state) => DECISIONS.filter((d) => !state[d.id]).length;

export default function PropagationView({ state, setState, toast }) {
  const [shown, setShown] = useState(0);
  const left = DECISIONS.filter((d) => !state[d.id]);
  const next = left[0]?.id;

  /* the chain fills in left to right, once */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(CHAIN.length); return undefined; }
    const ids = CHAIN.map((_, i) => setTimeout(() => setShown(i + 1), 300 + i * 450));
    return () => ids.forEach(clearTimeout);
  }, []);

  const decide = (d, to) => {
    setState((s) => ({ ...s, [d.id]: to }));
    toast(to === "done" ? d.done : d.kept, d.doc);
  };
  const undo = (d) => setState((s) => { const n = { ...s }; delete n[d.id]; return n; });

  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in rg-im">
        {/* 1. what happened */}
        <section className="rg-im-brief rg-rise">
          <div className="rg-im-from">
            <Felix size={28} beret={false} />
            <p className="rg-t12">Felix · New earnings from Kestrel Packaging · 6:42 am</p>
          </div>
          <h1 className="rg-im-title">Kestrel's revenue came in 6% below plan.</h1>
          <p className="rg-im-sub">
            {left.length
              ? <>Here's how that flows into your deal. <b>{left.length} {left.length === 1 ? "thing needs" : "things need"} your decision</b>; the rest is handled.</>
              : <>Here's how that flows into your deal. <b>You're all caught up.</b></>}
          </p>

          {/* 2. how it flows into the deal */}
          <ol className="rg-im-chain" aria-label="How the revenue miss flows into the deal">
            {CHAIN.map((c, i) => (
              <li key={c.label} className={`rg-im-step is-${c.tone}${i < shown ? " is-on" : ""}`}>
                <p className="rg-t12">{c.label}</p>
                <p className="rg-im-val">{c.value}</p>
                <p className="rg-im-note">{c.tone === "down" ? <Glyph d="M8 3v10M4 9l4 4 4-4" size={12} /> : <i />}{c.note}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 3. decisions for you */}
        <section className="rg-col16 rg-rise" style={{ animationDelay: "120ms" }}>
          <div className="rg-im-h">
            <p className="rg-h23">Your decisions</p>
            <p className="rg-t13">{left.length ? `${DECISIONS.length - left.length} of ${DECISIONS.length} done` : "All done"}</p>
          </div>
          <div className="rg-im-list">
            {DECISIONS.map((d) => {
              const st = state[d.id];
              if (st) {
                return (
                  <div key={d.id} className="rg-im-done">
                    <span className={`rg-im-tick${st === "kept" ? " is-kept" : ""}`}>{st === "done" ? <Glyph d={G.check} size={12} /> : <i />}</span>
                    <p className="rg-t13 rg-ink"><b>{d.doc}</b> · {st === "done" ? d.done : d.kept}</p>
                    <button type="button" className="rg-linkbtn" onClick={() => undo(d)}>Undo</button>
                  </div>
                );
              }
              const open = d.id === next;
              return (
                <article key={d.id} className={`rg-card rg-im-q${open ? " is-open" : ""}`}>
                  <div className="rg-im-q-h">
                    <p className="rg-t12">{d.doc}</p>
                    <p className="rg-im-ask">{d.ask}</p>
                  </div>
                  <div className="rg-im-wn">
                    <div><p className="rg-t12">Before</p><p className="rg-im-was">{d.was}</p></div>
                    <Glyph d={G.arrow} size={14} />
                    <div><p className="rg-t12">After</p><p className="rg-im-now">{d.now}</p></div>
                  </div>
                  <p className="rg-t13"><b className="rg-ink">Why:</b> {d.why}</p>
                  {d.relied && <p className="rg-im-relied"><Glyph d="M8 5v3.5M8 11h.01M8 1.8 14.5 13.5h-13z" size={14} />{d.relied}</p>}
                  <div className="rg-im-actions">
                    <button type="button" className="rg-btn rg-btn--primary" onClick={() => decide(d, "done")}>{d.yes}</button>
                    <button type="button" className="rg-btn rg-btn--ghost" onClick={() => decide(d, "kept")}>{d.no}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 4. what was handled */}
        <section className="rg-col16 rg-rise" style={{ animationDelay: "200ms" }}>
          <div className="rg-im-h">
            <p className="rg-h23">Already handled</p>
            <p className="rg-t13">No action needed</p>
          </div>
          <div className="rg-card rg-im-handled">
            {HANDLED.map((h) => (
              <div key={h.doc} className="rg-im-hrow">
                <span className="rg-im-tick"><Glyph d={G.check} size={12} /></span>
                <p className="rg-t13 rg-ink"><b>{h.doc}</b> · {h.text}</p>
                <span className="rg-t12 rg-nowrap">{h.by}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
