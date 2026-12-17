import React, { useEffect, useMemo, useRef, useState } from "react";
import PixelGrid from "./PixelGrid";
import { FIRMS } from "./data";
import { Menu, G, Glyph, HBars, Columns, useMounted, useNow } from "./Ui";
import BubbleCloud from "./BubbleCloud";

/* Team: Rogo's own floor. Who is on which firm, live workload, and what the team is doing right now.
   Click a person to open their profile sheet. */

const CAPACITY = 6;
const PRESENCE = { online: "Online", "in a call": "In a call", focus: "Focus time", away: "Away" };
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const agoMs = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 10 ? "now" : s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m` : `${Math.floor(s / 3600)}h`;
};

export function Avatar({ p, size = 32, dot = true }) {
  return (
    <span className="rg-av" style={{ width: size, height: size, background: p.tone, fontSize: Math.round(size * 0.34) }} aria-hidden="true">
      {p.mono}
      {dot && <i className={`rg-dot rg-dot--${p.status.replace(/\s/g, "")}`} />}
    </span>
  );
}

const FirmMini = ({ firm, size = 18 }) => (
  <span className="rg-firm" style={{ width: size, height: size, background: FIRMS[firm].tone, fontSize: Math.round(size * 0.38), borderRadius: 5 }} title={FIRMS[firm].name}>
    {FIRMS[firm].mono}
  </span>
);

/* who is working on what: the person's accounts plus live assignments routed to them */
export const workOf = (p, items) => {
  const live = items.filter((x) => x.status !== "done" && (x.specialist === p.name || (p.id === "mr" && !x.specialist && (x.status === "new" || x.status === "review" || x.status === "analyzing"))));
  const firms = [...new Set([...p.firms, ...live.map((x) => x.firm)])];
  return { live, firms, load: Math.min(CAPACITY, p.firms.length + live.length) };
};

function personMenu(p, act) {
  return [
    { label: "Open profile", icon: G.eye, onSelect: () => act.open(p.id) },
    { label: "Message", icon: G.message, onSelect: () => act.message(p.id) },
    { label: "Assign next in queue", icon: G.inbox, onSelect: () => act.assignNext(p.id) },
    { sep: true },
    { label: p.status === "focus" ? "End focus time" : "Start focus time", icon: G.moon, onSelect: () => act.focus(p.id) },
  ];
}

function PersonSheet({ p, items, act, onClose }) {
  const [closing, setClosing] = useState(false);
  const on = useMounted(220);
  const ref = useRef(null);
  const { live, firms, load } = workOf(p, items);
  const shut = () => { setClosing(true); setTimeout(onClose, 220); };
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const k = (e) => e.key === "Escape" && shut();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`rg-scrim${closing ? " is-closing" : ""}`} onMouseDown={(e) => e.target === e.currentTarget && shut()}>
      <aside ref={ref} tabIndex={-1} className="rg-sheet" role="dialog" aria-label={p.name} data-lenis-prevent>
        <div className="rg-sheet-grab" aria-hidden="true" />
        <div className="rg-sheet-top">
          <button type="button" className="rg-x" onClick={shut} aria-label="Close"><Glyph d={G.close} /></button>
          <Menu items={personMenu(p, act).filter((x) => x.label !== "Open profile")} label={`Actions for ${p.name}`} />
        </div>
        <div className="rg-sheet-id">
          <Avatar p={p} size={56} />
          <div className="rg-g2">
            <p className="rg-h23">{p.name}</p>
            <p className="rg-t13">{p.role} · <span className={`rg-presence rg-presence--${p.status.replace(/\s/g, "")}`}>{PRESENCE[p.status]}</span></p>
          </div>
        </div>
        <div className="rg-sheet-stats">
          <div><p className="rg-num24">{load}<span>/{CAPACITY}</span></p><p className="rg-t12">Workload</p></div>
          <div><p className="rg-num24">{firms.length}</p><p className="rg-t12">Firms</p></div>
          <div><p className="rg-num24">{p.week.reduce((x, y) => x + y, 0)}</p><p className="rg-t12">Updates this week</p></div>
        </div>
        <div className="rg-col8">
          <p className="rg-t12m">This week</p>
          <Columns values={p.week} on={on} hi={4} labels={DAYS} height={88} />
        </div>
        <div className="rg-col8">
          <p className="rg-t12m">Working on</p>
          {live.length ? (
            <div className="rg-sheet-list">
              {live.map((x) => (
                <button key={x.id} type="button" className="rg-sheet-row" onClick={() => { act.openItem(x.id); }}>
                  <FirmMini firm={x.firm} size={24} />
                  <span className="rg-text"><span className="rg-row-t">{x.title}</span><span className="rg-row-m">{FIRMS[x.firm].name}</span></span>
                  <Glyph d={G.right} size={14} />
                </button>
              ))}
            </div>
          ) : (
            <p className="rg-t13">No live assignments.</p>
          )}
        </div>
        <div className="rg-col8">
          <p className="rg-t12m">Accounts</p>
          <div className="rg-chips">
            {firms.map((f) => <span key={f} className="rg-chip"><FirmMini firm={f} />{FIRMS[f].name}</span>)}
          </div>
        </div>
        <div className="rg-sheet-foot">
          <button type="button" className="rg-btn" onClick={() => act.assignNext(p.id)}><Glyph d={G.inbox} /> Assign next in queue</button>
        </div>
      </aside>
    </div>
  );
}

const initials = (s) => s.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

/* the map: you in the middle, your team around you, then the firms, then the agents */
function mapNodes(team, items, agents) {
  const me = team.find((p) => p.id === "mr");
  const mine = workOf(me, items);
  const size = (v, lo, hi, max) => Math.round(lo + (hi - lo) * Math.min(1, v / max));
  const firmCount = (k) => items.filter((x) => x.firm === k && x.status !== "done").length + agents.filter((g) => g.firm === k).length;
  return [
    { key: "you", kind: "you", label: "You", sub: `${mine.live.length}x`, size: 96, kindLabel: "You", title: me.name, meta: `${me.role} · ${mine.live.length} live`, action: "Open profile", person: me.id, links: [...team.filter((p) => p.id !== "mr").map((p) => p.id), ...me.firms] },
    ...team.filter((p) => p.id !== "mr").map((p) => {
      const w = workOf(p, items);
      return { key: p.id, kind: "person", label: p.mono, sub: `${w.load}x`, size: size(w.load, 58, 70, CAPACITY), dot: p.status.replace(/\s/g, ""), kindLabel: "Teammate", title: p.name, meta: `${p.role} · ${PRESENCE[p.status]} · ${w.load} of ${CAPACITY}`, action: "Open profile", person: p.id, links: w.firms };
    }),
    ...Object.entries(FIRMS).map(([k, f]) => {
      const n = firmCount(k);
      return { key: k, kind: "firm", label: f.mono, sub: `${n}x`, size: size(n, 56, 70, 3), kindLabel: f.sector, title: f.name, meta: `${n} active ${n === 1 ? "item" : "items"}`, action: "View assignments", firm: k };
    }),
    ...agents.map((g) => ({ key: g.id, kind: "agent", label: initials(g.name), sub: `${g.runs}`, size: size(g.runs, 52, 66, 60), kindLabel: `Agent · ${g.state}`, title: g.name, meta: `${FIRMS[g.firm].name} · ${g.runs} runs today`, action: "Open agents", links: [g.firm] })),
  ];
}

export default function TeamView({ team, items, feed, stats, person, setPerson, act, agents = [] }) {
  const [mode, setMode] = useState("map");
  const nodes = useMemo(() => mapNodes(team, items, agents), [team, items, agents]);
  const openNode = (n) => {
    if (n.person) setPerson(n.person);
    else if (n.firm) act.openFirm(n.firm);
    else act.openAgents();
  };
  const now = useNow(4000);
  const on = useMounted(120);
  const [sort, setSort] = useState("load");
  const rows = team.map((p) => ({ p, ...workOf(p, items) }));
  const sorted = [...rows].sort((x, y) => (sort === "load" ? y.load - x.load : x.p.name.localeCompare(y.p.name)));
  const open = team.find((p) => p.id === person);
  const a = { ...act, open: setPerson };
  return (
    <div className="rg-page" data-lenis-prevent>
      <div className="rg-page-in">
        <div className="rg-head rg-head--row">
          <p className="rg-h37">Team</p>
          <div className={`rg-seg rg-seg--sm${mode === "people" ? " is-own" : ""}`} role="radiogroup" aria-label="View">
            <i className="rg-seg-pill" aria-hidden="true" />
            <button type="button" role="radio" aria-checked={mode === "map"} onClick={() => setMode("map")}>Map</button>
            <button type="button" role="radio" aria-checked={mode === "people"} onClick={() => setMode("people")}>People</button>
          </div>
        </div>

        {mode === "map" && (
          <div className="rg-rise">
            <BubbleCloud nodes={nodes} onOpen={openNode} />
          </div>
        )}

        {mode === "people" && (<>
        <div className="rg-kpis">
          {[[stats.active, "Active assignments"], [stats.review, "Awaiting review"], [stats.live, "Live agents"], [stats.reused, "Methods reused"]].map(([n, l], i) => (
            <div key={l} className="rg-kpi rg-rise" style={{ animationDelay: `${i * 50}ms` }}>
              <p className="rg-num24" key={n}><span className="rg-bump">{n}</span></p>
              <p className="rg-t12">{l}</p>
            </div>
          ))}
        </div>

        <div className="rg-team-grid">
          <div className="rg-col16">
            <div className="rg-sec-head">
              <p className="rg-h21">People</p>
              <Menu
                label="Sort people"
                renderTrigger={({ open: o, toggle, ref }) => (
                  <button ref={ref} type="button" className={`rg-chipbtn${o ? " is-open" : ""}`} onClick={toggle} aria-haspopup="menu" aria-expanded={o}>
                    <Glyph d={G.sort} size={14} /> {sort === "load" ? "Workload" : "Name"}
                  </button>
                )}
                items={[
                  { label: "Workload", checked: sort === "load", onSelect: () => setSort("load") },
                  { label: "Name", checked: sort === "name", onSelect: () => setSort("name") },
                ]}
              />
            </div>
            <div className="rg-people">
              {sorted.map(({ p, live, firms, load }, i) => (
                <div key={p.id} className="rg-card rg-person rg-rise" style={{ animationDelay: `${i * 50}ms` }}>
                  <button type="button" className="rg-person-hit" onClick={() => setPerson(p.id)} aria-label={`Open ${p.name}`} />
                  <div className="rg-person-top">
                    <Avatar p={p} />
                    <div className="rg-g2">
                      <p className="rg-t14">{p.name}</p>
                      <p className="rg-t12">{p.role}</p>
                    </div>
                    <Menu items={personMenu(p, a)} label={`Actions for ${p.name}`} />
                  </div>
                  <div className="rg-load">
                    <div className="rg-load-bar">
                      {Array.from({ length: CAPACITY }, (_, k) => <i key={k} className={k < load ? (load >= 5 ? "is-hot" : "is-on") : ""} style={{ transitionDelay: `${k * 50}ms` }} />)}
                    </div>
                    <span className="rg-t12">{live.length ? `${live.length} live` : PRESENCE[p.status]}</span>
                  </div>
                  <div className="rg-stack">
                    {firms.slice(0, 5).map((f) => <FirmMini key={f} firm={f} size={20} />)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rg-col16 rg-team-side">
            <div className="rg-card rg-viz-card">
              <div className="rg-viz-h"><p className="rg-t12m">Workload</p><p className="rg-t12">of {CAPACITY}</p></div>
              <HBars rows={rows.map((r) => [r.p.name.split(" ")[0], r.load])} on={on} max={CAPACITY} />
            </div>
            <div className="rg-card rg-feed">
              <div className="rg-viz-h"><p className="rg-t12m">Live activity</p><PixelGrid size={12} mode="wave" /></div>
              <ul>
                {feed.slice(0, 9).map((e) => {
                  const p = team.find((t) => t.id === e.who);
                  return (
                    <li key={e.id} className="rg-feed-i">
                      {p ? <Avatar p={p} size={24} dot={false} /> : <span className="rg-av rg-av--adapt" style={{ width: 24, height: 24 }}><img src="/rogo/agent-dark.png" alt="" width={16} height={16} /></span>}
                      <div className="rg-g2">
                        <p className="rg-t13 rg-ink"><b>{p ? p.name.split(" ")[0] : "Adapt"}</b> {e.text.charAt(0).toLowerCase() + e.text.slice(1)}</p>
                        <p className="rg-t12">{FIRMS[e.firm]?.name} · {agoMs(now - e.at)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
        </>)}
      </div>
      {open && <PersonSheet key={open.id} p={open} items={items} act={a} onClose={() => setPerson(null)} />}
    </div>
  );
}
