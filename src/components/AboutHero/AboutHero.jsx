import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import PortraitEyes from "../PortraitEyes/PortraitEyes";
import { SWOOSH_D, SWOOSH_END, SWOOSH_STORYBOARD_W } from "./swoosh";
import "./AboutHero.css";

/* The opening of the About page, following the Figma storyboard:
   1. the six icons pop up at the top right and fly the storyboard arrow (a loop round, then up from the bottom) into the middle of the page, one after another
      (the atom leads, so it is already there; each of the others is swallowed by it as it arrives)
   2. the atom (the "DNA") pops up big, then goes back, and everything pops up at once: the portrait and the icons
   3. all six, atom included, keep circling his head (behind it on the far side, in front on the near side)
   The eyes keep following the cursor (see PortraitEyes). */

// Listed in ring order. `rank` is the order they take off along the arrow: the atom leads.
const ICONS = [
  { name: "star", src: "/about/orbit/star.webp", w: 143, rank: 5 },
  { name: "sun", src: "/about/orbit/sun.webp", w: 99, rank: 4 },
  { name: "moon", src: "/about/orbit/moon.webp", w: 131, rank: 3 },
  { name: "atom", src: "/about/orbit/atom.webp", w: 120, rank: 0, atom: true },
  { name: "cloud", src: "/about/orbit/cloud.webp", w: 139, rank: 2 },
  { name: "rainbow", src: "/about/orbit/rainbow.webp", w: 126, rank: 1 },
];
const N = ICONS.length;
// More icons waiting inside him. Each time you click his face, the six that come back out are picked at random from every icon in the pool.
const EXTRA_ICONS = [
  { name: "speech", src: "/about/orbit/speech.webp", w: 130 },
  { name: "vinyl", src: "/about/orbit/vinyl.webp", w: 120 },
  { name: "turtle", src: "/about/orbit/turtle.webp", w: 130 },
  { name: "heart", src: "/about/orbit/heart.webp", w: 135 },
  // the footer icons too, so every icon in the site can come out of his head
  ...["money", "pizza", "snake", "sunglasses", "tissues", "vinyl-record", "broccoli", "burger", "campfire", "coffee", "drink", "fries", "hourglass", "ice-cream", "laptop"]
    .map((name) => ({ name, src: `/footer/free-icons/${name}.svg`, w: 115 })),
  { name: "guitar", src: "/footer/free-icons/guitar.png", w: 115 },
  { name: "coffee-cup", src: "/footer/free-icons/coffee-cup.png", w: 115 },
];
const POOL = [...ICONS, ...EXTRA_ICONS];

const ICON_SIZE = 0.15 / 130;       // icon width = portrait width x 0.15 x (its Figma width / 130)
const TAKEOFF_STEP = 0.1;          // seconds between one icon taking off and the next
const FLIGHT_SECONDS = 2.6;         // how long each icon takes along the arrow
const SWALLOW_ZONE = 0.1;           // within this share of the portrait width of the middle, an icon is swallowed by the atom
const ZOOM_OUT_SECONDS = 1.1;       // the atom shrinking and the portrait popping share this time and ease
const ATOM_POP = 4.6;               // how big the atom pops up before it goes back
const ORBIT_RX = 0.425;             // orbit ring from the storyboard, as a share of the portrait width
const ORBIT_RY = 0.09;              //   ... and of its height
const ORBIT_CY = 0.21;              //   centre height: around the top of the head
const ORBIT_TILT = (-7 * Math.PI) / 180;
const ORBIT_SECONDS = 18;           // one full lap

// The stream line the icons follow when you click his face, as shares of the portrait: out of the left ear, up and over the
// head, down the right side and into the right ear (the red line in the storyboard). Both ends are the ear points.
const STREAM = [
  [0.268, 0.45], [0.14, 0.43], [0.07, 0.30], [0.13, 0.16], [0.30, 0.09], [0.50, 0.075],
  [0.70, 0.09], [0.88, 0.17], [0.95, 0.32], [0.92, 0.46], [0.83, 0.50], [0.757, 0.44],
];
const ASPECT = 1608 / 978;                  // the portrait's height over its width, to measure distances in widths
const STREAM_SPEED = 0.9;                   // portrait widths per second, the same for every icon
const GAP_SECONDS = 0.28;                   // the least time between one icon and the next going into the ear, so they never bunch up
const HIDDEN_SECONDS = 0.3;                 // the crossing inside his head

// Smooth curve through STREAM (Catmull-Rom), sampled finely, with the distance travelled up to each sample
const STREAM_PTS = (() => {
  const out = [];
  const n = STREAM.length;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = STREAM[Math.max(i - 1, 0)];
    const p1 = STREAM[i];
    const p2 = STREAM[i + 1];
    const p3 = STREAM[Math.min(i + 2, n - 1)];
    for (let k = 0; k < 24; k += 1) {
      const t = k / 24;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]) });
    }
  }
  out.push({ x: STREAM[n - 1][0], y: STREAM[n - 1][1] });
  let run = 0;
  out.forEach((p, i) => {
    if (i > 0) run += Math.hypot(p.x - out[i - 1].x, (p.y - out[i - 1].y) * ASPECT);
    p.d = run;
  });
  return out;
})();
const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
// Eases for the two legs. Both run at the same cruising speed through the ear, so an icon never stalls or hangs there:
// the way in picks up speed gently off the ring and then holds it; the way out starts at that speed and eases onto the ring.
const OUT_SPEED = 2.2;                      // average speed coming out, but the squirt curve makes the first part much faster
const IN_SPEED = 4;                        // going in is quick: portrait widths per second
const IN_GAP_SECONDS = 0.07;                // the least time between one icon and the next going into the ear
const SQUIRT_GAP = 0.1;                    // time between icons being squirted out
const squirt = (p) => 1 - Math.pow(1 - p, 3);   // shot out fast, then slowing right down
const SPEED_UP = 0.2;
const easeOnto = (p) => {                    // pick up speed, then hold it
  const k = 1 / (1 - SPEED_UP / 2);
  return p < SPEED_UP ? (k * p * p) / (2 * SPEED_UP) : k * (p - SPEED_UP / 2);
};
const easeOff = (p) => 1 - easeOnto(1 - p);  // hold the speed, then slow down
const STREAM_LEN = STREAM_PTS[STREAM_PTS.length - 1].d;
const streamAt = (s) => {                       // s from 0 to 1 along the stream
  const target = Math.min(Math.max(s, 0), 1) * STREAM_LEN;
  let i = 1;
  while (i < STREAM_PTS.length - 1 && STREAM_PTS[i].d < target) i += 1;
  const p = STREAM_PTS[i - 1];
  const q = STREAM_PTS[i];
  const t = (target - p.d) / (q.d - p.d || 1);
  return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
};
const nearestOnStream = (fx, fy) => {          // how far along the stream (0 to 1) the closest point to (fx, fy) is
  let best = 0;
  let bestD = Infinity;
  STREAM_PTS.forEach((p) => {
    const d = Math.hypot(p.x - fx, (p.y - fy) * ASPECT);
    if (d < bestD) { bestD = d; best = p.d; }
  });
  return best / STREAM_LEN;
};

// The icon intro plays only on a fresh load of the page (typing the URL, refreshing). Coming back to it from another page
// inside the site (the module stays alive) shows the finished scene straight away.
let introSeen = false;

const AboutHero = () => {
  const wrapRef = useRef(null);
  const frontRefs = useRef([]);     // every icon, in front of the portrait
  const backRefs = useRef([]);      // the same icons, behind the portrait (far side of the ring)

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = wrap?.querySelector(".portrait-eyes");
    if (!wrap || !svg) return undefined;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    // Sample the storyboard arrow once (evenly by length): in from the top right, a loop round, and up from the bottom to the middle
    const pathEl = document.createElementNS("http://www.w3.org/2000/svg", "path");
    pathEl.setAttribute("d", SWOOSH_D);
    const total = pathEl.getTotalLength();
    const SAMPLES = 480;
    let samples = Array.from({ length: SAMPLES + 1 }, (_, i) => {
      const pt = pathEl.getPointAtLength((i / SAMPLES) * total);
      return { x: pt.x, y: pt.y };
    });
    // the arrow was drawn by hand, so iron out its wobble: repeated gentle averaging, with both ends held in place
    for (let pass = 0; pass < 40; pass += 1) {
      const prev = samples;
      samples = prev.map((p, i) => {
        if (i < 2 || i > SAMPLES - 2) return p;
        const a = prev[i - 2], b = prev[i - 1], c = prev[i + 1], d = prev[i + 2];
        return { x: (a.x + 2 * b.x + 2 * p.x + 2 * c.x + d.x) / 8, y: (a.y + 2 * b.y + 2 * p.y + 2 * c.y + d.y) / 8 };
      });
    }
    const along = (len) => {
      const f = Math.min(Math.max(len / total, 0), 1) * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const t = f - i;
      return { x: samples[i].x + (samples[i + 1].x - samples[i].x) * t, y: samples[i].y + (samples[i + 1].y - samples[i].y) * t };
    };

    // animated state
    // p: how far along the arrow, 0 to 1; pop: size from popping in; zoom: the atom's big moment; m: 0 = on the arrow, 1 = on the ring
    const ico = ICONS.map(() => ({ p: 0, pop: 0, zoom: 1, r: 0, op: 0, m: 0, a: 0, b: 0, sa: 0 }));   // a: 0 to 1 going into the left ear line; b: 0 to 1 coming out of the right one
    let lap = 0;                                                                // radians travelled around the ring
    let orbiting = false;
    let busy = false;
    const cur = ICONS.map((o) => ({ src: o.src, w: o.w }));   // which picture each of the six ring places is showing right now
    POOL.forEach((o) => { const im = new Image(); im.src = o.src; });   // load them all up front so none pops in late
    const lastRing = ICONS.map(() => ({ x: 0, y: 0 }));      // where each icon is on the ring, in pixels, updated every frame
    const lastGeom = { cx: 0, oy: 0, W: 1, H: 1 };
    let spin = null;
    // click his face: the icons join one stream line, nearest the right ear first, all at the same speed. In at the right ear,
    // across inside his head, out of the left ear, then along the stream again and back onto the ring.
    const onFaceClick = () => {
      if (!orbiting || busy) return;
      busy = true;
      spin = gsap.timeline({ onComplete: () => { busy = false; } });
      ico.forEach((o, i) => {
        const fx = (lastRing[i].x - (lastGeom.cx - lastGeom.W / 2)) / lastGeom.W;
        const fy = (lastRing[i].y - lastGeom.oy) / lastGeom.H;
        o.sa = nearestOnStream(fx, fy);                          // where on the stream this icon is closest to
      });
      // the icon closest to the ear goes first; the rest wait on the ring just long enough to keep a gap behind the one ahead
      const order = ico.map((_, i) => i).sort((p, q) => ico[q].sa - ico[p].sa);
      let lastArrival = -Infinity;
      const plan = [];
      const STORE_SECONDS = 0.25;
      order.forEach((i) => {
        const o = ico[i];
        const inTime = Math.max(0.15, ((1 - o.sa) * STREAM_LEN) / IN_SPEED);
        const outTime = Math.max(0.45, (o.sa * STREAM_LEN) / OUT_SPEED);
        const start = Math.max(0, lastArrival + IN_GAP_SECONDS - inTime);
        const arrival = start + inTime;
        lastArrival = arrival;
        spin.to(o, { a: 1, duration: inTime, ease: easeOnto }, start);
        plan.push({ o, arrival, outTime });
      });
      // every icon is stored inside him for half a second after the last one arrives, then they are pushed out in the same order and gaps
      const inEnd = lastArrival + STORE_SECONDS;
      plan.forEach(({ o, outTime }, n) => {
        const exit = inEnd + n * SQUIRT_GAP;
        spin
          .set(o, { b: 0.0001 }, exit)
          .to(o, { b: 1, duration: outTime, ease: squirt }, exit)
          .set(o, { a: 0, b: 0 }, exit + outTime);
      });
      // while they are all stored inside him, the six that will come out are drawn at random from the whole pool
      spin.call(() => {
        const pick = [...POOL].sort(() => Math.random() - 0.5).slice(0, N);
        pick.forEach((icon, i) => {
          cur[i] = { src: icon.src, w: icon.w };
          const fe = frontRefs.current[i];
          const be = backRefs.current[i];
          if (fe) fe.src = icon.src;
          if (be) be.src = icon.src;
        });
      }, null, lastArrival + 0.1);
      // while the icons are going in and stored he squeezes in a little and shakes; as they get pushed out he springs back to full size
      const shakes = Math.max(2, Math.round(inEnd / 0.07 / 2) * 2);   // even number of plays, so the shake ends back at rest
      spin
        .to(svg, { scale: 0.95, duration: 0.3, ease: "power2.out", transformOrigin: "50% 50%" }, 0)
        .fromTo(svg, { x: -2, rotation: -0.5 }, { x: 2, rotation: 0.5, duration: 0.07, repeat: shakes - 1, yoyo: true, ease: "sine.inOut" }, 0)
        .call(() => {   // eyes shut for as long as he shakes, open again when it stops
          svg.dataset.shaking = "1";
          svg.querySelectorAll('image[href="/about/shake-eyes.webp"], image[href="/about/shake-lines.svg"]').forEach((im) => im.setAttribute("opacity", "1"));
          gsap.set(svg.querySelector("[data-shake-lines]"), { scale: 1, opacity: 1, svgOrigin: "489 650" });
        }, null, 0)
        .call(() => {
          svg.dataset.shaking = "0";
          svg.querySelector('image[href="/about/shake-eyes.webp"]')?.setAttribute("opacity", "0");
        }, null, inEnd)
        // the pink lines zoom back into his head as the icons come out
        .to(svg.querySelector("[data-shake-lines]"), { scale: 0, opacity: 0, svgOrigin: "489 650", duration: 0.4, ease: "back.in(1.6)" }, inEnd)
        .call(() => svg.querySelector('image[href="/about/shake-lines.svg"]')?.setAttribute("opacity", "0"), null, inEnd + 0.41)
        .to(svg, { x: 0, rotation: 0, duration: 0.1, ease: "power1.out" }, inEnd)
        .to(svg, { scale: 1.07, duration: 0.14, ease: "power2.out" }, inEnd)     // he puffs up as the icons are pushed out
        .to(svg, { scale: 1, duration: 0.4, ease: "power2.inOut" }, inEnd + 0.14);   // then settles back to his normal size
    };
    if (!reduceMotion) svg.addEventListener("click", onFaceClick);

    const render = () => {
      // positions are relative to the wrapper; the portrait's own pop-in scaling (about its centre) is divided back out
      const wr = wrap.getBoundingClientRect();
      const sr = svg.getBoundingClientRect();
      const sc = Number(gsap.getProperty(svg, "scale")) || 1;
      const ps = wr.width / wrap.offsetWidth || 1;           // the whole scene shrinks when he docks at the top left: work in its own units
      const W = sr.width / sc / ps;
      const H = sr.height / sc / ps;
      const cx = (sr.left + sr.width / 2 - wr.left) / ps;
      const cy = (sr.top + sr.height / 2 - wr.top) / ps;
      const oy = cy - H / 2;
      lastGeom.cx = cx; lastGeom.oy = oy; lastGeom.W = W; lastGeom.H = H;
      const k = window.innerWidth / SWOOSH_STORYBOARD_W;     // the storyboard was drawn on a 1517px wide page
      const swallowU = (W * SWALLOW_ZONE) / k;               // the swallow zone, in the arrow's own units
      const ring = (th) => {
        const dx = ORBIT_RX * W * Math.cos(th);
        const dy = ORBIT_RY * H * Math.sin(th);
        return {
          x: cx + dx * Math.cos(ORBIT_TILT) - dy * Math.sin(ORBIT_TILT),
          y: oy + ORBIT_CY * H + dx * Math.sin(ORBIT_TILT) + dy * Math.cos(ORBIT_TILT),
        };
      };

      ico.forEach((o, i) => {
        const len = o.p * total;
        const q = along(len);
        const fx = cx + (q.x - SWOOSH_END.x) * k;
        const fy = cy + (q.y - SWOOSH_END.y) * k;
        const th = (i / N) * Math.PI * 2 - Math.PI / 2 + lap;
        const r = ring(th);
        let x = fx + (r.x - fx) * o.m;
        let y = fy + (r.y - fy) * o.m;
        let tun = 1;
        lastRing[i].x = r.x;
        lastRing[i].y = r.y;
        const toPx = (f) => ({ x: cx - W / 2 + f.x * W, y: oy + f.y * H });
        if (o.b > 0) {                                   // out of the left ear and along the stream, settling onto the ring
          const q = toPx(streamAt(o.sa * o.b));
          const k = smooth((o.b - 0.7) / 0.3);
          x = q.x + (x - q.x) * k;
          y = q.y + (y - q.y) * k;
          tun = smooth(o.b / 0.04) * (0.2 + 0.8 * o.b * o.b);   // squirts out small, then grows as it flies
        } else if (o.a > 0) {                            // off the ring, onto the stream and along it to the right ear
          const q = toPx(streamAt(o.sa + (1 - o.sa) * o.a));
          const k = 1 - smooth(o.a / 0.3);
          x = q.x + (x - q.x) * k;
          y = q.y + (y - q.y) * k;
          tun = smooth((1 - o.a) / 0.08);                // slips into the ear
        }
        const swallow = ICONS[i].atom || o.m > 0 ? 1 : Math.min(1, Math.max(0, (total - len) / swallowU));
        const near = Math.sin(th) > 0 || o.m < 0.5 || o.a > 0 || o.b > 0;                    // the near half of the ring passes in front of the head
        const depth = 1 + 0.16 * Math.sin(th) * Math.min(1, o.m);
        const sway = Math.sin(o.p * Math.PI) * Math.sin(o.p * 14 + i * 1.3) * 3 * (1 - o.m);   // a little wobble in flight, none at take-off or landing
        const tf = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${o.r + sway}deg) scale(${o.pop * o.zoom * swallow * depth * tun})`;
        const w = `${W * ICON_SIZE * cur[i].w}px`;
        const fe = frontRefs.current[i];
        const be = backRefs.current[i];
        if (fe) { fe.style.width = w; fe.style.transform = tf; fe.style.opacity = near ? o.op : 0; }
        if (be) { be.style.width = w; be.style.transform = tf; be.style.opacity = near ? 0 : o.op * 0.92; }
      });
    };

    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (orbiting && !reduceMotion) lap += (dt * Math.PI * 2) / ORBIT_SECONDS;
      render();
    };

    let tl;
    const hurry = () => { if (window.scrollY > 24) tl?.timeScale(4); };   // scrolling already? finish the opening quickly
    if (!reduceMotion && introSeen) {
      // back from another page: no flight, the icons are already circling his head
      ico.forEach((o) => { o.pop = 1; o.op = 1; o.m = 1; });
      wrap.dataset.intro = "done";
      wrap.dataset.ready = "1";
      orbiting = true;
      gsap.ticker.add(tick);
      render();
      window.addEventListener("resize", render);
    } else if (reduceMotion) {
      // no flight, no lap: the portrait is there and the icons rest on the ring
      ico.forEach((o) => { o.pop = 1; o.op = 1; o.m = 1; });
      wrap.dataset.intro = "done";
      wrap.dataset.ready = "1";
      render();
      window.addEventListener("resize", render);
    } else {
      gsap.set(svg, { opacity: 0 });
      wrap.dataset.intro = "play";
      gsap.ticker.add(tick);
      tl = gsap.timeline({ delay: 0.15 });
      const atom = ico[ICONS.findIndex((i) => i.atom)];
      // 1. each icon pops up at the top right and flies the arrow, one after another (the atom first), so the gaps between
      //    them stretch and squeeze as they ease in and out
      ico.forEach((o, i) => {
        const t0 = ICONS[i].rank * TAKEOFF_STEP;
        tl.set(o, { op: 1 }, 0)
          .to(o, { pop: 1, duration: 0.4, ease: "back.out(2.2)" }, t0)
          .to(o, { p: 1, duration: FLIGHT_SECONDS, ease: "sine.inOut" }, t0);
      });
      const tLanded = (N - 1) * TAKEOFF_STEP + FLIGHT_SECONDS;      // the last one has been swallowed
      // 2. the atom (the "DNA") pops up big, then goes back, and the portrait pops up from the background
      const tAtom = tLanded - TAKEOFF_STEP;   // the atom starts to swell as the last but one icon arrives, while the last is still coming in
      tl.to(atom, { zoom: ATOM_POP, r: 90, duration: 0.7, ease: "back.out(1.4)" }, tAtom);
      // the moment the atom goes back, everything pops up at once: the portrait, the other five and the atom's own move to the ring.
      // No delay and no stagger, not even for his face.
      const tBack = tAtom + 0.7 + 0.35;
      tl.to(atom, { zoom: 1, r: 0, duration: ZOOM_OUT_SECONDS, ease: "power3.inOut" }, tBack);   // a slow, visible zoom out, over his face as it pops up
      tl.fromTo(
        svg,
        { opacity: 0, scale: 0.8, transformOrigin: "50% 50%" },
        { opacity: 1, scale: 1, duration: ZOOM_OUT_SECONDS, ease: "power3.inOut", immediateRender: false },   // same time and ease as the atom shrinking
        tBack,
      );
      // 3. all six, atom included, burst out and start circling his head
      tl.call(() => { orbiting = true; introSeen = true; }, null, tBack);
      ico.forEach((o, i) => {
        if (!ICONS[i].atom) tl.fromTo(o, { pop: 0 }, { pop: 1, duration: 0.5, ease: "back.out(2)", immediateRender: false }, tBack);
        tl.to(o, { m: 1, duration: 0.9, ease: "back.out(1.5)" }, ICONS[i].atom ? tBack + 0.5 : tBack);   // the atom shrinks first, then joins the ring
      });
      tl.call(() => { wrap.dataset.ready = "1"; window.removeEventListener("scroll", hurry); }, null, tBack + ZOOM_OUT_SECONDS);
      window.addEventListener("scroll", hurry, { passive: true });
    }

    return () => {
      tl?.kill();
      spin?.kill();
      svg.removeEventListener("click", onFaceClick);
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", render);
      window.removeEventListener("scroll", hurry);
      gsap.set(svg, { clearProps: "opacity,transform" });
    };
  }, []);

  const setFront = (i) => (el) => { frontRefs.current[i] = el; };
  const setBack = (i) => (el) => { backRefs.current[i] = el; };

  return (
    <div ref={wrapRef} className="about-hero" data-intro="pending">
      <div className="about-hero-layer about-hero-layer-back" aria-hidden="true">
        {ICONS.map((o, i) => (
          <img key={o.name} ref={setBack(i)} src={o.src} alt="" className="about-hero-icon" draggable="false" />
        ))}
      </div>
      <PortraitEyes />
      <div className="about-hero-layer about-hero-layer-front" aria-hidden="true">
        {ICONS.map((o, i) => (
          <img key={o.name} ref={setFront(i)} src={o.src} alt="" className="about-hero-icon" draggable="false" />
        ))}
      </div>
    </div>
  );
};

export default AboutHero;
