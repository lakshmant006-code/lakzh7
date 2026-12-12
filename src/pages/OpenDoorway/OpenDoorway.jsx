import React from "react";
import { Link } from "react-router-dom";
import "./OpenDoorway.css";

/* Open Doorway: a new project, kept on its own sub-page of the portfolio (/open-doorway).
   This is the empty page it will be built into. Everything for the project goes in this folder. */
export default function OpenDoorway() {
  return (
    <main className="open-doorway">
      <div className="open-doorway-inner">
        <p className="open-doorway-kicker">A new project</p>
        <h1 className="open-doorway-title">Open Doorway</h1>
        <p className="open-doorway-note">In progress.</p>
        <Link to="/" className="open-doorway-back">← Back to work</Link>
      </div>
    </main>
  );
}
