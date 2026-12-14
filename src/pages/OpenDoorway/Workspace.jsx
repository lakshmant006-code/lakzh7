import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MODULES, REWARD_POINTS } from "./modules";
import { loadNumbers, saveNumbers, loadProgress } from "./learnStore";
import { DEFAULTS, LIMITS, calc, verdict, maxPrice, stress, m$, pct } from "./homeMath";
import Slider from "./Slider";
import "./Workspace.css";

/* OpenBook workspace (/open-doorway/app): everything on one page. Left: where to go (budget, reading, reward).
   Middle: the seven modules. Right: the budget tool, using the same numbers the modules use. All blue, one tone. */
const ICON = { finances: "flow", borrowing: "layers", cost: "dimension", tradeoffs: "scale", eligibility: "value", uncertainty: "volume", decide: "deploy" };
const ico = (n, s = 28) => <img src={`/open-doorway/icons/${n}.svg`} alt="" width={s} height={s} />;
const NAV = [["budget", "Budget", "performance"], ["reading", "Reading", "layers"], ["reward", "Reward", "value"]];
const READS = [
  ["What is debt-to-income?", "Your monthly debts, plus the new housing cost, divided by your income before tax. Lenders like it under 36%, and rarely accept more than 43%."],
  ["Why take-home beats gross", "A lender sizes your loan on income before tax. Your life runs on what is left after it. Plan with take-home."],
  ["The cash nobody mentions", "Besides the down payment there are closing costs, a safety net of several months of bills, and the first repair."],
  ["Fixed or adjustable?", "A fixed rate never moves. An adjustable one starts lower and can rise. Ask what your payment would be if it rose by two points."],
  ["Questions to ask a lender", "What is the total interest over the loan? What happens to my payment if rates move? Are there fees for paying early?"],
];

function Ring({ v, label }) {
  const p = Math.max(0, Math.min(1, v)), R = 15.5, C = 2 * Math.PI * R;
  return <svg className="wsr" viewBox="0 0 40 40" role="img" aria-label={`${label} ${Math.round(p * 100)}%`}><circle cx="20" cy="20" r={R} /><circle className="f" cx="20" cy="20" r={R} strokeDasharray={`${p * C} ${C}`} transform="rotate(-90 20 20)" /><text x="20" y="23.5">{Math.round(p * 100)}%</text></svg>;
}
const Row = ({ icon, title, sub, ring, label }) => (
  <div className="ws-row"><span className="ws-chip">{ico(icon, 30)}</span><div><b>{title}</b><small>{sub}</small></div><Ring v={ring} label={label} /></div>
);
const Field = ({ label, value, set, min, max, step, fmt = m$ }) => (
  <label className="ws-field"><span>{label}</span><Slider theme="light" label={label} value={value} set={set} min={min} max={max} step={step} fmt={fmt} /></label>
);

export default function Workspace() {
  const [tab, setTab] = useState("budget");
  const [s, setS] = useState(() => loadNumbers(DEFAULTS));
  const [open, setOpen] = useState(0);
  const p = useMemo(loadProgress, []);
  useEffect(() => { saveNumbers(s); }, [s]);
  const up = (k) => (v) => setS((o) => ({ ...o, [k]: v }));
  const c = useMemo(() => calc(s), [s]);
  const vd = verdict(c);
  const comfy = useMemo(() => maxPrice(s, LIMITS.front, LIMITS.back), [s]);
  const rows = useMemo(() => stress(s), [s]);
  const done = MODULES.filter((m) => p.done[m.id]).length;
  const label = { ok: "Comfortable", tight: "A stretch", short: "Too much" }[vd];
  const bar = { ok: 100, tight: 66, short: 33 };

  return (
    <div className="ws">
      <div className="ws-card">
        <aside className="ws-side">
          <Link to="/open-doorway" className="ws-logo"><i /> OpenBook</Link>
          <nav aria-label="Workspace">
            {NAV.map(([id, name, ic]) => <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => setTab(id)} aria-pressed={tab === id}>{ico(ic, 22)}<span>{name}</span></button>)}
          </nav>
          <div className="ws-up"><p>Want a second opinion? Talk to a real person, no sales pitch.</p><Link to="/open-doorway/learn">10-minute call <b>→</b></Link></div>
        </aside>

        <main className="ws-mid">
          <header><div><h1>Your modules</h1><p>{done} of {MODULES.length} done</p></div><Link className="ws-plus" to="/open-doorway/learn" aria-label="All modules, full view">+</Link></header>
          <div className="ws-meter" role="progressbar" aria-valuemin={0} aria-valuemax={MODULES.length} aria-valuenow={done}><i style={{ width: `${(done / MODULES.length) * 100}%` }} /></div>
          <ul className="ws-mods">
            {MODULES.map((m, i) => {
              const st = p.done[m.id] ? "Review" : p.seed[m.id] != null ? "Continue" : "Start";
              return (
                <li key={m.id}>
                  <Link to={`/open-doorway/learn/${m.id}`} className={`ws-mod t${i % 4}`}>
                    <span className="ws-mi">{ico(ICON[m.id], 44)}</span>
                    <span className="ws-mt"><b>{m.title}</b><small>{m.blurb}</small><i className="ws-bar"><u style={{ width: p.done[m.id] ? "100%" : p.seed[m.id] != null ? "45%" : "6%" }} /></i></span>
                    <span className="ws-mn"><b>{m.min}</b><small>min</small></span>
                    <span className="ws-go">{st} <b>→</b></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </main>

        <section className="ws-right" aria-live="polite">
          {tab === "budget" && (<>
            <header className="ws-rh"><div><small>Your budget</small><h2>{label}</h2></div><span className={`ws-badge ${vd}`}>{pct(c.back)} debt-to-income</span></header>
            <h3>My numbers</h3>
            <Row icon="flow" title="Housing share" sub={`${m$(c.housing)} a month of ${m$(c.gross)}`} ring={c.front / LIMITS.frontMax} label="Housing share of the limit" />
            <Row icon="scale" title="Debt-to-income" sub={`Lenders like under ${pct(LIMITS.back)}`} ring={c.back / LIMITS.backMax} label="Debt-to-income of the limit" />
            <Row icon="volume" title="Cash saved" sub={`${m$(s.cash)} of ${m$(c.need)} needed`} ring={s.cash / (c.need || 1)} label="Cash saved" />
            <h3>Change it</h3>
            <div className="ws-fields">
              <Field label="Income a year" value={s.income} set={up("income")} min={30000} max={300000} step={1000} />
              <Field label="Home price" value={s.price} set={up("price")} min={100000} max={1000000} step={5000} />
              <Field label="Cash saved" value={s.cash} set={up("cash")} min={0} max={300000} step={1000} />
              <Field label="Saved each month" value={s.saving} set={up("saving")} min={0} max={4000} step={50} />
              <Field label="Student loans a month" value={s.student} set={up("student")} min={0} max={2000} step={10} />
            </div>
            <h3>Planning</h3>
            <p className="ws-sub">You could comfortably look up to <b>{m$(comfy)}</b>. Monthly cost to own at your price: <b>{m$(c.ownership)}</b>.</p>
            <ul className="ws-plan">
              {rows.map((r) => <li key={r.key}><span>{r.label}</span><i className={`ws-gb ${r.status}`}><u style={{ width: `${bar[r.status]}%` }} /></i><small>{r.result}</small></li>)}
            </ul>
            <p className="ws-fine">Hypothetical estimates, not financial advice.</p>
          </>)}

          {tab === "reading" && (<>
            <header className="ws-rh"><div><small>Reading list</small><h2>Five short reads</h2></div></header>
            <ul className="ws-read">
              {READS.map(([t, b], i) => <li key={t} className={open === i ? "on" : ""}><button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}><span className="ws-chip">{ico(["flow", "value", "dimension", "scale", "deploy"][i], 26)}</span><b>{t}</b><i>{open === i ? "−" : "+"}</i></button>{open === i ? <p>{b}</p> : null}</li>)}
            </ul>
          </>)}

          {tab === "reward" && (<>
            <header className="ws-rh"><div><small>Your reward</small><h2>{REWARD_POINTS} point off your rate</h2></div></header>
            <ul className="ws-gate">
              <li className={done === MODULES.length ? "ok" : ""}><span>1</span><div><b>Finish the seven modules</b><small>{done} of {MODULES.length}</small></div></li>
              <li className={p.retention ? "ok" : ""}><span>2</span><div><b>Pass a short check, a day later</b><small>Opens after the modules</small></div></li>
              <li className={p.call ? "ok" : ""}><span>3</span><div><b>A 10-minute call with a person</b><small>A real advisor, no sales pitch</small></div></li>
            </ul>
            <p className="ws-fine">An illustrative reward for this concept.</p>
          </>)}
        </section>
      </div>
    </div>
  );
}
