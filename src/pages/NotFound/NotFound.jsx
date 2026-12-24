import React, { useState } from "react";
import JellyCat from "./JellyCat";
import Snowfall from "./Snowfall";
import "./NotFound.css";

const NotFound = () => {
  const [asleep, setAsleep] = useState(false);
  return (
    <div className="not-found-container">
      <Snowfall />
      <div className="not-found-trees" aria-hidden="true">
        <div className="tree t1"><img src="/404/tree.svg" alt="" draggable="false" /><img className="tree-star" src="/about/orbit/star.webp" alt="" draggable="false" /></div>
        <div className="tree t2"><img src="/404/tree.svg" alt="" draggable="false" /><img className="tree-star" src="/about/orbit/star.webp" alt="" draggable="false" /></div>
        <div className="tree t3"><img src="/404/tree.svg" alt="" draggable="false" /><img className="tree-star" src="/about/orbit/star.webp" alt="" draggable="false" /></div>
        <div className="tree t4"><img src="/404/tree.svg" alt="" draggable="false" /><img className="tree-star" src="/about/orbit/star.webp" alt="" draggable="false" /></div>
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
