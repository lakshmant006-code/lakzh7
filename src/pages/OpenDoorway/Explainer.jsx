import React, { useEffect, useRef, useState } from "react";

/* A short explainer "video": scenes that animate on their own, with captions and optional read-aloud.
   Each scene: { head, say, big: { label, value }, parts: [{ l, v, c }], marker: { at, label }, note }.
   Play, pause, replay or jump to any scene. It is drawn in the page, so the numbers are the learner's own. */
const SCENE_MS = 7000;
const money = (n) => "$" + Math.round(Math.abs(n)).toLocaleString("en-US");

function Count({ value, fmt }) {
  const [v, setV] = useState(0);
  useEffect(() => { let raf, t0; const run = (t) => { t0 = t0 ?? t; const p = Math.min(1, (t - t0) / 1100); setV(value * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(run); }; raf = requestAnimationFrame(run); return () => cancelAnimationFrame(raf); }, [value]);
  return <>{fmt(v)}</>;
}

export default function Explainer({ scenes, onEnd }) {
  const [i, setI] = useState(0), [playing, setPlaying] = useState(true), [voice, setVoice] = useState(false), [ended, setEnded] = useState(false);
  const sc = scenes[i], total = sc.parts ? sc.parts.reduce((a, p) => a + Math.max(0, p.v), 0) || 1 : 1;
  const endRef = useRef(onEnd); endRef.current = onEnd;

  useEffect(() => {
    if (!playing) return undefined;
    const id = setTimeout(() => { if (i + 1 < scenes.length) setI(i + 1); else { setPlaying(false); setEnded(true); endRef.current && endRef.current(); } }, SCENE_MS);
    return () => clearTimeout(id);
  }, [i, playing, scenes.length]);

  useEffect(() => {
    if (!voice || !playing || typeof window === "undefined" || !window.speechSynthesis) return undefined;
    window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(sc.say); u.rate = 0.95; window.speechSynthesis.speak(u);
    return () => window.speechSynthesis.cancel();
  }, [i, voice, playing, sc.say]);
  useEffect(() => () => { if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel(); }, []);

  const replay = () => { setI(0); setEnded(false); setPlaying(true); };
  return (
    <div className="ln-ex" aria-live="polite">
      <div className="ln-ex-stage" key={i}>
        <p className="ln-ex-head">{sc.head}</p>
        {sc.big ? <div className="ln-ex-big"><small>{sc.big.label}</small><b><Count value={sc.big.value} fmt={sc.big.fmt || money} /></b></div> : null}
        {sc.parts ? (
          <div className="ln-ex-wrap">
            <div className="ln-ex-bar" role="img" aria-label={sc.parts.map((p) => `${p.l} ${money(p.v)}`).join(", ")}>
              {sc.parts.map((p, k) => <i key={p.l} style={{ width: `${(Math.max(0, p.v) / total) * 100}%`, background: p.c || "#142bd7", animationDelay: `${k * 0.28}s` }} />)}
              {sc.marker ? <em style={{ left: `${sc.marker.at * 100}%` }}><span>{sc.marker.label}</span></em> : null}
            </div>
            <ul className="ln-ex-leg">{sc.parts.map((p, k) => <li key={p.l} style={{ animationDelay: `${0.3 + k * 0.28}s` }}><i style={{ background: p.c || "#142bd7" }} />{p.l}<b>{p.t || money(p.v)}</b></li>)}</ul>
          </div>
        ) : null}
        {sc.note ? <p className="ln-ex-note">{sc.note}</p> : null}
      </div>
      <p className="ln-ex-say">{sc.say}</p>
      <div className="ln-ex-ctl">
        <button type="button" onClick={() => (ended ? replay() : setPlaying((p) => !p))}>{ended ? "Replay" : playing ? "Pause" : "Play"}</button>
        <span className="ln-ex-dots" role="tablist" aria-label="Scenes">{scenes.map((s, k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`Scene ${k + 1}: ${s.head}`} className={k === i ? "on" : k < i ? "past" : ""} onClick={() => { setI(k); setEnded(false); }} />)}</span>
        {typeof window !== "undefined" && window.speechSynthesis ? <button type="button" className={voice ? "on" : ""} aria-pressed={voice} onClick={() => { setVoice((v) => !v); if (voice) window.speechSynthesis.cancel(); }}>{voice ? "Read aloud: on" : "Read aloud"}</button> : null}
      </div>
    </div>
  );
}
