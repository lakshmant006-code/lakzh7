import React, { useState } from "react";
import { money } from "./lifeMath";

/* "A moment from your advocate": when a home's cost passes the budget the customer set, OpenBook pauses to reflect, then leaves the choice with them. */
const BUDGET = 2300, SAVINGS = 800;
export default function AdvocateMoment() {
  const [cost, setCost] = useState(2850);
  const [ack, setAck] = useState(false), [trade, setTrade] = useState(false);
  const over = cost > BUDGET, extra = (cost - BUDGET) * 60;
  return (
    <section className="ob-moment" aria-label="Interactive concept: an advocate that intervenes">
      <div className="ob-moment-home">
        <img src="/open-doorway/mid.webp" alt="A cream two-storey home with a blue front door" />
        <div className="ob-home-meta"><b>{money(cost)}<small> / month</small></b><span>Estimated ownership cost</span></div>
      </div>
      <label className="ob-moment-slider"><span>Try a different home</span>
        <input className="od-range" type="range" min={1800} max={3600} step={50} value={cost} onChange={(e) => { setCost(+e.target.value); setAck(false); setTrade(false); }} aria-label="Estimated monthly ownership cost of the home" aria-valuetext={`${money(cost)} a month`} />
      </label>
      <div className={`ob-card${over ? " over" : ""}`} aria-live="polite">
        {over ? (
          <>
            <p className="od-eyebrow">A moment from your advocate</p>
            <h4>Before you move forward, there's something worth exploring.</h4>
            <p>This home exceeds the monthly budget you previously established.</p>
            <dl>
              <div><dt>Your personal budget</dt><dd>{money(BUDGET)}</dd></div>
              <div><dt>Estimated ownership cost</dt><dd>{money(cost)}</dd></div>
              <div className="hi"><dt>Additional financial commitment over five years</dt><dd>{money(extra)}</dd></div>
            </dl>
            <p>This doesn't necessarily mean this home is the wrong choice. But it's worth understanding how the additional cost could affect your other priorities.</p>
            <div className="od-actions ob-card-actions">
              <button type="button" className="od-primary" onClick={() => setTrade((t) => !t)} aria-expanded={trade}>Explore the trade-offs</button>
              <button type="button" onClick={() => setAck(true)}>I understand and want to continue</button>
            </div>
            {trade ? (
              <div className="ob-trade" role="region" aria-label="What the extra cost could affect">
                <p className="od-eyebrow">What {money(cost - BUDGET)} a month could affect</p>
                <ul>
                  <li><b>Protected savings</b><span>{money(SAVINGS)} a month today. If the extra cost comes out of savings: {money(Math.max(0, SAVINGS - (cost - BUDGET)))} a month.</span></li>
                  <li><b>Over five years</b><span>{money(extra)} that could have stayed in your emergency fund, a move, or a career change.</span></li>
                  <li><b>A cheaper home</b><span>A home at {money(BUDGET)} a month keeps your whole budget intact. Other homes may offer the space or commute you want for less.</span></li>
                </ul>
              </div>
            ) : null}
            {ack ? <p className="ob-ack" role="status">Noted. Your choice, and nothing is held back. Your advocate keeps your budget in view as you go.</p> : null}
            <p className="od-fine">Illustrative scenario assuming a constant {money(cost - BUDGET)} monthly difference.</p>
          </>
        ) : (
          <>
            <p className="od-eyebrow">Your advocate</p>
            <h4>This home fits the budget you set.</h4>
            <p>At {money(cost)} a month, it sits within your {money(BUDGET)} personal housing budget. Slide the cost up to see what your advocate does when it doesn't.</p>
          </>
        )}
      </div>
    </section>
  );
}
