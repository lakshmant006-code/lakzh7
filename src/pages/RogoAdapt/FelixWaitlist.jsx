import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import { Agentation } from "agentation";
import Felix, { felixTurn } from "./Felix";
import { Orb } from "./Ui";
import "./RogoAdapt.css";
import "./FelixWaitlist.css";

/* /rogo-felix: the Felix waitlist screen as an iPhone prototype.
   The story: Felix turns once in 3D, his agents pop out of him on dotted strings, circle for a moment,
   and are drawn back inside him. Then he glides up into the chat and invites you to join the waitlist.
   Nothing typed here leaves the page: the address is shown back in the chat and then forgotten. */

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Libre+Baskerville&display=swap";
/* the live dials (DialKit). Every timing below is read from them on each frame, so a change shows on the next Replay. */
const OPENING_DIALS = {
  replay: { type: "action", label: "Replay" },
  felix: { size: [1.35, 1, 2.2, 0.05], turn: [1050, 400, 2500, 10] },
  burst: { gather: [0.28, 0, 0.6, 0.01], gatherMs: [300, 80, 900, 10], bouncePeriod: [420, 150, 1000, 10], bounceSettle: [190, 50, 700, 10] },
  agents: { count: { type: "stepper", default: 6, min: 3, max: 10 }, radius: [128, 70, 170, 1], stagger: [60, 0, 250, 5], flyMs: [700, 200, 1500, 10], hold: [1000, 0, 3000, 50], returnMs: [430, 150, 1200, 10] },
  rise: { glideMs: [750, 200, 1600, 10], swallow: [0.09, 0, 0.3, 0.01] },
};
const CHAT_DIALS = {
  typingMs: [750, 150, 2000, 10],
  messageGap: [320, 0, 1200, 10],
  fieldDelay: [0, 0, 1500, 10],
  flightMs: [600, 150, 1500, 10],
};
const DEFAULTS = { opening: { felix: { size: 1.35, turn: 1050 }, burst: { gather: 0.28, gatherMs: 300, bouncePeriod: 420, bounceSettle: 190 },
  agents: { count: 6, radius: 128, stagger: 60, flyMs: 700, hold: 1000, returnMs: 430 }, rise: { glideMs: 750, swallow: 0.09 } },
  chat: { typingMs: 750, messageGap: 320, fieldDelay: 0, flightMs: 600 } };
/* the whole opening on one clock, in ms, from the dials */
const timeline = (o) => {
  const wait = 220, turn = o.felix.turn;
  const squeeze = wait + turn + 10, out = squeeze + o.burst.gatherMs;
  const n = o.agents.count, back = out + (n - 1) * o.agents.stagger + o.agents.flyMs + o.agents.hold;
  const gulp = back + (n - 1) * 70 + o.agents.returnMs - 80;
  return { wait, turn, squeeze, out, back, backGap: 70, gulp, gulpFor: 280, glide: gulp + 280, glideFor: o.rise.glideMs };
};
const STAGE_LIFT = 70; /* the opening plays this far above the centre of the screen (matches .fw-agents) */
const AGENTS = [0, 1, 3, 2, 4, 5, 0, 1, 3, 2]; /* orb tones, as on the Agents map; the dial shows 3 to 10 of them */
const OPENING = [
  "Felix is getting an upgrade.",
  "The full power of Rogo, working for you around the clock. All in one proactive, ongoing conversation.",
  "Enter your email to join the waitlist.",
];
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (u) => Math.min(1, Math.max(0, u));
const backOut = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
const backIn = (u) => 2.2 * u ** 3 - 1.2 * u ** 2;
const inOut = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
/* an element's layout box relative to the phone screen (zoom-proof: offsets are layout pixels) */
const boxIn = (el, root) => {
  let x = 0, y = 0, n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
};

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

function Story({ onReplay, tune }) {
  const still = useRef(calm()).current;
  const [msgs, setMsgs] = useState(still ? OPENING.map((text, i) => ({ id: `o${i}`, who: "felix", text })) : []);
  const [typing, setTyping] = useState(false);
  const [stage, setStage] = useState(still ? "ask" : "intro"); /* intro → chat → ask → wait → done */
  const [dock, setDock] = useState(still ? 2 : 0);              /* 0 hidden, 1 field, 2 field + film */
  const [value, setValue] = useState("");
  const [ghost, setGhost] = useState(null);                     /* the sent email, flying from the field to the chat */
  const screen = useRef(null), scroller = useRef(null), field = useRef(null), input = useRef(null);
  const wrap = useRef(null), eyes = useRef(null);
  const nodes = useRef([]), lines = useRef([]);
  const timers = useRef([]);
  const gaze = useRef({ x: 0, y: 0 });
  const later = useCallback((fn, ms) => { timers.current.push(setTimeout(fn, ms)); }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  /* Felix types, then each line fades in where the dots were */
  const say = useCallback((lines_, delay = 0, dots) => {
    const c = tune.current.chat;
    const dt = dots ?? c.typingMs;
    let at = delay;
    lines_.forEach((text, i) => {
      later(() => setTyping(true), at);
      later(() => { setTyping(false); setMsgs((m) => [...m, { id: `f${Date.now()}${i}`, who: "felix", text }]); }, at + dt);
      at += dt + c.messageGap;
    });
    return at;
  }, [later, tune]);

  /* the opening, on one clock */
  useLayoutEffect(() => {
    const w = wrap.current, sc = screen.current;
    if (still) return undefined;
    /* where Felix sits in the header, so he can start at the centre of the screen and rise into it */
    const f = boxIn(w, sc);
    const dx = sc.clientWidth / 2 - (f.x + f.w / 2), dy = sc.clientHeight / 2 - STAGE_LIFT - (f.y + f.h / 2);
    const start = performance.now();
    let raf = 0, turning = true, glided = false;
    const hide = (nd, l) => { nd.style.opacity = "0"; l.style.opacity = "0"; };
    const tick = (now) => {
      const t = now - start;
      const o = tune.current.opening, T = timeline(o), BIG = o.felix.size;
      const R = Math.min(o.agents.radius, sc.clientWidth * 0.44), n = o.agents.count;
      /* Felix: the turn, a swallow, then the glide up */
      if (eyes.current) {
        if (turning) turning = felixTurn(eyes.current, clamp((t - T.wait) / T.turn));
        if (!turning) { eyes.current.style.setProperty("--gx", `${gaze.current.x}px`); eyes.current.style.setProperty("--gy", `${gaze.current.y}px`); }
      }
      const gw = clamp((t - T.gulp) / T.gulpFor), gulp = 1 + o.rise.swallow * Math.sin(Math.PI * gw);
      const g = inOut(clamp((t - T.glide) / T.glideFor));
      /* after the turn he gathers in, then bursts out past his size as the agents leave him, on a damped spring */
      const sq = clamp((t - T.squeeze) / o.burst.gatherMs), r = t - T.out, rl = clamp(r / (o.burst.bounceSettle * 6));
      const DEPTH = o.burst.gather;
      const squeeze = r < 0
        ? 1 - DEPTH * (sq * sq * (3 - 2 * sq))
        : 1 - DEPTH * Math.exp(-r / o.burst.bounceSettle) * Math.cos((2 * Math.PI * r) / o.burst.bouncePeriod);
      const s = (BIG + (1 - BIG) * g) * gulp * squeeze;
      w.style.transform = g >= 1 && gw >= 1 && rl >= 1 ? "" : `translate(${(dx * (1 - g)).toFixed(2)}px, ${(dy * (1 - g)).toFixed(2)}px) scale(${s.toFixed(4)})`;
      /* the agents: out on their strings, a slow circle, then back inside */
      const spin = t * 0.00032;
      AGENTS.forEach((_, i) => {
        const nd = nodes.current[i], l = lines.current[i];
        if (!nd || !l) return;
        if (i >= n) { hide(nd, l); return; }
        const u = clamp((t - T.out - i * o.agents.stagger) / o.agents.flyMs), v = clamp((t - T.back - i * T.backGap) / o.agents.returnMs);
        const k = backOut(u) * (1 - backIn(v));
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + spin;
        const x = Math.cos(a) * R * k, y = Math.sin(a) * R * k;
        const op = Math.min(clamp(u * 5), 1 - clamp((v - 0.75) * 4));
        nd.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(Math.min(1, 0.35 + 0.65 * u) * (1 - 0.6 * v)).toFixed(3)})`;
        nd.style.opacity = op.toFixed(3);
        l.setAttribute("x2", x.toFixed(2)); l.setAttribute("y2", y.toFixed(2));
        l.style.opacity = (op * 0.9).toFixed(3);
      });
      if (g >= 1 && !glided) { glided = true; setStage("chat"); }
      if (t < T.glide + T.glideFor + 50) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, tune]);

  /* the conversation starts once Felix has settled in the header */
  useEffect(() => {
    if (stage !== "chat") return;
    const end = say(OPENING, 50) + tune.current.chat.fieldDelay;
    later(() => { setStage("ask"); setDock(1); }, end);
    later(() => setDock(2), end + 450);
  }, [stage, say, later, tune]);

  /* keep the newest message in view, and let Felix glance at it */
  useEffect(() => {
    const s = scroller.current;
    if (s) s.scrollTo({ top: s.scrollHeight, behavior: still ? "auto" : "smooth" });
    const last = msgs[msgs.length - 1];
    if (!last) return undefined;
    gaze.current = last.who === "me" ? { x: 2.5, y: 2 } : { x: -1.5, y: 2.5 };
    const id = setTimeout(() => { gaze.current = { x: 0, y: 0 }; }, 1400);
    return () => clearTimeout(id);
  }, [msgs, typing, still]);

  /* sending: the address lifts out of the field as a soft green bubble and flies up into place */
  useLayoutEffect(() => {
    const last = msgs[msgs.length - 1];
    if (!last || !last.flying || ghost) return;
    const s = scroller.current, sc = screen.current;
    s.scrollTop = s.scrollHeight;
    const el = s.querySelector(`[data-id="${last.id}"]`);
    const to = boxIn(el, sc); to.y -= s.scrollTop;
    const fi = boxIn(input.current, sc);
    const from = { x: fi.x - 14, y: fi.y + fi.h / 2 - to.h / 2 };
    setGhost({ id: last.id, text: last.text, to, dx: from.x - to.x, dy: from.y - to.y, go: false });
  }, [msgs, ghost]);
  useEffect(() => {
    if (!ghost || ghost.go) return undefined;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setGhost((g) => g && { ...g, go: true })));
    return () => cancelAnimationFrame(id);
  }, [ghost]);
  const landed = () => {
    setMsgs((m) => m.map((x) => (x.id === ghost.id ? { ...x, flying: false } : x)));
    setGhost(null);
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (stage !== "ask" || !value.trim()) return;
    const v = value.trim();
    setMsgs((m) => [...m, { id: `me${Date.now()}`, who: "me", text: v, flying: !still }]);
    setValue("");
    if (!isEmail(v)) { say(["That doesn't look like an email address. Try again?"], 700, 600); return; }
    setStage("wait");
    const end = say(["You're on the list!", "We'll be in touch soon."], 800, 600);
    later(() => setStage("done"), end - 150);
  };

  const done = stage === "done";

  return (
    <div className={`fw-screen is-${stage}`} ref={screen}>
      <StatusBar />
      <div className="fw-island" aria-hidden="true" />

      {/* the agents, popping out of Felix and back in */}
      {!still && (
        <div className="fw-agents" aria-hidden="true">
          <svg className="fw-strings" width="2" height="2" overflow="visible">
            {AGENTS.map((_, i) => <line key={i} ref={(n) => { lines.current[i] = n; }} x1="0" y1="0" x2="0" y2="0" style={{ opacity: 0 }} />)}
          </svg>
          {AGENTS.map((tone, i) => (
            <span key={i} className="fw-agent" ref={(n) => { nodes.current[i] = n; }} style={{ opacity: 0 }}>
              <Orb seed={`agent-${i}`} tone={tone} size={30} live />
            </span>
          ))}
        </div>
      )}

      <div className="fw-scroll" ref={scroller}>
        <header className="fw-head">
          <span className="fw-felix-wrap" ref={wrap}>
            <Felix size={76} eyes eyesRef={eyes} live className="fw-felix" />
          </span>
          <button type="button" className="fw-name">Felix <span aria-hidden="true">›</span></button>
        </header>

        <ol className="fw-chat" aria-live="polite">
          {msgs.map((m) => (
            <li key={m.id} data-id={m.id} className={`fw-msg is-${m.who}${m.flying ? " is-flying" : ""}`}>{m.text}</li>
          ))}
          {typing && <li className="fw-typing" aria-label="Felix is typing"><i /><i /><i /></li>}
        </ol>
      </div>

      {ghost && (
        <div
          className={`fw-ghost${ghost.go ? " is-go" : ""}`}
          style={{ left: ghost.to.x, top: ghost.to.y, width: ghost.to.w, height: ghost.to.h, transitionDuration: `${tune.current.chat.flightMs}ms, 450ms, 450ms`, transform: ghost.go ? "none" : `translate(${ghost.dx}px, ${ghost.dy}px)` }}
          onTransitionEnd={(e) => { if (e.propertyName === "transform") landed(); }}
          aria-hidden="true"
        >
          {ghost.text}
        </div>
      )}

      <div className={`fw-dock${dock ? " is-in" : ""}${dock > 1 ? " is-film" : ""}`}>
        <form ref={field} className={`fw-field${done ? " is-done" : ""}`} onSubmit={submit} noValidate>
          <input
            ref={input}
            type="email"
            inputMode="email"
            autoComplete="off"
            spellCheck={false}
            aria-label="Email address"
            placeholder={done ? "You're on the list!" : "Enter email address"}
            value={value}
            disabled={stage !== "ask"}
            onChange={(e) => setValue(e.target.value)}
          />
          <button type="submit" className="fw-send" disabled={stage !== "ask" || !value.trim()} aria-label={done ? "Done" : "Join the waitlist"}>
            {done ? (
              <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2.5 7.4l2.9 2.9 6-6.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 12V2.5M2.8 6.4L7 2.2l4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            )}
          </button>
        </form>
        <button type="button" className="fw-film" onClick={onReplay}>Watch the film <span aria-hidden="true">→</span></button>
      </div>

      <div className="fw-home" aria-hidden="true" />
    </div>
  );
}

export default function FelixWaitlist() {
  const [run, setRun] = useState(0);
  const [scale, setScale] = useState(1);
  /* the tuning tools: DialKit panels and the Agentation toolbar; add ?clean to the address to hide them */
  const tools = typeof window === "undefined" || !new URLSearchParams(window.location.search).has("clean");
  const replay = useCallback(() => setRun((r) => r + 1), []);
  const opening = useDialKit("Felix opening", OPENING_DIALS, { id: "felix-opening", persist: true, onAction: (a) => { if (a === "replay") replay(); } });
  const chat = useDialKit("Felix chat", CHAT_DIALS, { id: "felix-chat", persist: true });
  const tune = useRef(DEFAULTS);
  tune.current = tools ? { opening, chat } : DEFAULTS;

  /* page chrome: fonts, and the portfolio's own nav out of the way */
  useEffect(() => {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = FONT_HREF;
    document.head.appendChild(l);
    document.body.classList.add("rogo-fullscreen");
    return () => { l.remove(); document.body.classList.remove("rogo-fullscreen"); };
  }, []);

  /* fit the whole phone on screen on any desktop window */
  useEffect(() => {
    const fit = () => setScale(Math.min(1, (window.innerHeight - 72) / 874, (window.innerWidth - 32) / 415));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  return (
    <div className="fw-page">
      <div className="fw-phone" style={{ "--s": scale }}>
        <Story key={run} onReplay={replay} tune={tune} />
      </div>
      <p className="fw-note">Felix waitlist · prototype. Nothing you type is sent or stored.</p>
      {tools && <DialRoot productionEnabled position="top-left" theme="light" defaultOpen={typeof window !== "undefined" && window.innerWidth > 900} />}
      {tools && <Agentation appName="Felix waitlist" />}
    </div>
  );
}
