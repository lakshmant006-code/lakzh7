import { useEffect } from "react";
import { gsap } from "gsap";

/* Wide screens: once the opening has played, scrolling carries the portrait from the middle of the page to the top left,
   where it stays (small, with his icons still circling) while the work scrolls by on the right. Everything is tied to the
   scroll position, so scrolling back up brings him back to the middle. */
export const DOCK_QUERY = "(min-width: 1000px) and (min-height: 560px)";
const DISTANCE = 0.6;              // share of the window height you scroll for the whole move
const LEFT = 28, TOP = 92;         // where he ends up
const ease = (t) => t * t * (3 - 2 * t);

export default function useDockOnScroll(sideRef) {
  useEffect(() => {
    const side = sideRef.current;
    const hero = side?.querySelector(".about-hero");
    const face = side?.querySelector(".portrait-eyes");
    const caption = side?.querySelector(".about-sandbox-hi-caption");
    const bio = side?.querySelector(".about-dock-bio");
    if (!hero || !face || !caption || !bio) return undefined;
    const mq = window.matchMedia(DOCK_QUERY);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let g = null, cur = 0, shown = -1;

    const clear = () => { hero.style.transform = caption.style.opacity = caption.style.transform = bio.style.opacity = bio.style.transform = caption.style.visibility = bio.style.visibility = ""; shown = -1; };
    const measure = () => {
      clear();
      if (!mq.matches) { g = null; return; }
      // layout boxes, untouched by any transform
      const w = face.clientWidth || face.getBoundingClientRect().width, h = (w * 1608) / 978;
      const s = side.getBoundingClientRect(), b = hero.getBoundingClientRect();
      const x = (hero.offsetWidth - w) / 2, height = Math.min(300, window.innerHeight * 0.34);
      g = { ox: b.left - s.left, oy: b.top - s.top, x, scale: height / h };
      bio.style.top = `${TOP + height + 22}px`;
    };
    const apply = (p) => {
      if (p === shown) return; shown = p;
      const e = ease(p), k = 1 + (g.scale - 1) * e;
      // the face's top left corner travels in a straight line from where it is to (LEFT, TOP)
      const fx = g.ox + g.x + (LEFT - g.ox - g.x) * e, fy = g.oy + (TOP - g.oy) * e;
      hero.style.transform = p ? `translate(${fx - g.ox - g.x * k}px, ${fy - g.oy}px) scale(${k})` : "";
      const out = Math.min(1, p / 0.35), into = Math.max(0, (p - 0.65) / 0.35);
      caption.style.opacity = 1 - out; caption.style.visibility = out === 1 ? "hidden" : "";
      caption.style.transform = `translateY(${-20 * out}px)`;
      bio.style.opacity = into; bio.style.visibility = into ? "visible" : "hidden";
      bio.style.transform = `translateY(${14 * (1 - into)}px)`;
    };
    const tick = (_, ms) => {
      if (!g) return;
      // stays in the middle until the opening is over, then eases to wherever the scroll says
      let to = hero.dataset.ready === "1" ? Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * DISTANCE))) : 0;
      if (reduce) { cur = to > 0.5 ? 1 : 0; } else { cur += (to - cur) * (1 - Math.exp(-Math.min(ms || 16, 100) / 75)); if (Math.abs(to - cur) < 0.0005) cur = to; }
      apply(cur);
    };

    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    gsap.ticker.add(tick);
    return () => { gsap.ticker.remove(tick); window.removeEventListener("resize", measure); clear(); };
  }, [sideRef]);
}
