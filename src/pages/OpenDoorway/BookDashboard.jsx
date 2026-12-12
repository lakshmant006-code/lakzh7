import React, { useState } from "react";
import { money } from "./lifeMath";

/* "Your OpenBook": a living financial blueprint that grows as the customer explores the seven modules (hypothetical customer data). */
export const MODULES = [
  ["The right to understand your finances", "Income, cash flow, existing debt, liquidity, budgeting and emergency reserves.", "A personal financial picture."],
  ["The right to understand what you're borrowing", "Mortgage structures, APR, interest, amortization, adjustable rates and refinancing.", "An understanding of the loan and its implications."],
  ["The right to know the complete cost", "Closing costs, taxes, insurance, maintenance, utilities and other ownership expenses.", "A transparent ownership budget."],
  ["The right to understand your trade-offs", "Opportunity cost, personal aspirations, financial flexibility and long-term goals.", "An informed understanding of alternative choices."],
  ["The right to understand your eligibility", "Debt-to-income ratio, creditworthiness, down payments and lender requirements.", "An actionable understanding of mortgage readiness."],
  ["The right to prepare for uncertainty", "Income changes, unexpected repairs, interest rate adjustments and financial resilience.", "A personalized contingency plan."],
  ["The right to make an independent decision", "Loan comparisons, lender incentives, contractual obligations and alternatives to purchasing.", "An informed decision without sales pressure."],
];
const TABS = ["Overview", "My learning", "My advocate"];

export default function BookDashboard() {
  const [tab, setTab] = useState(0);
  const [done, setDone] = useState([true, false, false, false, false, false, false]);
  const [income, setIncome] = useState(6500), [budget, setBudget] = useState(2300), [savings, setSavings] = useState(800);
  const count = done.filter(Boolean).length;
  const toggle = (i) => setDone((d) => d.map((v, k) => (k === i ? !v : v)));
  const field = (label, v, set, min, max, step) => (
    <label className="ob-stat">
      <span>{label}</span>
      <b>{money(v)}</b>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} aria-label={label} aria-valuetext={money(v)} />
    </label>
  );
  return (
    <section className="ob-dash" aria-label="Interactive concept: Your OpenBook">
      <header className="ob-dash-head">
        <span className="ob-mark"><b>openbook.</b><small>by opendoor</small></span>
        <ol className="od-steps">
          {TABS.map((t, i) => <li key={t}><button type="button" className={i === tab ? "on" : ""} aria-current={i === tab ? "page" : undefined} onClick={() => setTab(i)}>{t}</button></li>)}
        </ol>
      </header>

      {tab === 0 && (
        <div className="ob-body">
          <h3>Let's build your understanding before you build your future.</h3>
          <p className="od-eyebrow">Your financial picture</p>
          <div className="ob-stats">
            {field("Monthly take-home income", income, setIncome, 3000, 12000, 100)}
            {field("Personal housing budget", budget, setBudget, 1000, 4500, 50)}
            {field("Protected monthly savings", savings, setSavings, 0, 2500, 50)}
            <div className="ob-stat"><span>Learning progress</span><b>{count} of 7</b><div className="ob-dots" aria-hidden="true">{done.map((d, i) => <i key={i} className={d ? "on" : ""} />)}</div></div>
          </div>
          <div className="ob-note"><b>Something worth understanding</b><p>Your personal housing budget and the amount a lender may approve are two different things.</p></div>
          <div className="od-actions"><button type="button" className="od-primary" onClick={() => setTab(1)}>Explore your learning journey</button></div>
        </div>
      )}

      {tab === 1 && (
        <div className="ob-body">
          <h3>Seven rights. Learn them at your own pace.</h3>
          <p className="od-sub">Each module adds to your OpenBook. Mark one as understood to watch your blueprint grow.</p>
          <ul className="ob-modules">
            {MODULES.map(([title, cover, out], i) => (
              <li key={title} className={done[i] ? "done" : ""}>
                <button type="button" role="checkbox" aria-checked={done[i]} onClick={() => toggle(i)}>
                  <i aria-hidden="true">{done[i] ? "✓" : i + 1}</i>
                  <span><b>{title}</b><em>{cover}</em><small>Outcome: {out}</small></span>
                </button>
              </li>
            ))}
          </ul>
          <p className="ob-progress">{count} of 7 modules understood</p>
        </div>
      )}

      {tab === 2 && (
        <div className="ob-body">
          <h3>Your advocate is watching out for you.</h3>
          <p className="od-sub">It doesn't decide for you. It speaks up when what you're about to do and what you told us you want don't match.</p>
          <ul className="ob-watch">
            <li><b>A home above your budget</b><span>Compares each home's ownership cost with the {money(budget)} a month you set.</span></li>
            <li><b>A loan you may not understand</b><span>Asks if the rate, the term or the adjustable terms are clear before you apply.</span></li>
            <li><b>Savings you said you'd protect</b><span>Flags when a plan would dip below your {money(savings)} a month.</span></li>
            <li><b>A decision made in a hurry</b><span>Offers time and alternatives, without sales pressure.</span></li>
          </ul>
        </div>
      )}
      <p className="od-fine">Interactive product concept · Hypothetical customer data</p>
    </section>
  );
}
