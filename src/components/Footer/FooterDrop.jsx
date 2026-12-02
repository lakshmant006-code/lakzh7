import { useEffect, useRef } from "react";
import arcadia from "../../assets/img/experience-pictures/arcadia-portrait.webp";
import portraitIcon from "../../assets/img/experience-pictures/portrait-icon.webp";
import guitar from "../../assets/img/experience-pictures/guitar-icon.webp";

/* The footer's drawings are dropped in from above, one after another, and pile up on the floor of the footer. Each one is a
   little round body: gravity pulls it down, it bounces a bit, and pushes the others aside. You can pick one up with
   the pointer and throw it. Scroll out of the footer and back in and they drop again. */

// Widths are in pixels on a 1366px wide page; they scale with the footer.
const ITEMS = [
  { src: "/about/orbit/rainbow.webp", w: 150 },
  { src: "/about/orbit/cloud.webp", w: 150 },
  { src: "/about/orbit/sun.webp", w: 95 },
  { src: "/about/orbit/star.webp", w: 110 },
  { src: "/about/orbit/moon.webp", w: 100 },
  { src: "/about/orbit/atom.webp", w: 110 },
  { src: "/about/orbit/speech.webp", w: 110 },
  { src: "/about/orbit/vinyl.webp", w: 110 },
  { src: "/about/orbit/turtle.webp", w: 115 },
  { src: "/about/orbit/heart.webp", w: 130 },
  { src: "/about/coffee-cup.webp", w: 200 },
  { src: "/about/milk-cursor.png", w: 80 },
  { src: arcadia, w: 100 },
  { src: portraitIcon, w: 100 },
  { src: guitar, w: 100 },
  { src: "/footer/free-icons/vinyl-record.svg", w: 80 },
  { src: "/footer/free-icons/broccoli.svg", w: 80 },
  { src: "/footer/free-icons/burger.svg", w: 80 },
  { src: "/footer/free-icons/campfire.svg", w: 80 },
  { src: "/footer/free-icons/coffee.svg", w: 80 },
  { src: "/footer/free-icons/drink.svg", w: 80 },
  { src: "/footer/free-icons/fries.svg", w: 80 },
  { src: "/footer/free-icons/hourglass.svg", w: 80 },
  { src: "/footer/free-icons/ice-cream.svg", w: 80 },
  { src: "/footer/free-icons/laptop.svg", w: 80 },
  { src: "/footer/free-icons/money.svg", w: 80 },
  { src: "/footer/free-icons/pizza.svg", w: 80 },
  { src: "/footer/free-icons/snake.svg", w: 80 },
  { src: "/footer/free-icons/sunglasses.svg", w: 80 },
  { src: "/footer/free-icons/tissues.svg", w: 80 },
];

const GRAVITY = 2400;        // px per second squared
const BOUNCE = 0.32;
const STEP = 1 / 120;        // the physics runs in small fixed steps so nothing tunnels through the floor
const DROP_GAP = 170;        // ms between one drawing and the next starting to fall

const FooterDrop = () => {
  const boxRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = box.clientWidth;
    let H = box.clientHeight;
    let bodies = [];
    let raf = 0;
    let last = 0;
    let acc = 0;
    let started = false;
    let timers = [];
    let dead = false;
    let grab = null;           // { body, tx, ty } while a drawing is held
    const els = [...box.querySelectorAll(".footer-drop-item")];

    const paint = () => {
      bodies.forEach((b, i) => {
        els[i].style.transform = `translate3d(${(b.x - b.w / 2).toFixed(1)}px, ${(b.y - b.h / 2).toFixed(1)}px, 0) rotate(${b.a.toFixed(3)}rad)`;
      });
    };

    const step = (dt) => {
      const active = bodies.filter((b) => b.on);
      active.forEach((b) => {
        if (grab && grab.body === b) {
          b.vx = (grab.tx - b.x) * 18;
          b.vy = (grab.ty - b.y) * 18;
        } else {
          b.vy += GRAVITY * dt;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.av * dt;
        b.vx *= 0.9992;
        b.vy *= 0.9992;
      });
      for (let it = 0; it < 3; it++) {
        // walls and floor
        active.forEach((b) => {
          if (b.x - b.r < 0) { b.x = b.r; if (b.vx < 0) b.vx *= -BOUNCE; }
          if (b.x + b.r > W) { b.x = W - b.r; if (b.vx > 0) b.vx *= -BOUNCE; }
          if (b.y + b.r > H) {
            b.y = H - b.r;
            if (b.vy > 0) b.vy *= -BOUNCE;
            if (Math.abs(b.vy) < 60) b.vy = 0;
            b.vx *= 0.985;
          }
        });
        // drawing against drawing
        for (let i = 0; i < active.length; i++) {
          for (let j = i + 1; j < active.length; j++) {
            const p = active[i];
            const q = active[j];
            const dx = q.x - p.x;
            const dy = q.y - p.y;
            const min = p.r + q.r;
            const d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 === 0) continue;
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const push = (min - d) / (p.m + q.m);
            p.x -= nx * push * q.m;
            p.y -= ny * push * q.m;
            q.x += nx * push * p.m;
            q.y += ny * push * p.m;
            const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
            if (rv < 0) {
              const imp = (-(1 + BOUNCE) * rv) / (1 / p.m + 1 / q.m);
              p.vx -= (imp * nx) / p.m;
              p.vy -= (imp * ny) / p.m;
              q.vx += (imp * nx) / q.m;
              q.vy += (imp * ny) / q.m;
            }
          }
        }
      }
    };

    const settled = () => !grab && bodies.every((b) => !b.on || (Math.abs(b.vx) < 6 && Math.abs(b.vy) < 6 && true));

    const loop = (now) => {
      acc += Math.min(0.05, (now - last) / 1000);
      last = now;
      while (acc >= STEP) { step(STEP); acc -= STEP; }
      paint();
      const waiting = bodies.some((b) => !b.on);
      if (settled() && !waiting) { raf = 0; return; }
      raf = requestAnimationFrame(loop);
    };
    const wake = () => {
      if (raf || dead) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const build = (images) => {
      const unit = Math.min(1.1, Math.max(0.5, W / 1366));
      bodies = images.map((img, i) => {
        const w = ITEMS[i].w * unit;
        const h = (w * img.naturalHeight) / img.naturalWidth;
        const r = 0.4 * Math.sqrt(w * h) * 1.05;
        els[i].style.width = `${w}px`;
        els[i].style.height = `${h}px`;
        return { x: 0, y: -400, vx: 0, vy: 0, a: 0, av: 0, w, h, r, m: r * r, on: false };
      });
      paint();
    };

    const reset = () => {
      timers.forEach(clearTimeout);
      timers = [];
      started = false;
      bodies.forEach((b, i) => { b.on = false; b.y = -400; b.vx = 0; b.vy = 0; els[i].style.opacity = "0"; });
      paint();
    };

    const drop = () => {
      if (started) return;
      started = true;
      const order = bodies.map((_, i) => i).sort(() => Math.random() - 0.5);
      order.forEach((i, n) => {
        const go = () => {
          const b = bodies[i];
          b.on = true;
          b.x = W * (0.28 + 0.68 * Math.random());      // mostly over the open right side, away from the words
          b.y = -b.r - 10;
          b.vx = (Math.random() - 0.5) * 260;
          b.vy = 80 + Math.random() * 120;
          b.a = (Math.random() - 0.5) * 0.6;
          b.av = 0;                                        // no spinning: each drawing keeps the little tilt it was dropped with
          els[i].style.opacity = "1";
          wake();
        };
        if (reduce) go();
        else timers.push(setTimeout(go, n * DROP_GAP + Math.random() * 90));
      });
      if (reduce) {                                       // no motion: they are simply there, already piled up
        for (let k = 0; k < 900; k++) step(STEP);
        paint();
      }
    };

    // pick one up and throw it
    const local = (e) => {
      const r = box.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e) => {
      const i = els.indexOf(e.target.closest(".footer-drop-item"));
      if (i < 0 || !bodies[i]?.on) return;
      e.preventDefault();
      const p = local(e);
      grab = { body: bodies[i], tx: p.x, ty: p.y };
      els[i].setPointerCapture?.(e.pointerId);
      els[i].style.cursor = "grabbing";
      wake();
    };
    const onMove = (e) => {
      if (!grab) return;
      const p = local(e);
      grab.tx = p.x;
      grab.ty = p.y;
      wake();
    };
    const onUp = () => {
      if (!grab) return;
      const b = grab.body;
      const cap = (v) => Math.max(-1800, Math.min(1800, v));
      b.vx = cap(b.vx);
      b.vy = cap(b.vy);
      els[bodies.indexOf(b)].style.cursor = "";
      grab = null;
      wake();
    };
    box.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    const ro = new ResizeObserver(() => {
      W = box.clientWidth;
      H = box.clientHeight;
      bodies.forEach((b) => { if (b.on) { b.x = Math.min(Math.max(b.x, b.r), W - b.r); b.y = Math.min(b.y, H - b.r); } });
      wake();
    });
    ro.observe(box);

    // load every picture first so each body knows its shape, then wait for the footer to scroll into view
    let io;
    Promise.all(
      ITEMS.map((it) => new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(im);
        im.src = it.src;
      }))
    ).then((images) => {
      if (dead) return;
      build(images.map((im) => (im.naturalWidth ? im : { naturalWidth: 1, naturalHeight: 1 })));
      io = new IntersectionObserver(
        (entries) => {
          const e = entries[0];
          if (e.intersectionRatio >= 0.3) drop();
          else if (e.intersectionRatio === 0) reset();     // out of sight: put them back up top so the next visit drops them again
        },
        { threshold: [0, 0.3] }
      );
      io.observe(box);
    });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      io?.disconnect();
      ro.disconnect();
      box.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div ref={boxRef} className="footer-drop" aria-hidden="true">
      {ITEMS.map((it) => (
        <img key={it.src} src={it.src} alt="" className="footer-drop-item" draggable="false" />
      ))}
    </div>
  );
};

export default FooterDrop;
