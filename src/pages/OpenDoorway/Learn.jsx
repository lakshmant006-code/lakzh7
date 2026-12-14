import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { DEFAULTS, m$ } from "./homeMath";
import { MODULES, makeCtx, retentionQs, rewardValue, REWARD_POINTS, WAIT_HOURS } from "./modules";
import { loadNumbers, loadProgress, saveProgress, resetProgress, hasOwnNumbers } from "./learnStore";
import "./OpenBook.css";
export const MODULE_ICON = { finances: "flow", borrowing: "layers", cost: "dimension", tradeoffs: "scale", eligibility: "value", uncertainty: "volume", decide: "deploy" };
import { Motion, MotionTile, MODULE_MOTION, MOTIONS, usePausedMotion } from "./Motion";
import Slider from "./Slider";
import Explainer from "./Explainer";
import "./Learn.css";

export const useProgress = () => {
  const [p, setP] = useState(loadProgress);
  // always start from what is saved, and save at once, so a page change straight after a click can't lose it
  const update = (fn) => { const cur = loadProgress(), n = fn({ ...cur, done: { ...cur.done }, seed: { ...cur.seed } }); saveProgress(n); setP(n); };
  return [p, update];
};
function PauseButton() {
  const [paused, toggle] = usePausedMotion();
  return <button type="button" className="ln-pause" aria-pressed={paused} onClick={toggle}>{paused ? "Resume animations" : "Pause animations"}</button>;
}
export const hoursLeft = (doneAt) => (doneAt ? Math.max(0, WAIT_HOURS - (Date.now() - doneAt) / 36e5) : WAIT_HOURS);

function Shell({ children, wide }) {
  usePausedMotion();
  useEffect(() => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap"; document.head.appendChild(l); return () => l.remove(); }, []);
  return <main className="ob-page ln-page"><div className={`ln-wrap${wide ? " wide" : ""}`}>{children}</div></main>;
}

/* ---------------------------------- one step ---------------------------------- */
function Dwell({ secs, children }) { // a short pause before Continue unlocks, so a step can't be skipped through
  const [t, setT] = useState(secs);
  useEffect(() => { if (t <= 0) return undefined; const id = setTimeout(() => setT((v) => v - 1), 1000); return () => clearTimeout(id); }, [t]);
  return children(t <= 0, t);
}

export function Step({ step, onDone, last }) {
  const [guess, setGuess] = useState(step.type === "guess" ? Math.round((step.min + step.max) / 2) : null);
  const [shown, setShown] = useState(false), [pick, setPick] = useState(null), [multi, setMulti] = useState([]), [touched, setTouched] = useState(false);
  const [frame, setFrame] = useState(0), [ans, setAns] = useState({});
  useEffect(() => { if (step.type !== "watch") return undefined; if (frame >= step.frames.length) return undefined; const id = setTimeout(() => setFrame((f) => f + 1), 3200); return () => clearTimeout(id); }, [frame, step]);
  const next = (ok) => <button type="button" className="ob-primary ln-next" disabled={!ok} onClick={onDone}>{last ? "Finish" : "Continue"}</button>;

  if (step.type === "video") {
    return (<div><h2 className="ln-q">{step.q}</h2><Explainer scenes={step.scenes} onEnd={() => setTouched(true)} />
      <p className="ln-hint">A short animated explainer. Press play, pause or jump to any scene. Continue unlocks when it finishes.</p>{next(touched)}</div>);
  }
  if (step.type === "guess") {
    const diff = shown ? Math.abs(guess - step.answer) : 0;
    return (<div><h2 className="ln-q">{step.q}</h2>
      <div className="ln-guess"><b>{step.fmt(guess)}</b><Slider bubble={false} label="Your guess" value={guess} set={setGuess} min={step.min} max={step.max} step={step.step} fmt={step.fmt} disabled={shown} /></div>
      {!shown ? <button type="button" className="ob-primary ln-next" onClick={() => setShown(true)}>Lock in my guess</button> : (
        <Dwell secs={3}>{(ok) => (<div className="ln-reveal" aria-live="polite"><p className="ln-ans">The answer: <b>{step.fmt(step.answer)}</b></p><p className="ln-why">You guessed {step.fmt(guess)}{diff === 0 ? ". Spot on." : "."} {step.why(step.answer)}</p>{next(ok)}</div>)}</Dwell>)}
    </div>);
  }
  if (step.type === "choice") {
    return (<div><h2 className="ln-q">{step.q}</h2>
      <div className="ln-opts" role="radiogroup" aria-label="Choose one">{step.options.map((o, i) => <button key={o} type="button" role="radio" aria-checked={pick === i} className={`${pick === i ? "on" : ""}${shown ? (i === step.correct ? " right" : pick === i ? " wrong" : "") : ""}`} disabled={shown} onClick={() => setPick(i)}>{o}</button>)}</div>
      {!shown ? <button type="button" className="ob-primary ln-next" disabled={pick === null} onClick={() => setShown(true)}>See what happens</button> : <Dwell secs={3}>{(ok) => (<div className="ln-reveal" aria-live="polite"><p className="ln-why">{pick === step.correct ? "Yes. " : "Not quite. "}{step.why}</p>{next(ok)}</div>)}</Dwell>}
    </div>);
  }
  if (step.type === "multi") {
    const toggle = (i) => setMulti((m) => (m.includes(i) ? m.filter((x) => x !== i) : [...m, i]));
    return (<div><h2 className="ln-q">{step.q}</h2>
      <div className="ln-opts" role="group" aria-label="Pick everything that applies">{step.options.map((o, i) => <button key={o.l} type="button" role="checkbox" aria-checked={multi.includes(i)} className={`${multi.includes(i) ? "on" : ""}${shown ? (o.y ? " right" : multi.includes(i) ? " wrong" : "") : ""}`} disabled={shown} onClick={() => toggle(i)}>{o.l}</button>)}</div>
      {!shown ? <button type="button" className="ob-primary ln-next" disabled={!multi.length} onClick={() => setShown(true)}>Check my picks</button> : <Dwell secs={3}>{(ok) => (<div className="ln-reveal" aria-live="polite"><p className="ln-why">{step.why}</p>{next(ok)}</div>)}</Dwell>}
    </div>);
  }
  if (step.type === "explore") {
    return (<div><h2 className="ln-q">{step.q}</h2><p className="ln-hint">{step.hint}</p>{step.node(() => setTouched(true))}
      <Dwell secs={5}>{(ok) => next(ok && touched)}</Dwell>{!touched ? <p className="ln-hint">Try it first. Continue unlocks when you do.</p> : null}</div>);
  }
  if (step.type === "watch") {
    const done = frame >= step.frames.length;
    return (<div><h2 className="ln-q">{step.q}</h2>
      <div className="ln-video" aria-live="polite"><div className="ln-frame" key={frame}>{done ? step.frames[step.frames.length - 1] : step.frames[frame]}</div>
        <div className="ln-vbar" aria-hidden="true">{step.frames.map((_, i) => <i key={i} className={i < frame ? "full" : i === frame && !done ? "run" : ""} />)}</div></div>
      <p className="ln-hint">A 10-second storyboard, with captions. (Real video goes here in the product.)</p>
      {done ? <button type="button" className="ln-link" onClick={() => setFrame(0)}>Watch again</button> : null}{next(done)}</div>);
  }
  /* quiz */
  const all = step.qs.every((_, i) => ans[i] !== undefined), good = step.qs.filter((q, i) => ans[i] === q.a).length, pass = good === step.qs.length;
  return (<div><h2 className="ln-q">Quick check</h2>
    {step.qs.map((q, i) => (<fieldset key={q.q} className="ln-quiz"><legend>{q.q}</legend>
      {q.o.map((o, k) => <button key={o} type="button" className={`${ans[i] === k ? "on" : ""}${ans[i] !== undefined ? (k === q.a ? " right" : ans[i] === k ? " wrong" : "") : ""}`} disabled={ans[i] !== undefined} onClick={() => setAns((a) => ({ ...a, [i]: k }))}>{o}</button>)}
      {ans[i] !== undefined ? <p className="ln-why">{q.why}</p> : null}</fieldset>))}
    {all ? (pass ? next(true) : <div className="ln-reveal"><p className="ln-why">{good} of {step.qs.length}. Let's go again with fresh numbers. It's how it sticks.</p><button type="button" className="ob-primary ln-next" onClick={() => onDone("retry")}>Try this module again</button></div>) : null}</div>);
}

/* ---------------------------------- a module, start to finish ---------------------------------- */
export function Lesson({ mod, onBack, onGo }) {
  const [p, update] = useProgress();
  const seed = p.seed[mod.id] ?? 0;
  const ctx = useMemo(() => makeCtx(loadNumbers(DEFAULTS), seed), [seed]);
  const steps = useMemo(() => mod.steps(ctx), [mod, ctx]);
  const [i, setI] = useState(0);
  const finished = i >= steps.length;
  useEffect(() => { update((o) => (o.seed[mod.id] == null ? { ...o, seed: { ...o.seed, [mod.id]: 0 } } : o)); /* eslint-disable-next-line */ }, [mod.id]);
  const onDone = (r) => {
    if (r === "retry") { update((o) => ({ ...o, seed: { ...o.seed, [mod.id]: (o.seed[mod.id] ?? 0) + 1 } })); setI(0); return; }
    if (i + 1 >= steps.length) update((o) => { const done = { ...o.done, [mod.id]: true }, all = MODULES.every((m) => done[m.id]); return { ...o, done, doneAt: all && !o.doneAt ? Date.now() : o.doneAt }; });
    setI((v) => v + 1);
  };
  const idx = MODULES.findIndex((m) => m.id === mod.id), nextMod = MODULES[idx + 1];
  return (
    <div className="ln-inline">
      <div className="bn-frame"><div className="bn-grid ln-pgrid">
        <div className="bn-tile ln-p-head">
          <div className="ln-top"><button type="button" className="ln-back" onClick={onBack} aria-label="Back to all modules">← Modules</button><span>Module {idx + 1} of {MODULES.length}</span></div>
          <div className="ln-track" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={Math.min(i, steps.length)} aria-label="Progress in this module"><i style={{ width: `${(Math.min(i, steps.length) / steps.length) * 100}%` }} /></div>
          <p className="ln-p-title">{mod.title}</p>
        </div>
        <div className="bn-tile ln-p-body">
          {finished ? (
            <div className="ln-done"><h2>Module done.</h2><p className="ln-why">You now understand: {mod.blurb.toLowerCase()}</p>
              <div className="ln-actions">{nextMod ? <button type="button" className="ob-primary" onClick={() => { setI(0); onGo(nextMod.id); }}>Next: {nextMod.title}</button> : null}<button type="button" className="ob-ghost" onClick={onBack}>All modules</button></div></div>
          ) : <Step key={`${mod.id}-${seed}-${i}`} step={steps[i]} onDone={onDone} last={i === steps.length - 1} />}
        </div>
      </div></div>
    </div>
  );
}

/* ---------------------------------- the day-later check ---------------------------------- */
export function CheckView({ onBack }) {
  const [p, update] = useProgress();
  const ctx = useMemo(() => makeCtx(loadNumbers(DEFAULTS), 7 + Math.floor(Date.now() / 864e5)), []);
  const qs = useMemo(() => retentionQs(ctx), [ctx]);
  const [ans, setAns] = useState({}); const all = qs.every((_, i) => ans[i] !== undefined), good = qs.filter((q, i) => ans[i] === q.a).length, pass = good >= 2;
  const allDone = MODULES.every((m) => p.done[m.id]);
  if (!allDone) return <div className="ln-inline"><p className="ln-lede">Finish the seven modules first.</p><button type="button" className="ob-primary" onClick={onBack}>Back</button></div>;
  if (hoursLeft(p.doneAt) > 0) return <div className="ln-inline"><p className="ln-lede">The check opens in about {Math.ceil(hoursLeft(p.doneAt))} hours. Come back then.</p><button type="button" className="ob-primary" onClick={onBack}>Back</button></div>;
  return (
    <div className="ln-inline">
      <div className="ln-top"><button type="button" className="ln-back" onClick={onBack}>← Back</button><span>The check</span></div>
      <h1 className="ln-h1 sm">What stuck?</h1><p className="ln-lede">Three questions. Pass two. They use your numbers.</p>
      {qs.map((q, i) => (<fieldset key={q.q} className="ln-quiz"><legend>{q.q}</legend>{q.o.map((o, k) => <button key={o} type="button" className={`${ans[i] === k ? "on" : ""}${ans[i] !== undefined ? (k === q.a ? " right" : ans[i] === k ? " wrong" : "") : ""}`} disabled={ans[i] !== undefined} onClick={() => setAns((a) => ({ ...a, [i]: k }))}>{o}</button>)}{ans[i] !== undefined ? <p className="ln-why">{q.why}</p> : null}</fieldset>))}
      {all ? (pass ? <button type="button" className="ob-primary ln-next" onClick={() => { update((o) => ({ ...o, retention: true })); onBack(); }}>Passed. Continue</button> : <p className="ln-why">{good} of 3. Review a module and try again tomorrow. <button type="button" className="ln-link" onClick={onBack}>Back</button></p>) : null}
    </div>
  );
}

