import React, { useState } from "react";
import { Link } from "react-router-dom";
import { money } from "./lifeMath";

/* "A moment from your advocate": when a home's cost passes the budget the customer set, OpenBook pauses to reflect, then leaves the choice with them. */
const BUDGET = 2300;
export default function AdvocateMoment() {
  const [cost, setCost] = useState(2850);
  const [ack, setAck] = useState(false);
  const over = cost > BUDGET, extra = (cost - BUDGET) * 60;
  return (
    <section className="ob-moment" aria-label="Interactive concept: an advocate that intervenes">
      <div className="ob-moment-home">
        <img src="/open-doorway/mid.webp" alt="A cream two-storey home with a blue front door" />
        <div className="ob-home-meta"><b>{money(cost)}<small> / month</small></b><span>Estimated ownership cost</span></div>
      </div>
      <label className="ob-moment-slider"><span>Try a different home</span>
        <input className="od-range" type="range" min={1800} max={3600} step={50} value={cost} onChange={(e) => { setCost(+e.target.value); setAck(false); }} aria-label="Estimated monthly ownership cost of the home" aria-valuetext={`${money(cost)} a month`} />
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
              <Link to="/open-doorway/life-beyond-the-door" className="od-primary-link">Explore the trade-offs</Link>
              <button type="button" onClick={() => setAck(true)}>I understand and want to continue</button>
            </div>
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
