import React, { useEffect, useState } from "react";
import { money } from "./lifeMath";
import Numbers from "./Numbers";
import "./OpenBook.css";

/* OpenBook by Opendoor (/open-doorway): a concept for a customer advocate. The page is the product first:
   set a budget, pick a home, hear from your advocate. Everything else is short and folded away until you ask for it. */
const RIGHTS = [
  ["Understand your finances", "Income, cash flow, debt, liquidity, budgeting and emergency reserves.", "A personal financial picture."],
  ["Understand what you're borrowing", "Mortgage structures, APR, interest, amortization, adjustable rates and refinancing.", "An understanding of the loan and its implications."],
  ["Know the complete cost", "Closing costs, taxes, insurance, maintenance, utilities and other ownership expenses.", "A transparent ownership budget."],
  ["Understand your trade-offs", "Opportunity cost, personal aspirations, financial flexibility and long-term goals.", "An informed understanding of alternative choices."],
  ["Understand your eligibility", "Debt-to-income ratio, creditworthiness, down payments and lender requirements.", "An actionable understanding of mortgage readiness."],
  ["Prepare for uncertainty", "Income changes, unexpected repairs, interest rate adjustments and financial resilience.", "A personalized contingency plan."],
  ["Decide independently", "Loan comparisons, lender incentives, contractual obligations and alternatives to purchasing.", "An informed decision without sales pressure."],
];
const SAVINGS = 800;

function Demo() {
  const [budget, setBudget] = useState(2300), [cost, setCost] = useState(2850);
  const [more, setMore] = useState(false), [ok, setOk] = useState(false);
  const diff = cost - budget, over = diff > 0;
  const reset = () => { setMore(false); setOk(false); };
  return (
    <section className="ob-demo" id="try" aria-label="Try OpenBook">
      <ol className="ob-flow">
        <li>
          <h2><i>1</i> Set your budget</h2>
          <div className="ob-big">{money(budget)}<small> a month</small></div>
          <input className="ob-range" type="range" min={1500} max={4000} step={50} value={budget} onChange={(e) => { setBudget(+e.target.value); reset(); }} aria-label="Your monthly housing budget" aria-valuetext={`${money(budget)} a month`} />
        </li>
        <li>
          <h2><i>2</i> Pick a home</h2>
          <img className="ob-home" src="/open-doorway/mid.webp" alt="A two-storey home with a blue front door" />
          <div className="ob-big">{money(cost)}<small> a month to own</small></div>
          <input className="ob-range" type="range" min={1800} max={3600} step={50} value={cost} onChange={(e) => { setCost(+e.target.value); reset(); }} aria-label="This home's monthly ownership cost" aria-valuetext={`${money(cost)} a month`} />
        </li>
        <li>
          <h2><i>3</i> Hear from your advocate</h2>
          <div className={`ob-result${over ? " over" : ""}`} aria-live="polite">
            {over ? (
              <>
                <p className="ob-headline">This home is {money(diff)} a month over your budget.</p>
                <p className="ob-math">{money(diff)} × 60 months = <b>{money(diff * 60)}</b> more over five years.</p>
                <div className="ob-actions">
                  <button type="button" className="ob-primary" onClick={() => setMore((m) => !m)} aria-expanded={more}>See what it affects</button>
                  <button type="button" className="ob-ghost" onClick={() => setOk(true)}>Continue anyway</button>
                  <a className="ob-ghost" href="#numbers">See the full math</a>
                </div>
                {more ? (
                  <ul className="ob-affects">
                    <li>If it comes from savings: {money(SAVINGS)} a month becomes {money(Math.max(0, SAVINGS - diff))}.</li>
                    <li>Or {money(diff * 60)} less in your emergency fund, a move or a career change.</li>
                    <li>A home at {money(budget)} a month keeps your whole budget.</li>
                  </ul>
                ) : null}
                {ok ? <p className="ob-ok" role="status">Noted. It's your decision, and we'll keep your budget in view.</p> : null}
              </>
            ) : (
              <>
                <p className="ob-headline">This home fits your budget.</p>
                <p className="ob-math">{money(-diff)} a month to spare.</p>
              </>
            )}
          </div>
        </li>
      </ol>
      <p className="ob-fine">Hypothetical numbers. Over five years = 60 months.</p>
    </section>
  );
}

function Book() {
  const [done, setDone] = useState([true, false, false, false, false, false, false]);
  const n = done.filter(Boolean).length;
  return (
    <section className="ob-book" aria-label="Your OpenBook">
      <h2>Your OpenBook</h2>
      <p className="ob-sub">Seven things every buyer has a right to understand.</p>
      <div className="ob-progress" role="progressbar" aria-valuemin={0} aria-valuemax={7} aria-valuenow={n} aria-label="Rights understood"><i style={{ width: `${(n / 7) * 100}%` }} /></div>
      <p className="ob-count">{n} of 7 understood</p>
      <ul className="ob-rights">
        {RIGHTS.map(([t, c, o], i) => (
          <li key={t}>
            <label><input type="checkbox" checked={done[i]} onChange={() => setDone((d) => d.map((v, k) => (k === i ? !v : v)))} /><span>{t}</span></label>
            <details><summary>Details</summary><p>{c}</p><p><b>You get:</b> {o}</p></details>
          </li>
        ))}
      </ul>
    </section>
  );
}

const Fold = ({ title, children }) => <details className="ob-fold"><summary>{title}</summary><div>{children}</div></details>;

export default function OpenDoorway() {
  useEffect(() => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap"; document.head.appendChild(l);
    return () => l.remove();
  }, []);
  return (
    <main className="ob-page">
      <article className="ob-article">
        <header className="ob-hero">
          <p className="ob-kicker">OpenBook by Opendoor · a concept</p>
          <h1>On your side, before you sign.</h1>
          <p className="ob-lede">An advocate that helps you understand a home's cost before you commit.</p>
          <a className="ob-primary ob-cta" href="#try">Try it</a>
        </header>

        <Demo />
      </article>
      <Numbers />
      <article className="ob-article">
        <Book />

        <section className="ob-more" aria-label="The thinking behind it">
          <h2>How it would work</h2>
          <Fold title="The problem">
            <p>Lenders know the system. Customers know their lives. OpenBook narrows that gap, so no one has to become a mortgage expert to protect their own interests.</p>
          </Fold>
          <Fold title="What it believes">
            <ul><li><b>Education.</b> Help me understand what I don't know.</li><li><b>Transparency.</b> Show me what I might be overlooking.</li><li><b>Agency.</b> Give me the tools to decide.</li><li><b>Advocacy.</b> Protect my ability to act in my own interests.</li></ul>
          </Fold>
          <Fold title="Four kinds of empathy">
            <ul><li><b>Emotional.</b> Buying is overwhelming, so: reassurance, no judgment.</li><li><b>Cognitive.</b> Finance is hard to follow, so: interactive learning, one step at a time.</li><li><b>Financial.</b> Qualifying isn't affording, so: protect your budget and savings.</li><li><b>Situational.</b> No two households match, so: adapt to your income, family and plans.</li></ul>
          </Fold>
          <Fold title="Research first">
            <ul><li>What are customers afraid of, and why can't they say it?</li><li>What do they think they understand, but don't?</li><li>What costs do affordability tools overlook?</li><li>How do life circumstances change what owning means?</li></ul>
            <p>Interviews, observation, journey mapping, think-aloud tests. We shouldn't assume everyone needs the same education.</p>
          </Fold>
          <Fold title="How we'd measure it">
            <ul><li>Informed applications, not just applications.</li><li>Understanding, not just time to purchase.</li><li>Affordability that lasts, not just approval.</li><li>Knowledge kept, trust earned.</li></ul>
            <p>A customer who decides not to buy because they now understand the cost is a success too.</p>
          </Fold>
          <Fold title="Where it goes">
            <ul><li><b>1. Education.</b> Mortgage and money modules.</li><li><b>2. Advocacy.</b> Personal nudges, simulations and independent loan comparisons.</li><li><b>3. Companion.</b> Equity, refinancing, maintenance and selling, for life.</li></ul>
            <p className="ob-small">A proposed strategy. It would need customer research and professional, regulatory and privacy review, and Opendoor's commercial incentives must never compromise its independence.</p>
          </Fold>
        </section>

        <footer className="ob-end">
          <p>The door to homeownership should also be a door to financial understanding.</p>
          <a className="ob-primary ob-cta" href="#try">Try it again</a>
        </footer>
      </article>
    </main>
  );
}
