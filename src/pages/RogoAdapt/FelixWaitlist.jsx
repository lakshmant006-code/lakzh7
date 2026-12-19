import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import { Agentation } from "agentation";
import Felix, { felixTurn } from "./Felix";
import { Orb } from "./Ui";
import "./RogoAdapt.css";
import "./FelixWaitlist.css";

/* /rogo-felix: the Felix waitlist screen as an iPhone prototype you can play, not a film.
   Tap Felix to make him turn and pop his agents out on dotted strings; tap again to call them back.
   Drag an agent and it springs back to its place; hover or tap one and Felix looks at it.
   "Continue" sends him up into the chat; "Felix ›" in the chat brings him back down.
   Every move has its own trigger and dials in the DialKit panels, and Autoplay strings them into the opening.
   Nothing typed here leaves the page: the address is shown back in the chat and then forgotten. */

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Libre+Baskerville&display=swap";
/* the live dials (DialKit), read on every frame */
const FELIX_DIALS = {
  play: {
    replay: { type: "action", label: "Replay from start" },
    spin: { type: "action", label: "Spin" },
    pop: { type: "action", label: "Pop agents out" },
    recall: { type: "action", label: "Call agents back" },
    toChat: { type: "action", label: "Go up to chat" },
    toStage: { type: "action", label: "Back to Felix" },
    sparkle: { type: "action", label: "Throw sparkles" },
    report: { type: "action", label: "Send a report" },
    scatter: { type: "action", label: "Scatter agents" },
    happy: { type: "action", label: "Look happy" },
    squint: { type: "action", label: "Squint" },
    surprised: { type: "action", label: "Look surprised" },
  },
  autoplay: true,
  interact: {
    tapFelix: { type: "select", options: ["spin and pop", "pop only", "spin only"], default: "spin and pop" },
    dragAgents: true,
    eyesFollow: true,
    labels: { type: "select", options: ["on hover", "always", "never"], default: "on hover" },
    orbit: [0.25, 0, 2, 0.05],
    springStiffness: [170, 40, 500, 5],
    springDamping: [13, 2, 40, 0.5],
  },
  felix: { size: [1.35, 1, 2.2, 0.05], turn: [1050, 400, 2500, 10] },
  burst: { gather: [0.28, 0, 0.6, 0.01], gatherMs: [300, 80, 900, 10], bouncePeriod: [420, 150, 1000, 10], bounceSettle: [190, 50, 700, 10] },
  agents: { count: { type: "stepper", default: 6, min: 3, max: 10 }, radius: [128, 70, 170, 1], stagger: [60, 0, 250, 5], flyMs: [700, 200, 1500, 10], hold: [1000, 0, 4000, 50], returnMs: [430, 150, 1200, 10] },
  rise: { glideMs: [750, 200, 1600, 10], swallow: [0.09, 0, 0.3, 0.01] },
  shake: { recoil: [5, 0, 20, 0.5], tilt: [6, 0, 20, 0.5], hatWobble: [16, 0, 40, 1], landNudge: [0.5, 0, 1, 0.05] },
  /* 1. squash and stretch: flat as he gathers, tall as he bursts, a squish when he lands */
  squash: { on: true, amount: [0.14, 0, 0.4, 0.01], landSquish: [0.12, 0, 0.4, 0.01], _collapsed: true },
  /* 2. sparkles from behind him with each burst */
  sparkles: { on: true, count: [16, 0, 40, 1], speed: [260, 60, 700, 10], drag: [3.2, 0, 8, 0.1], gravity: [220, -400, 800, 10], lifeMs: [850, 200, 2000, 10], size: [4, 2, 10, 0.5], _collapsed: true },
  /* 3. agents at work: a glowing report travels down a string, and Felix bounces as it arrives */
  work: { on: true, every: [2600, 600, 8000, 100], travelMs: [700, 200, 2000, 10], bump: [0.06, 0, 0.2, 0.01], _collapsed: true },
  /* 4. a tug on the string: drag an agent far and Felix leans after it, then springs back */
  tug: { on: true, lean: [0.12, 0, 0.4, 0.01], maxLean: [22, 0, 60, 1], stiffness: [230, 40, 600, 5], damping: [14, 2, 40, 0.5], _collapsed: true },
  /* 5. shake to scatter: grab Felix and shake him, and his agents fly every way and drift back */
  scatter: { on: true, impulse: [950, 200, 2400, 20], shakeSpeed: [0.9, 0.2, 3, 0.05], follow: [0.35, 0, 1, 0.05], _collapsed: true },
  /* 6. moods: happy arcs, a squint, wide eyes */
  moods: { on: true, holdMs: [2200, 500, 6000, 100], _collapsed: true },
  /* 7. breathing at rest, and a beret that tips now and then */
  idle: { breathe: [0.022, 0, 0.08, 0.002], breathMs: [3400, 1200, 8000, 100], hatTips: true, hatTipEvery: [6500, 2000, 20000, 250], hatTip: [9, 0, 25, 0.5], _collapsed: true },
  /* 8. while Felix types, his agents peek over his shoulders and bob along */
  peek: { on: true, reach: [8, -6, 30, 1], bob: [3, 0, 10, 0.5], _collapsed: true },
};
const CHAT_DIALS = {
  restart: { type: "action", label: "Restart chat" },
  typingMs: [750, 150, 2000, 10],
  messageGap: [320, 0, 1200, 10],
  fieldDelay: [0, 0, 1500, 10],
  flightMs: [600, 150, 1500, 10],
};
const DEFAULTS = {
  felix: { autoplay: true,
    interact: { tapFelix: "spin and pop", dragAgents: true, eyesFollow: true, labels: "on hover", orbit: 0.25, springStiffness: 170, springDamping: 13 },
    felix: { size: 1.35, turn: 1050 }, burst: { gather: 0.28, gatherMs: 300, bouncePeriod: 420, bounceSettle: 190 },
    agents: { count: 6, radius: 128, stagger: 60, flyMs: 700, hold: 1000, returnMs: 430 }, rise: { glideMs: 750, swallow: 0.09 },
    shake: { recoil: 5, tilt: 6, hatWobble: 16, landNudge: 0.5 },
    squash: { on: true, amount: 0.14, landSquish: 0.12 },
    sparkles: { on: true, count: 16, speed: 260, drag: 3.2, gravity: 220, lifeMs: 850, size: 4 },
    work: { on: true, every: 2600, travelMs: 700, bump: 0.06 },
    tug: { on: true, lean: 0.12, maxLean: 22, stiffness: 230, damping: 14 },
    scatter: { on: true, impulse: 950, shakeSpeed: 0.9, follow: 0.35 },
    moods: { on: true, holdMs: 2200 },
    idle: { breathe: 0.022, breathMs: 3400, hatTips: true, hatTipEvery: 6500, hatTip: 9 },
    peek: { on: true, reach: 8, bob: 3 } },
  chat: { typingMs: 750, messageGap: 320, fieldDelay: 0, flightMs: 600 },
};
const SPARKS = 40; /* the sparkle pool */
const SPARK_TONES = ["#ffffff", "#cfe9dc", "#9fd0b8", "#f3d9a4"];
const STAGE_LIFT = 70; /* Felix's own stage sits this far above the centre of the screen */
const AGENTS = [
  { name: "Weekly macro brief", tone: 0 }, { name: "Credit memo drafter", tone: 1 }, { name: "Coverage digest", tone: 3 },
  { name: "Comps refresher", tone: 2 }, { name: "Covenant watcher", tone: 4 }, { name: "Board pack formatter", tone: 5 },
  { name: "Earnings watcher", tone: 0 }, { name: "Deal screener", tone: 1 }, { name: "Model checker", tone: 3 }, { name: "News digest", tone: 2 },
];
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

function Story({ tune, bridge }) {
  const still = useRef(calm()).current;
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [stage, setStage] = useState("intro");              /* the chat: intro → chat → ask → wait → done */
  const [mode, setMode] = useState(still ? "chat" : "stage"); /* where Felix is: on his own stage, or up in the chat */
  const [dock, setDock] = useState(0);                       /* 0 hidden, 1 field, 2 field + film */
  const [value, setValue] = useState("");
  const [ghost, setGhost] = useState(null);                  /* the sent email, flying from the field to the chat */
  const [on, setOn] = useState(null);                        /* the agent being hovered, tapped or dragged */
  const [labels, setLabels] = useState("on hover");
  const [cta, setCta] = useState(false);
  const screen = useRef(null), scroller = useRef(null), field = useRef(null), input = useRef(null);
  const wrap = useRef(null), eyes = useRef(null), crowd = useRef(null), beret = useRef(null);
  const nodes = useRef([]), lines = useRef([]), sparkEls = useRef([]), pulseEl = useRef(null);
  const typingRef = useRef(false);
  const timers = useRef([]);
  const gaze = useRef({ x: 0, y: 0 });
  const later = useCallback((fn, ms) => { timers.current.push(setTimeout(fn, ms)); }, []);
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => clearLater(), []);

  /* everything the frame loop reads: what was triggered, and when */
  const fx = useRef({
    place: { from: still ? 1 : 0, to: still ? 1 : 0, at: 0, dur: 1, done: true },
    turnAt: null, burstAt: null, recallAt: null, out: false,
    phase: 0, off: AGENTS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })),
    drag: null, hover: null, focus: null, focusUntil: 0, pointer: null, ex: 0, ey: 0,
    chatStarted: false,
    sparks: [], sparkAt: null, pulse: null, nextReport: 0, bumpAt: -1e9, landAt: -1e9,
    lean: { x: 0, y: 0, vx: 0, vy: 0 }, grab: null, scatterAt: -1e9, suppressTap: false,
    mood: "", moodUntil: 0, nextHatTip: 0, hatTipAt: -1e9, hatTipDir: 1, peek: 0, lastPos: [],
  });
  const F = () => tune.current.felix;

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

  /* ---- the moves: each can be triggered by a tap, by Autoplay, or from the panel ---- */
  const spin = useCallback(() => { fx.current.turnAt = performance.now(); }, []);
  const pop = useCallback((withSpin = false) => {
    const f = fx.current, o = F();
    if (f.out) return;
    const t = performance.now(), lead = withSpin ? o.felix.turn + 10 : 0;
    if (withSpin) f.turnAt = t;
    f.burstAt = t + lead + o.burst.gatherMs;
    f.recallAt = null; f.out = true;
    f.sparkAt = f.burstAt;                                                    /* sparkles go off with the burst */
    f.nextReport = f.burstAt + (o.agents.count - 1) * o.agents.stagger + o.agents.flyMs + 900;
    if (o.moods.on) { f.mood = "surprised"; f.moodUntil = f.burstAt + 700; }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const recall = useCallback(() => {
    const f = fx.current;
    if (!f.out) return;
    f.recallAt = Math.max(performance.now(), f.burstAt ?? 0); f.out = false;
  }, []);
  const recallMs = () => { const o = F(); return (o.agents.count - 1) * 70 + o.agents.returnMs; };
  const placeNow = (t) => { const P = fx.current.place; return P.from + (P.to - P.from) * inOut(clamp((t - P.at) / P.dur)); };
  const moveTo = useCallback((to) => {
    const f = fx.current, t = performance.now();
    f.place = { from: placeNow(t), to, at: t, dur: F().rise.glideMs, done: false };
    if (to === 0) { setMode("stage"); setCta(false); later(() => setCta(true), F().rise.glideMs + 300); }
  }, [later]); // eslint-disable-line react-hooks/exhaustive-deps
  const toChat = useCallback(() => {
    if (fx.current.out) { recall(); later(() => moveTo(1), recallMs() + 250); } else moveTo(1);
  }, [recall, moveTo, later]); // eslint-disable-line react-hooks/exhaustive-deps
  const toStage = useCallback(() => {
    moveTo(0);
    later(() => pop(F().interact.tapFelix !== "pop only"), F().rise.glideMs + 120);
  }, [moveTo, pop, later]); // eslint-disable-line react-hooks/exhaustive-deps
  const restart = useCallback(() => {
    clearLater();
    setMsgs([]); setTyping(false); setDock(0); setValue(""); setGhost(null);
    setStage("intro"); later(() => setStage("chat"), 60);
  }, [later]);
  /* the extra animations, each also a button in the panel */
  const mood = useCallback((m) => { const f = fx.current; f.mood = m; f.moodUntil = performance.now() + F().moods.holdMs; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const sparkle = useCallback(() => { fx.current.sparkAt = performance.now(); }, []);
  const report = useCallback(() => {
    const f = fx.current;
    if (!f.out) { pop(false); return; }
    f.nextReport = 0;
  }, [pop]);
  const scatter = useCallback(() => {
    const f = fx.current, o = F(), t = performance.now();
    const fling = () => {
      fx.current.scatterAt = performance.now();
      fx.current.off.forEach((of) => { const a = Math.random() * Math.PI * 2, m = o.scatter.impulse * (0.6 + Math.random() * 0.6); of.vx += Math.cos(a) * m; of.vy += Math.sin(a) * m; });
    };
    if (!f.out) { pop(false); later(fling, Math.max(0, f.burstAt - t) + o.agents.flyMs * 0.6); } else fling();
    if (o.moods.on) { f.mood = "surprised"; f.moodUntil = t + 900; }
  }, [pop, later]); // eslint-disable-line react-hooks/exhaustive-deps
  const tapFelix = () => {
    const f = fx.current, how = F().interact.tapFelix;
    if (f.suppressTap) { f.suppressTap = false; return; }
    if (f.drag) return;
    if (how === "spin only") { spin(); return; }
    if (f.out) recall(); else pop(how === "spin and pop");
  };
  useEffect(() => {
    bridge.current = { spin, pop: () => pop(false), recall, toChat, toStage, restart, sparkle, report, scatter,
      happy: () => mood("happy"), squint: () => mood("squint"), surprised: () => mood("surprised") };
  }, [bridge, spin, pop, recall, toChat, toStage, restart, sparkle, report, scatter, mood]);
  useEffect(() => { typingRef.current = typing; }, [typing]);

  /* Autoplay: the opening strung together from the same moves */
  useEffect(() => {
    if (still) { fx.current.chatStarted = true; setStage("chat"); return; }
    const o = F();
    if (!o.autoplay) { later(() => setCta(true), 1300); return; }
    const n = o.agents.count;
    const t1 = 220, t2 = t1 + o.felix.turn + 10 + o.burst.gatherMs + (n - 1) * o.agents.stagger + o.agents.flyMs + o.agents.hold;
    later(() => pop(true), t1);
    later(recall, t2);
    later(() => moveTo(1), t2 + recallMs() + 200);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* the frame loop: Felix's place, size and eyes, and each agent on its string */
  useLayoutEffect(() => {
    const w = wrap.current, sc = screen.current, s0 = scroller.current;
    let raf = 0, last = performance.now();
    const tick = (t) => {
      const f = fx.current, o = F(), n = o.agents.count, BIG = o.felix.size, I = o.interact;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      setLabels((l) => (l === I.labels ? l : I.labels));

      /* where he is: his stage, the chat header, or on the way */
      const P = f.place, p = placeNow(t);
      if (!P.done && t - P.at >= P.dur) { P.done = true; f.landAt = t; if (P.to === 1) arrived(); }
      const hb = boxIn(w, sc), hx = hb.x + hb.w / 2, hy = hb.y + hb.h / 2 - s0.scrollTop;
      const sx = sc.clientWidth / 2, sy = sc.clientHeight / 2 - STAGE_LIFT;
      const cx = sx + (hx - sx) * p, cy = sy + (hy - sy) * p;

      /* his size: bigger on stage; gathers in before a burst, springs out past his size, swallows his agents back */
      const base = BIG + (1 - BIG) * p;
      let s = base;
      if (f.burstAt != null) {
        const r = t - f.burstAt;
        if (r < 0) { const q = clamp((t - (f.burstAt - o.burst.gatherMs)) / o.burst.gatherMs); s *= 1 - o.burst.gather * q * q * (3 - 2 * q); }
        else if (r < o.burst.bounceSettle * 8) s *= 1 - o.burst.gather * Math.exp(-r / o.burst.bounceSettle) * Math.cos((2 * Math.PI * r) / o.burst.bouncePeriod);
      }
      if (f.recallAt != null) {
        const gw = clamp((t - (f.recallAt + recallMs() - 80)) / 280);
        if (gw > 0 && gw < 1) s *= 1 + o.rise.swallow * Math.sin(Math.PI * gw);
      }
      /* 7. breathing at rest */
      s *= 1 + o.idle.breathe * Math.sin((2 * Math.PI * t) / o.idle.breathMs);
      /* 3. a report arriving: a small bounce */
      const bq = t - f.bumpAt;
      if (bq >= 0 && bq < 700) s *= 1 + o.work.bump * Math.exp(-bq / 130) * Math.sin((2 * Math.PI * bq) / 260 + Math.PI / 2) * (bq < 30 ? bq / 30 : 1);
      /* 1. squash and stretch: positive is wide and flat, negative is tall */
      let sq = 0;
      if (o.squash.on) {
        if (f.burstAt != null) {
          const r = t - f.burstAt;
          if (r < 0) { const q = clamp((t - (f.burstAt - o.burst.gatherMs)) / o.burst.gatherMs); sq += o.squash.amount * q * q * (3 - 2 * q); }
          else if (r < o.burst.bounceSettle * 8) sq += o.squash.amount * Math.exp(-r / o.burst.bounceSettle) * Math.cos((2 * Math.PI * r) / o.burst.bouncePeriod);
        }
        const lq = t - f.landAt;
        if (lq >= 0 && lq < 900) sq += o.squash.landSquish * Math.exp(-lq / 150) * Math.cos((2 * Math.PI * lq) / 300);
      }
      /* the shake: each agent that leaves kicks him the other way (and each one coming home bumps him a little),
         a quick tilt runs through him, and his beret wobbles a beat behind */
      const SH = o.shake;
      let kx = 0, ky = 0, tilt = 0, hat = 0;
      const kick = (at, a, amt) => {
        const q = t - at;
        if (q <= 0 || q > 700) return;
        const h = (q / 70) * Math.exp(1 - q / 70);                                   /* a quick push, peaking at 70ms */
        const w2 = Math.exp(-q / 230) * Math.sin((2 * Math.PI * q) / 260);           /* the hat's slower, springier swing */
        kx -= Math.cos(a) * SH.recoil * h * amt; ky -= Math.sin(a) * SH.recoil * h * amt;
        tilt -= Math.cos(a) * SH.tilt * h * amt;
        hat += (Math.cos(a) >= 0 ? -1 : 1) * SH.hatWobble * w2 * amt;
      };
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + f.phase;
        if (f.burstAt != null) kick(f.burstAt + i * o.agents.stagger, a, 1 / Math.sqrt(n / 3));
        if (f.recallAt != null) kick(f.recallAt + i * 70 + o.agents.returnMs * 0.8, a + Math.PI, -SH.landNudge / Math.sqrt(n / 3));
      }
      /* 4 and 5. leaning: after an agent dragged far (a tug), or with your hand when you grab him; springs back */
      let lx = 0, ly = 0;
      if (f.grab && o.scatter.on) { lx = f.grab.dx * o.scatter.follow; ly = f.grab.dy * o.scatter.follow; }
      else if (f.drag && o.tug.on && f.lastPos[f.drag.i]) {
        const pp = f.lastPos[f.drag.i], dd = Math.hypot(pp.x, pp.y) || 1, R0 = (Math.min(o.agents.radius, sc.clientWidth * 0.44) * base) / BIG;
        const ext = Math.min(o.tug.maxLean, Math.max(0, dd - R0) * o.tug.lean);
        lx = (pp.x / dd) * ext; ly = (pp.y / dd) * ext;
      }
      const L = f.lean;
      L.vx += (o.tug.stiffness * (lx - L.x) - o.tug.damping * L.vx) * dt; L.vy += (o.tug.stiffness * (ly - L.y) - o.tug.damping * L.vy) * dt;
      L.x += L.vx * dt; L.y += L.vy * dt;
      tilt += L.x * 0.35;
      hat -= L.vx * 0.02;
      const sc2 = t - f.scatterAt;
      if (sc2 >= 0 && sc2 < 900) { const wv = Math.exp(-sc2 / 260) * Math.sin((2 * Math.PI * sc2) / 170); tilt += 9 * wv; hat += 20 * wv; }
      /* 7. the beret tips now and then */
      if (o.idle.hatTips && t > f.nextHatTip) {
        if (f.nextHatTip) { f.hatTipAt = t; f.hatTipDir = Math.random() < 0.5 ? -1 : 1; }
        f.nextHatTip = t + o.idle.hatTipEvery * (0.7 + Math.random() * 0.6);
      }
      const hq = t - f.hatTipAt;
      if (hq >= 0 && hq < 1600) hat += f.hatTipDir * o.idle.hatTip * (hq / 260) * Math.exp(1 - hq / 260);
      const sx2 = s * (1 + sq), sy2 = s * (1 - sq);
      w.style.transform = `translate(${(cx - hx + kx + L.x).toFixed(2)}px, ${(cy - hy + ky + L.y).toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) scale(${sx2.toFixed(4)}, ${sy2.toFixed(4)})`;
      /* 6. moods */
      const md = o.moods.on && t < f.moodUntil ? f.mood : "";
      if (w.dataset.mood !== md) w.dataset.mood = md;
      const cap = beret.current || (beret.current = w.querySelector(".rg-felix-beret"));
      if (cap) cap.style.rotate = Math.abs(hat) > 0.05 ? `${hat.toFixed(2)}deg` : "";
      const fr = (w.offsetWidth / 2) * s;

      /* the agents */
      if (!f.drag && f.hover == null) f.phase += dt * I.orbit;
      const R = (Math.min(o.agents.radius, sc.clientWidth * 0.44) * base) / BIG;
      const pos = [];
      crowd.current.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
      AGENTS.forEach((_, i) => {
        const nd = nodes.current[i], l = lines.current[i], of = f.off[i];
        if (!nd || !l) return;
        if (i >= n) { nd.style.opacity = "0"; nd.style.pointerEvents = "none"; l.style.opacity = "0"; return; }
        const u = f.burstAt != null ? clamp((t - f.burstAt - i * o.agents.stagger) / o.agents.flyMs) : 0;
        const v = f.recallAt != null ? clamp((t - f.recallAt - i * 70) / o.agents.returnMs) : 0;
        /* 8. home inside Felix while he types: peek over his shoulders and bob along */
        if ((u === 0 || v >= 1) && f.peek > 0.01) {
          const spread = Math.PI * 0.95, pa = -Math.PI / 2 - spread / 2 + (n > 1 ? (i / (n - 1)) * spread : spread / 2);
          const pr = fr - 10 + o.peek.reach * f.peek + o.peek.bob * Math.sin(t / 110 + i * 1.3);
          nd.style.transform = `translate(${(Math.cos(pa) * pr).toFixed(2)}px, ${(Math.sin(pa) * pr).toFixed(2)}px) scale(0.62)`;
          nd.style.opacity = f.peek.toFixed(3); nd.style.pointerEvents = "none"; l.style.opacity = "0";
          return;
        }
        const k = backOut(u) * (1 - backIn(v));
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + f.phase;
        if (!(f.drag && f.drag.i === i)) {
          of.vx += (-I.springStiffness * of.x - I.springDamping * of.vx) * dt;
          of.vy += (-I.springStiffness * of.y - I.springDamping * of.vy) * dt;
          of.x += of.vx * dt; of.y += of.vy * dt;
        }
        const hold = clamp(u * 2) * (1 - v);
        const x = Math.cos(a) * R * k + of.x * hold, y = Math.sin(a) * R * k + of.y * hold;
        const d = Math.hypot(x, y) || 1;
        /* they sit behind Felix, so they come out from behind him and go back behind him */
        const vis = u > 0 ? clamp(u * 8) * (1 - clamp((v - 0.85) * 7)) : 0;
        const grow = 0.4 + 0.6 * clamp(d / (fr + 18));
        const big = on === i ? 1.18 : 1;
        nd.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(grow * big).toFixed(3)})`;
        nd.style.opacity = vis.toFixed(3);
        nd.style.pointerEvents = vis > 0.6 && d > fr ? "auto" : "none";
        const ux = x / d, uy = y / d;
        l.setAttribute("x1", "0"); l.setAttribute("y1", "0"); /* the string starts at his centre, hidden behind him */
        l.setAttribute("x2", (x - ux * 15).toFixed(2)); l.setAttribute("y2", (y - uy * 15).toFixed(2));
        l.style.opacity = (vis * 0.9).toFixed(3);
        pos[i] = { x, y };
      });
      f.lastPos = pos;
      f.peek += ((o.peek.on && !f.out && typingRef.current && p > 0.9 ? 1 : 0) - f.peek) * Math.min(1, dt * 9);

      /* 2. sparkles: spawn with the burst, then drag and gravity */
      if (f.sparkAt != null && t >= f.sparkAt) {
        f.sparkAt = null;
        if (o.sparkles.on) for (let k = 0; k < o.sparkles.count; k++) {
          const a = Math.random() * Math.PI * 2, sp = o.sparkles.speed * (0.45 + Math.random() * 0.8);
          f.sparks.push({ x: Math.cos(a) * fr * 0.3, y: Math.sin(a) * fr * 0.3, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, born: t,
            life: o.sparkles.lifeMs * (0.6 + Math.random() * 0.6), size: o.sparkles.size * (0.6 + Math.random() * 0.8), tone: SPARK_TONES[k % SPARK_TONES.length] });
        }
        if (f.sparks.length > SPARKS) f.sparks.splice(0, f.sparks.length - SPARKS);
      }
      f.sparks = f.sparks.filter((q) => t - q.born < q.life);
      sparkEls.current.forEach((el, k) => {
        if (!el) return;
        const q = f.sparks[k];
        if (!q) { if (el.style.opacity !== "0") el.style.opacity = "0"; return; }
        q.vx -= q.vx * o.sparkles.drag * dt; q.vy -= q.vy * o.sparkles.drag * dt; q.vy += o.sparkles.gravity * dt;
        q.x += q.vx * dt; q.y += q.vy * dt;
        const age = (t - q.born) / q.life;
        el.style.background = q.tone; el.style.width = el.style.height = `${q.size.toFixed(1)}px`;
        el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) scale(${(1 - age * 0.6).toFixed(3)})`;
        el.style.opacity = ((1 - age) ** 1.4).toFixed(3);
      });

      /* 3. agents at work: now and then one sends a glowing report down its string */
      const landed = f.out && f.burstAt != null && t > f.burstAt + (n - 1) * o.agents.stagger + o.agents.flyMs;
      if (o.work.on && landed && !f.pulse && !f.drag && t > f.nextReport) {
        f.pulse = { i: Math.floor(Math.random() * n), at: t };
        f.nextReport = t + o.work.every * (0.8 + Math.random() * 0.4);
      }
      const pe = pulseEl.current;
      if (pe) {
        const pl = f.pulse;
        if (pl && (!landed || pl.i >= n)) f.pulse = null;
        if (f.pulse && pos[pl.i]) {
          const q = clamp((t - pl.at) / o.work.travelMs), e2 = q * q * (3 - 2 * q), from = pos[pl.i];
          const px = from.x * (1 - e2), py = from.y * (1 - e2);
          pe.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;
          pe.style.opacity = (Math.min(1, q * 6) * (Math.hypot(px, py) > fr * 0.9 ? 1 : 0)).toFixed(3);
          if (q >= 1 || Math.hypot(px, py) < fr * 0.9) { f.bumpAt = t; f.focus = pl.i; f.focusUntil = t + 900; f.pulse = null; }
        } else if (pe.style.opacity !== "0") pe.style.opacity = "0";
      }

      /* his eyes: the 3D turn, else look at an agent, the pointer, or the newest message */
      const e = eyes.current;
      if (e) {
        if (f.turnAt != null) { if (!felixTurn(e, clamp((t - f.turnAt) / o.felix.turn))) f.turnAt = null; }
        else {
          const who = f.drag ? f.drag.i : f.hover != null ? f.hover : t < f.focusUntil ? f.focus : null;
          let tx = gaze.current.x, ty = gaze.current.y;
          const at = who != null && pos[who] ? pos[who] : I.eyesFollow && f.pointer ? { x: f.pointer.x - cx, y: f.pointer.y - cy } : null;
          if (at) {
            const dd = Math.hypot(at.x, at.y) || 1, rr = e.parentElement.clientWidth * 0.15 * Math.min(1, dd / 110);
            tx = (at.x / dd) * rr; ty = (at.y / dd) * rr * 0.85;
          }
          f.ex += (tx - f.ex) * 0.12; f.ey += (ty - f.ey) * 0.12;
          e.style.setProperty("--gx", `${f.ex.toFixed(2)}px`); e.style.setProperty("--gy", `${f.ey.toFixed(2)}px`);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps

  /* arriving in the chat: the pill pops, and the conversation starts the first time */
  const arrived = () => {
    setMode("chat");
    if (!fx.current.chatStarted) { fx.current.chatStarted = true; setStage("chat"); }
  };
  useEffect(() => {
    if (stage !== "chat") return;
    const end = say(OPENING, 50) + tune.current.chat.fieldDelay;
    later(() => { setStage("ask"); setDock(1); }, end);
    later(() => setDock(2), end + 450);
  }, [stage, say, later, tune]);

  /* pointer: where it is on the screen (for his eyes), and dragging agents */
  const local = (ev) => {
    const r = screen.current.getBoundingClientRect(), k = screen.current.clientWidth / r.width;
    return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k, k };
  };
  /* 5. grab Felix and shake him: count quick changes of direction */
  const grabFelix = (ev) => {
    const f = fx.current;
    f.grab = { x0: ev.clientX, y0: ev.clientY, dx: 0, dy: 0, lx: ev.clientX, lt: performance.now(), dir: 0, flips: 0, fired: false, moved: false };
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
  };
  const dropFelix = (ev) => {
    const f = fx.current;
    if (f.grab && f.grab.moved) f.suppressTap = true;
    f.grab = null;
    ev.currentTarget.releasePointerCapture?.(ev.pointerId);
  };
  const onMove = (ev) => {
    const f = fx.current, pt = local(ev);
    f.pointer = pt;
    const gb = f.grab;
    if (gb) {
      const now = performance.now(), vx = (ev.clientX - gb.lx) / Math.max(1, now - gb.lt);
      gb.dx = (ev.clientX - gb.x0) * pt.k; gb.dy = (ev.clientY - gb.y0) * pt.k;
      if (Math.hypot(gb.dx, gb.dy) > 6) gb.moved = true;
      const dir = Math.sign(vx);
      if (Math.abs(vx) > F().scatter.shakeSpeed && dir && dir !== gb.dir) { gb.flips += gb.dir ? 1 : 0; gb.dir = dir; }
      gb.lx = ev.clientX; gb.lt = now;
      if (gb.flips >= 3 && !gb.fired && F().scatter.on) { gb.fired = true; scatter(); }
    }
    if (f.drag && f.drag.can) {
      const of = f.off[f.drag.i], dx = (ev.clientX - f.drag.x0) * pt.k, dy = (ev.clientY - f.drag.y0) * pt.k;
      if (Math.hypot(dx, dy) > 4) f.drag.moved = true;
      of.x = f.drag.ox + dx; of.y = f.drag.oy + dy; of.vx = 0; of.vy = 0;
    }
  };
  const grab = (i) => (ev) => {
    ev.stopPropagation();
    const f = fx.current;
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    f.drag = { i, x0: ev.clientX, y0: ev.clientY, ox: f.off[i].x, oy: f.off[i].y, moved: false, can: F().interact.dragAgents };
    setOn(i);
  };
  const drop = (ev) => {
    const f = fx.current;
    if (!f.drag) return;
    const { i, moved } = f.drag;
    if (!moved) { f.off[i].vy -= 140; } /* a tap: a little hop */
    f.focus = i; f.focusUntil = performance.now() + 2200;
    f.drag = null;
    ev.currentTarget.releasePointerCapture?.(ev.pointerId);
    later(() => setOn((x) => (x === i && fx.current.hover !== i ? null : x)), 2200);
  };
  const enter = (i) => () => { fx.current.hover = i; setOn(i); };
  const leave = (i) => () => { if (fx.current.hover === i) fx.current.hover = null; if (!fx.current.drag) setOn((x) => (x === i ? null : x)); };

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
    if (!isEmail(v)) { later(() => mood("squint"), 700); say(["That doesn't look like an email address. Try again?"], 700, 600); return; }
    setStage("wait");
    const end = say(["You're on the list!", "We'll be in touch soon."], 800, 600);
    later(() => setStage("done"), end - 150);
    later(() => mood("happy"), 1500);
  };

  const done = stage === "done";

  return (
    <div
      className={`fw-screen is-${mode} labels-${labels.replace(" ", "-")}`}
      ref={screen}
      onPointerMove={onMove}
      onPointerLeave={() => { fx.current.pointer = null; }}
    >
      <StatusBar />
      <div className="fw-island" aria-hidden="true" />

      {/* the agents, on dotted strings from Felix; they follow him wherever he is */}
      <div className="fw-agents" ref={crowd}>
        <svg className="fw-strings" width="2" height="2" overflow="visible" aria-hidden="true">
          {AGENTS.map((_, i) => <line key={i} ref={(n) => { lines.current[i] = n; }} x1="0" y1="0" x2="0" y2="0" style={{ opacity: 0 }} />)}
        </svg>
        {Array.from({ length: SPARKS }, (_, k) => <i key={`s${k}`} className="fw-spark" ref={(n) => { sparkEls.current[k] = n; }} style={{ opacity: 0 }} aria-hidden="true" />)}
        <i className="fw-report" ref={pulseEl} style={{ opacity: 0 }} aria-hidden="true" />
        {AGENTS.map((g, i) => (
          <span
            key={g.name}
            className={`fw-agent${on === i ? " is-on" : ""}`}
            ref={(n) => { nodes.current[i] = n; }}
            style={{ opacity: 0, pointerEvents: "none" }}
            role="button"
            tabIndex={-1}
            aria-label={g.name}
            onPointerDown={grab(i)}
            onPointerUp={drop}
            onPointerCancel={drop}
            onPointerEnter={enter(i)}
            onPointerLeave={leave(i)}
          >
            <Orb seed={g.name} tone={g.tone} size={30} live />
            <span className="fw-agent-name">{g.name}</span>
          </span>
        ))}
      </div>

      <div className="fw-scroll" ref={scroller}>
        <header className="fw-head">
          <span
            className="fw-felix-wrap"
            ref={wrap}
            role="button"
            tabIndex={0}
            aria-label={fx.current.out ? "Call Felix's agents back" : "Tap Felix"}
            onClick={tapFelix}
            onPointerDown={grabFelix}
            onPointerUp={dropFelix}
            onPointerCancel={dropFelix}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapFelix(); } }}
          >
            <Felix size={76} eyes eyesRef={eyes} live className="fw-felix" />
          </span>
          <button type="button" className="fw-name" onClick={toStage}>Felix <span aria-hidden="true">›</span></button>
        </header>

        <ol className="fw-chat" aria-live="polite">
          {msgs.map((m) => (
            <li key={m.id} data-id={m.id} className={`fw-msg is-${m.who}${m.flying ? " is-flying" : ""}`}>{m.text}</li>
          ))}
          {typing && <li className="fw-typing" aria-label="Felix is typing"><i /><i /><i /></li>}
        </ol>
      </div>

      {/* on Felix's own stage: a hint, and the way up into the chat */}
      <div className={`fw-stage-cta${mode === "stage" && cta ? " is-in" : ""}`}>
        <p>Tap Felix · drag his agents</p>
        <button type="button" onClick={toChat}>Continue <span aria-hidden="true">↑</span></button>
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
  const bridge = useRef({}); /* the story's moves, so the panel's buttons can trigger them */
  const act = useCallback((a) => { const k = String(a).split(".").pop(); if (k === "replay") replay(); else bridge.current[k]?.(); }, [replay]);
  const felix = useDialKit("Felix", FELIX_DIALS, { id: "felix-proto", persist: true, onAction: act });
  const chat = useDialKit("Felix chat", CHAT_DIALS, { id: "felix-proto-chat", persist: true, onAction: act });
  const tune = useRef(DEFAULTS);
  tune.current = tools ? { felix, chat } : DEFAULTS;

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
        <Story key={run} tune={tune} bridge={bridge} />
      </div>
      <p className="fw-note">Felix waitlist · interactive prototype. Tap Felix, drag his agents. Nothing you type is sent or stored.</p>
      {tools && <DialRoot productionEnabled position="top-left" theme="light" defaultOpen={typeof window !== "undefined" && window.innerWidth > 900} />}
      {tools && <Agentation appName="Felix waitlist" />}
    </div>
  );
}
