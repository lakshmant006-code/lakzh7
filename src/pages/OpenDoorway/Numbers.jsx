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

  const funded = Math.max(0, Math.min(1, s.cash / (c.need || 1)));
  const room = c.breathing;
  return (
    <section className="nb bento" id="numbers" aria-label="Your numbers">
      <div className="bn-frame">
        <div className="bn-grid" aria-live="polite">
          {/* the verdict, on a blue tile with a glowing sphere */}
          <div className={`bn-tile bn-hero ${vd}`}>
            <svg className="bn-orb" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs><radialGradient id="bnSphere" cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#fff" /><stop offset=".45" stopColor="#cfe0ff" /><stop offset="1" stopColor="#6f9bff" /></radialGradient><radialGradient id="bnGlow"><stop offset="0" stopColor="#fff" stopOpacity=".7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
              <rect width="600" height="300" fill="#2a56e0" />
              {[300, 250, 205, 165, 130, 100, 74, 52].map((r, i) => <ellipse key={r} cx="300" cy="215" rx={r * 1.9} ry={r * .62} fill={["#1536b8", "#3a6cf0", "#7ea6ff", "#1f45cf", "#5f8cf8", "#a9c4ff", "#3a6cf0", "#d6e3ff"][i]} />)}
              <circle cx="300" cy="110" r="95" fill="url(#bnGlow)" /><circle cx="300" cy="108" r="46" fill="url(#bnSphere)" />
            </svg>
            <span className="bn-pill light"><b aria-hidden="true">✱</b> Your verdict</span>
            <h3>{vd === "ok" ? `${m$(s.price)} fits your numbers.` : vd === "tight" ? `${m$(s.price)} is a stretch for your numbers.` : `${m$(s.price)} is more than your numbers support.`}</h3>
            <p className="bn-range">Comfortable up to <b>{m$(comfy)}</b> · about the most a lender might allow <b>{m$(stretch)}</b></p>
          </div>

          <div className="bn-tile bn-title">
            <p className="bn-kicker">OpenBook · {vd === "ok" ? "Comfortable" : vd === "tight" ? "A stretch" : "Too much"}</p>
            <h2>Your numbers</h2>
            <p className="bn-sub">Change anything. Every figure can show its math.</p>
            <p className="bn-why">{reason}</p>
          </div>

          <div className="bn-tile bn-inputs">
            <h3 className="bn-h">Change your numbers</h3>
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
          </div>

          {/* 2. debt-to-income: the blue stat tile */}
          <div className="bn-tile bn-blue">
            <span className="bn-pill">Debt-to-income</span>
            <div className="bn-stat"><span>Housing + debts<br />of your income</span><b>{pct(c.back)}</b></div>
            <div className="bn-meter" aria-hidden="true"><i style={{ width: `${Math.min(100, (c.back / 0.5) * 100)}%` }} /><u style={{ left: "72%" }} /><u style={{ left: "86%" }} /></div>
            <p className="bn-small">Housing alone: <b>{pct(c.front)}</b>. Aim under 28% and 36%; most lenders stop near 43%.</p>
            <Math2>
              <Line a={`Monthly income before tax = ${m$(s.income)} ÷ 12`} b={m$(c.gross)} />
              <Line a={`Housing for a lender = loan payment + tax + insurance${c.pmi > 0 ? " + mortgage insurance" : ""}${s.hoa > 0 ? " + HOA" : ""}`} b={m$(c.housing)} />
              <Line a={`Debts = student ${m$(s.student)} + other ${m$(s.other)}${s.car ? " + new car $450" : ""}`} b={m$(c.debts)} />
              <Line a={`Housing ÷ income = ${m$(c.housing)} ÷ ${m$(c.gross)}`} b={pct(c.front)} />
              <Line a={`(Housing + debts) ÷ income = ${m$(c.housing + c.debts)} ÷ ${m$(c.gross)}`} b={pct(c.back)} bold />
            </Math2>
          </div>

          {/* 3. cash: the yellow stat tile */}
          <div className="bn-tile bn-yellow">
            <span className="bn-pill dark">Cash you need</span>
            <div className="bn-stat"><span>{c.gap > 0 ? "You have this much of it" : "You have more than enough"}</span><b>{Math.round(funded * 100)}%</b></div>
            <div className="bn-meter dark" aria-hidden="true"><i style={{ width: `${funded * 100}%` }} /></div>
            <p className="bn-small"><b>{m$(c.need)}</b> in all. {c.gap > 0 ? `${m$(c.gap)} short${Number.isFinite(c.monthsToClose) ? `, about ${c.monthsToClose} months of saving ${m$(s.saving)}.` : "."}` : `${m$(-c.gap)} to spare.`}</p>
            <ul className="bn-lines"><li><span>Down payment ({s.down}%)</span><b>{m$(c.down)}</b></li><li><span>Closing costs ({s.closingPct}%)</span><b>{m$(c.closing)}</b></li><li><span>Safety net ({s.reserveMonths} months)</span><b>{m$(c.reserve)}</b></li>{c.once > 0 ? <li><span>Big repair</span><b>{m$(c.once)}</b></li> : null}<li className="t"><span>You have</span><b>{m$(s.cash)}</b></li></ul>
            <Math2>
              <Line a={`Down payment = ${m$(s.price)} × ${s.down}%`} b={m$(c.down)} />
              <Line a={`Closing costs = ${m$(s.price)} × ${s.closingPct}%`} b={m$(c.closing)} />
              <Line a={`Safety net = ${s.reserveMonths} × monthly bills (${m$(c.essentials)})`} b={m$(c.reserve)} />
              <Line a="Cash needed" b={m$(c.need)} bold />
            </Math2>
          </div>

          {/* 1. monthly cost: a white tile */}
          <div className="bn-tile bn-cost">
            <span className="bn-pill dark">Every month</span>
            <h3 className="bn-big">{m$(c.ownership)}<small> a month to own</small></h3>
            <div className="bn-stack" aria-hidden="true">
              {[[c.pi, "#000"], [c.tax, "#555"], [c.ins, "#8a8a8a"], [c.pmi, "#b5b5b5"], [s.hoa, "#d0d0d0"], [c.maint, "#1d6af5"], [s.utilities, "#f0eb34"]].map(([v, col], i) => <i key={i} style={{ flex: Math.max(0, v), background: col }} />)}
            </div>
            <ul className="bn-lines light">
              <li><span>Loan payment</span><b>{m$(c.pi)}</b></li><li><span>Property tax</span><b>{m$(c.tax)}</b></li><li><span>Insurance</span><b>{m$(c.ins)}</b></li>
              {c.pmi > 0 ? <li><span>Mortgage insurance</span><b>{m$(c.pmi)}</b></li> : null}{s.hoa > 0 ? <li><span>HOA</span><b>{m$(s.hoa)}</b></li> : null}
              <li><span>Repairs and upkeep</span><b>{m$(c.maint)}</b></li><li><span>Utilities</span><b>{m$(s.utilities)}</b></li>
            </ul>
            <Math2>
              <Line a={`Loan = ${m$(s.price)} − ${m$(c.down)} down`} b={m$(c.loan)} />
              <Line a={`Payment = loan × r ÷ (1 − (1 + r)^−n), r = ${s.rate}% ÷ 12, n = ${s.term * 12}`} b={m$(c.pi)} />
              <Line a={`Tax ${s.taxPct}% and insurance ${s.insPct}% of the price, ÷ 12`} b={m$(c.tax + c.ins)} />
              <Line a={`Upkeep ${s.maintPct}% of the price ÷ 12`} b={m$(c.maint)} />
              <Line a="Total" b={m$(c.ownership)} bold />
            </Math2>
          </div>

          {/* 4. what it would take: a black tile with a white outline */}
          <div className="bn-tile bn-take">
            <span className="bn-pill">What it would take</span>
            <ul className="bn-takelist">
              <li>An income of about <b>{m$(c.incomeNeeded)}</b> a year to buy this comfortably. You have {m$(s.income)}.</li>
              <li>Or a home up to <b>{m$(comfy)}</b> at today's income.</li>
              {c.cutDebt > 0 ? <li>Or cut monthly debts by about <b>{m$(c.cutDebt)}</b>.</li> : null}
            </ul>
            <Math2>
              <Line a={`Income needed = (housing + debts) ÷ 36% × 12 = (${m$(c.housing)} + ${m$(c.debts)}) ÷ 0.36 × 12`} b={m$((c.housing + c.debts) / 0.36 * 12)} />
              <Line a={`Housing alone ÷ 28% × 12 = ${m$(c.housing)} ÷ 0.28 × 12`} b={m$((c.housing / 0.28) * 12)} />
              <Line a="The higher of the two" b={m$(c.incomeNeeded)} bold />
            </Math2>
          </div>

          {/* 5. what if */}
          <div className="bn-tile bn-what">
            <span className="bn-pill dark">What if…</span>
            <ul className="nb-what">
              {rows.map((r) => <li key={r.key}><span><b>{r.label}</b><small>{r.result}</small></span><Pill s={r.status} /></li>)}
            </ul>
            <p className="nb-note">Room left each month: <b className={room < 0 ? "neg" : ""}>{m$(room)}</b> <small>(take-home {m$(c.takeHome)} − bills {m$(c.essentials)} − saving {m$(s.saving)})</small></p>
          </div>
        </div>
      </div>
      <p className="nb-fine">Simplified, hypothetical estimates for a design concept. Real approvals depend on credit, loan type, reserves and more. Not financial advice.</p>
    </section>
  );
}
