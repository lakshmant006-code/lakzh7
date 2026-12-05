import { useEffect, useRef, useState } from "react";

/* The black cat. When the Work card scrolls into view it walks in from the bottom left of the window, jumps up onto the top edge of
   the card and settles down to chill there. The cat is three sprite sheets rendered from the Blender rig (walk, jump, chill). */

const SHEET = { w: 352, h: 236, ground: 225.2, cols: 10 };
const CLIPS = { walk: { n: 20, src: "/cat/cat-walk.webp" }, jump: { n: 28, src: "/cat/cat-jump.webp" }, chill: { n: 40, src: "/cat/cat-chill.webp" } };
const SCALE = 0.43;
const W = SHEET.w * SCALE, H = SHEET.h * SCALE, FEET = SHEET.ground * SCALE;   // sprite size on screen, and how far down from its top the paws touch
const WALK_FPS = 30, WALK_SPEED = 104;   // px a second, matched to the stride so the paws do not slide
const JUMP_MS = 1500, ARC = 150;

const frameStyle = (clip, i) => {
  const c = CLIPS[clip], col = i % SHEET.cols, row = Math.floor(i / SHEET.cols), rows = Math.ceil(c.n / SHEET.cols);
  return { backgroundImage: `url(${c.src})`, backgroundSize: `${SHEET.cols * W}px ${rows * H}px`, backgroundPosition: `${-col * W}px ${-row * H}px` };
};
const paint = (el, clip, i) => { if (el) Object.assign(el.style, frameStyle(clip, i)); };
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** `panel` is the card the cat perches on; the cat sits on its top edge near the right. */
const CatPerch = ({ panelRef, onArrive }) => {
  const flyRef = useRef(null);
  const restRef = useRef(null);
  const [perched, setPerched] = useState(false);
  const arrived = useRef(false);

  const sitsAtOnce = () => window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 760px)").matches;

  useEffect(() => {
    if (sitsAtOnce()) { setPerched(true); onArrive?.(); return undefined; }
    const panel = panelRef.current;
    if (!panel) return undefined;
    let raf = 0, started = false;
    const perchPoint = () => {   // where the paws must land, in window coordinates, and it follows the card as the page scrolls
      const r = panel.getBoundingClientRect();
      return { x: r.right - W - r.width * 0.05, y: r.top + 4 };
    };
    const go = () => {
      started = true;
      const fly = flyRef.current;
      const vw = window.innerWidth, vh = window.innerHeight;
      const startX = -W * 0.55, floorY = vh - 18;                    // paws on the bottom of the window
      const walkTo = Math.max(vw * 0.2, startX + 260);
      const walkMs = ((walkTo - startX) / WALK_SPEED) * 1000;
      fly.style.display = "block";
      const t0 = performance.now();
      let jumpFrom = null;
      const tick = (now) => {
        const t = now - t0;
        if (t < walkMs) {
          const x = startX + (WALK_SPEED * t) / 1000;
          paint(fly, "walk", Math.floor((t / 1000) * WALK_FPS) % CLIPS.walk.n);
          fly.style.transform = `translate(${x}px, ${floorY - FEET}px)`;
        } else {
          if (!jumpFrom) jumpFrom = { x: walkTo };
          const u = Math.min(1, (t - walkMs) / JUMP_MS);
          const p = perchPoint();
          const x = jumpFrom.x + (p.x - jumpFrom.x) * ease(u);
          const feet = floorY + (p.y - floorY) * ease(u) - ARC * Math.sin(Math.PI * u);
          paint(fly, "jump", Math.min(CLIPS.jump.n - 1, Math.floor(u * CLIPS.jump.n)));
          fly.style.transform = `translate(${x}px, ${feet - FEET}px)`;
          if (u >= 1) { fly.style.display = "none"; setPerched(true); onArrive?.(); return; }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) go(); }, { threshold: 0.35 });
    io.observe(panel);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  // once up there the cat just chills: a slow loop of sitting, tail swaying, looking about
  useEffect(() => {
    if (!perched) return undefined;
    paint(restRef.current, "chill", 0);
    if (sitsAtOnce()) return undefined;
    let i = 0;
    const id = setInterval(() => { i = (i + 1) % CLIPS.chill.n; paint(restRef.current, "chill", i); }, 1000 / 14);
    return () => clearInterval(id);
  }, [perched]);

  return (
    <>
      <div ref={flyRef} className="wf-fly" aria-hidden="true" style={{ width: W, height: H, display: "none" }} />
      {perched && <div ref={restRef} className="wf-perched" aria-hidden="true" style={{ width: W, height: H, top: -(FEET - 4) }} />}
    </>
  );
};

export default CatPerch;
