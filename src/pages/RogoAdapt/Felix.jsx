import React from "react";

/* Felix: the lead agent who oversees every other agent. A green glass orb in a clear rim,
   with a small beret tipped over one corner. Pure CSS + one inline SVG, so it stays sharp at any size. */
export default function Felix({ size = 96, live = false, beret = true, eyes = false, eyesRef, className = "" }) {
  return (
    <span className={`rg-felix${live ? " is-live" : ""} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <span className="rg-felix-core" />
      <span className="rg-felix-shine" />
      {/* two small white eyes; the Agents map moves them to look at whichever agent is reporting */}
      {eyes && <span ref={eyesRef} className="rg-felix-eyes" style={{ "--eye": `${Math.max(4, Math.round(size * 0.085))}px` }}><i /><i /></span>}
      {beret && (
        <svg className="rg-felix-beret" viewBox="0 0 64 40" width={size * 0.5} height={size * 0.31}>
          <defs>
            <radialGradient id="rg-beret-g" cx="40%" cy="30%" r="80%">
              <stop offset="0" stopColor="#4a4f57" />
              <stop offset=".55" stopColor="#2a2e35" />
              <stop offset="1" stopColor="#17191d" />
            </radialGradient>
          </defs>
          {/* the stalk on top */}
          <path d="M31 6.5c.2-2.6 1.6-4.4 3.6-4.9" fill="none" stroke="#202328" strokeWidth="2.4" strokeLinecap="round" />
          {/* the felt crown */}
          <path d="M4 25c-1-9 11.5-18.5 28-18.5S61.5 14 60 24c-.6 4.2-7 6.5-14 7.2-9 .9-20 .9-29-.6C9.5 29.3 4.4 28.2 4 25z" fill="url(#rg-beret-g)" />
          {/* soft highlight on the felt */}
          <path d="M14 15.5c5-4 12-5.6 19-5.2" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="2.2" strokeLinecap="round" />
          {/* the band */}
          <path d="M9 28.6c9 2.6 30 3.2 46 .2" fill="none" stroke="#111316" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      )}
    </span>
  );
}
