import React from "react";
import JellyCat from "./JellyCat";
import Snowfall from "./Snowfall";
import "./NotFound.css";

const NotFound = () => {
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
          <JellyCat />
          <div className="not-found-ledge">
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
