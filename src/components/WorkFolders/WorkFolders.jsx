import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./WorkFolders.css";

// Works grouped by year. `to` is an internal case study, `href` an external link.
const YEARS = [
  {
    year: "2026",
    items: [
      { name: "Rogo", note: "Adapt: reuse proven rollouts across firms, never their private data", to: "/rogo", image: "/rogo/rogo-thumb.jpg", bg: 6, cut: "most" },
      { name: "Keep", note: "A memory calendar that answers back", to: "/keep", video: "/work/keep/keep-thumb.mp4", bg: 1, cut: "three" },
      { name: "pro-move", note: "A motion capture concept for Procreate", to: "/pro-move", video: "/projects/promove/promove.mp4", bg: 2, cut: "half" },
    ],
  },
  {
    year: "2025",
    items: [
      { name: "UBC BIM", note: "A website for a building design and detailing company", href: "https://ubcbim.com/", image: "/work/ubcbim/ubcbim-thumb.jpg", bg: 5, cut: "most" },
    ],
  },
  {
    year: "2024",
    items: [
      { name: "Reef", note: "AI powered notetaking application", to: "/quizai", video: "/work/reef/reef-thumb.mp4", bg: 3, cut: "half" },
      { name: "Summer", note: "A productivity tracking web app", to: "/time-management", video: "/work/time-management/summer-launch.mp4", bg: 4, cut: "three" },
    ],
  },
];

// fallback for items without their own `cut`: how much of each project video shows inside its tile: the rest runs off the edge (3/4, half, 1/4 of the frame)
const CUTS = ["three", "half", "most", "half", "three"];   // "most": the UBC BIM site screenshot, mostly in view

const WorkFolders = () => {
  const panelRef = useRef(null);
  const blackCat = false;  // the original sitting cat is back on the card
  const [open, setOpen] = useState(() => Object.fromEntries(YEARS.map((y) => [y.year, true])));   // every year starts open so the projects are right there
  // two seconds after he appears the cat curls up and falls asleep; the zzz drift up and fade
  const [asleep, setAsleep] = useState(false);
  // click him and he wakes up; he looks around for two seconds, then nods off again
  useEffect(() => {
    if (asleep) return undefined;
    const t = setTimeout(() => setAsleep(true), 2000);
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
      <div ref={panelRef} className={`wf-panel${asleep ? " is-asleep" : ""}${blackCat ? " has-black-cat" : ""}`}>
      <button type="button" className={`wf-cat${asleep ? " is-asleep" : ""}`} aria-label={asleep ? "The cat is asleep, click to wake it" : "The cat is awake"} onClick={() => setAsleep(false)}>
        <img className="wf-cat-awake" src="/about/work-cat-noeyes.svg" alt="" draggable="false" />
        <i className="wf-eye wf-eye-l" aria-hidden="true" /><i className="wf-eye wf-eye-r" aria-hidden="true" />
        <img className="wf-cat-sleep" src="/about/work-cat-sleep.svg" alt="" draggable="false" />
        {asleep && <span className="wf-zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i><i>z</i></span>}
      </button>
      <img className="wf-tail" src="/about/work-tail.svg" alt="" aria-hidden="true" draggable="false" />
      <ul className="wf-grid">
        {YEARS.flatMap(({ items }) => items).map((it, i) => {
          const media = it.video
            ? <video src={it.video} muted loop playsInline autoPlay preload="metadata" />
            : <img src={it.image} alt="" loading="lazy" />;
          const inner = (
            <>
              <img className="wf-bg" src={`/library/flower-${it.bg}.webp`} alt="" aria-hidden="true" loading="lazy" draggable="false" />
              <span className={`wf-card wf-cut-${it.cut || CUTS[i % CUTS.length]}`}>{media}</span>
            </>
          );
          return (
            <li key={it.name}>
              {it.to
                ? <Link className="wf-tile" to={it.to} aria-label={`${it.name}: ${it.note}`}>{inner}</Link>
                : <a className="wf-tile" href={it.href} target="_blank" rel="noreferrer" aria-label={`${it.name}: ${it.note} (opens in a new tab)`}>{inner}</a>}
              <p className="wf-cap"><b>{it.name}</b><span>{it.role || "Product designer"}</span></p>
            </li>
          );
        })}
      </ul>
      </div>
      </div>
    </section>
  );
};

export default WorkFolders;
