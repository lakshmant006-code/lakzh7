import React, { useState } from "react";
import { ASSUMPTIONS, monthlyOwnership, breathingRoom, fiveYearCash, money } from "./lifeMath";

/* The three screens of the first prototype: 01 Your life, 02 Life Slider, 03 Your futures. */
const VALUES = [
  { text: "I want to provide stability for my family.", protect: "Family" },
  { text: "I want the freedom to change careers.", protect: "Career freedom" },
  { text: "I want to travel and experience more.", protect: "Travel" },
  { text: "I want to build long-term wealth.", protect: "Future security" },
  { text: "I don't want to constantly worry about money.", protect: "Future security" },
  { text: "I'm still figuring things out.", protect: "Family" },
];
const PROTECT = {
  "Career freedom": "Keep room to change direction without panic.",
  Travel: "Keep room for the trips you'd rather say yes to.",
  Family: "Create more room for family responsibilities.",
  "Future security": "Build a stronger safety net for what comes next.",
};
const STEPS = ["Your life", "Life Slider", "Your futures"];
const MIN = 250000, MAX = 600000, STEP = 5000;

const TIERS = [["small", "A cosy starter home"], ["mid", "A family home"], ["large", "A big home with room to grow"]];
const tierOf = (price) => (price < 330000 ? 0 : price < 480000 ? 1 : 2);
/* the photo follows the price: three homes that crossfade as you slide */
function Photo({ price, className = "" }) {
  const t = tierOf(price);
  return (
    <div className={`od-photo ${className}`} role="img" aria-label={TIERS[t][1]}>
      {TIERS.map(([name], i) => <img key={name} src={`/open-doorway/${name}.webp`} alt="" draggable="false" className={i === t ? "on" : ""} />)}
    </div>
  );
}

function Bar({ price }) {
  const own = monthlyOwnership(price), free = breathingRoom(price), total = ASSUMPTIONS.takeHome, over = free < 0;
  const seg = [["od-own", "Homeownership", own], ["od-life", "Everyday life and existing debt", ASSUMPTIONS.everyday], ["od-save", "Planned savings", ASSUMPTIONS.planned], ["od-free", "Financial flexibility", Math.max(0, free)]];
  const sum = Math.max(total, own + ASSUMPTIONS.everyday + ASSUMPTIONS.planned);
  return (
    <div className="od-alloc">
      <div className="od-bar" role="img" aria-label={`Monthly take-home of ${money(total)}: homeownership ${money(own)}, everyday life ${money(ASSUMPTIONS.everyday)}, planned savings ${money(ASSUMPTIONS.planned)}, flexibility ${money(Math.max(0, free))}`}>
        {seg.map(([cls, , v]) => <i key={cls} className={cls} style={{ width: `${(v / sum) * 100}%` }} />)}
      </div>
      <ul className="od-legend">
        {seg.map(([cls, label, v]) => <li key={cls}><i className={cls} /><span>{label}</span><b>{money(v)}</b></li>)}
      </ul>
      {over ? <p className="od-over" role="status">This price needs {money(-free)} a month more than is left after your usual costs.</p> : null}
    </div>
  );
}

export default function LifePrototype() {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState(null);
  const [price, setPrice] = useState(400000);
  const [protect, setProtect] = useState("Family");
  const [a, setA] = useState(350000), [b, setB] = useState(450000);
  const free = breathingRoom(price), cash = fiveYearCash(price);
  const pick = (i) => { setValue(i); setProtect(VALUES[i].protect); };
  const go = (s) => setStep(Math.max(0, Math.min(2, s)));
  const diff = fiveYearCash(a) - fiveYearCash(b);

  return (
    <section className="od-proto" aria-label="Interactive concept: Life beyond the door">
      <header className="od-proto-head">
        <span className="od-logo">Opendoor</span>
        <ol className="od-steps">
          {STEPS.map((s, i) => <li key={s}><button type="button" className={i === step ? "on" : ""} aria-current={i === step ? "step" : undefined} onClick={() => go(i)}><em>0{i + 1}</em> {s}</button></li>)}
        </ol>
      </header>

      {step === 0 && (
        <div className="od-screen">
          <div className="od-door"><img src="/open-doorway/door.webp" alt="" draggable="false" /></div>
          <p className="od-eyebrow">Onboarding / 01</p>
          <h3>A home is part of your life. Not all of it.</h3>
          <p className="od-sub">Before we explore what you can afford, we'd love to understand what matters to you.</p>
          <div className="od-choices" role="radiogroup" aria-label="What matters to you">
            {VALUES.map((v, i) => <button key={v.text} type="button" role="radio" aria-checked={value === i} className={value === i ? "on" : ""} onClick={() => pick(i)}>{v.text}</button>)}
          </div>
          <div className="od-actions"><button type="button" className="od-primary" onClick={() => go(1)}>{value === null ? "Skip for now" : "Continue"}</button></div>
        </div>
      )}

      {step === 1 && (
        <div className="od-screen">
          <p className="od-eyebrow">Life beyond the door</p>
          <h3>Explore your possibilities</h3>
          <div className="od-hero-photo">
            <Photo price={price} />
            <div className="od-price" aria-live="polite">{money(price)}<small>{TIERS[tierOf(price)][1]}</small></div>
          </div>
          <input className="od-range" type="range" min={MIN} max={MAX} step={STEP} value={price} onChange={(e) => setPrice(+e.target.value)} aria-label="Price of the home" aria-valuetext={money(price)} />
          <div className="od-range-ends"><span>{money(MIN)}</span><span>{money(MAX)}</span></div>
          <div className="od-stats" aria-live="polite">
            <div><span>Monthly ownership cost</span><b>{money(monthlyOwnership(price))}</b></div>
            <div className={free < 0 ? "bad" : ""}><span>Monthly breathing room</span><b>{money(free)}</b></div>
          </div>
          <h4>Your life, after buying</h4>
          <Bar price={price} />
          <h4>What would you like to protect?</h4>
          <div className="od-chips" role="radiogroup" aria-label="What would you like to protect">
            {Object.keys(PROTECT).map((p) => <button key={p} type="button" role="radio" aria-checked={protect === p} className={protect === p ? "on" : ""} onClick={() => setProtect(p)}>{p}</button>)}
          </div>
          <div className="od-priority" aria-live="polite">
            <span>Your priority / {protect}</span>
            <b>{money(cash)}</b>
            <p>{cash >= 0 ? `Potential unallocated cash over five years. ${PROTECT[protect]}` : "Cash you would be short over five years at this price."}</p>
          </div>
          <div className="od-actions"><button type="button" onClick={() => go(0)}>Back</button><button type="button" className="od-primary" onClick={() => { setA(Math.max(MIN, price - 50000)); setB(Math.min(MAX, price + 50000)); go(2); }}>Compare two futures</button></div>
        </div>
      )}

      {step === 2 && (
        <div className="od-screen">
          <p className="od-eyebrow">Your futures</p>
          <h3>Two possible versions of your life</h3>
          <div className="od-futures">
            {[["A", a, setA], ["B", b, setB]].map(([label, p, set]) => (
              <div key={label} className="od-future">
                <Photo price={p} className="od-photo-sm" />
                <span className="od-eyebrow">Future {label}</span>
                <b className="od-big">{money(p)}</b>
                <input className="od-range" type="range" min={MIN} max={MAX} step={STEP} value={p} onChange={(e) => set(+e.target.value)} aria-label={`Price for future ${label}`} aria-valuetext={money(p)} />
                <dl>
                  <div><dt>Estimated monthly ownership</dt><dd>{money(monthlyOwnership(p))}</dd></div>
                  <div><dt>Monthly breathing room</dt><dd className={breathingRoom(p) < 0 ? "bad" : ""}>{money(breathingRoom(p))}</dd></div>
                  <div><dt>Available cash over five years</dt><dd>{money(fiveYearCash(p))}</dd></div>
                </dl>
              </div>
            ))}
          </div>
          <div className="od-diff" aria-live="polite">
            <span>Difference in available cash over five years</span>
            <b>Approximately {money(Math.abs(diff))}</b>
            <p>Neither future is inherently better. One may offer more space, a better location or a shorter commute; the other offers more flexibility.</p>
          </div>
          <div className="od-actions"><button type="button" onClick={() => go(1)}>Back to the slider</button></div>
        </div>
      )}

      <p className="od-fine">Interactive concept. Assumes {money(ASSUMPTIONS.takeHome)} monthly take-home income, 20% down, 6.5% fixed interest for 30 years, estimated taxes, insurance and maintenance. Excludes closing costs, HOA fees, appreciation and investment returns. This compares available cash, not total wealth.</p>
    </section>
  );
}
