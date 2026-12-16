import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PixelGrid from "./PixelGrid";
import { FIRMS, PRECEDENTS, DISCOVERY, BUILD_STEP, SPECIALISTS, SEED, INCOMING, AGENTS, LESSONS, guessMatch } from "./data";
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
  ["wave", "Searching 214 authorized rollout summaries"],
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
                <p className="rg-t13">{it.s}</p>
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
  const found = useCountUp(a.phase >= 1 ? 214 : 0, 1100);
  const labels = ANALYSIS.map(([, l], i) => (i === 1 && a.phase >= 1 ? `Searching ${found} authorized rollout summaries` : l));
  return (
    <div className="rg-analyze">
      <PixelGrid size={132} mode={mode} label="Adapt is analyzing" />
      <div className="rg-analyze-log">
        <p className="rg-h23">{a.phase >= 4 ? "Analysis complete" : "Adapt is reviewing context"}</p>
        <Log items={labels} phase={a.phase} />
        <p className="rg-t12">Only authorized summaries are read. Customer files never leave their firm.</p>
      </div>
    </div>
  );
}

function Review({ a, onNext }) {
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
        <div className="rg-rule" />
        <div className="rg-evidence">
          <p className="rg-t14">Approved evidence</p>
          <p className="rg-t13 rg-t13--ev">
            {p.owner}’s rollout at {p.source} (authorized summary, {p.date}) · {FIRMS[a.firm].name} assignment
          </p>
        </div>
      </div>
      <div className="rg-col16 rg-rise" style={{ animationDelay: "120ms" }}>
        <p className="rg-h21">{a.match === "none" ? "Discovery steps" : "Methods to carry forward"}</p>
        <Steps items={steps} numbered={a.match === "none"} />
      </div>
      <Note icon={I.lock} title="Private context stays with its firm." body="No customer files, prompts, figures, or configurations transfer." />
      <Bar hint={a.match === "none" ? "Fresh discovery recommended" : `${steps.filter((s) => s.reused).length} reusable methods found`}>
        <Btn onClick={onNext}>{a.match === "none" ? "Prepare discovery plan" : "Prepare rollout plan"} {I.arrow}</Btn>
      </Bar>
    </>
  );
}

function Plan({ a, update, onBack, onApprove }) {
  const steps = planSteps(a);
  const include = a.include || steps.map(() => true);
  const count = include.filter(Boolean).length;
  const [who, setWho] = useState(SPECIALISTS[0]);
  return (
    <>
      <div className="rg-col16 rg-rise">
        <div className="rg-g2">
          <p className="rg-h23">{a.match === "none" ? "Draft discovery plan" : "Draft rollout plan"}</p>
          <p className="rg-t13">Untick any step you want to leave out. The specialist sees exactly this list.</p>
        </div>
        <Steps items={steps} include={include} onToggle={(i) => update({ include: include.map((v, k) => (k === i ? !v : v)) })} />
      </div>
      <div className="rg-row2 rg-rise" style={{ animationDelay: "120ms" }}>
        <Note icon={I.lock} title="Validate before approval." body="The customer champion and specialist review the workflow locally." />
        <label className="rg-field">
          <span className="rg-t12m">Specialist</span>
          <select value={who} onChange={(e) => setWho(e.target.value)}>
            {SPECIALISTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      <Bar hint={`${count} of ${steps.length} steps included`}>
        <Btn ghost onClick={onBack}>{I.left} Back to context</Btn>
        <Btn onClick={() => onApprove(who)} disabled={!count}>{I.checkBtn} Approve handoff</Btn>
      </Bar>
    </>
  );
}

function Approving({ a }) {
  return (
    <div className="rg-analyze">
      <PixelGrid size={132} mode={a.phase >= 4 ? "check" : "ripple"} label="Handing off" />
      <div className="rg-analyze-log">
        <p className="rg-h23">{a.phase >= 4 ? "Handoff approved" : "Preparing the handoff"}</p>
        <Log items={HANDOFF} phase={a.phase} />
        <p className="rg-t12">No live action is sent to {FIRMS[a.firm].name}.</p>
      </div>
    </div>
  );
}

function Handoff({ a, onPilot }) {
  const steps = planSteps(a);
  const used = steps.filter((s, i) => s.reused && (!a.include || a.include[i] !== false)).length;
  return (
    <>
      <div className="rg-rise">
        <Note tinted icon={<DrawCheck />} title={a.match === "none" ? "Discovery plan approved" : "Implementation plan approved"} body={`Ready for handoff to ${a.specialist || SPECIALISTS[0]}. No live action is sent.`} />
      </div>
      <div className="rg-totals rg-rise" style={{ animationDelay: "100ms" }}>
        {[[used, "Reused methods"], [0, "Private files transferred"], [1, "Specialist-approved plan"]].map(([n, l]) => (
          <div key={l} className="rg-total">
            <p className="rg-num24"><Count to={n} /></p>
            <p className="rg-t12">{l}</p>
          </div>
        ))}
      </div>
      <div className="rg-card rg-rise rg-pilot-intro" style={{ animationDelay: "180ms" }}>
        <p className="rg-t14">Next: a supervised pilot</p>
        <p className="rg-t13">Adapt runs the plan on {a.pilot.n} {a.pilot.noun} in a sandbox. A reviewer checks every result.</p>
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
        <PixelGrid size={44} mode="wave" />
        <div className="rg-g2">
          <p className="rg-h23">Pilot running</p>
          <p className="rg-t13">Processing {n} {a.pilot.noun} in a sandbox · {a.done} of {n} reviewed</p>
        </div>
      </div>
      <div className="rg-progress"><i style={{ width: `${(a.done / n) * 100}%` }} /></div>
      <div className="rg-cells">
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className={i < a.done ? (i === flagAt ? "is-flag" : "is-pass") : i === a.done ? "is-now" : ""} title={`${a.pilot.noun} ${i + 1}`} />
        ))}
      </div>
      <p className="rg-t12">{a.done > flagAt && flagAt >= 0 ? `Flagged: ${a.pilot.flag}` : "No issues so far."}</p>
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
            {a.pilot.n - flagged} of {a.pilot.n} {a.pilot.noun} passed review{flagged ? `. ${a.pilot.flag}` : "."} How did the method perform?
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
          <span className="rg-t12m">Implementation lesson</span>
          <textarea className="rg-lesson" rows={2} value={a.lesson} onChange={(e) => update({ lesson: e.target.value })} />
        </label>
      </div>
      <Bar hint="Only the outcome and lesson are saved. No profile update will be made.">
        <Btn onClick={onRecord} disabled={!a.outcome}>{I.checkBtn} Record outcome</Btn>
      </Bar>
    </>
  );
}

function Recording() {
  return (
    <div className="rg-analyze">
      <PixelGrid size={132} mode="check" label="Outcome recorded" />
      <div className="rg-analyze-log">
        <p className="rg-h23">Recording outcome</p>
        <p className="rg-t13">Updating the method library with the lesson only.</p>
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
          <p className="rg-t12m">Implementation lesson</p>
          <div className="rg-lesson">{a.lesson || "No lesson recorded."}</div>
        </div>
      </div>
      <div className="rg-rise" style={{ animationDelay: "120ms" }}>
        <Note tinted icon={<DrawCheck />} title="Outcome recorded" body="An Intelligence update requires separate authorization." />
      </div>
      <Bar>
        <Btn onClick={onNext} disabled={!hasNext}>{hasNext ? "Review next assignment" : "Queue is clear"} {I.arrow}</Btn>
      </Bar>
    </>
  );
}

function Detail({ a, actions, hasNext, onBackMobile }) {
  const f = FIRMS[a.firm];
  const stage = STAGE[a.status];
  let body;
  switch (a.status) {
    case "new":
    case "analyzing": body = <Analyzing a={a} />; break;
    case "review": body = <Review a={a} onNext={() => actions.go(a.id, "plan")} />; break;
    case "plan": body = <Plan a={a} update={(p) => actions.patch(a.id, p)} onBack={() => actions.go(a.id, "review")} onApprove={(who) => actions.approve(a.id, who)} />; break;
    case "approving": body = <Approving a={a} />; break;
    case "handoff": body = <Handoff a={a} onPilot={() => actions.pilot(a.id)} />; break;
    case "pilot": body = <Pilot a={a} />; break;
    case "outcome": body = <Outcome a={a} update={(p) => actions.patch(a.id, p)} onRecord={() => actions.record(a.id)} />; break;
    case "recording": body = <Recording />; break;
    default: body = <Done a={a} onNext={actions.next} hasNext={hasNext} />;
  }
  return (
    <div className="rg-work" data-lenis-prevent>
      <div className="rg-work-in" key={a.id}>
        <button type="button" className="rg-mback" onClick={onBackMobile}>{I.left} Inbox</button>
        <div className="rg-head">
          <p className="rg-crumb">Implementation  /  {f.name}</p>
          <div className="rg-title-row">
            <p className="rg-h37">{a.title}</p>
            <Pill status={a.status} />
          </div>
          <p className="rg-t14r">{a.goal}</p>
          <p className="rg-owner">
            <FirmMark firm={a.firm} size={18} /> {f.sector} · {a.owner} · Suggested by Adapt
          </p>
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
function AgentsView({ agents }) {
  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in">
        <div className="rg-head">
          <p className="rg-crumb">Workspace</p>
          <p className="rg-h37">Agents</p>
          <p className="rg-t14r">Agents running for your firms. Each one only sees its own firm’s data.</p>
        </div>
        <div className="rg-agents">
          {agents.map((g, i) => (
            <div key={g.id} className={`rg-card rg-agent rg-rise${g.fresh ? " is-fresh" : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
              <div className="rg-agent-top">
                <FirmMark firm={g.firm} />
                <div className="rg-g2">
                  <p className="rg-t14">{g.name}</p>
                  <p className="rg-t12">{FIRMS[g.firm].name}</p>
                </div>
                <span className={`rg-state rg-state--${g.state}`}>{g.state === "live" ? <PixelGrid size={11} mode="wave" /> : <i />}{g.state}</span>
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
          <p className="rg-crumb">Workspace</p>
          <p className="rg-h37">Intelligence</p>
          <p className="rg-t14r">Methods Adapt has learned from authorized rollouts, and how they performed.</p>
        </div>
        <div className="rg-rise"><Note tinted icon={I.lock} title="Methods only." body="No customer files, prompts, figures or configurations are stored here." /></div>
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
          <p className="rg-crumb">Workspace</p>
          <p className="rg-h37">Library</p>
          <p className="rg-t14r">Authorized rollout summaries. These are the only sources Adapt reads.</p>
        </div>
        <div className="rg-lib">
          {Object.entries(PRECEDENTS).map(([k, p], i) => (
            <div key={k} className={`rg-card rg-libcard rg-rise${open === k ? " is-open" : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
              <button type="button" className="rg-libhead" onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}>
                <div className="rg-g2">
                  <p className="rg-t14">{p.title}</p>
                  <p className="rg-t12">{p.owner} · {p.source} · {p.date}</p>
                </div>
                <span className="rg-badge">Authorized summary</span>
              </button>
              {open === k && (
                <div className="rg-libbody">
                  <Steps items={p.methods.map(([t, s]) => ({ t, s }))} />
                </div>
              )}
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
    const k = (e) => e.key === "Escape" && onClose();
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
        <label className="rg-field"><span className="rg-t12m">Firm</span>
          <select value={firm} onChange={(e) => setFirm(e.target.value)}>
            {Object.entries(FIRMS).map(([k, f]) => <option key={k} value={k}>{f.name} · {f.sector}</option>)}
          </select>
        </label>
        <label className="rg-field"><span className="rg-t12m">Assignment</span>
          <input ref={ref} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. IC memo first drafts" />
        </label>
        <label className="rg-field"><span className="rg-t12m">Customer goal</span>
          <textarea rows={3} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. Draft investment committee memos from the deal team’s notes." />
        </label>
        <p className="rg-t12">Adapt looks for an authorized precedent as soon as you create it.</p>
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
  const [view, setView] = useState("inbox");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [agents, setAgents] = useState(AGENTS);
  const [methods, setMethods] = useState(freshMethods);
  const [lessons, setLessons] = useState(LESSONS);
  const [toasts, setToasts] = useState([]);
  const [composer, setComposer] = useState(false);
  const [mDetail, setMDetail] = useState(false);
  const timers = useRef([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const later = useCallback((ms, fn) => { timers.current.push(setTimeout(fn, ms)); }, []);
  const patch = useCallback((id, p) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...(typeof p === "function" ? p(x) : p) } : x))), []);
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
    patch(id, { status: "analyzing", phase: 0 });
    [900, 2000, 3000, 3900].forEach((t, i) => later(t, () => patch(id, { phase: i + 1 })));
    later(4700, () => patch(id, { status: "review", phase: 0 }));
  }, [patch, later]);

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
    return () => clearInterval(id);
  }, [later, toast]);

  const actions = {
    patch,
    go: (id, status) => patch(id, { status }),
    approve: (id, who) => {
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
      });
    },
    record: (id) => {
      const a = itemsRef.current.find((x) => x.id === id);
      patch(id, { status: "recording" });
      later(1500, () => {
        patch(id, { status: "done" });
        setMethods((m) => ({ ...m, [a.precedent]: { ...m[a.precedent], reused: m[a.precedent].reused + 1, wins: m[a.precedent].wins + (a.outcome === "Worked well" ? 1 : 0), bumped: true } }));
        setLessons((ls) => [{ firm: a.firm, method: PRECEDENTS[a.precedent].title, text: a.lesson || a.lessonDefault, outcome: a.outcome, when: "Just now" }, ...ls]);
        setAgents((gs) => [{ id: `g-${id}`, name: a.title, firm: a.firm, state: a.outcome === "Worked well" ? "live" : "scheduled", runs: 0, last: 0, fresh: true }, ...gs.filter((g) => g.id !== `g-${id}`)]);
        toast("Outcome recorded", "Method library updated with the lesson only.");
      });
    },
    next: () => {
      const n = itemsRef.current.find((x) => x.status === "new" || x.status === "review");
      if (n) setSel(n.id);
    },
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
  const shown = items.filter((x) => (filter === "all" || bucket(x.status) === filter) && `${x.title} ${FIRMS[x.firm].name} ${FIRMS[x.firm].sector}`.toLowerCase().includes(query.toLowerCase()));
  const current = items.find((x) => x.id === sel) || null;
  const hasNext = items.some((x) => x.id !== sel && (x.status === "new" || x.status === "review"));
  const liveAgents = agents.filter((g) => g.state === "live").length;

  const NAV = [
    ["inbox", "Inbox", I.inbox, counts.review],
    ["agents", "Agents", I.agent, liveAgents],
    ["intelligence", "Intelligence", I.spark],
    ["library", "Library", I.books],
  ];

  return (
    <main className={`rogo-page rg-app${mDetail ? " m-detail" : ""}`}>
      <aside className="rg-side">
        <div className="rg-col24">
          <p className="rg-logo">ROGO</p>
          <div className="rg-col8 rg-navs">
            <button type="button" className="rg-nav rg-nav--new" onClick={() => setComposer(true)}>{I.compose}<span>New Task</span></button>
            {NAV.map(([k, label, ic, badge]) => (
              <button key={k} type="button" className={`rg-nav${view === k ? " rg-nav--on" : ""}`} onClick={() => { setView(k); setMDetail(false); }}>
                {ic}<span>{label}</span>{badge ? <em key={badge} className="rg-bump">{badge}</em> : null}
              </button>
            ))}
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

      {view === "inbox" ? (
        <>
          <section className="rg-inbox" data-lenis-prevent>
            <p className="rg-h35">Inbox</p>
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
                <button key={x.id} type="button" className={`rg-row${x.id === current?.id ? " is-on" : ""}${x.arrived ? " is-new" : ""}`} onClick={() => { setSel(x.id); setMDetail(true); }}>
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
          {current ? <Detail a={current} actions={actions} hasNext={hasNext} onBackMobile={() => setMDetail(false)} /> : <div className="rg-work" />}
        </>
      ) : view === "agents" ? (
        <AgentsView agents={agents} />
      ) : view === "intelligence" ? (
        <IntelligenceView methods={methods} lessons={lessons} />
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
