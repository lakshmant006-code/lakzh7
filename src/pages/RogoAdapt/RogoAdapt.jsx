import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./RogoAdapt.css";

/* Adapt for Rogo (/rogo): a concept page with the Figma prototype rebuilt as a clickable 1440x1024 screen.
   Screens follow the Figma flow: 01 review (relevant precedent), 02 review (no match), 03 draft plan,
   04 approved handoff, 05 pilot outcome, 06 completed. */

const A = (f) => `/rogo/${f}`;
const FONT_HREF = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Libre+Baskerville&display=swap";

const SCREENS = [
  ["review", "Review · precedent"],
  ["firmC", "Review · no match"],
  ["plan", "Draft rollout plan"],
  ["handoff", "Approved handoff"],
  ["pilot", "Pilot outcome"],
  ["done", "Completed"],
];

const OUTCOMES = ["Worked well", "Needed changes", "Didn’t help"];

const ASSIGNMENTS = [
  { id: "b", icon: "agent-stone.png", title: "Presentation workflow rollout", meta: "Firm B · Needs review" },
  { id: "c", icon: "agent-blue.png", title: "Internal reporting connection", meta: "Firm C · Needs review" },
  { id: "d", icon: "agent-light.png", title: "Recurring research brief", meta: "Firm D · Completed" },
];

const FIRM_B = { crumb: "Implementation  /  Firm B", title: "Presentation workflow rollout", goal: "Set up a presentation agent for the firm’s house style." };
const FIRM_C = { crumb: "Implementation  /  Firm C", title: "Internal reporting connection", goal: "Connect an internal reporting system to Rogo." };

const METHODS = [
  ["Collect approved output examples", "Confirm the target format."],
  ["Agree on acceptance criteria", "Define success with the champion."],
  ["Plan a pilot and reviewer sign-off", "Review the first draft before rollout."],
];
const DISCOVERY = [
  ["Meet the customer champion", "Confirm the integration goal."],
  ["Map authorized sources and permissions", "Identify access limits."],
  ["Design a pilot with the specialist", "Agree on tests and ownership."],
];

const Icon = ({ src, w, h, inset }) => (
  <span className="rg-ico" style={{ width: 16, height: 16 }}>
    <img src={A(src)} alt="" width={w} height={h} style={{ position: "absolute", ...inset }} />
  </span>
);
const Check = () => <Icon src="icon-check.svg" w={10.43} h={7.77} inset={{ left: 2.78, top: 3.45 }} />;
const CheckBtn = () => <Icon src="icon-check-btn.svg" w={10.33} h={7.67} inset={{ left: 2.83, top: 3.5 }} />;
const Arrow = () => <Icon src="icon-arrow.svg" w={11} h={9} inset={{ left: 2.17, top: 3.5 }} />;
const Left = () => <Icon src="icon-left.svg" w={11.1} h={9.1} inset={{ left: 2.78, top: 3.45 }} />;
const Lock = () => <Icon src="icon-lock.svg" w={10.43} h={13.1} inset={{ left: 2.78, top: 1.45 }} />;

function Steps({ items, done }) {
  return (
    <div className="rg-steps">
      {items.map(([t, s], i) => (
        <React.Fragment key={t}>
          {i > 0 && <div className="rg-sep" />}
          <div className="rg-step">
            <div className="rg-marker">
              {done ? (
                <span className="rg-ico" style={{ width: 15, height: 15 }}>
                  <img src={A("icon-check-sm.svg")} alt="" style={{ position: "absolute", left: 2.61, top: 3.23, width: 9.78, height: 7.28 }} />
                </span>
              ) : (
                <span className="rg-num">{i + 1}</span>
              )}
            </div>
            <div className="rg-text">
              <p className="rg-t14">{t}</p>
              <p className="rg-t13">{s}</p>
            </div>
          </div>
        </React.Fragment>
      ))}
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

function Btn({ children, onClick, ghost }) {
  return (
    <button type="button" className={ghost ? "rg-btn rg-btn--ghost" : "rg-btn"} onClick={onClick}>
      {children}
    </button>
  );
}

function Recommendation({ title, sub, badge, muted, firm }) {
  return (
    <div className="rg-card rg-rec">
      <div className="rg-label">
        <img src={A("agent-dark.png")} alt="" width={18} height={18} />
        <span>Adapt recommendation</span>
      </div>
      <div className="rg-g2">
        <p className="rg-h23">{title}</p>
        <p className="rg-t13">{sub}</p>
      </div>
      <span className={muted ? "rg-badge rg-badge--muted" : "rg-badge"}>{badge}</span>
      <div className="rg-rule" />
      <div className="rg-evidence">
        <p className="rg-t14">Approved evidence</p>
        <p className="rg-t13 rg-t13--ev">Sarah’s Firm A rollout (authorized summary) · {firm} assignment</p>
      </div>
    </div>
  );
}

function Workspace({ screen, go, discovery, setDiscovery, outcome, setOutcome }) {
  const head = screen === "firmC" ? FIRM_C : FIRM_B;
  let body;
  let actions;

  if (screen === "review") {
    body = (
      <div className="rg-review">
        <Recommendation title="Reuse a proven method" sub="A similar presentation rollout offers reusable steps." badge="Relevant precedent" firm="Firm B" />
        <div className="rg-col16">
          <p className="rg-h21">Methods to carry forward</p>
          <Steps items={METHODS} done />
        </div>
        <Note icon={<Lock />} title="Private context stays with its firm." body="No customer files, prompts, figures, or configurations transfer." />
      </div>
    );
    actions = <Btn onClick={() => go("plan")}>Prepare rollout plan <Arrow /></Btn>;
  } else if (screen === "firmC" && !discovery) {
    body = (
      <div className="rg-review">
        <Recommendation title="Start with fresh discovery" sub="The prior rollout covered formatting, not integration." badge="No reliable match" muted firm="Firm C" />
        <div className="rg-col16">
          <p className="rg-h21">Discovery steps</p>
          <Steps items={DISCOVERY} />
        </div>
        <Note icon={<Lock />} title="Private context stays with its firm." body="No customer files, prompts, figures, or configurations transfer." />
      </div>
    );
    actions = (
      <>
        <p className="rg-hint">Fresh discovery recommended</p>
        <Btn onClick={() => setDiscovery(true)}>Prepare discovery plan <Arrow /></Btn>
      </>
    );
  } else if (screen === "firmC") {
    body = (
      <div className="rg-col24">
        <div className="rg-col16">
          <div className="rg-g2">
            <p className="rg-h23">Draft discovery plan</p>
            <p className="rg-t13">Firm C · Validate the integration goal before handoff.</p>
          </div>
          <Steps items={DISCOVERY} />
        </div>
        <Note icon={<Lock />} title="Use only authorized sources." />
      </div>
    );
    actions = (
      <>
        <p className="rg-hint">Draft ready for review</p>
        <Btn ghost onClick={() => setDiscovery(false)}><Left /> Back to discovery review</Btn>
      </>
    );
  } else if (screen === "plan") {
    body = (
      <div className="rg-col24">
        <div className="rg-col16">
          <p className="rg-h23">Draft rollout plan</p>
          <Steps items={[...METHODS, ["Build and validate locally", "Use existing Rogo tools and customer review."]]} />
        </div>
        <Note icon={<Lock />} title="Validate before approval." body="The customer champion and specialist review the workflow locally." />
      </div>
    );
    actions = (
      <>
        <Btn ghost onClick={() => go("review")}><Left /> Back to context</Btn>
        <Btn onClick={() => go("handoff")}><CheckBtn /> Approve handoff</Btn>
      </>
    );
  } else if (screen === "handoff") {
    body = (
      <div className="rg-col24">
        <Note tinted icon={<Check />} title="Implementation plan approved" body="Ready for handoff. No live action is sent." />
        <div className="rg-totals">
          {[["3", "Reused methods"], ["0", "Private files transferred"], ["1", "Specialist-approved plan"]].map(([n, l]) => (
            <div key={l} className="rg-total">
              <p className="rg-num24">{n}</p>
              <p className="rg-t12">{l}</p>
            </div>
          ))}
        </div>
      </div>
    );
    actions = <Btn onClick={() => go("pilot")}>Record pilot outcome <Arrow /></Btn>;
  } else if (screen === "pilot") {
    body = (
      <div className="rg-card rg-pilot">
        <div className="rg-g2">
          <p className="rg-h23">Pilot outcome</p>
          <p className="rg-t13">How did the method perform?</p>
        </div>
        <div className="rg-choices" role="radiogroup" aria-label="Pilot outcome">
          {OUTCOMES.map((o) => (
            <button key={o} type="button" role="radio" aria-checked={outcome === o} className={outcome === o ? "rg-choice is-on" : "rg-choice"} onClick={() => setOutcome(o)}>
              <span className="rg-ico" style={{ width: 16, height: 16 }}>{outcome === o && <Check />}</span>
              {o}
            </button>
          ))}
        </div>
        <div className="rg-col4">
          <p className="rg-t12m">Implementation lesson · demo note</p>
          <div className="rg-lesson">Confirm format expectations up front.</div>
        </div>
      </div>
    );
    actions = (
      <>
        <p className="rg-hint">No profile update will be made.</p>
        <Btn onClick={() => go("done")}><CheckBtn /> Record outcome</Btn>
      </>
    );
  } else {
    body = (
      <div className="rg-col24">
        <div className="rg-card rg-pilot">
          <p className="rg-h23">Pilot outcome</p>
          <div className="rg-recorded"><Check /> {outcome}</div>
          <div className="rg-col4">
            <p className="rg-t12m">Implementation lesson</p>
            <div className="rg-lesson">Confirm format expectations up front.</div>
          </div>
        </div>
        <Note tinted icon={<Check />} title="Outcome recorded" body="An Intelligence update requires separate authorization." />
      </div>
    );
    actions = <Btn onClick={() => go("firmC")}>Review next assignment <Arrow /></Btn>;
  }

  return (
    <div className="rg-work" key={screen + (discovery ? "-d" : "")}>
      <div className="rg-head">
        <p className="rg-crumb">{head.crumb}</p>
        <p className="rg-h37">{head.title}</p>
        <p className="rg-t14r">{head.goal}</p>
      </div>
      <div className="rg-stage">{body}</div>
      <div className="rg-actions">
        <div className="rg-rule" />
        <div className="rg-bar">{actions}</div>
      </div>
    </div>
  );
}

function Prototype({ screen, go, back, discovery, setDiscovery, outcome, setOutcome }) {
  const selected = screen === "firmC" ? "c" : "b";
  const openAssignment = (id) => {
    if (id === "c" && screen !== "firmC") go("firmC");
    else if (id === "b" && screen === "firmC") back();
  };
  const nav = [
    ["Agents", <img key="a" src={A("agent-dark.png")} alt="" width={16} height={16} />],
    ["Intelligence", <Icon key="s" src="icon-spark.svg" w={14.43} h={14.43} inset={{ left: 0.78, top: 0.78 }} />],
    ["Library", <Icon key="l" src="icon-books.svg" w={11.1} h={10.43} inset={{ left: 2.12, top: 2.78 }} />],
  ];
  return (
    <div className="rg-app">
      <aside className="rg-side">
        <div className="rg-col24">
          <p className="rg-logo">ROGO</p>
          <div className="rg-col8">
            <div className="rg-nav rg-nav--new"><Icon src="icon-compose.svg" w={14.43} h={13.77} inset={{ left: 1.45, top: 0.78 }} /><span>New Task</span></div>
            <div className="rg-nav rg-nav--on">
              <Icon src="icon-inbox.svg" w={13.1} h={10.43} inset={{ left: 1.45, top: 2.78 }} />
              <span>Inbox</span>
              <em>2</em>
            </div>
            {nav.map(([l, ic]) => (
              <div key={l} className="rg-nav">{ic}<span>{l}</span></div>
            ))}
          </div>
        </div>
        <div className="rg-profile">
          <div className="rg-mono">MR</div>
          <div className="rg-g2">
            <p className="rg-t12s">Michael Reed</p>
            <p className="rg-t13">Demo workspace</p>
          </div>
        </div>
      </aside>
      <div className="rg-divider" />
      <section className="rg-inbox">
        <p className="rg-h35">Inbox</p>
        <div className="rg-col8">
          {ASSIGNMENTS.map((a) => {
            const clickable = a.id !== "d" && a.id !== selected;
            return (
              <button
                key={a.id}
                type="button"
                className={`rg-row${a.id === selected ? " is-on" : ""}${clickable ? " is-link" : ""}`}
                onClick={() => openAssignment(a.id)}
                disabled={!clickable}
              >
                <img src={A(a.icon)} alt="" width={22} height={22} />
                <span className="rg-text">
                  <span className="rg-row-t">{a.title}</span>
                  <span className="rg-row-m">{a.meta}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <div className="rg-divider" />
      <Workspace screen={screen} go={go} discovery={discovery} setDiscovery={setDiscovery} outcome={outcome} setOutcome={setOutcome} />
    </div>
  );
}

export default function RogoAdapt() {
  const [screen, setScreen] = useState("review");
  const [history, setHistory] = useState([]);
  const [discovery, setDiscovery] = useState(false);
  const [outcome, setOutcome] = useState(OUTCOMES[0]);
  const [scale, setScale] = useState(1);
  const fitRef = useRef(null);

  useEffect(() => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = FONT_HREF;
    document.head.appendChild(l);
    return () => l.remove();
  }, []);

  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / 1440)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (s) => {
    setHistory((h) => [...h, screen]);
    setDiscovery(false);
    setScreen(s);
  };
  const back = () => {
    setHistory((h) => {
      const prev = h[h.length - 1] || "review";
      setScreen(prev);
      setDiscovery(false);
      return h.slice(0, -1);
    });
  };
  const jump = (s) => { setHistory([]); setDiscovery(false); setScreen(s); };
  const restart = () => { jump("review"); setOutcome(OUTCOMES[0]); };

  return (
    <main className="rogo-page">
      <header className="rogo-intro">
        <p className="rogo-eyebrow">Concept for Rogo · Product design</p>
        <h1>Adapt</h1>
        <p className="rogo-lead">
          When a Rogo implementation specialist picks up a new customer assignment, Adapt checks whether an earlier rollout
          already solved something similar. It carries the method forward, never the customer’s private context, and a
          person approves every step.
        </p>
        <ul className="rogo-points">
          <li><strong>Reuse what’s proven.</strong> A relevant precedent becomes a ready checklist for the next firm.</li>
          <li><strong>Say when it doesn’t fit.</strong> With no reliable match, Adapt recommends fresh discovery instead of guessing.</li>
          <li><strong>Private stays private.</strong> No files, prompts, figures or configurations move between firms.</li>
        </ul>
      </header>

      <section className="rogo-proto" aria-label="Adapt prototype">
        <div className="rogo-proto-top">
          <p>Interactive prototype. Click the buttons and the inbox to move through the flow.</p>
          <button type="button" className="rogo-restart" onClick={restart}>Restart</button>
        </div>
        <div className="rogo-fit" ref={fitRef}>
          <div className="rogo-frame" style={{ height: 1024 * scale }}>
            <div className="rogo-scale" style={{ transform: `scale(${scale})` }}>
              <Prototype
                screen={screen}
                go={go}
                back={back}
                discovery={discovery}
                setDiscovery={setDiscovery}
                outcome={outcome}
                setOutcome={setOutcome}
              />
            </div>
          </div>
        </div>
        <nav className="rogo-chips" aria-label="Prototype screens">
          {SCREENS.map(([id, label], i) => (
            <button key={id} type="button" className={screen === id ? "is-on" : ""} onClick={() => jump(id)}>
              <span>{String(i + 1).padStart(2, "0")}</span>{label}
            </button>
          ))}
        </nav>
      </section>
    </main>
  );
}
