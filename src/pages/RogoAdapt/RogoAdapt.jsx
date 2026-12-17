import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import PixelGrid from "./PixelGrid";
import { FIRMS, PRECEDENTS, DISCOVERY, BUILD_STEP, SPECIALISTS, SEED, INCOMING, AGENTS, LESSONS, TEAM, AMBIENT, FEED, SEARCHED, insightFor, guessMatch } from "./data";
import { Menu, Select, Disclosure, HBars, Columns, G, Glyph, Orb, useMounted, useNow } from "./Ui";
import TeamView, { Avatar } from "./TeamView";
import MeadowCanvas from "./MeadowCanvas";
import "./RogoAdapt.css";

/* Rogo workspace with Adapt (/rogo): a full-screen, working demo. Each assignment runs the real flow:
   analyse → review → plan → approve handoff → pilot → record outcome, with the queue, agents and method library
   reacting as you go. All data is fictional and lives in this page only. */

const A = (f) => `/rogo/${f}`;
const FONT_HREF = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Libre+Baskerville&display=swap";

/* ---------- small helpers ---------- */
const Icon = ({ src, w, h, l, t, size = 16 }) => (
  <span className="rg-ico" style={{ width: size, height: size }}>
    <img src={A(src)} alt="" width={w} height={h} style={{ position: "absolute", left: l, top: t }} />
  </span>
);
const I = {
  compose: <Icon src="icon-compose.svg" w={14.43} h={13.77} l={1.45} t={0.78} />,
  inbox: <Icon src="icon-inbox.svg" w={13.1} h={10.43} l={1.45} t={2.78} />,
  agent: <Icon src="icon-agent.svg" w={13.1} h={13.1} l={1.45} t={1.45} />,
  spark: <Icon src="icon-spark.svg" w={14.43} h={14.43} l={0.78} t={0.78} />,
  books: <Icon src="icon-books.svg" w={11.1} h={10.43} l={2.12} t={2.78} />,
  checkBtn: <Icon src="icon-check-btn.svg" w={10.33} h={7.67} l={2.83} t={3.5} />,
  arrow: <Icon src="icon-arrow.svg" w={11} h={9} l={2.17} t={3.5} />,
  left: <Icon src="icon-left.svg" w={11.1} h={9.1} l={2.78} t={3.45} />,
  lock: <Icon src="icon-lock.svg" w={10.43} h={13.1} l={2.78} t={1.45} />,
};
const Svg = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="#626262" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const SEARCH = "M7.2 12.4a5.2 5.2 0 1 0 0-10.4 5.2 5.2 0 0 0 0 10.4ZM14 14l-3.1-3.1";
const CLOSE = "M4 4l8 8M12 4l-8 8";
const DrawCheck = ({ size = 16 }) => (
  <svg className="rg-draw" width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.3 8.5l2.9 2.9 6.6-6.6" stroke="#232323" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function useCountUp(target, dur = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    let s;
    const step = (t) => {
      if (s === undefined) s = t;
      const p = Math.min(1, (t - s) / dur);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, dur]);
  return v;
}
function useTyped(text, speed = 16) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const id = setInterval(() => setN((k) => (k >= text.length ? k : k + 1)), speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return text.slice(0, n);
}
const Count = ({ to }) => <>{useCountUp(to)}</>;
const ago = (s) => (s < 60 ? `${s}s ago` : s < 3600 ? `${Math.floor(s / 60)} min ago` : s < 86400 ? `${Math.floor(s / 3600)} hr ago` : "Yesterday");

const STATUS = {
  new: ["Needs review", "review"],
  analyzing: ["Analyzing", "busy"],
  review: ["Needs review", "review"],
  plan: ["Planning", "progress"],
  approving: ["Handing off", "busy"],
  handoff: ["In progress", "progress"],
  pilot: ["Pilot running", "busy"],
  outcome: ["Awaiting outcome", "progress"],
  recording: ["Recording", "busy"],
  done: ["Completed", "done"],
};
const STAGE = { new: 0, analyzing: 0, review: 0, plan: 1, approving: 2, handoff: 2, pilot: 3, outcome: 3, recording: 3, done: 4 };
const FILTERS = [["all", "All"], ["review", "To review"], ["progress", "Active"], ["done", "Done"]];
const bucket = (s) => (s === "new" || s === "review" ? "review" : s === "done" ? "done" : "progress");

const ANALYSIS = [
  ["scan", "Reading the assignment goal"],
  ["wave", "Searching authorized rollout summaries"],
  ["search", "Comparing reusable methods"],
  ["ripple", "Checking the privacy boundary"],
];
const HANDOFF = [
  "Packaging the reusable steps",
  "Removing firm-specific context",
  "Confirming no files, prompts or figures are attached",
  "Routing to the specialist for sign-off",
];

const planSteps = (a) => {
  if (a.mode === "custom") return (a.custom || []).filter((x) => x.t.trim()).map((x) => ({ t: x.t.trim(), s: "" }));
  const t = (xs) => xs.map((x) => ({ ...x, s: "" }));
  return t(planStepsFull(a));
};
const planStepsFull = (a) => {
  const p = PRECEDENTS[a.precedent];
  if (a.match === "none") return [...DISCOVERY, BUILD_STEP].map(([t, s]) => ({ t, s, reused: false }));
  const reused = (a.match === "partial" ? p.methods.slice(0, 2) : p.methods).map(([t, s]) => ({ t, s, reused: true }));
  return [...reused, ...(a.extra || []).map(([t, s]) => ({ t, s, reused: false })), { t: BUILD_STEP[0], s: BUILD_STEP[1], reused: false }];
};

/* ---------- pieces ---------- */
function FirmMark({ firm, size = 28 }) {
  const f = FIRMS[firm];
  return (
    <span className="rg-firm" style={{ width: size, height: size, background: f.tone, fontSize: Math.round(size * 0.36) }} aria-hidden="true">
      {f.mono}
    </span>
  );
}

function Pill({ status }) {
  const [label, kind] = STATUS[status];
  return (
    <span className={`rg-pill rg-pill--${kind}`}>
      {kind === "busy" ? <PixelGrid size={11} mode="wave" /> : <i />}
      {label}
    </span>
  );
}

function Steps({ items, include, onToggle, numbered }) {
  return (
    <div className="rg-steps">
      {items.map((it, i) => {
        const on = !include || include[i] !== false;
        return (
          <React.Fragment key={it.t}>
            {i > 0 && <div className="rg-sep" />}
            <div className={`rg-step${on ? "" : " is-off"}`} style={{ animationDelay: `${120 + i * 70}ms` }}>
              {onToggle ? (
                <button type="button" className={`rg-box${on ? " is-on" : ""}`} onClick={() => onToggle(i)} aria-pressed={on} aria-label={`Include ${it.t}`}>
                  {on && <DrawCheck size={14} />}
                </button>
              ) : (
                <div className="rg-marker">{numbered ? <span className="rg-num">{i + 1}</span> : <DrawCheck size={14} />}</div>
              )}
              <div className="rg-text">
                <p className="rg-t14">
                  {it.t}
                  {it.reused === false && <span className="rg-tag">New</span>}
                  {it.reused === true && <span className="rg-tag rg-tag--reuse">Reused</span>}
                </p>
                {it.s && <p className="rg-t13">{it.s}</p>}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
}

function Note({ icon, title, body, tinted }) {
  return (
    <div className={tinted ? "rg-note rg-note--tint" : "rg-note"}>
      <div className="rg-tile">{icon}</div>
      <div className="rg-text">
        <p className="rg-t14">{title}</p>
        {body && <p className="rg-t13">{body}</p>}
      </div>
    </div>
  );
}

const Btn = ({ children, onClick, ghost, disabled }) => (
  <button type="button" className={ghost ? "rg-btn rg-btn--ghost" : "rg-btn"} onClick={onClick} disabled={disabled}>
    {children}
  </button>
);

function Bar({ hint, children }) {
  return (
    <div className="rg-actions">
      <div className="rg-rule" />
      <div className="rg-bar">
        {hint && <p className="rg-hint">{hint}</p>}
        {children}
      </div>
    </div>
  );
}

function Log({ items, phase }) {
  return (
    <ul>
      {items.map((label, i) => (
        <li key={i} className={i < phase ? "is-done" : i === phase ? "is-now" : ""}>
          <span className="rg-li-ico">{i < phase ? <DrawCheck size={14} /> : i === phase ? <PixelGrid size={12} mode="search" /> : <i />}</span>
          {label}
        </li>
      ))}
    </ul>
  );
}

/* ---------- assignment detail, one view per stage ---------- */
function Analyzing({ a }) {
  const mode = a.phase >= 4 ? "check" : ANALYSIS[a.phase][0];
  const labels = ANALYSIS.map(([, l], i) => (i === 1 ? `Searching ${SEARCHED} authorized rollout summaries` : l));
  return (
    <>
    <div className="rg-analyze">
      <PixelGrid size={64} mode={mode} label="Adapt is analyzing" />
      <div className="rg-analyze-log">
        <p className="rg-h23">{a.phase >= 4 ? "Analysis complete" : "Adapt is reviewing context"}</p>
        <Log items={labels} phase={a.phase} />
      </div>
    </div>
    <AnalysisData a={a} phase={a.phase} />
    </>
  );
}

/* What Adapt is looking at, drawn as it happens. `phase` drives which charts have data. */
function AnalysisData({ a, phase }) {
  const d = useMemo(() => insightFor(a), [a]);
  const found = useCountUp(phase >= 1 ? SEARCHED : 0, 1100);
  const best = d.candidates[0][0];
  return (
    <div className="rg-viz">
      <div className={`rg-card rg-viz-card${phase === 1 ? " is-live" : ""}`}>
        <div className="rg-viz-h">
          <p className="rg-t12m">Summaries searched</p>
          <p className="rg-num20">{found}</p>
        </div>
        <HBars rows={d.sectors} on={phase >= 1} />
      </div>
      <div className={`rg-card rg-viz-card${phase === 2 ? " is-live" : ""}`}>
        <div className="rg-viz-h">
          <p className="rg-t12m">Similarity</p>
          <p className="rg-t12">{phase >= 3 ? `Best ${a.score}%` : phase >= 2 ? "Scoring" : "Waiting"}</p>
        </div>
        <Columns values={d.bins} on={phase >= 2} hi={phase >= 3 ? d.hiBin : -1} labels={["0", "", "", "", "", "50", "", "", "", "100"]} height={118} />
      </div>
      <div className={`rg-card rg-viz-card rg-viz-wide${phase === 3 ? " is-live" : ""}`}>
        <div className="rg-viz-h">
          <p className="rg-t12m">Closest methods</p>
          <p className="rg-t12">{phase >= 4 ? "0 files · 0 prompts · 0 figures shared" : phase >= 2 ? "Ranking" : "Waiting"}</p>
        </div>
        <HBars rows={d.candidates} on={phase >= 2} hi={phase >= 3 ? best : null} fmt={(v) => `${v}%`} max={100} />
      </div>
    </div>
  );
}

/* Proven method or the team's own workflow: a two-way toggle with a sliding pill. */
function Approach({ mode, onChange, none }) {
  const own = mode === "custom";
  return (
    <div className={`rg-seg${own ? " is-own" : ""}`} role="radiogroup" aria-label="Approach">
      <i className="rg-seg-pill" aria-hidden="true" />
      <button type="button" role="radio" aria-checked={!own} onClick={() => onChange("proven")}>{none ? "Suggested steps" : "Proven method"}</button>
      <button type="button" role="radio" aria-checked={own} onClick={() => onChange("custom")}>My own workflow</button>
    </div>
  );
}

const IDEAS = [
  "Kickoff with the champion",
  "Map data sources and permissions",
  "Agree on the output format",
  "Draft a first version",
  "Reviewer sign-off",
  "Pilot with real samples",
  "Train the team",
  "Go live and monitor",
];
const uid = () => Math.random().toString(36).slice(2, 9);
const GRIP = "M6 3.5h.01M10 3.5h.01M6 8h.01M10 8h.01M6 12.5h.01M10 12.5h.01";
const UP = "M8 12.5v-9M4.5 7 8 3.5 11.5 7";
const DOWN = "M8 3.5v9M4.5 9 8 12.5 11.5 9";

/* Build a workflow from scratch: write, rename, reorder (drag the grip or use the arrows), remove. */
function Builder({ steps, onChange }) {
  const [draft, setDraft] = useState("");
  const [drag, setDrag] = useState(null);
  const [armed, setArmed] = useState(null);
  const [moved, setMoved] = useState(null);
  const listRef = useRef(null);
  const add = (text) => {
    const v = text.trim();
    if (!v) return;
    const id = uid();
    onChange([...steps, { id, t: v }]);
    setDraft("");
    setMoved(id);
  };
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= steps.length) return;
    const xs = [...steps];
    [xs[i], xs[j]] = [xs[j], xs[i]];
    onChange(xs);
    setMoved(xs[j].id);
  };
  const ideas = IDEAS.filter((x) => !steps.some((st) => st.t.trim().toLowerCase() === x.toLowerCase()));
  return (
    <div className="rg-builder">
      {steps.length ? (
        <ol className="rg-wf" ref={listRef}>
          {steps.map((st, i) => (
            <li
              key={st.id}
              className={`rg-wf-i${moved === st.id ? " is-moved" : ""}${drag === st.id ? " is-drag" : ""}`}
              draggable={armed === st.id}
              onDragStart={(e) => { setDrag(st.id); e.dataTransfer.effectAllowed = "move"; }}
              onDragOver={(e) => {
                e.preventDefault();
                const from = steps.findIndex((x) => x.id === drag);
                if (from < 0 || from === i) return;
                const xs = [...steps];
                const [m] = xs.splice(from, 1);
                xs.splice(i, 0, m);
                onChange(xs);
              }}
              onDragEnd={() => { setDrag(null); setArmed(null); setMoved(st.id); }}
              onAnimationEnd={() => moved === st.id && setMoved(null)}
            >
              <span className="rg-wf-grip" onPointerDown={() => setArmed(st.id)} onPointerUp={() => setArmed(null)} title="Drag to reorder"><Svg d={GRIP} /></span>
              <span className="rg-wf-n">{i + 1}</span>
              <input className="rg-wf-t" value={st.t} onChange={(e) => onChange(steps.map((x) => (x.id === st.id ? { ...x, t: e.target.value } : x)))} aria-label={`Step ${i + 1}`} />
              <span className="rg-wf-tools">
                <button type="button" onClick={() => move(i, -1)} disabled={!i} aria-label="Move up"><Svg d={UP} /></button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === steps.length - 1} aria-label="Move down"><Svg d={DOWN} /></button>
                <button type="button" className="is-del" onClick={() => onChange(steps.filter((x) => x.id !== st.id))} aria-label={`Remove ${st.t}`}><Svg d={CLOSE} /></button>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <div className="rg-wf-empty">
          <PixelGrid size={28} mode="scan" />
          <p className="rg-t13">Write your first step, or start from an idea below.</p>
        </div>
      )}
      <form className="rg-wf-add" onSubmit={(e) => { e.preventDefault(); add(draft); }}>
        <span className="rg-wf-n">{steps.length + 1}</span>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a step" aria-label="New step" />
        <button type="submit" className="rg-btn" disabled={!draft.trim()}>Add</button>
      </form>
      {ideas.length > 0 && (
        <div className="rg-ideas" aria-label="Step ideas">
          {ideas.map((x) => <button key={x} type="button" className="rg-idea" onClick={() => add(x)}>+ {x}</button>)}
        </div>
      )}
    </div>
  );
}

function Review({ a, onNext, onCustom }) {
  const p = PRECEDENTS[a.precedent];
  const steps = planSteps(a).slice(0, -1);
  const copy = {
    strong: ["Reuse a proven method", `A similar ${p.title.toLowerCase()} offers reusable steps.`, `Strong precedent · ${a.score}% match`],
    partial: ["Adapt part of a proven method", `Two steps from a ${p.title.toLowerCase()} carry over. The rest is new.`, `Partial match · ${a.score}%`],
    none: ["Start with fresh discovery", a.why || "No authorized rollout is close enough to reuse.", `No reliable match · closest ${a.score}%`],
  }[a.match];
  const sub = useTyped(copy[1]);
  const score = useCountUp(a.score, 1000);
  return (
    <>
      <div className="rg-card rg-rec rg-rise">
        <div className="rg-label">
          <img src={A("agent-dark.png")} alt="" width={18} height={18} />
          <span>Adapt recommendation</span>
        </div>
        <div className="rg-rec-head">
          <div className="rg-g2">
            <p className="rg-h23">{copy[0]}</p>
            <p className={`rg-t13 rg-typed${sub.length === copy[1].length ? " is-done" : ""}`}>{sub}</p>
          </div>
          <div className={`rg-meter rg-meter--${a.match}`} aria-label={`${a.score}% match`}>
            <svg viewBox="0 0 44 44" width="56" height="56" aria-hidden="true">
              <circle cx="22" cy="22" r="18" />
              <circle cx="22" cy="22" r="18" className="rg-meter-fill" style={{ strokeDashoffset: 113.1 * (1 - score / 100) }} />
            </svg>
            <span>{score}%</span>
          </div>
        </div>
        <span className={a.match === "none" ? "rg-badge rg-badge--muted" : "rg-badge"}>{copy[2]}</span>
        <p className="rg-t12">Source: {p.owner} · {p.source}</p>
        <Disclosure className="rg-disc--flush" head="How Adapt decided" meta={`${SEARCHED} summaries`}>
          {(open) => <AnalysisData a={a} phase={open ? 4 : 0} />}
        </Disclosure>
      </div>
      <div className="rg-col16 rg-rise" style={{ animationDelay: "120ms" }}>
        <p className="rg-h21">{a.match === "none" ? "Discovery steps" : "Methods to carry forward"}</p>
        <Steps items={steps} numbered={a.match === "none"} />
      </div>
      <Bar hint={<>{I.lock} Private context stays with its firm</>}>
        <Btn ghost onClick={onCustom}>Build my own</Btn>
        <Btn onClick={onNext}>{a.match === "none" ? "Use suggested steps" : "Use proven method"} {I.arrow}</Btn>
      </Bar>
    </>
  );
}

function Plan({ a, update, onBack, onApprove }) {
  const own = a.mode === "custom";
  const steps = planSteps(a);
  const include = own ? steps.map(() => true) : a.include || steps.map(() => true);
  const count = include.filter(Boolean).length;
  const [who, setWho] = useState(a.specialist || SPECIALISTS[0]);
  const setMode = (m) => update(m === "custom" ? { mode: "custom", custom: a.custom || [] } : { mode: "proven" });
  return (
    <>
      <div className="rg-col16 rg-rise">
        <div className="rg-plan-head">
          <p className="rg-h23">{own ? "Your workflow" : a.match === "none" ? "Discovery plan" : "Rollout plan"}</p>
          <Approach mode={a.mode} onChange={setMode} none={a.match === "none"} />
        </div>
        <div className="rg-stage" key={own ? "own" : "proven"}>
          {own ? (
            <Builder steps={a.custom || []} onChange={(xs) => update({ custom: xs })} />
          ) : (
            <Steps items={steps} include={include} onToggle={(i) => update({ include: include.map((v, k) => (k === i ? !v : v)) })} />
          )}
        </div>
      </div>
      <div className="rg-row2 rg-rise" style={{ animationDelay: "120ms" }}>
        <div className="rg-field">
          <span className="rg-t12m">Specialist</span>
          <Select label="Specialist" value={who} onChange={setWho} options={SPECIALISTS.map((n) => {
            const t = TEAM.find((x) => x.name === n);
            return { value: n, label: n, meta: t.role.split(" ")[0], mark: <Avatar p={t} size={20} dot={false} /> };
          })} />
        </div>
      </div>
      <Bar hint={own ? `${count} ${count === 1 ? "step" : "steps"}` : `${count} of ${steps.length} steps`}>
        <Btn ghost onClick={onBack}>{I.left} Back to context</Btn>
        <Btn onClick={() => onApprove(who)} disabled={!count}>{I.checkBtn} Approve handoff</Btn>
      </Bar>
    </>
  );
}

function Approving({ a }) {
  return (
    <div className="rg-analyze">
      <PixelGrid size={64} mode={a.phase >= 4 ? "check" : "ripple"} label="Handing off" />
      <div className="rg-analyze-log">
        <p className="rg-h23">{a.phase >= 4 ? "Handoff approved" : "Preparing the handoff"}</p>
        <Log items={HANDOFF} phase={a.phase} />
      </div>
    </div>
  );
}

function Handoff({ a, onPilot }) {
  const steps = planSteps(a);
  const own = a.mode === "custom";
  const used = steps.filter((s, i) => s.reused && (!a.include || a.include[i] !== false)).length;
  return (
    <>
      <div className="rg-rise">
        <Note tinted icon={<DrawCheck />} title={own ? "Your workflow is approved" : a.match === "none" ? "Discovery plan approved" : "Implementation plan approved"} body={`Assigned to ${a.specialist || SPECIALISTS[0]}`} />
      </div>
      <div className="rg-totals rg-rise" style={{ animationDelay: "100ms" }}>
        {[own ? [steps.length, "Your steps"] : [used, "Reused methods"], [0, "Private files transferred"], [1, "Specialist-approved plan"]].map(([n, l]) => (
          <div key={l} className="rg-total">
            <p className="rg-num24"><Count to={n} /></p>
            <p className="rg-t12">{l}</p>
          </div>
        ))}
      </div>
      <Bar>
        <Btn onClick={onPilot}>Run pilot {I.arrow}</Btn>
      </Bar>
    </>
  );
}

function Pilot({ a }) {
  const n = a.pilot.n;
  const flagAt = a.pilot.flag ? Math.max(2, Math.floor(n * 0.6)) : -1;
  return (
    <div className="rg-card rg-rise rg-run">
      <div className="rg-run-head">
        <PixelGrid size={28} mode="wave" />
        <div className="rg-g2">
          <p className="rg-h23">Pilot running</p>
          <p className="rg-t13">{a.done} of {n} {a.pilot.noun}</p>
        </div>
      </div>
      <div className="rg-progress"><i style={{ width: `${(a.done / n) * 100}%` }} /></div>
      <div className="rg-cells">
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className={i < a.done ? (i === flagAt ? "is-flag" : "is-pass") : i === a.done ? "is-now" : ""} title={`${a.pilot.noun} ${i + 1}`} />
        ))}
      </div>
      {a.done > flagAt && flagAt >= 0 && <p className="rg-t12">Flagged: {a.pilot.flag}</p>}
    </div>
  );
}

function Outcome({ a, update, onRecord }) {
  const flagged = a.pilot.flag ? 1 : 0;
  return (
    <>
      <div className="rg-card rg-pilot rg-rise">
        <div className="rg-g2">
          <p className="rg-h23">Pilot outcome</p>
          <p className="rg-t13">
            {a.pilot.n - flagged} of {a.pilot.n} passed{flagged ? ` · ${a.pilot.flag}` : ""}
          </p>
        </div>
        <div className="rg-choices" role="radiogroup" aria-label="Pilot outcome">
          {["Worked well", "Needed changes", "Didn’t help"].map((o) => (
            <button key={o} type="button" role="radio" aria-checked={a.outcome === o} className={a.outcome === o ? "rg-choice is-on" : "rg-choice"} onClick={() => update({ outcome: o })}>
              <span className="rg-ico" style={{ width: 16, height: 16 }}>{a.outcome === o && <DrawCheck />}</span>
              {o}
            </button>
          ))}
        </div>
        <label className="rg-col4">
          <span className="rg-t12m">Lesson</span>
          <textarea className="rg-lesson" rows={2} value={a.lesson} onChange={(e) => update({ lesson: e.target.value })} />
        </label>
      </div>
      <Bar>
        <Btn onClick={onRecord} disabled={!a.outcome}>{I.checkBtn} Record outcome</Btn>
      </Bar>
    </>
  );
}

function Recording() {
  return (
    <div className="rg-analyze">
      <PixelGrid size={64} mode="check" label="Outcome recorded" />
      <div className="rg-analyze-log">
        <p className="rg-h23">Recording outcome</p>
      </div>
    </div>
  );
}

function Done({ a, onNext, hasNext }) {
  return (
    <>
      <div className="rg-card rg-pilot rg-rise">
        <p className="rg-h23">Pilot outcome</p>
        <div className="rg-recorded"><DrawCheck /> {a.outcome}</div>
        <div className="rg-col4">
          <p className="rg-t12m">Lesson</p>
          <div className="rg-lesson">{a.lesson || "No lesson recorded."}</div>
        </div>
      </div>
      <Bar>
        <Btn onClick={onNext} disabled={!hasNext}>{hasNext ? "Review next assignment" : "Queue is clear"} {I.arrow}</Btn>
      </Bar>
    </>
  );
}

function detailMenu(a, actions) {
  const busy = ["analyzing", "approving", "pilot", "recording"].includes(a.status);
  return [
    { label: "Rerun analysis", icon: G.refresh, disabled: busy || a.status === "done", onSelect: () => actions.rerun(a.id) },
    {
      label: "Reassign",
      icon: G.reassign,
      items: SPECIALISTS.map((n) => {
        const t = TEAM.find((x) => x.name === n);
        return { label: n, mark: <Avatar p={t} size={18} dot={false} />, checked: a.specialist === n, onSelect: () => actions.reassign(a.id, n) };
      }),
    },
    { label: "View in Team", icon: G.team, onSelect: () => actions.viewTeam(a) },
    { label: "Copy link", icon: G.link, onSelect: () => actions.copy(a) },
    { sep: true },
    { label: "Archive", icon: G.archive, danger: true, onSelect: () => actions.archive(a.id) },
  ];
}

function Detail({ a, actions, hasNext, onBackMobile, fly }) {
  const f = FIRMS[a.firm];
  const stage = STAGE[a.status];
  const work = useRef(null);
  const inner = useRef(null);
  /* card expand: a ghost of the tapped row grows into the workspace, then the content rises in */
  useLayoutEffect(() => {
    if (!fly || fly.id !== a.id || !work.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = work.current.getBoundingClientRect();
    const from = fly.rect;
    if (!to.width || !from) return;
    const g = document.createElement("div");
    g.className = "rg-fly";
    Object.assign(g.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
    work.current.closest(".rg-app").appendChild(g);
    const sx = from.width / to.width;
    const sy = from.height / to.height;
    const anim = g.animate(
      [
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy})`, opacity: 1 },
        { transform: "none", opacity: 1, offset: 0.62 },
        { transform: "none", opacity: 0 },
      ],
      { duration: 560, easing: "cubic-bezier(.2, .8, .2, 1)" },
    );
    anim.onfinish = () => g.remove();
    inner.current?.animate(
      [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 0, transform: "translateY(14px)", offset: 0.4 }, { opacity: 1, transform: "none" }],
      { duration: 620, easing: "cubic-bezier(.2, .8, .2, 1)" },
    );
    return () => { anim.cancel(); g.remove(); };
  }, [fly, a.id]);
  let body;
  switch (a.status) {
    case "new":
    case "analyzing": body = <Analyzing a={a} />; break;
    case "review": body = <Review a={a} onNext={() => { actions.patch(a.id, { mode: "proven" }); actions.go(a.id, "plan"); }} onCustom={() => { actions.patch(a.id, { mode: "custom", custom: a.custom || [] }); actions.go(a.id, "plan"); }} />; break;
    case "plan": body = <Plan a={a} update={(p) => actions.patch(a.id, p)} onBack={() => actions.go(a.id, "review")} onApprove={(who) => actions.approve(a.id, who)} />; break;
    case "approving": body = <Approving a={a} />; break;
    case "handoff": body = <Handoff a={a} onPilot={() => actions.pilot(a.id)} />; break;
    case "pilot": body = <Pilot a={a} />; break;
    case "outcome": body = <Outcome a={a} update={(p) => actions.patch(a.id, p)} onRecord={() => actions.record(a.id)} />; break;
    case "recording": body = <Recording />; break;
    default: body = <Done a={a} onNext={actions.next} hasNext={hasNext} />;
  }
  return (
    <div className="rg-work" data-lenis-prevent ref={work}>
      <div className="rg-work-in" key={a.id} ref={inner}>
        <button type="button" className="rg-mback" onClick={onBackMobile}>{I.left} Inbox</button>
        <div className="rg-head">
          <div className="rg-title-row">
            <p className="rg-h37">{a.title}</p>
            <Pill status={a.status} />
            <Menu items={detailMenu(a, actions)} label="Assignment actions" />
          </div>
          <p className="rg-owner"><FirmMark firm={a.firm} size={18} /> {f.name}{a.specialist ? <> · {a.specialist}</> : null}</p>
        </div>
        <ol className="rg-stepper" aria-label="Progress">
          {["Review context", "Prepare plan", "Handoff", "Outcome"].map((s, i) => (
            <li key={s} className={i < stage ? "is-done" : i === stage ? "is-now" : ""}>
              <span>{i < stage ? <DrawCheck size={12} /> : i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <div className="rg-stage" key={a.status}>{body}</div>
      </div>
    </div>
  );
}

/* ---------- other destinations ---------- */
/* Home: a calm dashboard under a meadow photo. Everything on it is live from app state. */
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const agoShort = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? "now" : s < 3600 ? `${Math.floor(s / 60)}m` : `${Math.floor(s / 3600)}h`; };
function HomeView({ items, agents, team, feed, stats, go }) {
  const on = useMounted(120);
  const now = useNow(5000);
  const d = new Date(now);
  const hr = d.getHours();
  const greet = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
  const date = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const needs = items.filter((x) => x.status === "new" || x.status === "review").slice(0, 4);
  const live = agents.filter((g) => g.state === "live");
  const runs = agents.reduce((n, g) => n + g.runs, 0);
  const week = DAYS.map((_, i) => team.reduce((n, p) => n + (p.week?.[i] || 0), 0));
  const today = (d.getDay() + 6) % 7;
  const done = items.filter((x) => x.status === "done").length;
  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in rg-home">
        <section className="rg-hero">
          <MeadowCanvas src="/rogo/meadow.webp" />
          <div className="rg-hero-in">
            <p className="rg-hero-date">{date}</p>
            <p className="rg-hero-h">{greet}, Michael</p>
            <p className="rg-hero-sub">{stats.review ? `${stats.review} ${stats.review === 1 ? "assignment needs" : "assignments need"} you.` : "Nothing needs you right now."} {live.length} {live.length === 1 ? "agent is" : "agents are"} running.</p>
            <div className="rg-hero-cta">
              <button type="button" className="rg-hero-btn" onClick={() => go("inbox")}>Open inbox <Glyph d={G.arrow} size={14} /></button>
              <button type="button" className="rg-hero-btn rg-hero-btn--glass" onClick={() => go("compose")}>New task</button>
            </div>
          </div>
          <div className="rg-glass">
            <div className="rg-glass-h"><span className="rg-glass-dot" /> Adapt today</div>
            <div className="rg-glass-stats">
              <div><p key={runs} className="rg-bump">{runs}</p><span>runs</span></div>
              <div><p key={runs + "h"} className="rg-bump">{Math.round(runs * 0.35)}h</p><span>saved</span></div>
              <div><p>{stats.reused}</p><span>reused</span></div>
            </div>
          </div>
        </section>

        <div className="rg-kpis">
          {[[stats.active, "Active assignments", "inbox"], [stats.review, "Awaiting review", "inbox"], [stats.live, "Live agents", "agents"], [done, "Delivered", "inbox"]].map(([n, l, to], i) => (
            <button key={l} type="button" className="rg-kpi rg-kpi--btn rg-rise" style={{ animationDelay: `${120 + i * 50}ms` }} onClick={() => go(to)}>
              <p className="rg-num24" key={n}><span className="rg-bump">{n}</span></p>
              <p className="rg-t12">{l}</p>
            </button>
          ))}
        </div>

        <div className="rg-home-grid">
          <div className="rg-card rg-rise" style={{ animationDelay: "220ms" }}>
            <div className="rg-viz-h"><p className="rg-t12m">Needs you</p><button type="button" className="rg-linkbtn" onClick={() => go("inbox")}>View all</button></div>
            <div className="rg-col4">
              {needs.map((x) => (
                <button key={x.id} type="button" className="rg-hrow" onClick={() => go("item", x.id)}>
                  <FirmMark firm={x.firm} size={28} />
                  <span className="rg-text">
                    <span className="rg-row-t">{x.title}</span>
                    <span className="rg-row-m">{FIRMS[x.firm].name}</span>
                  </span>
                  <Pill status={x.status} />
                </button>
              ))}
              {!needs.length && <p className="rg-t13">You're all caught up.</p>}
            </div>
          </div>

          <div className="rg-card rg-rise" style={{ animationDelay: "270ms" }}>
            <div className="rg-viz-h"><p className="rg-t12m">Agents running</p><button type="button" className="rg-linkbtn" onClick={() => go("agents")}>Manage</button></div>
            <div className="rg-col4">
              {agents.slice(0, 4).map((g) => (
                <button key={g.id} type="button" className="rg-hrow" onClick={() => go("agents")}>
                  <Orb seed={g.name} tone={g.orb} size={28} live={g.state === "live"} />
                  <span className="rg-text">
                    <span className="rg-row-t">{g.name}</span>
                    <span className="rg-row-m">{FIRMS[g.firm].name}</span>
                  </span>
                  <span className="rg-t12 rg-nowrap"><b key={g.runs} className="rg-bump rg-ink">{g.runs}</b> runs</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rg-card rg-rise" style={{ animationDelay: "320ms" }}>
            <div className="rg-viz-h"><p className="rg-t12m">Team throughput</p><p className="rg-t12">this week</p></div>
            <Columns values={week} on={on} hi={today} labels={DAYS} height={120} />
          </div>

          <div className="rg-card rg-rise" style={{ animationDelay: "370ms" }}>
            <div className="rg-viz-h"><p className="rg-t12m">Live activity</p><PixelGrid size={12} mode="wave" /></div>
            <ul className="rg-hfeed">
              {feed.slice(0, 5).map((e) => {
                const p = team.find((t) => t.id === e.who);
                return (
                  <li key={e.id} className="rg-feed-i">
                    {p ? <Avatar p={p} size={24} dot={false} /> : <span className="rg-av rg-av--adapt" style={{ width: 24, height: 24 }}><img src="/rogo/agent-dark.png" alt="" width={16} height={16} /></span>}
                    <p className="rg-t13 rg-ink"><b>{p ? p.name.split(" ")[0] : "Adapt"}</b> {e.text.charAt(0).toLowerCase() + e.text.slice(1)}</p>
                    <span className="rg-t12 rg-nowrap">{agoShort(now - e.at)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function AgentsView({ agents, onAgent }) {
  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in">
        <div className="rg-head">
          <p className="rg-h37">Agents</p>
        </div>
        <div className="rg-agents">
          {agents.map((g, i) => (
            <div key={g.id} className={`rg-card rg-agent rg-rise${g.fresh ? " is-fresh" : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
              <div className="rg-agent-top">
                <Orb seed={g.name} tone={g.orb} size={40} live={g.state === "live"} />
                <div className="rg-g2">
                  <p className="rg-t14">{g.name}</p>
                  <p className="rg-t12">{FIRMS[g.firm].name}</p>
                </div>
                <span className={`rg-state rg-state--${g.state}`}><i />{g.state}</span>
                <Menu label={`Actions for ${g.name}`} items={[
                  { label: "Run now", icon: G.bolt, disabled: g.state === "paused", onSelect: () => onAgent(g.id, "run") },
                  g.state === "paused"
                    ? { label: "Resume", icon: G.play, onSelect: () => onAgent(g.id, "resume") }
                    : { label: "Pause", icon: G.pause, onSelect: () => onAgent(g.id, "pause") },
                  { sep: true },
                  { label: "Remove agent", icon: G.trash, danger: true, onSelect: () => onAgent(g.id, "remove") },
                ]} />
              </div>
              <div className={`rg-spark${g.state === "live" ? " is-live" : ""}`} aria-hidden="true">
                {Array.from({ length: 24 }, (_, k) => <i key={k} style={{ animationDelay: `${(k * 137) % 1200}ms`, height: `${20 + ((k * 53 + g.id.length * 17) % 70)}%` }} />)}
              </div>
              <div className="rg-agent-foot">
                <span><b key={g.runs} className="rg-bump">{g.runs}</b> runs today</span>
                <span>{g.state === "paused" ? "Awaiting connection" : g.state === "scheduled" ? "Next run 6:00 pm" : `Last run ${ago(g.last)}`}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function IntelligenceView({ methods, lessons }) {
  const rows = Object.entries(methods).sort((x, y) => y[1].reused - x[1].reused);
  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in">
        <div className="rg-head">
          <p className="rg-h37">Intelligence</p>
        </div>
        <div className="rg-col16">
          <p className="rg-h21">Method library</p>
          <div className="rg-methods">
            {rows.map(([k, m], i) => {
              const rate = Math.round((m.wins / m.reused) * 100);
              return (
                <div key={k} className={`rg-method rg-rise${m.bumped ? " is-bumped" : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="rg-g2">
                    <p className="rg-t14">{m.title}</p>
                    <p className="rg-t12">From {m.source} · {m.owner}</p>
                  </div>
                  <div className="rg-method-stat"><b><Count to={m.reused} /></b><span>reuses</span></div>
                  <div className="rg-method-bar">
                    <div className="rg-progress rg-progress--thin"><i style={{ width: `${rate}%` }} /></div>
                    <span>{rate}% worked well</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="rg-col16">
          <p className="rg-h21">Recent lessons</p>
          <div className="rg-steps">
            {lessons.map((l, i) => (
              <React.Fragment key={l.text + i}>
                {i > 0 && <div className="rg-sep" />}
                <div className="rg-step" style={{ animationDelay: `${i * 60}ms` }}>
                  <FirmMark firm={l.firm} size={24} />
                  <div className="rg-text">
                    <p className="rg-t14">“{l.text}”</p>
                    <p className="rg-t13">{l.method} · {l.outcome} · {l.when}</p>
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LibraryView() {
  const [open, setOpen] = useState("deck");
  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in">
        <div className="rg-head">
          <p className="rg-h37">Library</p>
        </div>
        <div className="rg-lib">
          {Object.entries(PRECEDENTS).map(([k, p], i) => (
            <div key={k} className="rg-card rg-libcard rg-rise" style={{ animationDelay: `${i * 60}ms` }}>
              <Disclosure
                open={open === k}
                onToggle={(o) => setOpen(o ? k : null)}
                head={<span className="rg-g2"><span className="rg-t14">{p.title}</span><span className="rg-t12">{p.owner} · {p.source} · {p.date}</span></span>}
                meta={<span className="rg-badge">{p.reused} reuses</span>}
              >
                {(o) => (
                  <div className="rg-libbody">
                    {o && <Steps items={p.methods.map(([t, s]) => ({ t, s }))} />}
                  </div>
                )}
              </Disclosure>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function NewTask({ onClose, onCreate }) {
  const [firm, setFirm] = useState("halden");
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    const k = (e) => e.key === "Escape" && !e.defaultPrevented && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const ok = title.trim() && goal.trim();
  return (
    <div className="rg-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="rg-card rg-dialog" role="dialog" aria-label="New task" onSubmit={(e) => { e.preventDefault(); if (ok) onCreate({ firm, title: title.trim(), goal: goal.trim() }); }}>
        <div className="rg-dialog-head">
          <p className="rg-h23">New task</p>
          <button type="button" className="rg-x" onClick={onClose} aria-label="Close"><Svg d={CLOSE} /></button>
        </div>
        <div className="rg-field"><span className="rg-t12m">Firm</span>
          <Select label="Firm" value={firm} onChange={setFirm} className="rg-select--full"
            options={Object.entries(FIRMS).map(([k, f]) => ({ value: k, label: f.name, meta: f.sector, mark: <FirmMark firm={k} size={20} /> }))} />
        </div>
        <label className="rg-field"><span className="rg-t12m">Assignment</span>
          <input ref={ref} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. IC memo first drafts" />
        </label>
        <label className="rg-field"><span className="rg-t12m">Customer goal</span>
          <textarea rows={3} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. Draft investment committee memos from the deal team’s notes." />
        </label>
        <div className="rg-bar">
          <Btn ghost onClick={onClose}>Cancel</Btn>
          <button type="submit" className="rg-btn" disabled={!ok}>Create and analyze {I.arrow}</button>
        </div>
      </form>
    </div>
  );
}

/* ---------- the app ---------- */
const freshMethods = () => Object.fromEntries(Object.entries(PRECEDENTS).map(([k, p]) => [k, { ...p }]));

export default function RogoAdapt() {
  const [items, setItems] = useState(SEED);
  const [sel, setSel] = useState("a1");
  const [view, setView] = useState("home");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [agents, setAgents] = useState(AGENTS);
  const [methods, setMethods] = useState(freshMethods);
  const [lessons, setLessons] = useState(LESSONS);
  const [toasts, setToasts] = useState([]);
  const [composer, setComposer] = useState(false);
  const [mDetail, setMDetail] = useState(false);
  const [team, setTeam] = useState(TEAM);
  const [feed, setFeed] = useState(() => FEED.map((e, i) => ({ ...e, id: `f${i}`, at: Date.now() - e.s * 1000 })));
  const [person, setPerson] = useState(null);
  const [sort, setSort] = useState("newest");
  const [fly, setFly] = useState(null);
  const timers = useRef([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const later = useCallback((ms, fn) => { timers.current.push(setTimeout(fn, ms)); }, []);
  const patch = useCallback((id, p) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...(typeof p === "function" ? p(x) : p) } : x))), []);
  const log = useCallback((who, text, firm) => {
    setFeed((f) => [{ id: Math.random().toString(36).slice(2), who, text, firm, at: Date.now() }, ...f].slice(0, 30));
  }, []);
  const toast = useCallback((title, body) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-2), { id, title, body }]);
    later(4600, () => setToasts((t) => t.filter((x) => x.id !== id)));
  }, [later]);

  /* page chrome: fonts, and hide the portfolio's own nav while the app is open */
  useEffect(() => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = FONT_HREF;
    document.head.appendChild(l);
    document.body.classList.add("rogo-fullscreen");
    const ts = timers.current;
    return () => { l.remove(); document.body.classList.remove("rogo-fullscreen"); ts.forEach(clearTimeout); };
  }, []);

  const analyze = useCallback((id) => {
    const a = itemsRef.current.find((x) => x.id === id);
    if (a) log("adapt", `Started analyzing · ${a.title}`, a.firm);
    patch(id, { status: "analyzing", phase: 0 });
    [900, 2000, 3000, 3900].forEach((t, i) => later(t, () => patch(id, { phase: i + 1 })));
    later(4700, () => patch(id, { status: "review", phase: 0 }));
  }, [patch, later, log]);

  /* opening a fresh assignment starts its analysis, the way Adapt would on arrival */
  useEffect(() => {
    const a = items.find((x) => x.id === sel);
    if (a && a.status === "new") analyze(a.id);
  }, [sel, items, analyze]);

  /* the live queue: a new assignment arrives, agents keep running */
  useEffect(() => {
    later(9000, () => {
      setItems((xs) => (xs.some((x) => x.id === INCOMING.id) ? xs : [{ ...INCOMING, arrived: true }, ...xs]));
      toast("New assignment", `${FIRMS[INCOMING.firm].name} · ${INCOMING.title}`);
    });
    const id = setInterval(() => {
      setAgents((gs) => gs.map((g) => {
        if (g.state !== "live") return g;
        const ran = Math.random() < 0.35;
        return { ...g, runs: g.runs + (ran ? 1 : 0), last: ran ? 0 : g.last + 2 };
      }));
    }, 2000);
    let k = 0;
    const amb = setInterval(() => {
      const [who, text, firm] = AMBIENT[k % AMBIENT.length];
      k += 1;
      log(who, text, firm);
    }, 7000);
    return () => { clearInterval(id); clearInterval(amb); };
  }, [later, toast, log]);

  const actions = {
    patch,
    go: (id, status) => patch(id, { status }),
    approve: (id, who) => {
      const a = itemsRef.current.find((x) => x.id === id);
      log("mr", `Handed off to ${who.split(" ")[0]} · ${a.title}`, a.firm);
      patch(id, { status: "approving", phase: 0, specialist: who });
      [650, 1300, 1950, 2600].forEach((t, i) => later(t, () => patch(id, { phase: i + 1 })));
      later(3400, () => patch(id, { status: "handoff", phase: 0 }));
    },
    pilot: (id) => {
      const a = itemsRef.current.find((x) => x.id === id);
      patch(id, { status: "pilot", done: 0 });
      for (let k = 1; k <= a.pilot.n; k += 1) later(k * 380, () => patch(id, { done: k }));
      later(a.pilot.n * 380 + 700, () => {
        patch(id, (x) => ({ status: "outcome", outcome: x.pilot.flag ? "Needed changes" : "Worked well", lesson: x.lesson || x.lessonDefault }));
        toast("Pilot finished", `${FIRMS[a.firm].name} · ready for your review`);
        log("adapt", `Pilot finished · ${a.title}`, a.firm);
      });
    },
    record: (id) => {
      const a = itemsRef.current.find((x) => x.id === id);
      patch(id, { status: "recording" });
      later(1500, () => {
        patch(id, { status: "done" });
        const own = a.mode === "custom";
        if (!own) setMethods((m) => ({ ...m, [a.precedent]: { ...m[a.precedent], reused: m[a.precedent].reused + 1, wins: m[a.precedent].wins + (a.outcome === "Worked well" ? 1 : 0), bumped: true } }));
        setLessons((ls) => [{ firm: a.firm, method: own ? "Custom workflow" : PRECEDENTS[a.precedent].title, text: a.lesson || a.lessonDefault, outcome: a.outcome, when: "Just now" }, ...ls]);
        setAgents((gs) => [{ id: `g-${id}`, name: a.title, firm: a.firm, state: a.outcome === "Worked well" ? "live" : "scheduled", runs: 0, last: 0, fresh: true }, ...gs.filter((g) => g.id !== `g-${id}`)]);
        toast("Outcome recorded", "Method library updated with the lesson only.");
        log("mr", `Recorded an outcome · ${a.title}`, a.firm);
      });
    },
    next: () => {
      const n = itemsRef.current.find((x) => x.status === "new" || x.status === "review");
      if (n) setSel(n.id);
    },
    rerun: (id) => {
      patch(id, { include: null, mode: null });
      analyze(id);
    },
    reassign: (id, who) => {
      const a = itemsRef.current.find((x) => x.id === id);
      patch(id, { specialist: who });
      toast("Reassigned", `${a.title} · ${who}`);
      log("mr", `Reassigned to ${who.split(" ")[0]} · ${a.title}`, a.firm);
    },
    viewTeam: (a) => {
      const t = TEAM.find((x) => x.name === (a.specialist || "Michael Reed"));
      setView("team");
      setMDetail(false);
      setPerson(t.id);
    },
    copy: (a) => {
      const url = `${window.location.origin}/rogo#${a.id}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      toast("Link copied", a.title);
    },
    archive: (id) => {
      const a = itemsRef.current.find((x) => x.id === id);
      const rest = itemsRef.current.filter((x) => x.id !== id);
      setItems(rest);
      setSel(rest.find((x) => x.status === "new" || x.status === "review")?.id || rest[0]?.id || null);
      setMDetail(false);
      toast("Archived", a.title);
      log("mr", `Archived · ${a.title}`, a.firm);
    },
  };

  const teamAct = {
    message: (pid) => {
      const t = team.find((x) => x.id === pid);
      toast("Message sent", `To ${t.name}`);
    },
    assignNext: (pid) => {
      const t = team.find((x) => x.id === pid);
      const n = itemsRef.current.find((x) => (x.status === "new" || x.status === "review") && x.specialist !== t.name);
      if (!n) { toast("Queue is clear", "Nothing waiting to assign."); return; }
      patch(n.id, { specialist: t.name });
      toast("Assigned", `${n.title} · ${t.name}`);
      log("mr", `Assigned to ${t.name.split(" ")[0]} · ${n.title}`, n.firm);
    },
    focus: (pid) => setTeam((ts) => ts.map((x) => (x.id === pid ? { ...x, status: x.status === "focus" ? "online" : "focus" } : x))),
    openFirm: (firm) => {
      setPerson(null);
      setView("inbox");
      setFilter("all");
      setQuery(FIRMS[firm].name);
      setMDetail(false);
    },
    openAgents: () => { setPerson(null); setView("agents"); },
    openItem: (id) => {
      setPerson(null);
      setView("inbox");
      setFilter("all");
      setQuery("");
      setSel(id);
      setMDetail(true);
    },
  };

  const onAgent = (gid, what) => {
    const g = agents.find((x) => x.id === gid);
    if (what === "remove") { setAgents((gs) => gs.filter((x) => x.id !== gid)); toast("Agent removed", g.name); return; }
    setAgents((gs) => gs.map((x) => {
      if (x.id !== gid) return x;
      if (what === "run") return { ...x, runs: x.runs + 1, last: 0 };
      if (what === "pause") return { ...x, state: "paused" };
      return { ...x, state: "live", last: 0 };
    }));
    toast(what === "run" ? "Run started" : what === "pause" ? "Agent paused" : "Agent resumed", g.name);
    if (what === "run") log("adapt", `Ran ${g.name}`, g.firm);
  };

  const create = ({ firm, title, goal }) => {
    const id = `t${Date.now()}`;
    const m = guessMatch(`${title} ${goal}`);
    const item = {
      owner: "Michael Reed", outcome: null, lesson: "", phase: 0, done: 0, include: null,
      id, firm, title, goal, ...m, status: "new", time: "Just now", arrived: true,
      extra: m.match === "partial" ? [["Agree the output with the champion", "Confirm audience, length and sign-off."]] : undefined,
      pilot: { noun: "sample outputs", n: 10, flag: m.match === "strong" ? "" : "One output needed a manual fix." },
      lessonDefault: "Agree on the output format before the pilot.",
    };
    setItems((xs) => [item, ...xs]);
    setComposer(false);
    setView("inbox");
    setFilter("all");
    setQuery("");
    setSel(id);
    setMDetail(true);
    toast("Task created", `${FIRMS[firm].name} · Adapt is analyzing`);
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setItems(SEED.map((x) => ({ ...x })));
    setAgents(AGENTS);
    setMethods(freshMethods());
    setLessons(LESSONS);
    setTeam(TEAM);
    setPerson(null);
    setSort("newest");
    setToasts([]);
    setView("inbox");
    setFilter("all");
    setQuery("");
    setMDetail(false);
    setSel(null);
    setTimeout(() => setSel("a1"), 0);
  };

  const counts = useMemo(() => {
    const c = { all: items.length, review: 0, progress: 0, done: 0 };
    items.forEach((x) => { c[bucket(x.status)] += 1; });
    return c;
  }, [items]);
  const filtered = items.filter((x) => (filter === "all" || bucket(x.status) === filter) && `${x.title} ${FIRMS[x.firm].name} ${FIRMS[x.firm].sector}`.toLowerCase().includes(query.toLowerCase()));
  const shown = sort === "match" ? [...filtered].sort((x, y) => y.score - x.score) : sort === "firm" ? [...filtered].sort((x, y) => FIRMS[x.firm].name.localeCompare(FIRMS[y.firm].name)) : filtered;
  const current = items.find((x) => x.id === sel) || null;
  const stats = {
    active: items.filter((x) => x.status !== "done").length,
    review: counts.review,
    live: agents.filter((g) => g.state === "live").length,
    reused: Object.values(methods).reduce((n, m) => n + m.reused, 0),
  };
  const hasNext = items.some((x) => x.id !== sel && (x.status === "new" || x.status === "review"));
  const liveAgents = agents.filter((g) => g.state === "live").length;

  const NAV = [
    ["home", "Home", <span className="rg-ico rg-ico--g" style={{ width: 16, height: 16 }}><Glyph d={G.home} /></span>, 0, "Home"],
    ["inbox", "Inbox", I.inbox, counts.review, "Inbox"],
    ["agents", "Agents", I.agent, liveAgents, "Agents"],
    ["intelligence", "Intelligence", I.spark, 0, "Insights"],
    ["library", "Library", I.books, 0, "Library"],
    ["team", "Team", <span className="rg-ico rg-ico--g" style={{ width: 16, height: 16 }}><Glyph d={G.team} /></span>, 0, "Team"],
  ];

  return (
    <main className={`rogo-page rg-app v-${view}${mDetail ? " m-detail" : ""}`}>
      <aside className="rg-side">
        <div className="rg-col24">
          <p className="rg-logo">ROGO</p>
          <div className="rg-col8">
          <button type="button" className="rg-nav rg-nav--new" onClick={() => setComposer(true)} aria-label="New task">{I.compose}<span>New Task</span></button>
          <div className="rg-col8 rg-navs">
            {NAV.map(([k, label, ic, badge, short]) => (
              <button key={k} type="button" className={`rg-nav${view === k ? " rg-nav--on" : ""}`} aria-current={view === k ? "page" : undefined} onClick={() => { setView(k); setMDetail(false); }}>
                {ic}<span className="rg-nav-l">{label}</span><span className="rg-nav-s" aria-hidden="true">{short}</span>{badge ? <em key={badge} className="rg-bump">{badge}</em> : null}
              </button>
            ))}
          </div>
          </div>
        </div>
        <div className="rg-side-foot">
          <div className="rg-live"><i /> Live demo · fictional data</div>
          <div className="rg-profile">
            <div className="rg-mono">MR</div>
            <div className="rg-g2">
              <p className="rg-t12s">Michael Reed</p>
              <button type="button" className="rg-reset" onClick={reset}>Reset demo</button>
            </div>
          </div>
        </div>
      </aside>

      {view === "home" ? (
        <HomeView items={items} agents={agents} team={team} feed={feed} stats={stats} go={(to, id) => (to === "compose" ? setComposer(true) : to === "item" ? teamAct.openItem(id) : setView(to))} />
      ) : view === "inbox" ? (
        <>
          <section className="rg-inbox" data-lenis-prevent>
            <div className="rg-inbox-head">
              <p className="rg-h35">Inbox</p>
              <Menu
                label="Sort inbox"
                renderTrigger={({ open, toggle, ref }) => (
                  <button ref={ref} type="button" className={`rg-chipbtn${open ? " is-open" : ""}`} onClick={toggle} aria-haspopup="menu" aria-expanded={open}>
                    <Glyph d={G.sort} size={14} /> {{ newest: "Newest", match: "Best match", firm: "Firm" }[sort]}
                  </button>
                )}
                items={[
                  { label: "Newest", checked: sort === "newest", onSelect: () => setSort("newest") },
                  { label: "Best match", checked: sort === "match", onSelect: () => setSort("match") },
                  { label: "Firm", checked: sort === "firm", onSelect: () => setSort("firm") },
                ]}
              />
            </div>
            <label className="rg-search">
              <Svg d={SEARCH} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search firms or assignments" aria-label="Search" />
            </label>
            <div className="rg-filters" role="tablist">
              {FILTERS.map(([k, l]) => (
                <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? "is-on" : ""} onClick={() => setFilter(k)}>
                  {l} <span>{counts[k]}</span>
                </button>
              ))}
            </div>
            <div className="rg-list">
              {shown.map((x) => (
                <button key={x.id} type="button" className={`rg-row${x.id === current?.id ? " is-on" : ""}${x.arrived ? " is-new" : ""}`} onClick={(e) => { setFly({ id: x.id, rect: e.currentTarget.getBoundingClientRect(), n: Date.now() }); setSel(x.id); setMDetail(true); }}>
                  <FirmMark firm={x.firm} />
                  <span className="rg-text">
                    <span className="rg-row-t">{x.title}</span>
                    <span className="rg-row-m">{FIRMS[x.firm].name} · {x.time}</span>
                    <Pill status={x.status} />
                  </span>
                </button>
              ))}
              {!shown.length && <p className="rg-empty">Nothing here.</p>}
            </div>
          </section>
          {current ? <Detail a={current} actions={actions} hasNext={hasNext} fly={fly} onBackMobile={() => setMDetail(false)} /> : <div className="rg-work" />}
        </>
      ) : view === "agents" ? (
        <AgentsView agents={agents} onAgent={onAgent} />
      ) : view === "intelligence" ? (
        <IntelligenceView methods={methods} lessons={lessons} />
      ) : view === "team" ? (
        <TeamView team={team} items={items} agents={agents} feed={feed} stats={stats} person={person} setPerson={setPerson} act={teamAct} />
      ) : (
        <LibraryView />
      )}

      <div className="rg-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="rg-toast">
            <PixelGrid size={22} mode="check" />
            <div className="rg-g2"><p className="rg-t14">{t.title}</p><p className="rg-t12">{t.body}</p></div>
          </div>
        ))}
      </div>
      {composer && <NewTask onClose={() => setComposer(false)} onCreate={create} />}
    </main>
  );
}
