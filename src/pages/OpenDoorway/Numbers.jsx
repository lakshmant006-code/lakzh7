import React, { useEffect, useMemo, useState } from "react";
import { loadNumbers, saveNumbers } from "./learnStore";
import { DEFAULTS, PLANS, LIMITS, calc, verdict, maxPrice, stress, m$, pct } from "./homeMath";

/* "Your numbers": the advocate's dashboard. Everything a buyer needs to see in one place (monthly cost, debt-to-income, cash needed,
   what it takes, what if), and every figure can show the maths that made it. Hypothetical estimates, not financial advice. */
const Field = ({ label, value, set, min, max, step, fmt = m$, hint }) => (
  <label className="nb-field">
    <span className="nb-flabel">{label}<b>{fmt(value)}</b></span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} aria-label={label} aria-valuetext={fmt(value)} />
    {hint ? <small>{hint}</small> : null}
  </label>
);
const Math2 = ({ children }) => <details className="nb-math"><summary>Show the math</summary><div>{children}</div></details>;
const Line = ({ a, b, bold }) => <p className={`nb-line${bold ? " b" : ""}`}><span>{a}</span><i>{b}</i></p>;
const STATUS = { ok: ["Comfortable", "ok"], tight: ["A stretch", "tight"], short: ["Too much", "short"] };
const Pill = ({ s }) => <em className={`nb-pill ${STATUS[s][1]}`}>{STATUS[s][0]}</em>;

export default function Numbers() {
  const [s, setS] = useState(() => loadNumbers(DEFAULTS));
  useEffect(() => { saveNumbers(s); }, [s]);                 // the learning modules use these same numbers
  const up = (k) => (v) => setS((o) => ({ ...o, [k]: v }));
  const c = useMemo(() => calc(s), [s]);
  const vd = verdict(c);
  const comfy = useMemo(() => maxPrice(s, LIMITS.front, LIMITS.back), [s]);
  const stretch = useMemo(() => maxPrice(s, LIMITS.frontMax, LIMITS.backMax), [s]);
  const rows = useMemo(() => stress(s), [s]);
  const reason = vd === "ok" ? "Your housing and debts sit inside the common guidelines (28% and 36% of income)."
    : `Housing takes ${pct(c.front)} of your income and housing plus debts take ${pct(c.back)}. Lenders and advocates like those under 28% and 36%.`;

  return (
    <section className="nb" id="numbers" aria-label="Your numbers">
      <div className="nb-head">
        <h2>Your numbers</h2>
        <p>Change anything. Every figure can show its math.</p>
      </div>

      <div className="nb-grid">
        <div className="nb-inputs">
          <fieldset><legend>Income</legend>
            <Field label="Yearly income, before tax" value={s.income} set={up("income")} min={30000} max={300000} step={1000} />
            <Field label="Share lost to tax" value={s.taxRate} set={up("taxRate")} min={10} max={40} step={1} fmt={(x) => x + "%"} hint="A rough guess. Your pay slip knows better." />
          </fieldset>
          <fieldset><legend>What you pay each month</legend>
            <Field label="Everyday living" value={s.living} set={up("living")} min={800} max={6000} step={50} hint="Food, transport, phone, fun. Not housing." />
            <Field label="Student loans" value={s.student} set={up("student")} min={0} max={2500} step={25} />
            <Field label="Other debts (car, cards)" value={s.other} set={up("other")} min={0} max={2500} step={25} />
          </fieldset>
          <fieldset><legend>Your savings</legend>
            <Field label="Cash saved today" value={s.cash} set={up("cash")} min={0} max={300000} step={1000} />
            <Field label="You save each month" value={s.saving} set={up("saving")} min={0} max={4000} step={50} />
            <Field label="Safety net to keep" value={s.reserveMonths} set={up("reserveMonths")} min={0} max={12} step={1} fmt={(x) => x + " months"} hint="Months of bills you'd like to be able to cover." />
          </fieldset>
          <fieldset><legend>The home</legend>
            <Field label="Price" value={s.price} set={up("price")} min={150000} max={900000} step={5000} />
            <Field label="Down payment" value={s.down} set={up("down")} min={3} max={30} step={1} fmt={(x) => `${x}% · ${m$((s.price * x) / 100)}`} />
            <Field label="Interest rate" value={s.rate} set={up("rate")} min={3} max={10} step={0.125} fmt={(x) => x.toFixed(2) + "%"} />
            <div className="nb-seg" role="radiogroup" aria-label="Loan length">
              {[15, 30].map((t) => <button key={t} type="button" role="radio" aria-checked={s.term === t} className={s.term === t ? "on" : ""} onClick={() => up("term")(t)}>{t} years</button>)}
            </div>
          </fieldset>
          <fieldset><legend>Plan for what's coming</legend>
            <div className="nb-plans">
              {Object.entries(PLANS).map(([k, p]) => (
                <button key={k} type="button" role="checkbox" aria-checked={s[k]} className={s[k] ? "on" : ""} onClick={() => up(k)(!s[k])}><b>{p.label}</b><small>{p.note}</small></button>
              ))}
            </div>
          </fieldset>
          <details className="nb-assume"><summary>Assumptions you can change</summary>
            <Field label="Property tax, per year" value={s.taxPct} set={up("taxPct")} min={0.3} max={2.5} step={0.05} fmt={(x) => x.toFixed(2) + "%"} hint="Share of the price." />
            <Field label="Insurance, per year" value={s.insPct} set={up("insPct")} min={0.1} max={1} step={0.05} fmt={(x) => x.toFixed(2) + "%"} />
            <Field label="Repairs and upkeep, per year" value={s.maintPct} set={up("maintPct")} min={0} max={3} step={0.1} fmt={(x) => x.toFixed(1) + "%"} />
            <Field label="Mortgage insurance (under 20% down)" value={s.pmiPct} set={up("pmiPct")} min={0} max={1.5} step={0.05} fmt={(x) => x.toFixed(2) + "%"} />
            <Field label="Closing costs" value={s.closingPct} set={up("closingPct")} min={1} max={6} step={0.5} fmt={(x) => x.toFixed(1) + "%"} />
            <Field label="HOA fees, per month" value={s.hoa} set={up("hoa")} min={0} max={800} step={25} />
            <Field label="Utilities, per month" value={s.utilities} set={up("utilities")} min={0} max={600} step={25} />
          </details>
        </div>

        <div className="nb-results" aria-live="polite">
          <div className={`nb-verdict ${vd}`}>
            <Pill s={vd} />
            <h3>{vd === "ok" ? `${m$(s.price)} fits your numbers.` : vd === "tight" ? `${m$(s.price)} is a stretch for your numbers.` : `${m$(s.price)} is more than your numbers support.`}</h3>
            <p>{reason}</p>
            <p className="nb-range">At your numbers, <b>{m$(comfy)}</b> is comfortable and <b>{m$(stretch)}</b> is about the most a lender might allow.</p>
          </div>

          <div className="nb-card">
            <h4>1. What it costs each month</h4>
            <div className="nb-total">{m$(c.ownership)}<small> a month to own</small></div>
            <Line a="Loan payment (principal and interest)" b={m$(c.pi)} />
            <Line a="Property tax" b={m$(c.tax)} />
            <Line a="Insurance" b={m$(c.ins)} />
            {c.pmi > 0 ? <Line a="Mortgage insurance (under 20% down)" b={m$(c.pmi)} /> : null}
            {s.hoa > 0 ? <Line a="HOA" b={m$(s.hoa)} /> : null}
            <Line a="Repairs and upkeep" b={m$(c.maint)} />
            <Line a="Utilities" b={m$(s.utilities)} />
            <Math2>
              <Line a={`Loan = ${m$(s.price)} − ${m$(c.down)} down`} b={m$(c.loan)} />
              <Line a={`Payment = loan × r ÷ (1 − (1 + r)^−n), r = ${s.rate}% ÷ 12, n = ${s.term * 12}`} b={m$(c.pi)} />
              <Line a={`Tax ${s.taxPct}% and insurance ${s.insPct}% of the price, ÷ 12`} b={m$(c.tax + c.ins)} />
              <Line a={`Upkeep ${s.maintPct}% of the price ÷ 12`} b={m$(c.maint)} />
              <Line a="Total" b={m$(c.ownership)} bold />
            </Math2>
          </div>

          <div className="nb-card">
            <h4>2. Debt-to-income</h4>
            <div className="nb-dti">
              <div><span>Housing</span><b>{pct(c.front)}</b><small>of income · aim under 28%</small></div>
              <div><span>Housing + debts</span><b>{pct(c.back)}</b><small>of income · aim under 36%</small></div>
            </div>
            <div className="nb-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (c.back / 0.5) * 100)}%` }} className={vd} /><u style={{ left: "72%" }} /><u style={{ left: "86%" }} /></div>
            <p className="nb-meterlabel"><span>0%</span><span>36% comfortable</span><span>43% most lenders stop</span></p>
            <Math2>
              <Line a={`Monthly income before tax = ${m$(s.income)} ÷ 12`} b={m$(c.gross)} />
              <Line a={`Housing for a lender = loan payment + tax + insurance${c.pmi > 0 ? " + mortgage insurance" : ""}${s.hoa > 0 ? " + HOA" : ""}`} b={m$(c.housing)} />
              <Line a={`Debts = student ${m$(s.student)} + other ${m$(s.other)}${s.car ? " + new car $450" : ""}`} b={m$(c.debts)} />
              <Line a={`Housing ÷ income = ${m$(c.housing)} ÷ ${m$(c.gross)}`} b={pct(c.front)} />
              <Line a={`(Housing + debts) ÷ income = ${m$(c.housing + c.debts)} ÷ ${m$(c.gross)}`} b={pct(c.back)} bold />
            </Math2>
          </div>

          <div className="nb-card">
            <h4>3. Cash you need</h4>
            <div className="nb-total">{m$(c.need)}<small> in all</small></div>
            <Line a={`Down payment (${s.down}%)`} b={m$(c.down)} />
            <Line a={`Closing costs (${s.closingPct}%)`} b={m$(c.closing)} />
            <Line a={`Safety net (${s.reserveMonths} months of bills)`} b={m$(c.reserve)} />
            {c.once > 0 ? <Line a="Big repair you're planning for" b={m$(c.once)} /> : null}
            <Line a="You have" b={m$(s.cash)} bold />
            <p className={`nb-gap ${c.gap > 0 ? "short" : "ok"}`}>{c.gap > 0 ? `${m$(c.gap)} short. ${Number.isFinite(c.monthsToClose) ? `At ${m$(s.saving)} a month, that's about ${c.monthsToClose} months (${(c.monthsToClose / 12).toFixed(1)} years).` : "Add some monthly saving to close the gap."}` : `You have ${m$(-c.gap)} more than you need.`}</p>
            <Math2>
              <Line a={`Down payment = ${m$(s.price)} × ${s.down}%`} b={m$(c.down)} />
              <Line a={`Closing costs = ${m$(s.price)} × ${s.closingPct}%`} b={m$(c.closing)} />
              <Line a={`Safety net = ${s.reserveMonths} × monthly bills (${m$(c.essentials)})`} b={m$(c.reserve)} />
              <Line a="Cash needed" b={m$(c.need)} bold />
            </Math2>
          </div>

          <div className="nb-card">
            <h4>4. What it would take</h4>
            <ul className="nb-take">
              <li>An income of about <b>{m$(c.incomeNeeded)}</b> a year to buy this home comfortably. You have {m$(s.income)}.</li>
              <li>Or a home up to <b>{m$(comfy)}</b> at today's income.</li>
              {c.cutDebt > 0 ? <li>Or cut monthly debts by about <b>{m$(c.cutDebt)}</b>.</li> : null}
            </ul>
            <Math2>
              <Line a={`Income needed = (housing + debts) ÷ 36% × 12 = (${m$(c.housing)} + ${m$(c.debts)}) ÷ 0.36 × 12`} b={m$((c.housing + c.debts) / 0.36 * 12)} />
              <Line a={`Housing alone ÷ 28% × 12 = ${m$(c.housing)} ÷ 0.28 × 12`} b={m$((c.housing / 0.28) * 12)} />
              <Line a="The higher of the two" b={m$(c.incomeNeeded)} bold />
            </Math2>
          </div>

          <div className="nb-card">
            <h4>5. What if…</h4>
            <ul className="nb-what">
              {rows.map((r) => <li key={r.key}><span><b>{r.label}</b><small>{r.result}</small></span><Pill s={r.status} /></li>)}
            </ul>
            <p className="nb-note">Monthly room after everything, today: <b className={c.breathing < 0 ? "neg" : ""}>{m$(c.breathing)}</b> <small>(take-home {m$(c.takeHome)} − bills {m$(c.essentials)} − saving {m$(s.saving)})</small></p>
          </div>
        </div>
      </div>
      <p className="nb-fine">Simplified, hypothetical estimates for a design concept. Real approvals depend on credit, loan type, reserves and more. Not financial advice.</p>
    </section>
  );
}
