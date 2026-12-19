import React from "react";

/* Felix's 3D turn, carried by his eyes: at u = 0..1 they travel once round his sphere, narrowing at the
   edges and hiding round the back, with a small wind-up before and a soft settle after. Returns false
   (and clears its styles) once the turn is over. Used by the Agents map and the waitlist prototype. */
export function felixTurn(eyes, u) {
  const pair = eyes.children;
  if (u >= 1) {
    for (const i of pair) { i.style.translate = ""; i.style.scale = ""; i.style.opacity = ""; }
    return false;
  }
  const c = 0.9, b = c * 1.525;
  const k = u < 0.5 ? ((2 * u) ** 2 * ((b + 1) * 2 * u - b)) / 2 : ((2 * u - 2) ** 2 * ((b + 1) * (2 * u - 2) + b) + 2) / 2;
  const th = -Math.PI * 2 * (1 - k);
  const w = pair[0].offsetWidth, d = w * 1.25;     /* eye width, and half the distance between the eyes */
  /* they ride the sphere itself, so they sweep all the way to his edges; at rest they sit d either side of the front */
  const R = Math.max(d * 1.2, eyes.parentElement.clientWidth / 2 - w * 0.6), phi = Math.asin(d / R);
  [-phi, phi].forEach((f, idx) => {
    const a = th + f, cs = Math.cos(a), i = pair[idx];
    i.style.translate = `${(Math.sin(a) * R - Math.sign(f) * d).toFixed(2)}px 0`;
    i.style.scale = `${Math.max(0.06, Math.min(1, cs / Math.cos(phi))).toFixed(3)} 1`;
    i.style.opacity = Math.min(1, Math.max(0, cs * 5)).toFixed(3);
  });
  eyes.style.setProperty("--gx", "0px"); eyes.style.setProperty("--gy", "0px");
  return true;
}

/* Felix: the lead agent who oversees every other agent. A polished green glass lens,
   with a small beret tipped over one corner. Pure CSS + one inline SVG, so it stays sharp at any size. */
export default function Felix({ size = 96, live = false, beret = true, eyes = false, eyesRef, className = "", children = null }) {
  return (
    <span className={`rg-felix${live ? " is-live" : ""} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <span className="rg-felix-core" />
      <span className="rg-felix-shine" />
      {children /* an optional skin over his body, under his eyes (the basketball on /rogo-felix) */}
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
