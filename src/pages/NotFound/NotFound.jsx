import React, { useState } from "react";
import JellyCat from "./JellyCat";
import Snowfall from "./Snowfall";
import "./NotFound.css";

// fairy lights: draped strings (quadratic curves) in the tree drawing's own units (205 x 312), bulbs hang along them
const STRINGS = [
  { p: [33, 117, 86, 122, 131, 86], at: [0.1, 0.36, 0.63, 0.88] },
  { p: [55, 173, 92, 170, 117, 131], at: [0.14, 0.48, 0.82] },
  { p: [84, 218, 128, 218, 172, 197], at: [0.12, 0.38, 0.64, 0.9] },
  { p: [117, 258, 142, 261, 170, 246], at: [0.2, 0.7] },
];
const GLOW = ["#FFC93C", "#FF7A5C", "#FFF1C2", "#8FD8E8"];      // honey, coral, candle, ice
const BULBS = [      // three slightly different hand-cut bulbs, hanging from 0,0
  "M-1.3 1.4C-3.6 3.2-4.3 6-3.2 8.3C-2.2 10.5 .9 11.1 2.7 9.4C4.5 7.6 4 4 1.5 1.5C.7 .8-.6 .8-1.3 1.4Z",
  "M-1.5 1.5C-3.3 3.6-3.7 6.6-2.4 8.8C-1 11 2.2 10.6 3.5 8.5C4.7 6.3 3.3 3 1.3 1.3C.5 .7-.8 .8-1.5 1.5Z",
  "M-1.2 1.3C-3.9 2.9-4.6 5.6-3.7 7.9C-2.7 10.3 .4 10.9 2.4 9.6C4.4 8.2 3.9 4.6 1.6 1.6C.9 .8-.4 .7-1.2 1.3Z",
];

const Tree = ({ className }) => {
  let n = 0;
  return (
    <div className={`tree ${className}`}>
      <img src="/404/tree.svg" alt="" draggable="false" />
      <svg className="tree-lights" viewBox="0 0 205 312">
        <defs>
          {GLOW.map((c, i) => (
            <radialGradient key={c} id={`tree-glow-${i}`}>
              <stop offset="0" stopColor={c} stopOpacity=".6" /><stop offset=".45" stopColor={c} stopOpacity=".2" /><stop offset="1" stopColor={c} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        {STRINGS.map(({ p: [x0, y0, x1, y1, x2, y2], at }, s) => (
          <g key={s}>
            <path d={`M${x0} ${y0}Q${x1} ${y1} ${x2} ${y2}`} fill="none" stroke="#16301A" strokeWidth="1.3" strokeLinecap="round" />
            {at.map((t) => {
              const q = 1 - t, i = n++, c = i % GLOW.length;
              const x = q * q * x0 + 2 * q * t * x1 + t * t * x2, y = q * q * y0 + 2 * q * t * y1 + t * t * y2;
              return (
                <g key={t} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((i * 37) % 26) - 13})`}>
                  <circle className="bulb-glow" cx="0" cy="6" r="17" fill={`url(#tree-glow-${c})`} style={{ animationDelay: `${-((i * 1.37) % 4.2)}s` }} />
                  <path d={BULBS[i % 3]} fill={GLOW[c]} />
                  <path d="M-1.7-.6L1.7-.5L1.5 2L-1.5 1.9Z" fill="#16301A" />
                  <path d="M-1.6 4.4C-2.3 5.4-2.4 6.4-2 7.3" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".9" strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <img className="tree-star" src="/404/star.webp" alt="" draggable="false" />
    </div>
  );
};

const NotFound = () => {
  const [asleep, setAsleep] = useState(false);
  return (
    <div className="not-found-container">
      <Snowfall />
      <div className="not-found-trees" aria-hidden="true">
        <Tree className="t1" />
        <Tree className="t2" />
        <Tree className="t3" />
        <Tree className="t4" />
      </div>
      <div className="not-found-content">
        <div className="not-found-cat">
          <JellyCat onSleep={setAsleep} />
          {asleep && (
            <div className="zzz" aria-hidden="true">
              <span>z</span><span>z</span><span>z</span><span>z</span>
            </div>
          )}
          <div className="not-found-ledge">
            <svg className="ledge-snow" viewBox="0 0 100 30" aria-hidden="true">
              <path fill="#ECFEFE" d="M1.2 10.5C2.5 3.5 8 -1.2 15 -1.4C28 -2.4 40 -.8 52 -1.6C64 -2.4 76 -.8 85 -1.4C92 -1.2 97.6 3.5 98.8 10.5C99 13.4 96.4 13.6 95.6 11C94.8 8.4 92.4 7.6 91 9.4C89.4 11.6 87 10 86 7.4C84.6 4.6 80 4.4 77 5.6C73 7.2 70 4 65 4.2C59 4.4 57 7.4 52 6.4C47 5.4 44 3.8 39 4.8C34 5.8 31 7.6 27 6C23 4.4 19 4.4 16.6 6.4C14.6 8.2 13.6 11.6 11.4 10.6C9.4 9.6 7.6 8.6 6.2 11C5 13.6 1 14 1.2 10.5Z" />
            </svg>
            <h1 className="not-found-title">404</h1>
          </div>
        </div>
        <p className="not-found-hint" aria-hidden="true">
          Go on, pull its cheeks.
        </p>
        <p className="not-found-message">
          Oops! There's an error. You might've hit a typo or found an old link
          floating around.
        </p>
      </div>
    </div>
  );
};

export default NotFound;
