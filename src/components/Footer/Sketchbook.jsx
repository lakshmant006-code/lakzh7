import { useState } from "react";

/* A small open sketchbook with the illustrations from the Craft page, one on each page. Turn the pages with the arrows or by
   clicking the corner of a page. Hover a drawing and it lifts off the paper; click it and it opens up big. */

const PRINTS = [
  { src: "/projects/illustrations/scrap-metal.webp", w: 1600, h: 1600, title: "Pine Metalworks" },
  { src: "/projects/illustrations/lucky-13.webp", w: 1600, h: 1600, title: "Lucky 13 Cycles" },
  { src: "/projects/illustrations/road-trip.webp", w: 1600, h: 1600, title: "Everything we own" },
  { src: "/projects/illustrations/wilshire.webp", w: 1200, h: 1600, title: "Something on Wilshire" },
  { src: "/projects/illustrations/believe.webp", w: 1600, h: 1112, title: "Believe, humble, peace" },
];
const TILTS = [2, -1.5, 2.5, -2, 1.5];
const SPREADS = Math.ceil(PRINTS.length / 2);   // the last right-hand page is left blank when the count is odd

const Sketchbook = () => {
  const [spread, setSpread] = useState(0);
  const [dir, setDir] = useState(0);        // which way the last page turn went, for its animation
  const [big, setBig] = useState(null);     // the drawing that is opened up
  const go = (d) => {
    const n = Math.min(SPREADS - 1, Math.max(0, spread + d));
    if (n === spread) return;
    setBig(null); setDir(d); setSpread(n);
  };

  const page = (idx, side) => {
    const p = PRINTS[idx];
    if (!p) return <div className={`sb-page sb-${side}`} key={idx} data-dir={dir} />;
    return (
      <div className={`sb-page sb-${side}`} key={idx} data-dir={dir}>
        <button
          type="button"
          className={`sb-print${big === idx ? " is-big" : ""}`}
          style={{ "--tilt": `${TILTS[idx]}deg`, aspectRatio: `${p.w} / ${p.h}` }}
          aria-label={big === idx ? `Close ${p.title}` : `Open ${p.title}`}
          onClick={() => setBig(big === idx ? null : idx)}
        >
          <img src={p.src} alt={p.title} draggable="false" loading="lazy" decoding="async" />
        </button>
        <span className="sb-caption">{p.title}</span>
        <span className="sb-num">{idx + 1}</span>
      </div>
    );
  };

  return (
    <div className="sketchbook">
      <div className="sb-book">
        <div className="sb-spread">
          {page(spread * 2, "left")}
          {page(spread * 2 + 1, "right")}
        </div>
        <button type="button" className="sb-corner sb-corner-l" aria-label="Previous page" disabled={spread === 0} onClick={() => go(-1)} />
        <button type="button" className="sb-corner sb-corner-r" aria-label="Next page" disabled={spread === SPREADS - 1} onClick={() => go(1)} />
      </div>
      <div className="sb-nav">
        <button type="button" onClick={() => go(-1)} disabled={spread === 0} aria-label="Previous page">‹</button>
        <span>illustrations</span>
        <button type="button" onClick={() => go(1)} disabled={spread === SPREADS - 1} aria-label="Next page">›</button>
      </div>
    </div>
  );
};

export default Sketchbook;
