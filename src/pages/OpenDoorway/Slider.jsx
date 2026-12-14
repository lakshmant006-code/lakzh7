import React from "react";
import "./Slider.css";

/* OpenBook's slider: a thin track that fills as you go, a hollow ring for a thumb, and a small bubble above it that follows the thumb
   and shows the value, its digits rolling over as they change. It is a real range input underneath, so the keyboard and screen readers work. */
function Rolling({ text }) {
  return <span className="sl-roll">{[...text].map((ch, i) => <span key={`${i}-${ch}`} className="sl-ch">{ch === " " ? "\u00a0" : ch}</span>)}</span>;
}

export default function Slider({ value, set, min, max, step, fmt = String, label, theme = "light", bubble = true, disabled = false, className = "" }) {
  const p = max > min ? (value - min) / (max - min) : 0;
  return (
    <div className={`sl ${theme} ${bubble ? "" : "nobubble"} ${className}`} style={{ "--p": p }}>
      {bubble ? <div className="sl-bubble" aria-hidden="true"><Rolling text={fmt(value)} /></div> : null}
      <input className="sl-input" type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => set(+e.target.value)} aria-label={label} aria-valuetext={fmt(value)} />
    </div>
  );
}
