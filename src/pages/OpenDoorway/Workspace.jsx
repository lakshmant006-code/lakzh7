import React, { useEffect, useMemo, useState } from "react";
import { MODULES, REWARD_POINTS, WAIT_HOURS, rewardValue } from "./modules";
import { loadNumbers, saveNumbers, resetProgress } from "./learnStore";
import { Lesson, CheckView, useProgress, hoursLeft } from "./Learn";
import { usePausedMotion } from "./Motion";
import { DEFAULTS, LIMITS, calc, verdict, maxPrice, stress, m$, pct } from "./homeMath";
import Slider from "./Slider";
import "./Workspace.css";
import { track, trackEngagement } from "../../lib/track";

/* OpenBook workspace (/open-doorway/app): everything on one page. Left: where to go (budget, reading, reward).
   Middle: the seven modules. Right: the budget tool, using the same numbers the modules use. All blue, one tone. */
const ICON = { finances: "flow", borrowing: "layers", cost: "dimension", tradeoffs: "scale", eligibility: "value", uncertainty: "volume", decide: "deploy" };
const ico = (n, s = 28) => <img src={`/open-doorway/icons/${n}.svg`} alt="" width={s} height={s} />;
const NAV = [["home", "Home", "dimension"], ["budget", "Budget", "performance"], ["reading", "Reading", "layers"], ["reward", "Reward", "value"], ["about", "How it works", "matrix"]];
const READS = [
  ["What is debt-to-income?", "Your monthly debts, plus the new housing cost, divided by your income before tax. Lenders like it under 36%, and rarely accept more than 43%."],
  ["Why take-home beats gross", "A lender sizes your loan on income before tax. Your life runs on what is left after it. Plan with take-home."],
  ["The cash nobody mentions", "Besides the down payment there are closing costs, a safety net of several months of bills, and the first repair."],
  ["Fixed or adjustable?", "A fixed rate never moves. An adjustable one starts lower and can rise. Ask what your payment would be if it rose by two points."],
  ["Questions to ask a lender", "What is the total interest over the loan? What happens to my payment if rates move? Are there fees for paying early?"],
];

const ABOUT = [
  ["The problem", "Lenders know the system. Customers know their lives. No one should have to become a mortgage expert to protect their own interests."],
  ["What it believes", "Education: help me understand what I do not know. Transparency: show me what I might be overlooking. Agency: give me the tools to decide. Advocacy: protect my ability to act in my own interest."],
  ["Four kinds of empathy", "Emotional: buying is overwhelming, so reassurance and no judgment. Cognitive: finance is hard to follow, so one step at a time. Financial: qualifying is not affording, so protect budget and savings. Situational: life changes what owning means."],
  ["Research first", "What are customers afraid of, and why can not they say it? What do they think they understand, but do not? What costs do affordability tools overlook? Interviews, observation, journey mapping and think-aloud tests."],
  ["How we would measure it", "Informed applications, not just applications. Understanding, not just time to purchase. Affordability that lasts, not just approval. A customer who decides not to buy because they now understand the cost is a success too."],
  ["Where it goes", "1. Education: mortgage and money modules. 2. Advocacy: personal nudges, simulations and independent loan comparisons. 3. Companion: equity, refinancing, maintenance and selling, for life."],
];

/* Smooth wheel scrolling inside the dashboard's columns (the site's page-level smooth scroll would otherwise swallow the wheel). */
function useColumnScroll(ref) {
  useEffect(() => {
    const root = ref.current; if (!root) return undefined;
    const st = new Map(); let raf = 0;
    const tick = () => {
      raf = 0;
      st.forEach((o, el) => {
        const d = o.t - el.scrollTop;
        if (Math.abs(d) < 0.5) { el.scrollTop = o.t; st.delete(el); } else el.scrollTop += d * 0.14;
      });
      if (st.size) raf = requestAnimationFrame(tick);
    };
    const scroller = (n) => { for (; n && n !== root.parentNode; n = n.parentNode) { if (n.nodeType === 1 && n.scrollHeight > n.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowY)) return n; } return null; };
    const onWheel = (e) => {
      if (e.ctrlKey) return;
      const el = scroller(e.target); if (!el) return;
      e.preventDefault();
      const o = st.get(el) || { t: el.scrollTop };
      o.t = Math.max(0, Math.min(el.scrollHeight - el.clientHeight, o.t + e.deltaY * (e.deltaMode === 1 ? 32 : 1)));
      st.set(el, o); if (!raf) raf = requestAnimationFrame(tick);
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => { root.removeEventListener("wheel", onWheel); cancelAnimationFrame(raf); };
  }, [ref]);
}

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

function Dashboard({ onIntro }) {
  const root = React.useRef(null);
  useColumnScroll(root);
  const [tab, setTab] = useState("home");
  const [s, setS] = useState(() => loadNumbers(DEFAULTS));
  const [open, setOpen] = useState(0);
  const [p, update] = useProgress();
  const [view, setView] = useState(null);   // null | module id | "check"
  usePausedMotion();
  useEffect(() => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap"; document.head.appendChild(l); return () => l.remove(); }, []);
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
    <div className="ws" ref={root} data-lenis-prevent>
      <div className="ws-card">
        <aside className="ws-side">
          <div className="ws-logo"><i /> OpenBook</div>
          <nav aria-label="Workspace">
            {NAV.map(([id, name, ic]) => <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => { setTab(id); setView(null); }} aria-pressed={tab === id}>{ico(ic, 22)}<span>{name}</span></button>)}
          </nav>
          <button type="button" className="ws-watch" onClick={onIntro}>▶ Watch the intro</button>
          <div className="ws-up"><p>Want a second opinion? Talk to a real person, no sales pitch.</p><button type="button" onClick={() => { setTab("reward"); setView(null); }}>10-minute call <b>→</b></button></div>
        </aside>

        {view ? <section className="ws-lesson">{view === "check" ? <CheckView onBack={() => setView(null)} /> : <Lesson key={view} mod={MODULES.find((m) => m.id === view)} onBack={() => setView(null)} onGo={setView} />}</section> : (<>
        <main className="ws-mid">
          <header><div><h1>Your modules</h1><p>{done} of {MODULES.length} done</p></div><span className="ws-plus" aria-hidden="true">{done}/{MODULES.length}</span></header>
          <div className="ws-meter" role="progressbar" aria-valuemin={0} aria-valuemax={MODULES.length} aria-valuenow={done}><i style={{ width: `${(done / MODULES.length) * 100}%` }} /></div>
          <ul className="ws-mods">
            {MODULES.map((m, i) => {
              const st = p.done[m.id] ? "Review" : p.seed[m.id] != null ? "Continue" : "Start";
              return (
                <li key={m.id}>
                  <button type="button" onClick={() => setView(m.id)} className={`ws-mod t${i % 4}`}>
                    <span className="ws-mi">{ico(ICON[m.id], 44)}</span>
                    <span className="ws-mt"><b>{m.title}</b><small>{m.blurb}</small><i className="ws-bar"><u style={{ width: p.done[m.id] ? "100%" : p.seed[m.id] != null ? "45%" : "6%" }} /></i></span>
                    <span className="ws-mn"><b>{m.min}</b><small>min</small></span>
                    <span className="ws-go">{st} <b>→</b></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </main>

        <section className="ws-right" aria-live="polite">
          {tab === "home" && (() => {
            const steps = [s.income !== DEFAULTS.income || s.cash !== DEFAULTS.cash, done > 0, done === MODULES.length, p.retention, p.call], got = steps.filter(Boolean).length;
            const next = got === 0 ? ["Set your own numbers to continue", "budget", "View task"] : done < MODULES.length ? ["Finish your modules to continue", null, "Continue"] : !p.retention ? ["Take the day-later check to continue", "reward", "View task"] : !p.call ? ["Book your 10-minute call to finish", "reward", "View task"] : ["You have finished every step", "reward", "See reward"];
            const go = () => (next[1] ? setTab(next[1]) : setView((MODULES.find((m) => !p.done[m.id]) || MODULES[0]).id));
            return (<>
              <h3 className="ws-h">Your home</h3>
              <div className="ws-hs">
                <div className="ws-hs-card"><img src="/open-doorway/mid.webp" alt="" /><div className="ws-hs-t"><b>An example home</b><small>3 bed · 2 bath · {m$(s.price)}</small></div>
                  <div className="ws-hs-r"><span className="ws-steps" role="img" aria-label={`${got} of 5 steps`}>{steps.map((on, i) => <i key={i} className={on ? "on" : ""} />)}</span><small>{got === 5 ? "All steps done" : ["Set your numbers", "Start a module", "Finish the modules", "Take the check", "Book the call"][got]}</small></div></div>
                <div className="ws-hs-bar"><span>{next[0]}</span><button type="button" onClick={go}>{next[2]}</button></div>
              </div>
              <h3 className="ws-h">Home purchases</h3>
              <div className="ws-hp"><span>No offers yet. OpenBook helps you understand a home before you make one.</span><button type="button" onClick={() => setTab("reading")}>Start reading</button></div>
              <div className="ws-hq">
                <button type="button" onClick={() => setTab("budget")}><span className="ws-chip">{ico("performance", 30)}</span><b>Your budget</b><small>{label}: {pct(c.back)} debt-to-income</small></button>
                <button type="button" onClick={() => setTab("about")}><span className="ws-chip">{ico("matrix", 30)}</span><b>How it works</b><small>The thinking behind OpenBook</small></button>
              </div>
            </>);
          })()}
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

          {tab === "reward" && (() => {
            const all = done === MODULES.length, left = hoursLeft(p.doneAt), ready = all && left === 0, unlocked = all && p.retention && p.call, rv = rewardValue(s);
            return (<>
              <header className="ws-rh"><div><small>Your reward</small><h2>{unlocked ? "You earned it" : `${REWARD_POINTS} point off your rate`}</h2></div></header>
              {unlocked ? <p className="ws-sub">On your numbers that is about <b>{m$(rv.monthly)}</b> a month, or <b>{m$(rv.total)}</b> over {s.term} years. (An illustrative reward for this concept.)</p> : <p className="ws-sub">Each step is there so the reward goes to people who actually learned it.</p>}
              <ul className="ws-gate">
                <li className={all ? "ok" : ""}><span>{all ? "✓" : "1"}</span><div><b>Finish the seven modules</b><small>{done} of {MODULES.length}</small></div></li>
                <li className={p.retention ? "ok" : ""}><span>{p.retention ? "✓" : "2"}</span><div><b>Pass a short check, a day later</b><small>{p.retention ? "Passed" : !all ? "Opens after the modules" : left > 0 ? `Opens in about ${Math.ceil(left)} hours` : "Ready now"}</small></div>
                  {all && !p.retention ? (ready ? <button type="button" className="ws-sm" onClick={() => setView("check")}>Start</button> : <button type="button" className="ws-sm ghost" onClick={() => update((o) => ({ ...o, doneAt: Date.now() - (WAIT_HOURS + 1) * 36e5 }))}>Demo: skip the wait</button>) : null}</li>
                <li className={p.call ? "ok" : ""}><span>{p.call ? "✓" : "3"}</span><div><b>A 10-minute call with a person</b><small>{p.call ? "Booked" : "A real advisor, no sales pitch"}</small></div>
                  {p.retention && !p.call ? <button type="button" className="ws-sm" onClick={() => update((o) => ({ ...o, call: true }))}>Book</button> : null}</li>
              </ul>
              <details className="ws-fair"><summary>How the reward stays fair</summary>
                <ul>
                  <li><b>It is about you.</b> Questions use your own numbers and shift a little each attempt, so there is no answer key to share.</li>
                  <li><b>Guess first.</b> Every question asks for your guess before showing the answer.</li>
                  <li><b>A day later.</b> A short check opens 24 hours after you finish and tests what stuck.</li>
                  <li><b>A real person.</b> The last step is a conversation with an advisor, which an automated tool cannot do for you.</li>
                  <li><b>Honest limits.</b> No system is cheat-proof. The aim is to make learning easier than cheating.</li>
                </ul>
              </details>
              {p.doneAt || done > 0 ? <button type="button" className="ws-reset" onClick={() => { resetProgress(); window.location.reload(); }}>Start over</button> : null}
            </>);
          })()}

          {tab === "about" && (<>
            <header className="ws-rh"><div><small>OpenBook by Opendoor, a concept</small><h2>On your side, before you sign.</h2></div></header>
            <p className="ws-sub">An advocate that helps people understand a home's cost before they commit. Lenders know the system. Customers know their lives. OpenBook narrows that gap.</p>
            <div className="ws-mot">{[["evolve", "Emotional", "spin"], ["layers", "Cognitive", "float"], ["scale", "Financial", "tilt"], ["cycle", "Situational", "pulse"]].map(([ic, t, a]) => <figure key={t} className={`ws-mt4 ${a}`}>{ico(ic, 64)}<figcaption>{t}</figcaption></figure>)}</div>
            <ul className="ws-read">
              {ABOUT.map(([t, b], i) => <li key={t} className={open === 10 + i ? "on" : ""}><button type="button" onClick={() => setOpen(open === 10 + i ? -1 : 10 + i)} aria-expanded={open === 10 + i}><span className="ws-chip">{ico(["performance", "evolve", "depth", "align", "cycle", "update"][i], 26)}</span><b>{t}</b><i>{open === 10 + i ? "−" : "+"}</i></button>{open === 10 + i ? <p>{b}</p> : null}</li>)}
            </ul>
            <p className="ws-fine">A concept. It would need customer research and professional, regulatory and privacy review.</p>
          </>)}
        </section>
        </>)}
      </div>
    </div>
  );
}

/* The OpenBook intro plays first on every visit, then the dashboard opens. */
function Intro({ onDone }) {
  const v = React.useRef(null), [needTap, setNeedTap] = useState(false), [out, setOut] = useState(false), [loading, setLoading] = useState(true);
  const started = React.useRef(false);
  const at = () => Math.round(v.current?.currentTime || 0);
  const finish = () => { setOut(true); setTimeout(onDone, 500); }, leave = finish;
  const ended = () => { track("od_intro_complete", { seconds: at() }); finish(); };
  const skip = () => { track("od_intro_skip", { seconds: at() }); finish(); };
  const playing = () => { setLoading(false); if (!started.current) { started.current = true; track("od_intro_play"); } };
  useEffect(() => {
    const el = v.current; if (!el) return;
    el.play().catch(() => { el.muted = true; el.play().then(() => setNeedTap(true)).catch(() => setNeedTap(true)); });
  }, []);
  const unmute = () => { const el = v.current; if (!el) return; track("od_intro_sound"); el.muted = false; el.currentTime = 0; el.play(); setNeedTap(false); };
  return (
    <div className={"ws-intro" + (out ? " out" : "")} role="dialog" aria-label="OpenBook intro">
      <video ref={v} src="/open-doorway/intro.mp4" playsInline preload="auto" onEnded={ended} onError={leave} onPlaying={playing} onWaiting={() => setLoading(true)} disablePictureInPicture controlsList="nodownload noplaybackrate" />
      {loading && !needTap ? <p className="ws-intro-load">Loading the intro…</p> : null}
      {needTap ? <button type="button" className="ws-intro-tap" onClick={unmute}>▶ Play with sound</button> : null}
      <button type="button" className="ws-intro-skip" onClick={skip}>Skip intro</button>
    </div>
  );
}

export default function Workspace() {
  // Play the intro on every visit; add ?nointro to the link to go straight to the dashboard.
  const [intro, setIntro] = useState(() => !/[?&]nointro\b/.test(window.location.search));
  useEffect(() => trackEngagement("od"), []);   // opened, engaged time, clicks by label, leaving
  return (<>{intro ? <Intro onDone={() => setIntro(false)} /> : null}<Dashboard onIntro={() => setIntro(true)} /></>);
}
