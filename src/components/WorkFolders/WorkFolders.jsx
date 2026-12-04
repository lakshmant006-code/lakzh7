import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./WorkFolders.css";

// Works grouped by year. `to` is an internal case study, `href` an external link.
const YEARS = [
  {
    year: "2026",
    items: [
      { name: "Keep", note: "A memory calendar that answers back", to: "/keep", video: "/work/keep/keep-thumb.mp4" },
      { name: "pro-move", note: "A motion capture concept for Procreate", to: "/pro-move", video: "/projects/promove/promove.mp4" },
    ],
  },
  {
    year: "2025",
    items: [
      { name: "UBC BIM", note: "A website for a building design and detailing company", href: "https://ubcbim.com/", image: "/work/ubcbim/ubcbim-thumb.jpg" },
    ],
  },
  {
    year: "2024",
    items: [
      { name: "Reef", note: "AI powered notetaking application", to: "/quizai", live: "https://www.quizai.help", liveLabel: "quizai.help", video: "/work/reef/reef-thumb.mp4" },
      { name: "Summer", note: "A productivity tracking web app", to: "/time-management", video: "/work/time-management/summer-launch.mp4" },
    ],
  },
];

const WorkFolders = () => {
  const [open, setOpen] = useState(() => Object.fromEntries(YEARS.map((y) => [y.year, true])));   // every year starts open so the projects are right there
  // three seconds after he appears the cat curls up and falls asleep; the zzz drift up and fade
  const [asleep, setAsleep] = useState(false);
  // click him and he wakes up; he looks around for three seconds, then nods off again
  useEffect(() => {
    if (asleep) return undefined;
    const t = setTimeout(() => setAsleep(true), 3000);
    return () => clearTimeout(t);
  }, [asleep]);
  // hovering a project plays its promo in a small card that follows the pointer (mouse only)
  const [peek, setPeek] = useState(null);
  const peekRef = useRef(null);
  const videoRef = useRef(null);
  const move = (e) => {
    const el = peekRef.current;
    if (!el) return;
    const w = 280, pad = 18;
    const x = Math.min(e.clientX + pad, window.innerWidth - w - 12);
    el.style.transform = `translate(${Math.max(12, x)}px, ${e.clientY + pad}px)`;
  };
  const enter = (it) => (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    setPeek(it);
    requestAnimationFrame(() => move(e));
  };
  useEffect(() => {
    const v = videoRef.current;
    if (v) { v.currentTime = 0; v.play().catch(() => {}); }
  }, [peek]);
  const toggle = (y) => setOpen((o) => ({ ...o, [y]: !o[y] }));

  return (
    <section className="wf" aria-labelledby="wf-heading">
      <div className="wf-title-col"><h2 id="wf-heading" className="wf-title"><em>Work</em></h2></div>
      <div className="wf-inner">
      <div className={`wf-panel${asleep ? " is-asleep" : ""}`}>
      <button type="button" className={`wf-cat${asleep ? " is-asleep" : ""}`} aria-label={asleep ? "The cat is asleep, click to wake it" : "The cat is awake"} onClick={() => setAsleep(false)}>
        <img className="wf-cat-awake" src="/about/work-cat-noeyes.svg" alt="" draggable="false" />
        <i className="wf-eye wf-eye-l" aria-hidden="true" /><i className="wf-eye wf-eye-r" aria-hidden="true" />
        <img className="wf-cat-sleep" src="/about/work-cat-sleep.svg" alt="" draggable="false" />
        {asleep && <span className="wf-zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i><i>z</i></span>}
      </button>
      <img className="wf-tail" src="/about/work-tail.svg" alt="" aria-hidden="true" draggable="false" />
      <div className="wf-folders">
      {YEARS.map(({ year, items }) => (
        <div className="wf-group" key={year}>
          <button
            type="button"
            className={`wf-year${open[year] ? " is-open" : ""}`}
            aria-expanded={!!open[year]}
            onClick={() => toggle(year)}
          >
            <span className="wf-year-label">{year}</span>
          </button>
          <div className={`wf-list${open[year] ? " is-open" : ""}`}>
            <ul>
              {items.map((it) => {
                const body = (
                  <>
                    <span className="wf-thumb" aria-hidden="true">
                      {it.video
                        ? <video src={`${it.video}#t=0.6`} muted loop playsInline preload="metadata" onMouseEnter={(e) => e.currentTarget.play().catch(() => {})} onMouseLeave={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0.6; }} />
                        : <img src={it.image} alt="" loading="lazy" />}
                    </span>
                    <span className="wf-name">{it.name}</span>
                    <span className="wf-note">{it.note}</span>
                  </>
                );
                return (
                  <li key={it.name} style={{ "--i": 0 }}>
                    {it.to ? (
                      <Link className="wf-row" to={it.to} onPointerEnter={enter(it)} onPointerMove={move} onPointerLeave={() => setPeek(null)} onFocus={() => setPeek(null)}>{body}</Link>
                    ) : (
                      <a className="wf-row" href={it.href} target="_blank" rel="noreferrer" onPointerEnter={enter(it)} onPointerMove={move} onPointerLeave={() => setPeek(null)} onFocus={() => setPeek(null)}>{body}</a>
                    )}
                    {it.live && (
                      <a className="wf-live" href={it.live} target="_blank" rel="noreferrer">{it.liveLabel || it.live} <span aria-hidden="true">↗</span></a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ))}
      </div>
      </div>
      </div>
      <div className={`wf-peek${peek ? " is-on" : ""}`} ref={peekRef} aria-hidden="true">
        {peek?.video && <video key={peek.video} ref={videoRef} src={peek.video} muted loop playsInline preload="auto" />}
        {peek?.image && !peek.video && <img src={peek.image} alt="" />}
      </div>
    </section>
  );
};

export default WorkFolders;
