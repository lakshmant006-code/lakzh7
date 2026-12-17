import React, { useMemo } from "react";

/* 9x9 pixel loader. Modes: scan (column sweep), wave (diagonal), search (random flicker), ripple (from the centre),
   check (cells settle into a check mark). Colours come from the Adapt agent icon's greens. */
const N = 9;
const TONES = ["#2f5d50", "#3f7462", "#5d8a78", "#8fb2a3", "#232323"];
const CHECK = new Set(["1,4", "2,5", "3,6", "4,5", "5,4", "6,3", "7,2", "2,4", "3,5", "4,4", "5,3", "6,2"]);
const hash = (i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

export default function PixelGrid({ size = 72, mode = "wave", label }) {
  const cells = useMemo(
    () =>
      Array.from({ length: N * N }, (_, i) => {
        const x = i % N;
        const y = Math.floor(i / N);
        const d = Math.hypot(x - 4, y - 4);
        const delay = {
          scan: x * 85,
          wave: (x + y) * 55,
          search: Math.floor(hash(i + 3) * 1500),
          ripple: d * 120,
          check: (x + y) * 22,
        }[mode] ?? 0;
        return { key: i, on: CHECK.has(`${x},${y}`), delay, tone: TONES[Math.floor(hash(i) * TONES.length)] };
      }),
    [mode]
  );
  const gap = Math.max(1, Math.round(size / 36));
  return (
    <div
      className={`px-grid px-${mode}`}
      style={{ width: size, height: size, gap }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {cells.map((c) => (
        <i
          key={c.key}
          className={mode === "check" && c.on ? "on" : undefined}
          style={{ animationDelay: `${c.delay}ms`, "--px": c.tone }}
        />
      ))}
    </div>
  );
}

/* Recessed loading bar (Figma "Recessed loading bar"), filled with the loader's green pixels instead of liquid.
   The front edge creeps forward smoothly; each column lights up cell by cell as it is reached, and the leading
   columns keep shimmering so the fill looks like it is crawling toward the end. `flag` marks one sample's columns. */
const CELL = 7;
const GAP = 2;
const ROWS = 4;
export function PixelBar({ value = 0, flag = -1, total = 1, label }) {
  const trackRef = React.useRef(null);
  const [cols, setCols] = React.useState(0);
  const [front, setFront] = React.useState(0);
  const frontRef = React.useRef(0);

  React.useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const fit = () => setCols(Math.max(8, Math.floor((el.clientWidth + GAP) / (CELL + GAP))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ease the front toward the target so it creeps instead of jumping a sample at a time */
  React.useEffect(() => {
    /* at 100% run past the end so the ragged tail fills every column */
    const target = value >= 1 ? cols + 3 : Math.max(0, Math.min(1, value)) * cols;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { frontRef.current = target; setFront(target); return undefined; }
    let raf = 0;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(64, now - last);
      last = now;
      const f = frontRef.current;
      const next = f + Math.sign(target - f) * Math.min(Math.abs(target - f), Math.max(0.03, Math.abs(target - f) * 0.09) * (dt / 16));
      frontRef.current = next;
      setFront(next);
      if (Math.abs(target - next) > 0.01) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, cols]);

  /* every pixel gets its own random range: how far behind the front it lights, how bright, and how it glitches */
  const cells = useMemo(
    () =>
      Array.from({ length: cols * ROWS }, (_, i) => {
        const h1 = hash(i + 7), h2 = hash(i * 3 + 11), h3 = hash(i * 7 + 5);
        return {
          c: Math.floor(i / ROWS),
          r: ROWS - 1 - (i % ROWS),
          tone: TONES[Math.floor(h1 * 4)],
          lag: h2 * 2.6,                       // ragged front: up to ~2.6 columns of spread
          bright: 0.82 + h3 * 0.42,            // brightness range
          glitch: h3 > 0.86,                   // a few body pixels keep glitching after they settle
          dur: 380 + Math.floor(h1 * 900),     // flicker speed range
          delay: Math.floor(h2 * 1400),
        };
      }),
    [cols]
  );
  const flagFrom = flag >= 0 ? Math.floor((flag / total) * cols) : -1;
  const flagTo = flag >= 0 ? Math.floor(((flag + 1) / total) * cols) : -1;
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const done = value >= 1;

  return (
    <div className={`rg-rbar${done ? " is-done" : ""}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <div className="rg-rbar-rim">
        <div className="rg-rbar-track">
          <div ref={trackRef} className="rg-rbar-px" style={{ gridTemplateColumns: `repeat(${cols}, ${CELL}px)`, gridTemplateRows: `repeat(${ROWS}, ${CELL}px)` }} aria-hidden="true">
            {cells.map(({ c, r, tone, lag, bright, glitch, dur, delay }) => {
              const into = front - c;
              const lit = into >= lag * 0.5 + (r + 1) / (ROWS + 1) * 0.6;
              const edge = lit && !done && into < 3.5;
              const flagged = c >= flagFrom && c < flagTo;
              const cls = !lit ? undefined : edge ? "on is-edge" : glitch && !done ? "on is-glitch" : "on";
              return (
                <i
                  key={`${c}-${r}`}
                  className={cls}
                  style={{
                    gridColumn: c + 1, gridRow: r + 1,
                    "--px": flagged ? "#dcbb76" : tone, "--b": bright, "--d": `${dur}ms`, "--dl": `${delay}ms`, "--row": `${r * 610 + 300}ms`,
                  }}
                />
              );
            })}
          </div>
          <span className="rg-rbar-pct" key={done ? "d" : "p"}>{pct}%</span>
        </div>
      </div>
    </div>
  );
}
