import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { revealOnScroll } from "../../utils/revealOnScroll";
import { useLenisScroll } from "../../hooks/useLenisScroll";
import LazyVideo from "../LazyVideo/LazyVideo";
import Footer from "../Footer/Footer";
import "./CsKit.css";

/*
 * Shared building blocks for the case study pages: one centered reading
 * column, a wide hero, small gray section labels over serif headings, and
 * figures set in panels tinted with each project's color.
 */

function Reveal({ as: Tag = "div", className, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => revealOnScroll(ref.current, { delay: 0.05 }), []);
  return (
    <Tag ref={ref} className={className} {...rest}>
      {children}
    </Tag>
  );
}

/* each project keeps the flower photo it has on the Work page */
const BACKDROPS = { rogo: 6, keep: 1, "pro-move": 2, promove: 2, quizai: 3, reef: 3, "time-management": 4, summer: 4, hiku: 5 };
const backdrop = (key) => `url(/library/flower-${BACKDROPS[key] || 1}.webp)`;

/** A screen set in the middle of the project's blurred photo, the way the Work tiles show it. */
export function CsFrame({ children }) {
  return (
    <div className="cs-frame">
      <div className="cs-frame-screen">{children}</div>
    </div>
  );
}

export function CsPage({ project, accent, tint, children }) {
  return (
    <div
      className={`cs-page cs-page--${project}`}
      style={{ "--cs-accent": accent, "--cs-tint": tint, "--cs-backdrop": backdrop(project) }}
    >
      <CsSideNav />
      <main className="cs-main">{children}</main>
      <Footer />
    </div>
  );
}

/*
 * Section menu fixed beside the reading column. It reads the page's labeled
 * sections, highlights the one in view, and scrolls to a section on click.
 * Shown once the hero has scrolled away, on screens wide enough to fit it.
 */
const NAV_OFFSET = 96;

function CsSideNav() {
  const [sections, setSections] = useState([]);
  const [active, setActive] = useState(null);
  const [shown, setShown] = useState(false);
  const { scrollToElement } = useLenisScroll();

  useEffect(() => {
    const els = [...document.querySelectorAll(".cs-main .cs-section[data-nav-label][id]")];
    setSections(els.map((el) => ({ id: el.id, label: el.dataset.navLabel })));

    let frame = 0;
    const update = () => {
      frame = 0;
      const intro = document.querySelector(".cs-main .cs-intro");
      setShown(intro ? intro.getBoundingClientRect().top < NAV_OFFSET : true);
      // Active = last section whose top has passed a line a third down the screen.
      const line = window.innerHeight * 0.33;
      let current = els[0]?.id ?? null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (!sections.length) return null;

  return (
    <nav
      className={`cs-sidenav${shown ? " is-shown" : ""}`}
      aria-label="Case study sections"
    >
      <ul>
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className={section.id === active ? "is-active" : undefined}
              aria-current={section.id === active ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById(section.id);
                if (el) scrollToElement(el, { offset: -NAV_OFFSET + 24, duration: 1.1 });
              }}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function CsBreadcrumb({ current }) {
  return (
    <nav className="cs-crumbs" aria-label="Breadcrumb">
      <Link to="/" state={{ showWork: true }} className="cs-crumbs-back">
        <span aria-hidden="true">←</span> Work
      </Link>
      <span className="cs-crumbs-sep" aria-hidden="true">
        /
      </span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}

export function CsHero({ children }) {
  return (
    <div className="cs-hero">
      <CsFrame>{children}</CsFrame>
    </div>
  );
}

export function CsIntro({ title, lead, meta = [] }) {
  return (
    <header className="cs-col cs-intro">
      <h1 className="cs-title">{title}</h1>
      {lead ? <p className="cs-lead">{lead}</p> : null}
      <dl className="cs-meta">
        {meta.map((item) => (
          <div key={item.label} className="cs-meta-item">
            <dt>{item.label}</dt>
            <dd>
              {(Array.isArray(item.value) ? item.value : [item.value]).map(
                (line) => (
                  <span key={line}>{line}</span>
                ),
              )}
            </dd>
          </div>
        ))}
      </dl>
      <hr className="cs-rule" />
    </header>
  );
}

/* a small colour icon in front of every section label and panel title, picked from the words in it */
const ICONS = [
  [/overview/i, "🌱"], [/traction/i, "📈"], [/reflect|learned/i, "💭"], [/final product|finished|the final/i, "✨"],
  [/key design|process/i, "🛠️"], [/design approach/i, "✏️"], [/thinking/i, "🧠"], [/problem/i, "🧩"], [/the idea/i, "💡"],
  [/concept/i, "💫"], [/solution|how it works/i, "⚙️"], [/audience/i, "👥"], [/research/i, "🔍"], [/requirement|^users/i, "👥"],
  [/motion/i, "🎞️"], [/feedback/i, "💬"], [/impact/i, "🎯"], [/limit/i, "⚖️"], [/launch/i, "🚀"], [/brand/i, "🎨"], [/city/i, "🏙️"],
  [/context/i, "🧭"], [/hikers/i, "⛰️"], [/prototype|try the/i, "🎮"], [/flow/i, "🧭"], [/video|launched/i, "🎬"], [/clients/i, "🤝"],
  [/skills/i, "🌟"], [/roles|access/i, "🔐"], [/time tracking/i, "⏱️"], [/calendar/i, "🗓️"], [/re-live/i, "🌆"], [/pipeline/i, "🧱"],
  [/beanie/i, "🧢"], [/naheel/i, "📞"], [/dashboard|landing/i, "🖥️"], [/admin|employee/i, "🧑‍💼"], [/tracking/i, "📷"], [/smooth|snappy/i, "🎛️"],
];
const iconOf = (text) => { const t = String(text || ""); const hit = ICONS.find(([re]) => re.test(t)); return hit ? hit[1] : null; };
const WithIcon = ({ text }) => { const i = iconOf(text); return i ? <><span className="cs-emoji" aria-hidden="true">{i}</span>{text}</> : text; };

const slug = (text) =>
  String(text).toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function CsSection({ id, label, title, children }) {
  return (
    <section
      id={id || (label ? `cs-${slug(label)}` : undefined)}
      className="cs-section cs-col"
      data-nav-label={label || undefined}
    >
      {label ? <p className="cs-label"><WithIcon text={label} /></p> : null}
      {title ? (
        <Reveal as="h2" className="cs-h2">
          {title}
        </Reveal>
      ) : null}
      {children}
    </section>
  );
}

export function CsH3({ children }) {
  return (
    <Reveal as="h3" className="cs-h3">
      {children}
    </Reveal>
  );
}

export function CsText({ children }) {
  return (
    <Reveal as="p" className="cs-text">
      {children}
    </Reveal>
  );
}

/** A larger serif line for statements that used to be headline callouts. */
export function CsCallout({ children }) {
  return (
    <Reveal as="p" className="cs-callout">
      {children}
    </Reveal>
  );
}

export function CsPanel({ title, wide = false, padded = false, children }) {
  return (
    <Reveal
      as="figure"
      className={`cs-panel${wide ? " cs-panel--wide" : ""}`}
    >
      {title ? <figcaption className="cs-panel-title"><WithIcon text={title} /></figcaption> : null}
      <div className={`cs-panel-body${padded ? " cs-panel-body--padded" : ""}`}>
        {children}
      </div>
    </Reveal>
  );
}

export function CsGrid3({ items }) {
  return (
    <Reveal className="cs-grid3">
      {items.map((item, index) => (
        <figure key={index} className="cs-tile">
          <div className="cs-tile-media">{item.media}</div>
          {item.caption ? (
            <figcaption className="cs-tile-cap">{item.caption}</figcaption>
          ) : null}
        </figure>
      ))}
    </Reveal>
  );
}

/** Figure on the left in a tinted panel, caption on the right. */
export function CsSide({ panelTitle, media, title, children }) {
  return (
    <Reveal className="cs-side">
      <figure className="cs-panel cs-side-panel">
        {panelTitle ? (
          <figcaption className="cs-panel-title">{panelTitle}</figcaption>
        ) : null}
        <div className="cs-panel-body">{media}</div>
      </figure>
      <div className="cs-side-copy">
        {title ? <p className="cs-side-title">{title}</p> : null}
        <div className="cs-side-text">{children}</div>
      </div>
    </Reveal>
  );
}

/** The call that was made: what was passed over, what was chosen, and why. */
export function CsDecision({ no, yes, because }) {
  return (
    <Reveal className="cs-decision">
      <dl className="cs-decision-pair">
        {no ? (
          <div className="cs-decision-no">
            <dt><span aria-hidden="true">✕ </span>Instead of</dt>
            <dd>{no}</dd>
          </div>
        ) : null}
        <div className="cs-decision-yes">
          <dt><span aria-hidden="true">✓ </span>Chose</dt>
          <dd>{yes}</dd>
        </div>
      </dl>
      <p className="cs-decision-why"><strong>Because</strong> {because}</p>
    </Reveal>
  );
}

/** One decision, told the same way every time: headline, a line, the proof, the trade-off. */
export function CsChapter({ title, text, panel, video, label, no, yes, because, children }) {
  return (
    <div className="cs-chapter">
      <CsH3>{title}</CsH3>
      <CsText>{text}</CsText>
      {video ? (
        <CsPanel title={panel}>
          <CsVideo src={video} label={label} />
        </CsPanel>
      ) : (
        children
      )}
      {yes ? <CsDecision no={no} yes={yes} because={because} /> : null}
    </div>
  );
}

/** A quiet line under numbers saying where they came from. */
export function CsNote({ children }) {
  return <p className="cs-note">{children}</p>;
}

export function CsStats({ items }) {
  return (
    <Reveal as="dl" className="cs-stats">
      {items.map((item) => (
        <div key={item.label} className="cs-stat">
          <dt className="cs-stat-value">{item.value}</dt>
          <dd className="cs-stat-label">{item.label}</dd>
        </div>
      ))}
    </Reveal>
  );
}

export function CsChips({ items }) {
  return (
    <Reveal as="ul" className="cs-chips">
      {items.map((item) => (
        <li key={item} className="cs-chip">
          {item}
        </li>
      ))}
    </Reveal>
  );
}

export function CsHmw({ items }) {
  return (
    <CsPanel title="How might we">
      <ol className="cs-hmw-list">
        {items.map((item) => (
          <li key={item.question} className="cs-hmw-item">
            <p className="cs-hmw-q">{item.question}</p>
            <p className="cs-hmw-a">
              <span className="cs-hmw-tag">Solution</span> {item.solution}
            </p>
          </li>
        ))}
      </ol>
    </CsPanel>
  );
}

export function CsImg({ src, alt, style }) {
  return (
    <img src={src} alt={alt} className="cs-media" loading="lazy" style={style} />
  );
}

export function CsVideo({ src, label, style }) {
  return (
    <CsFrame>
      <LazyVideo
        src={src}
        className="cs-media"
        style={style}
        aria-label={label}
        autoPlay
        loop
        muted
        playsInline
      />
    </CsFrame>
  );
}

export function CsEmbed({ src, title, height }) {
  return (
    <iframe
      src={src}
      title={title}
      className="cs-embed"
      style={{ height }}
      scrolling="no"
    />
  );
}

const SEE_NEXT_PROJECTS = [
  {
    key: "rogo",
    to: "/rogo-adapt",
    video: "/work/rogo/rogo-thumb.mp4",
    title: "Rogo: An AI Workspace Where Agents Do the Work",
    description: "A concept for Rogo: supervise AI agents at a glance.",
  },
  {
    key: "keep",
    to: "/keep",
    video: "/work/keep/keep-thumb.mp4",
    title: "Keep: A Memory Calendar That Answers Back",
    description: "A concept for Meta AI that answers from your own memories.",
  },
  {
    key: "promove",
    to: "/pro-move",
    video: "/projects/promove/promove.mp4",
    title: "pro-move by Procreate: A Motion Capture Concept",
    description: "Perform on camera and your drawing moves with you.",
  },
  {
    key: "reef",
    to: "/quizai",
    video: "/work/reef/reef-thumb.mp4",
    title: "Reef: AI Powered Notetaking Application",
    description: "Notes in, summaries and quizzes out.",
  },
  {
    key: "summer",
    to: "/time-management",
    video: "/work/time-management/summer-launch.mp4",
    title: "Summer: A Productivity Tracking Web App",
    description: "See where the workday went.",
  },
];

/** Shows the other projects from the Work page (same set, same order). Pass the key of the page you are on. */
export function CsSeeNext({ id, items, current }) {
  const list = items || SEE_NEXT_PROJECTS.filter((p) => p.key !== current);
  return (
    <section id={id} className="cs-section cs-col cs-next" data-nav-label="See next">
      <p className="cs-label">See next</p>
      <div className="cs-next-grid">
        {list.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="cs-next-card"
          >
            <div className="cs-next-media" style={{ "--cs-backdrop": backdrop(item.key) }}>
              <CsVideo src={item.video} />
            </div>
            <h3 className="cs-next-title">{item.title}</h3>
            <p className="cs-next-desc">{item.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
