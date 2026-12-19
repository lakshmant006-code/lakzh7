import React, { useCallback, useEffect, useRef, useState } from "react";
import Felix, { felixTurn } from "./Felix";
import "./RogoAdapt.css";
import "./FelixWaitlist.css";

/* /rogo-felix: the Felix waitlist screen as an iPhone prototype. Felix grows in and turns once in 3D,
   then his messages pop out of him one after another, as the agents do on the Agents map.
   Nothing typed here leaves the page: the address is shown back in the chat and then forgotten. */

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap";
const T = { wait: 220, turn: 1050, first: 1300, gap: 260 }; /* he grows, turns once, then speaks */
const OPENING = [
  "Felix is getting an upgrade.",
  "The full power of Rogo, working for you around the clock. All in one proactive, ongoing conversation.",
  "Enter your email to join the waitlist.",
];
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function StatusBar() {
  return (
    <div className="fw-status" aria-hidden="true">
      <span>9:41</span>
      <span className="fw-status-r">
        <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
        <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 2.6c2.3 0 4.4.9 6 2.4l1.2-1.3A10.2 10.2 0 0 0 8 .8 10.2 10.2 0 0 0 .8 3.7L2 5c1.6-1.5 3.7-2.4 6-2.4z" /><path d="M8 6.2c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.7 6.7 0 0 0 8 4.4a6.7 6.7 0 0 0-4.6 1.8l1.2 1.3c.9-.8 2.1-1.3 3.4-1.3z" /><path d="M8 9.6l2-2.1a3 3 0 0 0-4 0z" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="20" height="9" rx="2.2" /><path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2z" opacity=".45" /></svg>
      </span>
    </div>
  );
}

export default function FelixWaitlist() {
  const [msgs, setMsgs] = useState([]);       /* {id, who: "felix" | "me", text} */
  const [typing, setTyping] = useState(false);
  const [stage, setStage] = useState("intro"); /* intro → ask → done */
  const [value, setValue] = useState("");
  const [run, setRun] = useState(0);           /* bumps to replay the opening */
  const eyes = useRef(null);
  const scroller = useRef(null);
  const input = useRef(null);
  const timers = useRef([]);
  const gaze = useRef({ x: 0, y: 0 });
  const later = useCallback((fn, ms) => { timers.current.push(setTimeout(fn, ms)); }, []);
  const [scale, setScale] = useState(1);

  /* fit the whole phone on screen on any desktop window */
  useEffect(() => {
    const fit = () => setScale(Math.min(1, (window.innerHeight - 72) / 874, (window.innerWidth - 32) / 415));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  /* page chrome: Inter, and the portfolio's own nav out of the way */
  useEffect(() => {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = FONT_HREF;
    document.head.appendChild(l);
    document.body.classList.add("rogo-fullscreen");
    return () => { l.remove(); document.body.classList.remove("rogo-fullscreen"); };
  }, []);

  /* the opening: grow, one whole turn, then each message pops out of Felix in turn */
  useEffect(() => {
    const still = calm();
    setMsgs([]); setTyping(false); setStage("intro"); setValue("");
    const start = performance.now();
    let raf = 0, turning = !still;
    const e = eyes.current;
    const tick = (t) => {
      if (e) {
        if (turning) turning = felixTurn(e, Math.max(0, (t - start - T.wait) / T.turn));
        if (!turning) {
          e.style.setProperty("--gx", `${gaze.current.x}px`);
          e.style.setProperty("--gy", `${gaze.current.y}px`);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const t0 = still ? 0 : T.first, gap = still ? 0 : T.gap;
    OPENING.forEach((text, i) => later(() => setMsgs((m) => [...m, { id: `o${i}`, who: "felix", text }]), t0 + 140 + i * gap));
    later(() => setStage("ask"), t0 + 140 + OPENING.length * gap + 120);
    const ts = timers.current;
    return () => { cancelAnimationFrame(raf); ts.forEach(clearTimeout); timers.current = []; };
  }, [run, later]);

  /* keep the newest message in view, and let Felix glance down at it */
  useEffect(() => {
    const s = scroller.current;
    if (s) s.scrollTo({ top: s.scrollHeight, behavior: calm() ? "auto" : "smooth" });
    const last = msgs[msgs.length - 1];
    if (!last) return;
    gaze.current = last.who === "me" ? { x: 3, y: 2.5 } : { x: -2, y: 3 };
    const id = setTimeout(() => { gaze.current = { x: 0, y: 0 }; }, 1400);
    return () => clearTimeout(id);
  }, [msgs, typing]);

  const say = (lines, delay = 0) => {
    lines.forEach((text, i) => {
      later(() => setTyping(true), delay + i * 900);
      later(() => { setTyping(false); setMsgs((m) => [...m, { id: `f${Date.now()}${i}`, who: "felix", text }]); }, delay + i * 900 + 700);
    });
    return delay + lines.length * 900;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (stage !== "ask" || !value.trim()) return;
    const v = value.trim();
    setMsgs((m) => [...m, { id: `me${Date.now()}`, who: "me", text: v }]);
    setValue("");
    if (!isEmail(v)) { say(["That doesn't look like an email address. Try again?"], 350); return; }
    setStage("wait");
    const end = say(["You're on the list!", "We'll be in touch soon."], 350);
    later(() => setStage("done"), end);
  };

  const valid = isEmail(value);
  const done = stage === "done";

  return (
    <div className="fw-page">
      <div className="fw-phone" style={{ "--s": scale }}>
        <div className="fw-screen">
          <StatusBar />
          <div className="fw-island" aria-hidden="true" />

          <div className="fw-scroll" ref={scroller}>
            <header className="fw-head" key={`h${run}`}>
              <Felix size={68} eyes eyesRef={eyes} live className="fw-felix" />
              <button type="button" className="fw-name">Felix <span aria-hidden="true">›</span></button>
            </header>

            <ol className="fw-chat" aria-live="polite">
              {msgs.map((m, i) => (
                <li key={m.id} className={`fw-msg is-${m.who}`} style={{ "--i": i }}>{m.text}</li>
              ))}
              {typing && <li className="fw-msg is-felix is-typing" aria-label="Felix is typing"><i /><i /><i /></li>}
            </ol>
          </div>

          <div className={`fw-dock${stage === "intro" ? "" : " is-in"}`}>
            <form className={`fw-field${done ? " is-done" : ""}`} onSubmit={submit} noValidate>
              <input
                ref={input}
                type="email"
                inputMode="email"
                autoComplete="off"
                spellCheck={false}
                aria-label="Email address"
                placeholder={done ? "You're on the list!" : "Enter your email"}
                value={value}
                disabled={stage !== "ask"}
                onChange={(e) => setValue(e.target.value)}
              />
              <button type="submit" className={`fw-send${valid ? " is-ready" : ""}`} disabled={stage !== "ask" || !value.trim()} aria-label={done ? "Done" : "Join the waitlist"}>
                {done ? (
                  <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2.5 7.4l2.9 2.9 6-6.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 12V2.5M2.8 6.4L7 2.2l4.2 4.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                )}
              </button>
            </form>
            <button type="button" className="fw-film" onClick={() => setRun((r) => r + 1)}>Watch the film <span aria-hidden="true">→</span></button>
          </div>

          <div className="fw-home" aria-hidden="true" />
        </div>
      </div>
      <p className="fw-note">Felix waitlist · prototype. Nothing you type is sent or stored.</p>
    </div>
  );
}
