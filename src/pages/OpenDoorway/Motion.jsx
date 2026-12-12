import React, { useEffect, useState } from "react";
import "./Motion.css";

/* The OpenBook motion system: ten small line animations on OpenBook blue.
   Four for the dimensions of empathy, six for financial education. Each one says its idea in motion.
   They respect reduced-motion, and the pause button stops them all. */
const faint = "om-faint";
export const MOTIONS = {
  emotional: { title: "Emotional empathy", desc: "Recognizing uncertainty.", art: <><path className={faint} d="M20 70H180M100 10V130" /><circle className={faint} cx="100" cy="70" r="42" /><circle className="om-pulse" cx="100" cy="70" r="17" /><circle className="om-pulse om-delay" cx="100" cy="70" r="17" /><circle cx="100" cy="70" r="3" fill="white" /></> },
  cognitive: { title: "Cognitive empathy", desc: "Making complexity understandable.", art: <><path className={faint} d="M30 30H170M30 50H170M30 70H170M30 90H170M30 110H170M40 20V120M70 20V120M100 20V120M130 20V120M160 20V120" /><path className="om-draw" pathLength="1" d="M40 100L70 80L100 85L130 50L160 30" /></> },
  financial: { title: "Financial empathy", desc: "Balancing commitments and aspirations.", art: <><path d="M100 35V115M75 115H125" /><g className="om-balance"><path d="M40 55H160M40 55L20 95H60ZM160 55L140 95H180Z" /><rect x="31" y="77" width="18" height="18" /><rect x="151" y="77" width="18" height="18" /></g></> },
  situational: { title: "Situational empathy", desc: "Every life has a different context.", art: <><circle className="om-orbit" cx="80" cy="70" r="35" /><circle className="om-orbit2" cx="120" cy="70" r="35" /><circle className="om-fade" cx="100" cy="45" r="35" /><circle cx="100" cy="70" r="3" fill="white" /></> },
  cashflow: { title: "Cash flow", desc: "Where your money goes.", art: <><rect x="20" y="25" width="160" height="90" /><path className={faint} d="M20 55H180M20 85H180" /><g fill="#b9caff" fillOpacity=".2"><rect className="om-bar" x="25" y="33" width="145" height="14" /><rect className="om-bar" style={{ animationDelay: ".5s" }} x="25" y="63" width="100" height="14" /><rect className="om-bar" style={{ animationDelay: "1s" }} x="25" y="93" width="60" height="14" /></g></> },
  amortization: { title: "Amortization", desc: "Principal and interest over time.", art: <><path className={faint} d="M20 15V115H180M20 40H180M20 65H180M20 90H180" /><path className="om-draw" pathLength="1" d="M20 100C85 95 125 60 180 20" /><path className="om-draw" pathLength="1" d="M20 20C85 25 125 60 180 100" /></> },
  ownership: { title: "Ownership costs", desc: "Uncovering the layers of a home.", art: <><path className="om-roof" d="M45 52L100 18L155 52L100 80Z" /><path d="M45 52V85L100 115L155 85V52M100 80V115" /><path className="om-floor" strokeDasharray="3 3" d="M45 68L100 95L155 68L100 40Z" /></> },
  opportunity: { title: "Opportunity cost", desc: "One decision, multiple futures.", art: <><path className={faint} d="M20 70H65C95 70 105 30 135 30H180M65 70C95 70 105 110 135 110H180" /><path className="om-draw" pathLength="1" d="M20 70H65C95 70 105 30 135 30H180" /><path className="om-draw" pathLength="1" d="M65 70C95 70 105 110 135 110H180" /><circle cx="180" cy="30" r="5" /><circle cx="180" cy="110" r="5" /></> },
  adjustable: { title: "Adjustable rates", desc: "Exploring possible payment changes.", art: <><path className={faint} d="M20 20V115H180M80 15V120" /><path d="M20 80H80" /><path className="om-draw" pathLength="1" d="M80 80H105V60H130V35H180" /><path className="om-fade" strokeDasharray="3 3" d="M80 80H105V95H130V85H180" /></> },
  resilience: { title: "Financial resilience", desc: "Preparing for the unexpected.", art: <><path className={faint} d="M20 20V115H180" /><g fill="#b9caff" fillOpacity=".25"><rect className="om-reserve" x="40" y="45" width="28" height="70" /><rect className="om-reserve" style={{ animationDelay: "1s" }} x="86" y="25" width="28" height="90" /><rect className="om-reserve" x="132" y="65" width="28" height="50" /></g></> },
};
/* which motion belongs to which module */
export const MODULE_MOTION = { finances: "cashflow", borrowing: "amortization", cost: "ownership", tradeoffs: "opportunity", eligibility: "financial", uncertainty: "resilience", decide: "situational" };

export function Motion({ id, className = "" }) {
  const m = MOTIONS[id];
  return <svg className={`om-svg ${className}`} viewBox="0 0 200 140" role="img" aria-label={m.title}>{m.art}</svg>;
}

/* a blue tile with one motion, and optionally its name */
export function MotionTile({ id, label = false, className = "" }) {
  const m = MOTIONS[id];
  return <figure className={`om-tile ${className}`}><Motion id={id} />{label ? <figcaption><b>{m.title}</b><span>{m.desc}</span></figcaption> : null}</figure>;
}

/* Pause animations, remembered on this device */
const KEY = "ob:paused";
const get = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
export function usePausedMotion() {
  const [paused, setPaused] = useState(get);
  useEffect(() => { document.body.classList.toggle("om-paused", paused); return () => document.body.classList.remove("om-paused"); }, [paused]);
  const toggle = () => setPaused((p) => { const n = !p; try { localStorage.setItem(KEY, n ? "1" : "0"); } catch { /* ignore */ } return n; });
  return [paused, toggle];
}
