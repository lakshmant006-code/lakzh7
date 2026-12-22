import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DialRoot, useDialKit } from "dialkit";
import "dialkit/styles.css";
import { Agentation } from "agentation";
import Felix, { felixTurn } from "./Felix";
import { Orb } from "./Ui";
import { AgentMark, AgentFocus, WORKFLOW_DIALS, WORKFLOW_DEFAULTS } from "./AgentLab";
import "./AgentLab.css";
import TennisCourt3D, { preloadCourt } from "./TennisCourt3D";
import "./RogoAdapt.css";
import "./FelixWaitlist.css";

/* /rogo-felix: a playground for Felix and his agents inside an iPhone frame.
   Tap Felix to make him turn and pop his agents out on dotted strings; tap again to call them back.
   Drag an agent and it springs back to its place; hover or tap one and Felix looks at it; shake him to scatter them.
   Every move has its own trigger and dials in the DialKit panel, and Autoplay strings them into the opening. */

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Libre+Baskerville&display=swap";
/* the live dials (DialKit), read on every frame */
const FELIX_DIALS = {
  play: {
    replay: { type: "action", label: "Replay from start" },
    spin: { type: "action", label: "Spin" },
    pop: { type: "action", label: "Pop agents out" },
    recall: { type: "action", label: "Call agents back" },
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
  burst: { gather: [0.28, 0, 0.6, 0.01], gatherMs: [300, 80, 900, 10], bouncePeriod: [420, 150, 1000, 10], bounceSettle: [190, 50, 700, 10], swallow: [0.09, 0, 0.3, 0.01] },
  agents: { count: { type: "stepper", default: 6, min: 3, max: 10 }, radius: [128, 70, 170, 1], stagger: [60, 0, 250, 5], flyMs: [700, 200, 1500, 10], hold: [1000, 0, 4000, 50], returnMs: [430, 150, 1200, 10] },
  shake: { recoil: [5, 0, 20, 0.5], tilt: [6, 0, 20, 0.5], hatWobble: [16, 0, 40, 1], landNudge: [0.5, 0, 1, 0.05] },
  /* 1. squash and stretch: flat as he gathers, tall as he bursts, a squish as his agents land back home */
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
  /* 8. basketball: Felix spins a few fast loops and turns into a basketball; pull him back like a slingshot and let go.
     He bounces off the sides, top and floor of the phone and off the rim */
  hoops: {
    spins: { type: "stepper", default: 3, min: 1, max: 6 }, spinMs: [1250, 300, 2500, 10], morphFrom: [0.25, 0, 0.95, 0.05], glideMs: [450, 150, 1200, 10],
    ballSize: [64, 40, 100, 1], perspective: [0.45, 0.2, 1, 0.01],
    power: [11, 4, 25, 0.1], maxPull: [130, 60, 220, 1], aimDots: true, magnet: [0.25, 0, 1, 0.05],
    gravity: [2100, 600, 4000, 10], wallBounce: [0.62, 0.1, 0.95, 0.01], rimBounce: [0.45, 0.1, 0.95, 0.01], floorBounce: [0.45, 0.1, 0.9, 0.01],
    rimSize: [27, 18, 50, 1], hoopY: [0, -80, 80, 1], hoopX: [0, -120, 120, 1],
    backspin: [360, 0, 1500, 10], netSwish: [0.5, 0, 1, 0.05],
    makeTurns: { type: "select", options: ["Felix", "Felix and agents", "off"], default: "Felix" },
  },
  /* 9. tennis: Felix serves balls at you, you swing a racket (tap, click or swipe) and hit them back; if your return
     reaches him he heads it straight back, a little faster each time */
  tennis: {
    tennisPlay: { type: "action", label: "Play tennis" },
    tennisStop: { type: "action", label: "Stop tennis" },
    ball: { type: "select", options: ["tennis ball", "agent orb"], default: "tennis ball" },
    serveSpeed: [0.85, 0.3, 2.5, 0.05], speedUp: [0.08, 0, 0.3, 0.01], maxSpeed: [2.2, 0.5, 4, 0.05], windupMs: [280, 0, 800, 10],
    spread: [0.65, 0, 1.2, 0.05], gravity: [2.6, 0.5, 8, 0.1], bounceAt: [0.62, 0.3, 0.9, 0.01], bounce: [0.72, 0.2, 0.95, 0.01],
    depth: [2, 0.5, 4, 0.1], ballSize: [34, 16, 60, 1],
    racketSize: [1, 0.6, 1.6, 0.05], swingMs: [200, 80, 450, 5], swingArc: [85, 30, 150, 1], hitZone: [0.7, 0.5, 0.95, 0.01],
    returnSpeed: [1.25, 0.6, 2.5, 0.05], aimAssist: [0.65, 0, 1, 0.05], felixReach: [2.2, 0.6, 3, 0.05],
    swipeSpeed: [1.1, 0.3, 3, 0.05], felixDepth: [0.58, 0.4, 1, 0.02], autoSwing: false,
  },
  /* 10. the agent lab: a detailed mark on every agent, and one agent close up (tap an agent, or Open agent) */
  workflow: WORKFLOW_DIALS,
};
const DEFAULTS = {
  felix: { autoplay: true,
    interact: { tapFelix: "spin and pop", dragAgents: true, eyesFollow: true, labels: "on hover", orbit: 0.25, springStiffness: 170, springDamping: 13 },
    felix: { size: 1.35, turn: 1050 }, burst: { gather: 0.28, gatherMs: 300, bouncePeriod: 420, bounceSettle: 190, swallow: 0.09 },
    agents: { count: 6, radius: 128, stagger: 60, flyMs: 700, hold: 1000, returnMs: 430 },
    shake: { recoil: 5, tilt: 6, hatWobble: 16, landNudge: 0.5 },
    squash: { on: true, amount: 0.14, landSquish: 0.12 },
    sparkles: { on: true, count: 16, speed: 260, drag: 3.2, gravity: 220, lifeMs: 850, size: 4 },
    work: { on: true, every: 2600, travelMs: 700, bump: 0.06 },
    tug: { on: true, lean: 0.12, maxLean: 22, stiffness: 230, damping: 14 },
    scatter: { on: true, impulse: 950, shakeSpeed: 0.9, follow: 0.35 },
    moods: { on: true, holdMs: 2200 },
    idle: { breathe: 0.022, breathMs: 3400, hatTips: true, hatTipEvery: 6500, hatTip: 9 },
    hoops: { spins: 3, spinMs: 1250, morphFrom: 0.25, glideMs: 450, ballSize: 64, perspective: 0.45, power: 11, maxPull: 130, aimDots: true, magnet: 0.25,
      gravity: 2100, wallBounce: 0.62, rimBounce: 0.45, floorBounce: 0.45, rimSize: 27, hoopY: 0, hoopX: 0, backspin: 360, netSwish: 0.5, makeTurns: "Felix" },
    tennis: { ball: "tennis ball", serveSpeed: 0.85, speedUp: 0.08, maxSpeed: 2.2, windupMs: 280, spread: 0.65, gravity: 2.6, bounceAt: 0.62, bounce: 0.72,
      depth: 2, ballSize: 34, racketSize: 1, swingMs: 200, swingArc: 85, hitZone: 0.7, returnSpeed: 1.25, aimAssist: 0.65, felixReach: 2.2,
      swipeSpeed: 1.1, felixDepth: 0.58, autoSwing: false },
    workflow: WORKFLOW_DEFAULTS },
};
const SPARKS = 40; /* the sparkle pool */
const SPARK_TONES = ["#ffffff", "#cfe9dc", "#9fd0b8", "#f3d9a4"];
const STAGE_LIFT = 70; /* Felix's own stage sits this far above the centre of the screen */
/* the racket and ball are renders of the Tennis set model (racket frame recoloured green); where the racket's grip end and
   head centre sit in its image, and the angle it leans at in there */
const RACKET_IMG = { w: 237, h: 442, gripX: 208.9, gripY: 424, len: 300, lean: -16.94 };
const RACKET_L = 96;                                  /* on screen: grip end to head centre */
const RACKET_K = RACKET_L / RACKET_IMG.len;           /* image pixels to screen pixels */
const RACKET_R = 35;                                  /* the head's hitting radius on screen */
const freshRally = (best = 0) => ({ on: false, ball: null, nextServe: 0, speed: 0, count: 0, best, swingAt: -1e9, gx: null, gy: null, tilt: 0, pvx: 0, hitAt: -1e9, bp: null, head: null });
function TennisBall() {
  return <img className="fw-ball-img" src="/rogo/felix-ball.webp" width="34" height="34" alt="" draggable="false" />;
}
function Racket() {
  return <img src="/rogo/felix-racket.webp" width={RACKET_IMG.w} height={RACKET_IMG.h} alt="" draggable="false" />;
}
const freshHoop = (best = 0) => ({ on: false, phase: "off", at: 0, ball: null, makes: 0, streak: 0, best, drag: null, perfect: false,
  launchAt: 0, scored: false, netAt: -1e9, rimAt: -1e9, rot: 0, turning: false, cleared: false, restAt: 0, look: null });
const DOTS = 14;
const CHEERS = ["Swish!", "Nice!", "Splash!", "Buckets!", "Clean!"]; /* the aiming dots */
/* 8. the basketball scene: all white, the logo you supplied soft behind the board, and a hoop rendered from your 3D model
   hanging from the top on two cables. The renders put the rim's centre at (362, 368.1), rim radius 90.6, in a 724 × 549 image. */
const SCENE = { rimY: 236, restY: 560 };
const HOOP_IMG = { w: 724, h: 549, rimX: 362, rimY: 368.1, rimR: 90.6 };
function Backdrop({ refEl, logoRef }) {
  return (
    <div ref={refEl} className="fw-court" aria-hidden="true" style={{ opacity: 0 }}>
      <img ref={logoRef} className="fw-logo" src="/rogo/felix-knicks.webp" width="1280" height="1040" alt="" draggable="false" />
    </div>
  );
}
/* the basketball: a render of your model, flat-lit so it can spin by --spin under a fixed light and shade */
function BallSkin() {
  return (
    <span className="fw-bball" aria-hidden="true">
      <img src="/rogo/felix-bball.webp" width="128" height="128" alt="" draggable="false" />
      <span className="fw-bball-shade" />
    </span>
  );
}
/* the hoop in two layers: the cables, board, rim and the whole net behind the ball; the front of the rim and net in front */
function Hoop({ backRef, frontRef, netRef }) {
  const { w, h } = HOOP_IMG;
  return (
    <>
      <div ref={backRef} className="fw-hoop fw-hoop-back" style={{ width: w, height: h, opacity: 0 }} aria-hidden="true">
        <i className="fw-cable" style={{ left: 70 }} /><i className="fw-cable" style={{ left: 650 }} />
        <img src="/rogo/felix-hoop-back.webp" width={w} height={h} alt="" draggable="false" />
      </div>
      <div ref={frontRef} className="fw-hoop fw-hoop-front" style={{ width: w, height: h, opacity: 0 }} aria-hidden="true">
        <img ref={netRef} className="fw-net" src="/rogo/felix-hoop-front.webp" width={w} height={h} alt="" draggable="false" />
      </div>
    </>
  );
}
const AGENTS = [
  { name: "Weekly macro brief", tone: 0 }, { name: "Credit memo drafter", tone: 1 }, { name: "Coverage digest", tone: 3 },
  { name: "Comps refresher", tone: 2 }, { name: "Covenant watcher", tone: 4 }, { name: "Board pack formatter", tone: 5 },
  { name: "Earnings watcher", tone: 0 }, { name: "Deal screener", tone: 1 }, { name: "Model checker", tone: 3 }, { name: "News digest", tone: 2 },
];
const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (u) => Math.min(1, Math.max(0, u));
const backOut = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
const backIn = (u) => 2.2 * u ** 3 - 1.2 * u ** 2;
const inOut2 = (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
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
  const [on, setOn] = useState(null);                        /* the agent being hovered, tapped or dragged */
  const [labels, setLabels] = useState("on hover");
  const [cta, setCta] = useState(false);
  const [hoopOn, setHoopOn] = useState(false);
  const [tennisOn, setTennisOn] = useState(false);
  const [tscore, setTscore] = useState({ rally: 0, best: 0 });
  const [ballKind, setBallKind] = useState("tennis ball");
  const [skinAgent, setSkinAgent] = useState(AGENTS[0]); /* the agent the ball becomes after a basket */
  const [focusAgent, setFocusAgent] = useState(null);     /* the agent open close up, if any */
  const [score, setScore] = useState({ makes: 0, streak: 0, best: 0 });
  const screen = useRef(null), scroller = useRef(null);
  const wrap = useRef(null), eyes = useRef(null), crowd = useRef(null), beret = useRef(null);
  const nodes = useRef([]), lines = useRef([]), sparkEls = useRef([]), pulseEl = useRef(null);
  const ballEl = useRef(null), ballSpin = useRef(null), shadowEl = useRef(null), racketEl = useRef(null);
  const court3d = useRef(null), slingEl = useRef(null), courtEl = useRef(null), logoEl = useRef(null), hoopBack = useRef(null), hoopFront = useRef(null), netEl = useRef(null), cheerEl = useRef(null), bshadow = useRef(null);
  const timers = useRef([]);
  const later = useCallback((fn, ms) => { timers.current.push(setTimeout(fn, ms)); }, []);
  const clearLater = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => clearLater(), []);

  /* everything the frame loop reads: what was triggered, and when */
  const fx = useRef({
    turnAt: null, burstAt: null, recallAt: null, out: false,
    phase: 0, off: AGENTS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })),
    drag: null, hover: null, focus: null, focusUntil: 0, pointer: null, ex: 0, ey: 0,
    sparks: [], sparkAt: null, pulse: null, nextReport: 0, bumpAt: -1e9, landAt: -1e9,
    lean: { x: 0, y: 0, vx: 0, vy: 0 }, grab: null, scatterAt: -1e9, suppressTap: false,
    mood: "", moodUntil: 0, nextHatTip: 0, hatTipAt: -1e9, hatTipDir: 1, lastPos: [],
    hoop: freshHoop(), kicks: [], throwAt: -1e9, rally: freshRally(),
  });
  const F = () => tune.current.felix;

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
    f.landAt = f.recallAt + recallMs();                                       /* a squish as the last one lands home */
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const recallMs = () => { const o = F(); return (o.agents.count - 1) * 70 + o.agents.returnMs; };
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
  /* 8. basketball on and off, and a perfect shot (for tuning) */
  const hoops = useCallback(() => {
    const f = fx.current;
    if (f.hoop.on) return;
    if (f.rally.on) { f.rally = freshRally(f.rally.best); f.throwAt = -1e9; setTennisOn(false); }
    recall();
    f.hoop = { ...freshHoop(f.hoop.best), on: true, phase: "morph", at: performance.now() + (f.out ? recallMs() + 100 : 0) };
    setHoopOn(true); setScore({ makes: 0, streak: 0, best: f.hoop.best });
  }, [recall]); // eslint-disable-line react-hooks/exhaustive-deps
  const stopHoops = useCallback(() => {
    const H = fx.current.hoop;
    if (!H.on || H.phase === "unmorph" || H.phase === "morph") return;
    H.phase = "unmorph"; H.at = performance.now();
  }, []);
  const shoot = useCallback(() => {
    const H = fx.current.hoop;
    if (!H.on) { hoops(); return; }
    if (H.phase === "ready") H.perfect = true;
  }, [hoops]);
  /* 9. tennis on and off; it waits for the basketball to turn back into Felix first */
  const tennis = useCallback(() => {
    const f = fx.current;
    if (f.rally.on) return;
    if (f.hoop.on) {
      if (f.hoop.phase === "morph") return;
      stopHoops(); const o = F().hoops; later(tennis, o.spinMs * 0.6 + o.glideMs + 80); return; // eslint-disable-line no-use-before-define
    }
    recall();
    const t = performance.now(), o = F();
    f.rally = { ...freshRally(f.rally.best), on: true, speed: o.tennis.serveSpeed, nextServe: t + 900 + o.tennis.windupMs + (f.out ? recallMs() : 0) };
    f.throwAt = f.rally.nextServe;
    setTennisOn(true); setTscore({ rally: 0, best: f.rally.best });
  }, [recall, stopHoops, later]); // eslint-disable-line react-hooks/exhaustive-deps
  const stopTennis = useCallback(() => {
    const f = fx.current;
    f.rally = freshRally(f.rally.best); f.throwAt = -1e9;
    setTennisOn(false);
  }, []);
  const swing = () => {
    const RL = fx.current.rally, t = performance.now();
    if (RL.on && t - RL.swingAt > F().tennis.swingMs * 0.9) RL.swingAt = t;
  };
  const tapFelix = () => {
    const f = fx.current, how = F().interact.tapFelix;
    if (f.rally.on) return;
    if (f.hoop.on) return;
    if (f.suppressTap) { f.suppressTap = false; return; }
    if (f.drag) return;
    if (how === "spin only") { spin(); return; }
    if (f.out) recall(); else pop(how === "spin and pop");
  };
  /* the tennis court is made quietly in the background, so it appears smoothly when you press Play tennis */
  useEffect(() => { const id = setTimeout(() => preloadCourt(), 1500); return () => clearTimeout(id); }, []);
  useEffect(() => {
    bridge.current = { spin, pop: () => pop(false), recall, sparkle, report, scatter,
      openAgent: () => { const i = AGENTS.findIndex((a) => a.name === F().workflow.agent); setFocusAgent(i < 0 ? 1 : i); },
      closeAgent: () => setFocusAgent(null),
      hoopsPlay: hoops, hoopsStop: stopHoops, hoopsShoot: shoot, tennisPlay: tennis, tennisStop: stopTennis,
      happy: () => mood("happy"), squint: () => mood("squint"), surprised: () => mood("surprised") };
  }, [bridge, spin, pop, recall, sparkle, report, scatter, mood, hoops, stopHoops, shoot, tennis, stopTennis]);

  /* Autoplay: the opening strung together from the same moves */
  useEffect(() => {
    const o = F();
    later(() => setCta(true), 1300);
    if (still || !o.autoplay) return;
    const n = o.agents.count;
    const t1 = 220, t2 = t1 + o.felix.turn + 10 + o.burst.gatherMs + (n - 1) * o.agents.stagger + o.agents.flyMs + o.agents.hold;
    later(() => pop(true), t1);
    later(recall, t2);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* the frame loop: Felix's size and eyes, and each agent on its string */
  useLayoutEffect(() => {
    const w = wrap.current, sc = screen.current, s0 = scroller.current;
    let raf = 0, last = performance.now();
    const tick = (t) => {
      const f = fx.current, o = F(), n = o.agents.count, BIG = o.felix.size, I = o.interact;
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      setLabels((l) => (l === I.labels ? l : I.labels));

      /* where he is: his stage, a little above the centre of the screen */
      const hb = boxIn(w, sc), hx = hb.x + hb.w / 2, hy = hb.y + hb.h / 2 - s0.scrollTop;
      const cx = sc.clientWidth / 2, cy = sc.clientHeight / 2 - STAGE_LIFT;

      /* his size: gathers in before a burst, springs out past his size, swallows his agents back */
      const base = BIG;
      let s = base;
      if (f.burstAt != null) {
        const r = t - f.burstAt;
        if (r < 0) { const q = clamp((t - (f.burstAt - o.burst.gatherMs)) / o.burst.gatherMs); s *= 1 - o.burst.gather * q * q * (3 - 2 * q); }
        else if (r < o.burst.bounceSettle * 8) s *= 1 - o.burst.gather * Math.exp(-r / o.burst.bounceSettle) * Math.cos((2 * Math.PI * r) / o.burst.bouncePeriod);
      }
      if (f.recallAt != null) {
        const gw = clamp((t - (f.recallAt + recallMs() - 80)) / 280);
        if (gw > 0 && gw < 1) s *= 1 + o.burst.swallow * Math.sin(Math.PI * gw);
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
      /* 9. tennis: a wind-up (flat) before each serve, then a stretch as the ball leaves */
      const tq = t - f.throwAt, wm = o.tennis.windupMs;
      if (tq > -wm && tq < 0) { const q = (tq + wm) / Math.max(1, wm); sq += 0.16 * q * q; }
      else if (tq >= 0 && tq < 800) sq -= 0.2 * Math.exp(-tq / 120) * Math.cos((2 * Math.PI * tq) / 360);
      /* depth: in a rally he stands back down the court (smaller), and steps forward to full size as he pops a ball out */
      const pop = tq > -wm && tq < 0 ? inOut2((tq + wm) / Math.max(1, wm)) : tq >= 0 && tq < 1200 ? Math.exp(-tq / 320) : 0;
      const dGoal = f.rally.on ? o.tennis.felixDepth + (1 - o.tennis.felixDepth) * pop : 1;
      f.tdep = f.tdep == null ? 1 : f.tdep + (dGoal - f.tdep) * Math.min(1, dt * (pop > 0.02 ? 16 : 4));
      s *= f.tdep;
      const kq = t - (f.knockAt ?? -1e9), knock = f.rally.on && kq >= 0 && kq < 1400 ? (kq / 140) * Math.exp(1 - kq / 140) : 0;
      s *= 1 - 0.16 * knock; f.knockY = -18 * knock;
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
      f.kicks = f.kicks.filter((k2) => t - k2.at < 800);
      f.kicks.forEach((k2) => kick(k2.at, k2.a, k2.amt));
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
      w.style.transform = `translate(${(cx - hx + kx + L.x).toFixed(2)}px, ${(cy - hy + ky + L.y + (f.knockY || 0)).toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) scale(${sx2.toFixed(4)}, ${sy2.toFixed(4)})`;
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

      /* 9. tennis: a court in perspective from Felix (z 0) to you (z 1); x across, h above the floor */
      const RL = f.rally, TN = o.tennis;
      setBallKind((bk) => (bk === TN.ball ? bk : TN.ball));
      const be = ballEl.current, she = shadowEl.current, rk = racketEl.current;
      if (RL.on && be && she && rk) {
        const W = sc.clientWidth, H = sc.clientHeight;
        const kz = (z) => 1 / (1 + (1 - z) * TN.depth), k0 = kz(0);
        const nearY = H - 90, farY = cy + fr * 0.95;
        const horizon = (farY - nearY * k0) / (1 - k0);
        const floorY = (z) => horizon + (nearY - horizon) * kz(z);
        const LX = W * 0.42, HY = 300;
        const proj = (b) => { const kk = kz(b.z); return { x: cx + b.x * LX * kk, y: floorY(b.z) - b.h * HY * kk, fy: floorY(b.z), kk }; };
        court3d.current?.view({ W, H, cx, horizon, nearY, LX, depth: TN.depth });
        const hF = (farY - cy) / (HY * k0), felixW = fr / (LX * k0);
        const serve = (fromHeader) => {
          const b = { x: 0, z: 0.03, h: hF * 0.9, vx: 0, vz: RL.speed, vh: 0, rot: 0, squishAt: -1e9, state: "in", born: t };
          const tx = (Math.random() * 2 - 1) * TN.spread, tt = (1 - b.z) / b.vz, t1 = (TN.bounceAt - b.z) / b.vz;
          b.vx = (tx - b.x) / tt;
          b.vh = ((TN.gravity * t1 * t1) / 2 - b.h) / t1;
          RL.ball = b;
          if (!fromHeader) f.kicks.push({ at: t, a: -Math.PI / 2, amt: 0.8 });
        };
        const endRally = (moodName, delay) => {
          RL.count = 0; RL.speed = TN.serveSpeed; setTscore({ rally: 0, best: RL.best });
          if (o.moods.on) { f.mood = moodName; f.moodUntil = t + 1400; }
          RL.nextServe = t + delay + TN.windupMs; f.throwAt = RL.nextServe;
        };
        if (!RL.ball && RL.nextServe && t >= RL.nextServe) { RL.nextServe = 0; serve(false); }

        /* the racket: you hold it by the handle (the grip sits under your finger, the head above it, so the finger
           never hides the ball), it rests low when you let go, and a swing sweeps it round the grip */
        const rs = TN.racketSize, Lr = RACKET_L * rs;
        RL.tilt += (clamp((RL.pvx + 1.5) / 3) * 30 - 15 - RL.tilt) * Math.min(1, dt * 7);
        RL.pvx *= Math.max(0, 1 - dt * 4);                                         /* the tilt eases back when you stop moving */
        const r0 = 14 + RL.tilt;
        const toR = (deg) => (deg * Math.PI) / 180;
        const hold = f.pointer ? { x: f.pointer.x, y: f.pointer.y } : { x: cx + 40, y: H - 60 };
        const tch = !!f.touch;                                                       /* a finger: the head sits closer to it, and it swings on contact */
        const gx = Math.min(W - 24, Math.max(24, hold.x)), gy = Math.min(H - 8, Math.max(Lr + 70, hold.y + (tch ? 46 : 0)));   /* always fully on screen */
        if (RL.gx == null) { RL.gx = gx; RL.gy = gy; }
        /* a critically damped spring, so the racket glides after your finger instead of snapping to it */
        const kS = tch ? 2600 : 900, dS = 2 * Math.sqrt(kS);
        RL.gvx = (RL.gvx || 0) + (kS * (gx - RL.gx) - dS * (RL.gvx || 0)) * dt; RL.gvy = (RL.gvy || 0) + (kS * (gy - RL.gy) - dS * (RL.gvy || 0)) * dt;
        RL.gx += RL.gvx * dt; RL.gy += RL.gvy * dt;
        const sq2 = (t - RL.swingAt) / TN.swingMs;
        let sw = 0;
        if (sq2 >= 0 && sq2 < 0.2) sw = TN.swingArc * 0.35 * (sq2 / 0.2);
        else if (sq2 >= 0.2 && sq2 < 1) { const u2 = (sq2 - 0.2) / 0.8; sw = TN.swingArc * (0.35 - (1 - (1 - u2) ** 3)); }
        else if (sq2 >= 1 && sq2 < 2) sw = -TN.swingArc * 0.65 * (1 - inOut2(sq2 - 1));
        const rr = r0 + sw;
        const head = { x: RL.gx + Lr * Math.sin(toR(rr)), y: RL.gy - Lr * Math.cos(toR(rr)) };
        const prevHead = RL.head || head;
        RL.head = head;
        const flash = clamp(1 - (t - RL.hitAt) / 220);
        rk.style.transform = `translate(${(RL.gx - RACKET_IMG.gripX).toFixed(1)}px, ${(RL.gy - RACKET_IMG.gripY).toFixed(1)}px) rotate(${(rr - RACKET_IMG.lean).toFixed(2)}deg) scale(${(rs * RACKET_K * (1 + 0.08 * flash)).toFixed(4)})`;
        rk.style.setProperty("--flash", flash.toFixed(2));

        const b = RL.ball;
        if (b) {
          b.x += b.vx * dt; b.z += b.vz * dt; b.vh -= TN.gravity * dt; b.h += b.vh * dt;
          if (b.h < 0 && b.vh < 0) { b.h = 0; b.vh = -b.vh * TN.bounce; b.squishAt = t; }
          b.rot += (b.vx * 400 + b.vz * 500) * dt;
          const P = proj(b), size = TN.ballSize * P.kk, br = size / 2;
          /* your swing: the sweeping head meets the ball in the hitting zone */
          if (b.state === "in" && b.vz > 0 && b.z > TN.hitZone) {
            const seg = (a1, b1) => { const vx = b1.x - a1.x, vy = b1.y - a1.y, l2 = vx * vx + vy * vy || 1, u3 = clamp(((P.x - a1.x) * vx + (P.y - a1.y) * vy) / l2); return Math.hypot(P.x - a1.x - vx * u3, P.y - a1.y - vy * u3); };
            const neck = { x: RL.gx + (head.x - RL.gx) * 0.45, y: RL.gy + (head.y - RL.gy) * 0.45 };      /* the strings start about here */
            const d = Math.min(Math.hypot(P.x - head.x, P.y - head.y), seg(neck, head), seg(prevHead, head)), reach = (RACKET_R * rs + br * 0.8) * 1.3 * (tch ? 1.55 : 1);
            if ((TN.autoSwing || tch) && d < reach * 1.25 && sq2 > 1.2) RL.swingAt = t;
            if (sq2 >= 0.05 && sq2 < 1.2 && d < reach) {
              b.state = "back"; RL.hitAt = t;
              b.vz = -Math.min(TN.maxSpeed, RL.speed) * TN.returnSpeed;
              const off = (P.x - head.x) / (RACKET_R * rs);
              const tx = clamp((off * 0.5 + RL.pvx * 0.35 + b.x * 0.3 + 1.6) / 3.2) * 3.2 - 1.6;
              const tt = b.z / -b.vz;
              b.vx = (tx * (1 - TN.aimAssist) - b.x) / tt;
              b.vh = (hF - b.h + (TN.gravity * tt * tt) / 2) / tt;
              b.squishAt = t;
              if (o.sparkles.on) for (let k2 = 0; k2 < 8; k2++) {
                const a2 = Math.random() * Math.PI * 2, sp = o.sparkles.speed * (0.4 + Math.random() * 0.6);
                f.sparks.push({ x: P.x - cx, y: P.y - cy, vx: Math.cos(a2) * sp, vy: Math.sin(a2) * sp, born: t, life: 500, size: o.sparkles.size, tone: SPARK_TONES[k2 % SPARK_TONES.length] });
              }
            }
          }
          /* you missed: it flies past you */
          if (b.state === "in" && b.z > 1.08) { b.state = "past"; b.outAt = t; endRally("happy", 1100); }
          /* back at Felix: a header if it reaches him, else it sails past him */
          if (b.state === "back" && b.z <= 0.04) {
            if (Math.abs(b.x) < felixW * TN.felixReach) {
              RL.count += 1; RL.best = Math.max(RL.best, RL.count); setTscore({ rally: RL.count, best: RL.best });
              RL.speed = Math.min(TN.maxSpeed, RL.speed * (1 + TN.speedUp));
              f.kicks.push({ at: t, a: Math.PI / 2 + b.x * 0.8, amt: 1.6 });
              f.knockAt = t;                                                                 /* your return pushes him back a step */
              f.sparkAt = t; f.throwAt = t;
              if (o.moods.on) { f.mood = "surprised"; f.moodUntil = t + 500; }
              serve(true);
            } else { b.state = "out"; b.outAt = t; endRally("squint", 1000); }
          }
          const gone = b.state === "past" || b.state === "out" ? clamp((t - b.outAt) / 350) : 0;
          if (gone >= 1) RL.ball = null;
          const sqz = clamp(1 - (t - b.squishAt) / 140) * 0.28;
          const fadeIn = clamp((t - b.born) / 90);
          const bs = (P.kk * TN.ballSize) / 34;
          be.style.transform = `translate(${(P.x - 17).toFixed(1)}px, ${(P.y - 17).toFixed(1)}px) scale(${(bs * (1 + sqz)).toFixed(3)}, ${(bs * (1 - sqz)).toFixed(3)})`;
          be.style.opacity = (fadeIn * (1 - gone)).toFixed(3);
          be.style.zIndex = b.z < 0.07 ? "4" : "7";                    /* it leaves from behind him */
          if (ballSpin.current) ballSpin.current.style.rotate = `${b.rot.toFixed(1)}deg`;
          she.style.transform = `translate(${P.x.toFixed(1)}px, ${P.fy.toFixed(1)}px) scale(${(size / 20).toFixed(3)}, ${(size / 60).toFixed(3)})`;
          she.style.opacity = (0.28 * clamp(1 - b.h / 1.4) * fadeIn * (1 - gone)).toFixed(3);
          RL.bp = { x: P.x, y: P.y };
        } else { be.style.opacity = "0"; she.style.opacity = "0"; RL.bp = null; }
      } else if (be && she) { be.style.opacity = "0"; she.style.opacity = "0"; }

      /* 8. basketball, in the phone's own space: gravity pulls down, the screen's edges are walls, the rim's two ends are posts */
      const HP = f.hoop, HO = o.hoops, hbk = hoopBack.current, hft = hoopFront.current, bsh = bshadow.current, sl = slingEl.current;
      if (HP.on && hbk && hft && bsh && sl) {
        const W = sc.clientWidth, H = sc.clientHeight;
        /* the court is drawn for a 393 × 852 screen, anchored at the bottom; where its lines land on this one */
        const ck = Math.max(W / 393, H / 852), cY = (y) => y * ck;              /* the court is drawn for 393 × 852, anchored at the top */
        const TOP = 58, ax = W / 2, ay = cY(SCENE.restY), FLOOR = ay + HO.ballSize / 2;   /* ceiling, floor, and where he sits: on the centre circle */
        const rimX = W / 2 + HO.hoopX, rimY = cY(SCENE.rimY) + HO.hoopY, R = HO.rimSize, POST = 4;
        const depth = (y) => 1 - (1 - HO.perspective) * clamp((ay - y) / Math.max(1, ay - rimY)); /* smaller as he rises toward the hoop */
        const rad = (y) => (HO.ballSize / 2) * depth(y);
        const sc0 = HO.ballSize / 76;
        let px = cx, py = cy, scl = s, m = 1, hoopVis = 1, zi = "9", squ = 0;
        const e = eyes.current;
        HP.turning = false;

        if (HP.phase === "morph") {
          const u = (t - HP.at) / HO.spinMs;
          if (u < 0) { m = 0; hoopVis = 0; }
          else if (u < 1) {
            /* the fast turns: his eyes sweep round each time while the leather comes in over him */
            HP.turning = true;
            if (e) felixTurn(e, (u * HO.spins) % 1);
            { const mu = clamp((u - HO.morphFrom) / (1 - HO.morphFrom)); m = mu * mu * (3 - 2 * mu); }
            HP.rot = 360 * HO.spins * inOut2(u);
            squ = 0.04 * Math.sin(u * HO.spins * Math.PI * 2) * Math.sin(u * Math.PI);
            hoopVis = clamp((u - 0.5) * 2);
          } else {
            if (e && !HP.cleared) { felixTurn(e, 1); HP.cleared = true; }
            const gu = clamp((t - HP.at - HO.spinMs) / HO.glideMs), q = inOut2(gu);
            px = cx + (ax - cx) * q; py = cy + (ay - cy) * q; scl = s + (sc0 - s) * q;
            if (gu >= 1) { HP.phase = "ready"; HP.ball = { x: ax, y: ay, vx: 0, vy: 0, squishAt: t }; }
          }
        }
        const dots = sl.querySelectorAll(".fw-dot");
        let showDots = false;
        if (HP.phase === "respawn" || HP.phase === "ready" || HP.phase === "flight" || HP.phase === "unmorph") {
          const b = HP.ball || (HP.ball = { x: ax, y: ay, vx: 0, vy: 0, squishAt: -1e9 });
          const pull = () => {
            if (!HP.drag) return { x: 0, y: 0 };
            const dx = HP.drag.x - HP.drag.x0, dy = HP.drag.y - HP.drag.y0, dd = Math.hypot(dx, dy) || 1, cap2 = Math.min(dd, HO.maxPull);
            return { x: (dx / dd) * cap2, y: (dy / dd) * cap2 };
          };
          /* one physics step: gravity, the walls, the rim's posts, a little pull toward the hoop, the net */
          const step = (q, dt2, live) => {
            q.vy += HO.gravity * dt2;
            if (HO.magnet > 0 && q.vy > 0 && q.y < rimY && q.y > rimY - 140 && Math.abs(q.x - rimX) < R * 2.2) q.vx += (rimX - q.x) * HO.magnet * 9 * dt2;
            const py0 = q.y;
            q.x += q.vx * dt2; q.y += q.vy * dt2;
            const r = rad(q.y);
            const hit = (v, dir) => { if (live && Math.abs(v) > 60) { q.squishAt = t; q.sqDir = dir; q.sqAmp = Math.min(0.13, Math.abs(v) / 9000); } };
            if (q.x < r) { q.x = r; hit(q.vx, -1); q.vx = Math.abs(q.vx) * HO.wallBounce; }
            if (q.x > W - r) { q.x = W - r; hit(q.vx, -1); q.vx = -Math.abs(q.vx) * HO.wallBounce; }
            if (q.y < TOP + r) { q.y = TOP + r; hit(q.vy, 1); q.vy = Math.abs(q.vy) * HO.wallBounce; }
            if (q.y > FLOOR - r) {
              q.y = FLOOR - r; hit(q.vy, 1);
              q.vy = -Math.abs(q.vy) * HO.floorBounce; q.vx *= 0.9;
              if (Math.abs(q.vy) < 45) q.vy = 0;                                   /* the last little bounces die away */
            }
            if (q.vy === 0 && q.y >= FLOOR - r - 0.5) q.vx *= Math.exp(-2.2 * dt2);     /* rolling friction: he rolls to a stop */
            for (const ex of [rimX - R, rimX + R]) {
              const dx = q.x - ex, dy = q.y - rimY, d = Math.hypot(dx, dy) || 1;
              if (d < r + POST) {
                const nx = dx / d, ny = dy / d, vn = q.vx * nx + q.vy * ny;
                q.x = ex + nx * (r + POST); q.y = rimY + ny * (r + POST);
                if (vn < 0) { q.vx -= (1 + HO.rimBounce) * vn * nx; q.vy -= (1 + HO.rimBounce) * vn * ny; }
                if (live) { HP.rimAt = t; if (vn < -60) { q.squishAt = t; q.sqDir = 1; q.sqAmp = Math.min(0.1, -vn / 9000); } }
              }
            }
            return py0 < rimY && q.y >= rimY && q.vy > 0 && Math.abs(q.x - rimX) < R - POST;  /* down through the hoop */
          };

          if (HP.phase === "ready" && (HP.perfect || HP.release)) {
            let v = null;
            if (HP.perfect) {
              const T = 1;
              v = { vx: (rimX - b.x) / T, vy: (rimY - 2 - b.y - (HO.gravity * T * T) / 2) / T };
            } else if (Math.hypot(HP.release.x, HP.release.y) > 14) v = { vx: -HP.release.x * HO.power, vy: -HP.release.y * HO.power };
            HP.perfect = false; HP.release = null;
            if (v) {
              HP.vis = { x: b.x - ax, y: b.y - ay };
              b.x = ax; b.y = ay; b.vx = v.vx; b.vy = v.vy; HP.phase = "flight"; HP.launchAt = t; HP.scored = false; HP.restAt = 0;
              b.squishAt = t; b.sqDir = -1; b.sqAmp = Math.min(0.12, Math.hypot(v.vx, v.vy) / 12000);   /* a stretch as he leaves */
            }
          }
          if (HP.phase === "ready") {
            const d = pull();
            const gx2 = ax + d.x * 0.6, gy2 = ay + d.y * 0.6;
            b.x += (gx2 - b.x) * Math.min(1, dt * 22); b.y += (gy2 - b.y) * Math.min(1, dt * 22);
            if (HP.drag && HO.aimDots && Math.hypot(d.x, d.y) > 14) {
              /* where he'll go: the same physics, run ahead */
              const q = { x: ax, y: ay, vx: -d.x * HO.power, vy: -d.y * HO.power };
              let k2 = 0;
              for (let i = 1; i <= DOTS * 4 && k2 < DOTS; i++) {
                step(q, 1 / 60, false);
                if (i % 4 === 0) { const dt3 = dots[k2]; if (dt3) { dt3.setAttribute("cx", q.x.toFixed(1)); dt3.setAttribute("cy", q.y.toFixed(1)); dt3.style.opacity = (0.7 * (1 - k2 / DOTS)).toFixed(2); } k2++; }
              }
              showDots = true;
            }
          }
          if (HP.phase === "flight") {
            for (let k2 = 0; k2 < 3; k2++) {
              if (step(b, dt / 6, true) && !HP.scored) {
                HP.scored = true; HP.netAt = t; b.vx *= 0.4; b.vy *= 0.5;
                /* a small celebration: confetti out of the net, a word over the rim, and Felix peeks out of the ball */
                HP.cheerAt = t;
                if (cheerEl.current) cheerEl.current.textContent = CHEERS[HP.makes % CHEERS.length];
                for (let k2 = 0; k2 < 16; k2++) {
                  const a2 = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, sp = o.sparkles.speed * (0.5 + Math.random() * 0.7);
                  f.sparks.push({ x: rimX - cx, y: rimY + 6 - cy, vx: Math.cos(a2) * sp, vy: Math.sin(a2) * sp, born: t,
                    life: 700 + Math.random() * 400, size: o.sparkles.size * (0.7 + Math.random() * 0.7), tone: SPARK_TONES[k2 % SPARK_TONES.length] });
                }
                HP.makes += 1; HP.streak += 1; HP.best = Math.max(HP.best, HP.streak);
                /* every basket changes what you're playing with: ball → Felix (no beret) or an agent → ball → … */
                if (HO.makeTurns !== "off") {
                  const cur = HP.skin || "ball";
                  if (cur !== "ball") HP.nextSkin = "ball";
                  else { HP.turnN = (HP.turnN || 0) + 1; HP.nextSkin = HO.makeTurns === "Felix" || HP.turnN % 2 === 1 ? "felix" : "agent"; }
                  if (HP.nextSkin === "agent") { HP.agentN = ((HP.agentN ?? -1) + 1) % AGENTS.length; setSkinAgent(AGENTS[HP.agentN]); }
                  HP.skinAt = t + 520;
                }
                setScore({ makes: HP.makes, streak: HP.streak, best: HP.best });
                if (o.moods.on) { f.mood = "happy"; f.moodUntil = t + 1600; }
              }
            }
            HP.rot += (b.vx * dt * 180) / (Math.PI * rad(b.y)) - (b.vy < 0 ? HO.backspin * dt : 0);
            const resting = b.y >= FLOOR - rad(b.y) - 0.5 && b.vy === 0 && Math.abs(b.vx) < 25;
            if (resting && !HP.restAt) HP.restAt = t;
            if (!resting) HP.restAt = 0;
            if ((HP.restAt && t - HP.restAt > 350) || t - HP.launchAt > 5000) {
              if (!HP.scored) {
                HP.streak = 0; setScore({ makes: HP.makes, streak: 0, best: HP.best });
                if (o.moods.on) { f.mood = "squint"; f.moodUntil = t + 1200; }
              }
              HP.phase = "respawn"; HP.at = t;
              HP.from = { x: b.x, y: b.y };                                     /* he hops back to his spot from wherever he stopped */
              Object.assign(b, { vx: 0, vy: 0 });
            }
          }
          px = b.x; py = b.y; scl = sc0 * depth(b.y);
          if (HP.phase === "flight" && HP.vis) {                                     /* ease out of where you held him */
            const ev = Math.exp(-(t - HP.launchAt) / 55);
            px += HP.vis.x * ev; py += HP.vis.y * ev;
            if (ev < 0.01) HP.vis = null;
          }
          if (HP.phase === "respawn") {
            /* back into place: a smooth hop along an arc to the rest point, rolling as he goes, a soft settle at the end */
            const fr2 = HP.from || { x: ax, y: ay }, dist = Math.hypot(ax - fr2.x, ay - fr2.y);
            const dur = 520 + Math.min(380, dist * 0.9), ru = clamp((t - HP.at) / dur), q = inOut2(ru);
            const lift = Math.min(150, 50 + dist * 0.35) * Math.sin(Math.PI * q);
            b.x = fr2.x + (ax - fr2.x) * q; b.y = fr2.y + (ay - fr2.y) * q - lift;
            px = b.x; py = b.y; scl = sc0 * depth(b.y);
            HP.rot += ((ax - fr2.x) / Math.max(1, dur)) * dt * 1000 * 0.9 * (1 - ru);
            if (ru >= 1) { b.x = ax; b.y = ay; HP.phase = "ready"; b.squishAt = t; HP.from = null; }
          }
          const sqt = t - b.squishAt;
          /* squash and stretch: a damped spring after each impact, sized by how hard he hit */
          if (sqt >= 0 && sqt < 420) squ = (b.sqDir ?? 1) * (b.sqAmp ?? 0.08) * Math.exp(-sqt / 75) * Math.cos(sqt / 34);
          if (HP.phase === "ready" && HP.drag) { const pd = pull(), pk = Math.min(1, Math.hypot(pd.x, pd.y) / HO.maxPull); squ -= 0.07 * pk * pk; }   /* drawn back, he stretches */
          /* through the hoop, he goes behind the front of the rim and the net */
          zi = Math.abs(b.x - rimX) < R && b.y > rimY - rad(b.y) && b.y < rimY + 70 && b.vy > 0 ? "5" : "9";
          /* the shadow on the floor: small and faint when he's high, darker as he comes down */
          const up = clamp((FLOOR - (b.y + rad(b.y))) / 420);
          const shY = Math.max(FLOOR, py + rad(py));                              /* under the ball, even while you hold it low */
          bsh.style.transform = `translate(${px.toFixed(1)}px, ${shY.toFixed(1)}px) scale(${((rad(b.y) * 2 * (1 - up * 0.5)) / 20).toFixed(3)}, ${((rad(b.y) * 0.5 * (1 - up * 0.5)) / 64).toFixed(3)})`;
          bsh.style.opacity = HP.phase === "unmorph" ? "0" : (0.42 * (1 - up * 0.8)).toFixed(3);
          if (HP.phase === "unmorph") {
            /* back to Felix: one turn, the leather goes, and he glides home to his stage */
            const u = clamp((t - HP.at) / (HO.spinMs * 0.6 + HO.glideMs)), q = inOut2(u);
            px += (cx - px) * q; py += (cy - py) * q; scl += (s - scl) * q;
            { const mu = clamp(u * 1.4); m = 1 - mu * mu * (3 - 2 * mu); } hoopVis = 1 - clamp(u * 2); zi = "5";
            HP.turning = u < 0.6;
            if (e && HP.turning) felixTurn(e, u / 0.6);
            if (u >= 1) {
              if (e) felixTurn(e, 1);
              f.hoop = freshHoop(HP.best); setHoopOn(false);
              w.style.removeProperty("--m"); w.style.removeProperty("--ag"); w.style.zIndex = "";
              const cp = beret.current; if (cp) { cp.style.translate = ""; cp.style.opacity = ""; }
              hbk.style.opacity = "0"; hft.style.opacity = "0"; bsh.style.opacity = "0"; sl.style.opacity = "0";
              if (courtEl.current) courtEl.current.style.opacity = "0";
            }
          }
        } else bsh.style.opacity = "0";
        if (!showDots) dots.forEach((d2) => { if (d2.style.opacity !== "0") d2.style.opacity = "0"; });

        if (f.hoop.on) {
          w.style.transform = `translate(${(px - hx).toFixed(2)}px, ${(py - hy).toFixed(2)}px) scale(${(scl * (1 + squ)).toFixed(4)}, ${(scl * (1 - squ)).toFixed(4)})`;
          w.style.zIndex = zi;
          /* what he is right now: the ball, Felix (no beret) or an agent, blending smoothly from one to the next */
          if (HP.nextSkin && t >= HP.skinAt) { HP.skin = HP.nextSkin; HP.nextSkin = null; }
          const playing = HP.phase === "ready" || HP.phase === "flight" || HP.phase === "respawn" || HP.phase === "unmorph";
          const sk = HP.skin || "ball", ke = Math.min(1, dt * 6);
          HP.lea = HP.lea ?? 1; HP.agm = HP.agm ?? 0;
          HP.lea += ((HP.phase === "unmorph" ? 0 : sk === "ball" ? 1 : 0) - HP.lea) * ke;
          HP.agm += ((HP.phase !== "unmorph" && sk === "agent" ? 1 : 0) - HP.agm) * ke;
          if (playing) m = HP.phase === "unmorph" ? Math.min(m, HP.lea) : HP.lea;
          /* the celebration: a happy wiggle (as the ball, Felix peeks out of the leather on the way) */
          const cq = t - (HP.cheerAt ?? -1e9);
          if (cq >= 180 && cq < 1500 && HP.phase !== "unmorph") {
            const cu = (cq - 180) / 1320, bump = Math.min(1, Math.sin(Math.PI * cu) * 1.7), sb = bump * bump * (3 - 2 * bump);
            if (sk === "ball" && !HP.nextSkin && HO.makeTurns === "off") m = Math.min(m, 1 - 0.88 * sb);
            squ += 0.05 * Math.sin(cq / 42) * sb;
            if (o.moods.on) { f.mood = "happy"; f.moodUntil = Math.max(f.moodUntil, t + 200); }
          }
          w.style.setProperty("--ag", HP.agm.toFixed(3));
          const ce = cheerEl.current;
          if (ce) {
            const cu2 = clamp(cq / 1000);
            ce.style.opacity = cq >= 0 && cq < 1000 ? (Math.min(1, cu2 * 8) * (1 - clamp((cu2 - 0.6) / 0.4))).toFixed(3) : "0";
            ce.style.transform = `translate(${rimX.toFixed(1)}px, ${(rimY - 54 - 26 * (1 - (1 - cu2) ** 3)).toFixed(1)}px) translate(-50%, -50%) scale(${(0.7 + 0.3 * backOut(clamp(cu2 * 4))).toFixed(3)})`;
          }
          w.style.setProperty("--m", m.toFixed(3));
          w.style.setProperty("--spin", `${(HP.rot % 360).toFixed(1)}deg`);
          const cp = beret.current;
          const bm = HP.phase === "morph" ? m : HP.phase === "unmorph" ? clamp(1 - (t - HP.at) / (HO.spinMs * 0.6 + HO.glideMs) * 1.6) : 1;
          if (cp) { cp.style.translate = `0 ${(-46 * bm).toFixed(1)}px`; cp.style.opacity = (1 - clamp(bm * 1.5)).toFixed(3); }
          sl.style.opacity = hoopVis.toFixed(3);                                 /* the court and the aiming dots come and go with the hoop */
          if (courtEl.current) courtEl.current.style.opacity = hoopVis.toFixed(3);
          /* the hoop: a shiver when the rim's hit, a swish through the net */
          const hsc = R / HOOP_IMG.rimR, rq = t - HP.rimAt, jig = rq >= 0 && rq < 500 ? 2.2 * Math.exp(-rq / 110) * Math.sin(rq / 18) : 0;
          const hoopT = `translate(${(rimX - HOOP_IMG.rimX * hsc + jig).toFixed(1)}px, ${(rimY - HOOP_IMG.rimY * hsc).toFixed(1)}px) scale(${hsc.toFixed(4)})`;
          const lg = logoEl.current;                                             /* the logo sits behind the board, a little above the rim */
          if (lg) lg.style.transform = `translate(${(rimX - 150).toFixed(1)}px, ${(rimY - 165).toFixed(1)}px)`;
          hbk.style.transform = hoopT; hft.style.transform = hoopT;
          hbk.style.opacity = hoopVis.toFixed(3); hft.style.opacity = hoopVis.toFixed(3);
          const nq = t - HP.netAt;
          if (netEl.current) {
            const sw = nq >= 0 && nq < 1100 ? Math.exp(-nq / 260) : 0, rs2 = rq >= 0 && rq < 900 ? Math.exp(-rq / 240) * Math.sin(rq / 70) : 0;
            netEl.current.style.transform = sw || rs2 ? `skewX(${(rs2 * 4 + sw * 2.5 * Math.sin(nq / 90)).toFixed(2)}deg) scale(${(1 - 0.06 * sw).toFixed(3)}, ${(1 + HO.netSwish * 0.45 * sw * Math.abs(Math.cos(nq / 75))).toFixed(3)})` : "";
          }
        }
      }

      /* his eyes: the 3D turn, else look at an agent or the pointer */
      const e = eyes.current;
      if (e) {
        if (f.hoop.turning) { /* the basketball spin is turning his eyes */ }
        else if (f.turnAt != null) { if (!felixTurn(e, clamp((t - f.turnAt) / o.felix.turn))) f.turnAt = null; }
        else {
          const who = f.drag ? f.drag.i : f.hover != null ? f.hover : t < f.focusUntil ? f.focus : null;
          let tx = 0, ty = 0;
          const at = f.hoop.on && f.hoop.look ? f.hoop.look : RL.on && RL.bp ? { x: RL.bp.x - cx, y: RL.bp.y - cy } : who != null && pos[who] ? pos[who] : I.eyesFollow && f.pointer ? { x: f.pointer.x - cx, y: f.pointer.y - cy } : null;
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


  /* pointer: where it is on the screen (for his eyes), and dragging agents */
  const local = (ev) => {
    const r = screen.current.getBoundingClientRect(), k = screen.current.clientWidth / r.width;
    return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k, k };
  };
  /* 5. grab Felix and shake him: count quick changes of direction */
  const grabFelix = (ev) => {
    const f = fx.current;
    if (f.rally.on) return;
    if (f.hoop.on) return; /* basketball: the screen's own handlers pull the slingshot */
    f.grab = { x0: ev.clientX, y0: ev.clientY, dx: 0, dy: 0, lx: ev.clientX, lt: performance.now(), dir: 0, flips: 0, fired: false, moved: false };
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
  };
  const dropFelix = (ev) => {
    const f = fx.current;
    if (f.hoop.on) return;
    if (f.grab && f.grab.moved) f.suppressTap = true;
    f.grab = null;
    ev.currentTarget.releasePointerCapture?.(ev.pointerId);
  };
  const onMove = (ev) => {
    const f = fx.current, pt = local(ev);
    if (ev.pointerType) f.touch = ev.pointerType !== "mouse";
    const RL = f.rally;
    if (RL.on && f.pointer) {
      /* the racket: its sideways speed tilts it, and a quick swipe is a swing */
      const now = performance.now(), span = Math.max(1, now - (f.pointer.t || now - 16));
      RL.pvx += ((pt.x - f.pointer.x) / span - RL.pvx) * 0.3;
      if (Math.hypot(pt.x - f.pointer.x, pt.y - f.pointer.y) / span > F().tennis.swipeSpeed * (f.touch ? 2 : 1)) swing();   /* a finger drags fast, so it takes a harder flick to count as a swing */
    }
    pt.t = performance.now();
    f.pointer = pt;
    const hd = f.hoop.drag;
    if (hd) { hd.x = pt.x; hd.y = pt.y; }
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
    if (!moved) { f.off[i].vy -= 140; if (F().workflow.tapToOpen) later(() => setFocusAgent(i), 160); } /* a tap: a little hop, then open it close up */
    f.focus = i; f.focusUntil = performance.now() + 2200;
    f.drag = null;
    ev.currentTarget.releasePointerCapture?.(ev.pointerId);
    later(() => setOn((x) => (x === i && fx.current.hover !== i ? null : x)), 2200);
  };
  const enter = (i) => () => { fx.current.hover = i; setOn(i); };
  const leave = (i) => () => { if (fx.current.hover === i) fx.current.hover = null; if (!fx.current.drag) setOn((x) => (x === i ? null : x)); };


  return (
    <div
      className={`fw-screen is-stage labels-${labels.replace(" ", "-")}${hoopOn ? " is-hoops" : ""}${tennisOn ? " is-tennis" : ""}`}
      ref={screen}
      onPointerMove={onMove}
      onPointerDown={(ev) => {
        const f = fx.current;
        if (f.rally.on) { f.touch = ev.pointerType !== "mouse"; const pt = local(ev); pt.t = performance.now(); f.pointer = pt; swing(); return; }
        if (f.hoop.on && f.hoop.phase === "ready") {
          /* basketball: pull back anywhere, like a slingshot */
          ev.preventDefault();                                   /* no text selection, so the browser never turns the pull into a drag */
          const pt = local(ev);
          f.hoop.drag = { x0: pt.x, y0: pt.y, x: pt.x, y: pt.y };
          ev.currentTarget.setPointerCapture?.(ev.pointerId);
        }
      }}
      onPointerUp={(ev) => {
        const H2 = fx.current.hoop, d = H2.drag;
        if (!d) return;
        H2.drag = null;
        const dx = d.x - d.x0, dy = d.y - d.y0, dd = Math.hypot(dx, dy) || 1, cap2 = Math.min(dd, F().hoops.maxPull);
        H2.release = { x: (dx / dd) * cap2, y: (dy / dd) * cap2 };
        ev.currentTarget.releasePointerCapture?.(ev.pointerId);
      }}
      onPointerCancel={() => { fx.current.hoop.drag = null; }}
      onPointerLeave={() => { if (!fx.current.rally.on) fx.current.pointer = null; }}   /* in tennis the racket stays where you left it */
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
            {F().workflow.detailMarks
              ? <AgentMark name={g.name} tone={g.tone} size={30} satellites={F().workflow.satellites} />
              : <Orb seed={g.name} tone={g.tone} size={30} live />}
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
            <Felix size={76} eyes eyesRef={eyes} live className="fw-felix"><BallSkin /><span className="fw-agentskin" aria-hidden="true"><Orb seed={skinAgent.name} tone={skinAgent.tone} size={76} live /></span></Felix>
          </span>
        </header>
      </div>

      <i className="fw-topblur" aria-hidden="true" />
      {/* 8. basketball: the hoop behind and in front of the ball, the ball's shadow, and the score */}
      <Backdrop refEl={courtEl} logoRef={logoEl} />
      {tennisOn && <TennisCourt3D ref={court3d} />}
      <svg className="fw-sling" ref={slingEl} style={{ opacity: 0 }} aria-hidden="true">
        <line className="fw-band" stroke="#1f5a47" strokeWidth="3" strokeLinecap="round" />
        {Array.from({ length: DOTS }, (_, i) => <circle key={i} className="fw-dot" r="3.2" fill="#ffffff" stroke="#1d4f9e" strokeWidth="1.4" style={{ opacity: 0 }} />)}
      </svg>
      <Hoop backRef={hoopBack} frontRef={hoopFront} netRef={netEl} />
      <span className="fw-cheer" ref={cheerEl} style={{ opacity: 0 }} aria-hidden="true" />
      <i className="fw-bshadow" ref={bshadow} style={{ opacity: 0 }} aria-hidden="true" />
      {hoopOn && <p className="fw-score" aria-live="polite">Makes <b>{score.makes}</b> · Streak {score.streak} · Best {score.best}</p>}

      {/* 9. tennis: the ball and its shadow, the racket, and the rally */}
      <i className="fw-ball-shadow" ref={shadowEl} style={{ opacity: 0 }} aria-hidden="true" />
      <span className="fw-ball" ref={ballEl} style={{ opacity: 0 }} aria-hidden="true">
        <span className="fw-ball-spin" ref={ballSpin}>{ballKind === "agent orb" ? <Orb seed="Rally" tone={0} size={34} live /> : <TennisBall />}</span>
      </span>
      {tennisOn && <span className="fw-racket" ref={racketEl} aria-hidden="true"><Racket /></span>}
      {tennisOn && <p className="fw-score" aria-live="polite">Rally <b>{tscore.rally}</b> · Best {tscore.best}</p>}

      {/* a small back button, top left, while a game is on: back to Felix */}
      {(hoopOn || tennisOn) && (
        <button type="button" className="fw-back" aria-label="Back to Felix" onPointerDown={(e) => e.stopPropagation()} onClick={hoopOn ? stopHoops : stopTennis}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      )}
      {/* the games (no stop button: the DialKit panel's "Back to Felix" and "Stop tennis" end them) */}
      <div className={`fw-stage-cta${cta && !hoopOn && !tennisOn ? " is-in" : ""}`} onPointerDown={(e) => e.stopPropagation()}>
        <div className="fw-games">
          <button type="button" onClick={tennis}>Play tennis</button>
        </div>
      </div>

      {focusAgent != null && <AgentFocus agent={AGENTS[focusAgent]} cfg={F().workflow} onClose={() => setFocusAgent(null)} />}

      <div className="fw-home" aria-hidden="true" />
    </div>
  );
}

export default function FelixWaitlist() {
  const [run, setRun] = useState(0);
  const [scale, setScale] = useState(1);
  /* the tuning tools: DialKit panels and the Agentation toolbar */
  /* the tuning tools are off on the site; add ?tools to the address (on a desktop) to bring them back */
  const phone = typeof window !== "undefined" && (window.innerWidth < 900 || window.matchMedia("(pointer: coarse)").matches);
  const tools = typeof window !== "undefined" && !phone && new URLSearchParams(window.location.search).has("tools");
  const replay = useCallback(() => setRun((r) => r + 1), []);
  const bridge = useRef({}); /* the story's moves, so the panel's buttons can trigger them */
  const act = useCallback((a) => { const k = String(a).split(".").pop(); if (k === "replay") replay(); else bridge.current[k]?.(); }, [replay]);
  const felix = useDialKit("Felix", FELIX_DIALS, { id: "felix-proto-v5", persist: true, onAction: act });
  const tune = useRef(DEFAULTS);
  tune.current = tools ? { felix } : DEFAULTS;

  /* page chrome: fonts, and the portfolio's own nav out of the way */
  useEffect(() => {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = FONT_HREF;
    document.head.appendChild(l);
    document.body.classList.add("rogo-fullscreen");
    return () => { l.remove(); document.body.classList.remove("rogo-fullscreen"); };
  }, []);

  /* the site's smooth scrolling (Lenis) swallows wheel events, so the DialKit panel couldn't scroll:
     opt its root (mounted straight on <body>) out, now and whenever it remounts */
  useEffect(() => {
    if (!tools) return undefined;
    const tag = () => document.querySelectorAll(".dialkit-root:not([data-lenis-prevent])").forEach((e) => e.setAttribute("data-lenis-prevent", ""));
    tag();
    const mo = new MutationObserver(tag);
    mo.observe(document.body, { childList: true });
    return () => mo.disconnect();
  }, [tools]);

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
      {tools && <DialRoot productionEnabled position="top-left" theme="light" defaultOpen={typeof window !== "undefined" && window.innerWidth > 900} />}
      {tools && <Agentation appName="Felix waitlist" />}
    </div>
  );
}
