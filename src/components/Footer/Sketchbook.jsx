import { useEffect, useRef, useState } from "react";

/* A small open sketchbook with the illustrations from the Craft page, one on each page. Turn the pages with the arrows or by
   clicking the corner of a page. The drawings are printed on the pages and hold still. */

const PRINTS = [
  { src: "/projects/illustrations/scrap-metal.webp", w: 1600, h: 1600, title: "Pine Metalworks" },
  { src: "/projects/illustrations/lucky-13.webp", w: 1600, h: 1600, title: "Lucky 13 Cycles" },
  { src: "/projects/illustrations/road-trip.webp", w: 1600, h: 1600, title: "Everything we own" },
  { src: "/projects/illustrations/wilshire.webp", w: 1200, h: 1600, title: "Something on Wilshire" },
  { src: "/projects/illustrations/believe.webp", w: 1600, h: 1112, title: "Believe, humble, peace" },
];
const TILTS = [2, -1.5, 2.5, -2, 1.5];
// the hand-drawn icons (the same ones people can download from the footer), four to a page
const ICONS = [
  ["rainbow", "png", "Rainbow"], ["cloud", "png", "Cloud"], ["sun", "png", "Sun"], ["star", "png", "Star"],
  ["moon", "png", "Moon"], ["atom", "png", "Atom"], ["coffee-cup", "png", "Coffee"], ["guitar", "png", "Guitar"],
  ["arcadia-portrait", "png", "Hard hat"], ["portrait", "png", "Portrait"], ["vinyl-record", "svg", "Vinyl"], ["broccoli", "svg", "Broccoli"],
  ["burger", "svg", "Burger"], ["campfire", "svg", "Campfire"], ["drink", "svg", "Drink"], ["fries", "svg", "Fries"],
  ["hourglass", "svg", "Hourglass"], ["ice-cream", "svg", "Ice cream"], ["laptop", "svg", "Laptop"], ["pizza", "svg", "Pizza"],
  ["snake", "svg", "Snake"], ["sunglasses", "svg", "Sunglasses"], ["tissues", "svg", "Tissues"], ["money", "svg", "Money"],
];
const SLOTS = [   // where the four icons sit on a page (percent) and how they lean
  { x: 30, y: 27, r: -8, s: 0.92 },
  { x: 70, y: 36, r: 7, s: 1 },
  { x: 34, y: 71, r: 5, s: 1 },
  { x: 71, y: 77, r: -6, s: 0.88 },
];
const PAGES = [
  ...PRINTS.map((p, i) => ({ type: "print", p, tilt: TILTS[i] })),
  ...Array.from({ length: ICONS.length / 4 }, (_, k) => ({ type: "icons", items: ICONS.slice(k * 4, k * 4 + 4) })),
];
const SPREADS = Math.ceil(PAGES.length / 2);   // the last right-hand page is left blank when the count is odd

const Sketchbook = () => {
  const [spread, setSpread] = useState(0);
  const [turning, setTurning] = useState(0);   // 0 = at rest, 1 = a page is turning forward, -1 = turning back
  const go = (d) => {
    if (turning || spread + d < 0 || spread + d > SPREADS - 1) return;
    setTurning(d);
  };
  const leafRef = useRef(null);
  const frontRef = useRef(null);
  const backRef = useRef(null);

  // The page turn runs on the compositor (Web Animations, many fine keyframes on one smooth ease-in-out curve), so it stays fluid even
  // while the page is busy. The leaf is a sheet hinged on the gutter: its width follows cos of the angle it has swung through, so it is
  // seen edge-on half way, and the front shows for the first half and the back for the second.
  useEffect(() => {
    if (!turning) return undefined;
    const dir = turning;
    const done = () => { setSpread((s) => s + dir); setTurning(0); };
    const leaf = leafRef.current, front = frontRef.current, back = backRef.current;
    if (!leaf || !leaf.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { done(); return undefined; }
    const DURATION = 950, STEPS = 60;
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const leafFrames = [], dim = [];
    for (let i = 0; i <= STEPS; i += 1) {
      const t = i / STEPS, swing = Math.PI * ease(t);
      leafFrames.push({ offset: t, transform: `scaleX(${Math.cos(swing).toFixed(4)}) skewY(${(Math.sin(swing) * 3.5 * -dir).toFixed(3)}deg)` });
      dim.push({ offset: t, filter: `brightness(${(1 - Math.sin(swing) * 0.08).toFixed(3)})` });
    }
    const opts = { duration: DURATION, easing: "linear", fill: "forwards" };
    const anims = [
      leaf.animate(leafFrames, opts),
      front?.animate([{ visibility: "visible", offset: 0 }, { visibility: "visible", offset: 0.4999 }, { visibility: "hidden", offset: 0.5 }, { visibility: "hidden", offset: 1 }], opts),
      back?.animate([{ visibility: "hidden", offset: 0 }, { visibility: "hidden", offset: 0.4999 }, { visibility: "visible", offset: 0.5 }, { visibility: "visible", offset: 1 }], opts),
      front?.animate(dim, opts),
      back?.animate(dim, opts),
    ].filter(Boolean);
    anims[0].onfinish = done;
    return () => anims.forEach((a) => { a.onfinish = null; a.cancel(); });
  }, [turning]);

  const page = (idx, side) => {
    const pg = PAGES[idx];
    if (!pg) return <div className={`sb-page sb-${side}`} />;
    if (pg.type === "icons") {
      return (
        <div className={`sb-page sb-${side} sb-icons`}>
          {pg.items.map(([file, ext, label], i) => {
            const slot = SLOTS[i];
            const key = `${idx}-${i}`;
            return (
              <span
                key={key}
                className="sb-icon"
                style={{ left: `${slot.x}%`, top: `${slot.y}%`, "--r": `${side === "right" ? -slot.r : slot.r}deg`, "--s": slot.s }}
              >
                <img src={`/footer/free-icons/${file}.${ext}`} alt={label} draggable="false" loading="lazy" decoding="async" />
              </span>
            );
          })}
          <span className="sb-num">{idx + 1}</span>
        </div>
      );
    }
    const { p, tilt } = pg;
    return (
      <div className={`sb-page sb-${side}`}>
        <span className="sb-print" style={{ "--tilt": `${tilt}deg` }}>
          <img src={p.src} alt={p.title} draggable="false" loading="lazy" decoding="async" />
        </span>
        <span className="sb-caption">{p.title}</span>
        <span className="sb-num">{idx + 1}</span>
      </div>
    );
  };

  // While a page turns, the pages under it already show the next spread's far side; the turning leaf carries the near side on its
  // front and the other side on its back, so it reads as one sheet of paper swinging over the gutter.
  const left = turning === -1 ? (spread - 1) * 2 : spread * 2;
  const right = turning === 1 ? (spread + 1) * 2 + 1 : spread * 2 + 1;
  return (
    <div className="sketchbook">
      <div className="sb-book">
        <div className="sb-spread">
          {page(left, "left")}
          {page(right, "right")}
          {turning !== 0 && (
            <div ref={leafRef} className={`sb-leaf ${turning === 1 ? "is-fwd" : "is-back"}`}>
              <div ref={frontRef} className="sb-face sb-front">{turning === 1 ? page(spread * 2 + 1, "right") : page(spread * 2, "left")}</div>
              <div ref={backRef} className="sb-face sb-flip-back">{turning === 1 ? page((spread + 1) * 2, "left") : page((spread - 1) * 2 + 1, "right")}</div>
            </div>
          )}
        </div>
        <button type="button" className="sb-corner sb-corner-l" aria-label="Previous page" disabled={spread === 0} onClick={() => go(-1)} />
        <button type="button" className="sb-corner sb-corner-r" aria-label="Next page" disabled={spread === SPREADS - 1} onClick={() => go(1)} />
      </div>
      <div className="sb-nav">
        <button type="button" onClick={() => go(-1)} disabled={spread === 0} aria-label="Previous page">‹</button>
        <span>sketchbook</span>
        <button type="button" onClick={() => go(1)} disabled={spread === SPREADS - 1} aria-label="Next page">›</button>
      </div>
    </div>
  );
};

export default Sketchbook;
