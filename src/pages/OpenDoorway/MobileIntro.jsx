import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DEFAULTS, calc, m$, pct } from "./homeMath";
import "./MobileIntro.css";

/* The phone intro: three slides that change by themselves, each with its own gradient and its own small animation (the way a good
   app onboarding does it). Cards slide in and swap, numbers count up and a ring fills, questions pop around a centre point.
   Swipe or tap the dots to move. It stops advancing when you touch it, and with reduced motion it doesn't move on its own. */
const SLIDES = [
  { tone: "blue", title: "On your side, before you sign.", text: "An advocate that helps you understand a home's cost before you commit." },
  { tone: "purple", title: "Know what your numbers need.", text: "Your monthly cost, your debt-to-income and the cash you need, shown with the math." },
  { tone: "green", title: "Learn it by discovering.", text: "Short modules that ask first, then show you the answer from your own numbers." },
];
const TIME = 5600;

function useCount(to, run, ms = 1200) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) { setV(0); return undefined; }
    let raf, t0 = null;
    const step = (t) => { if (t0 === null) t0 = t; const k = Math.min(1, (t - t0) / ms); setV(to * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [to, run, ms]);
  return v;
}

/* 1. cards that arrive and swap, like a calendar filling up */
function Cards({ on }) {
  const [i, setI] = useState(0);
  useEffect(() => { if (!on) { setI(0); return undefined; } const id = setInterval(() => setI((v) => (v + 1) % 3), 1500); return () => clearInterval(id); }, [on]);
  const cards = [["Your budget", "$2,300 a month", "You set it"], ["This home", "$2,850 a month", "$550 over"], ["Five years", "$33,000 more", "$550 × 60 months"]];
  return (
    <div className="mi-cards" aria-hidden="true">
      {cards.map(([a, b, c], k) => <div key={a} className={`mi-card${k === i ? " on" : k === (i + 2) % 3 ? " out" : ""}`}><span>{a}</span><b>{b}</b><small>{c}</small></div>)}
    </div>
  );
}
/* 2. numbers that count up and a ring that fills */
function Numbers({ on }) {
  const c = calc(DEFAULTS), cost = useCount(c.ownership, on), dti = useCount(c.back * 100, on), cash = useCount(c.need, on);
  const R = 26, L = 2 * Math.PI * R;
  return (
    <div className="mi-nums" aria-hidden="true">
      <div className="mi-tile wide"><span>Monthly cost to own</span><b>{m$(cost)}</b></div>
      <div className="mi-tile"><span>Debt-to-income</span><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r={R} className="bg" /><circle cx="32" cy="32" r={R} className="fg" strokeDasharray={L} strokeDashoffset={L * (1 - Math.min(1, dti / 100 / 0.5))} /></svg><b className="dtival">{dti.toFixed(1)}%</b></div>
      <div className="mi-tile"><span>Cash you need</span><b>{m$(cash)}</b><i className="bar"><u style={{ width: `${on ? 72 : 0}%` }} /></i></div>
    </div>
  );
}
/* 3. a centre point with questions popping up around it */
function Orb({ on }) {
  const qs = [["What's APR?", "26%", "14%"], ["Why 36%?", "70%", "8%"], ["What if rates rise?", "30%", "62%"], ["Can I afford it?", "72%", "76%"], ["What am I missing?", "44%", "92%"]];
  return (
    <div className={`mi-orb${on ? " on" : ""}`} aria-hidden="true">
      <i className="ring r1" /><i className="ring r2" /><b className="core">O</b>
      {qs.map(([q, x, y], k) => <span key={q} className="q" style={{ left: x, top: y, animationDelay: `${0.25 + k * 0.28}s` }}>{q}</span>)}
    </div>
  );
}

export default function MobileIntro() {
  const [n, setN] = useState(0), [still, setStill] = useState(false);
  const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const drag = useRef(null);
  useEffect(() => { if (still || reduced) return undefined; const id = setTimeout(() => setN((v) => (v + 1) % SLIDES.length), TIME); return () => clearTimeout(id); }, [n, still, reduced]);
  const go = (k) => { setN((k + SLIDES.length) % SLIDES.length); setStill(true); };
  const down = (e) => { drag.current = e.clientX; setStill(true); };
  const up = (e) => { if (drag.current == null) return; const d = e.clientX - drag.current; drag.current = null; if (Math.abs(d) > 40) go(n + (d < 0 ? 1 : -1)); };
  return (
    <section className="mi" aria-roledescription="carousel" aria-label="OpenBook in three ideas" onPointerDown={down} onPointerUp={up} onPointerCancel={() => (drag.current = null)}>
      {SLIDES.map((s, k) => <i key={s.tone} className={`mi-bg ${s.tone}${k === n ? " on" : ""}`} aria-hidden="true" />)}
      <p className="mi-brand">Open<b>Book</b> <em>by Opendoor</em></p>
      <div className="mi-stage">
        <div className={`mi-slide${n === 0 ? " on" : ""}`}><Cards on={n === 0} /></div>
        <div className={`mi-slide${n === 1 ? " on" : ""}`}><Numbers on={n === 1} /></div>
        <div className={`mi-slide${n === 2 ? " on" : ""}`}><Orb on={n === 2} /></div>
      </div>
      <div className="mi-copy" aria-live="polite">
        {SLIDES.map((s, k) => <div key={s.title} className={`mi-text${k === n ? " on" : ""}`} aria-hidden={k !== n}><h1>{s.title}</h1><p>{s.text}</p></div>)}
      </div>
      <div className="mi-dots" role="tablist" aria-label="Slides">{SLIDES.map((s, k) => <button key={s.tone} type="button" role="tab" aria-selected={k === n} aria-label={`Slide ${k + 1}: ${s.title}`} className={k === n ? "on" : ""} onClick={() => go(k)} />)}</div>
      <Link className="mi-cta" to="/open-doorway/learn">Get started <span aria-hidden="true">→</span></Link>
      <a className="mi-skip" href="#try">Skip</a>
    </section>
  );
}
