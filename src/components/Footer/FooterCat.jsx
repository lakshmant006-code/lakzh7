import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/* The black cat from Figma (Group 23) lies on the top edge of the footer, its tail hanging down and swaying. Press it and
   it shivers, springs up as the startled cat (Group 31), drops back onto the edge and lies down again. */
export default function FooterCat() {
  const lyingRef = useRef(null);
  const startledRef = useRef(null);
  const running = useRef(null);

  useEffect(() => () => running.current?.kill(), []);

  const startle = () => {
    if (running.current) return;                         // one fright at a time
    const lying = lyingRef.current, startled = startledRef.current;
    const tl = gsap.timeline({ onComplete: () => { running.current = null; } });
    running.current = tl;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tl.set(lying, { autoAlpha: 0 }).set(startled, { autoAlpha: 1 })
        .set(startled, { autoAlpha: 0 }, 1.2).set(lying, { autoAlpha: 1 }, 1.2);
      return;
    }

    const jump = () => -startled.offsetHeight * 0.32;    // not too far: about a third of its own height
    // a little shiver
    tl.to(lying, { keyframes: { x: [0, -4, 4, -4, 3, -2, 0], rotation: [0, -2, 2, -2, 1.5, -1, 0] }, duration: 0.36, ease: "none" })
      .set(startled, { y: 0, x: 0, rotation: 0, scaleX: 0.9, scaleY: 0.9 })
      // melts into the startled cat as it springs up
      .addLabel("up")
      .to(lying, { autoAlpha: 0, duration: 0.14, ease: "none" }, "up")
      .to(startled, { autoAlpha: 1, duration: 0.14, ease: "none" }, "up")
      .to(startled, { y: jump, scaleX: 1, scaleY: 1, duration: 0.36, ease: "power2.out" }, "up")
      // shaking in the air
      .to(startled, { keyframes: { x: [0, -3, 3, -2, 2, -1, 0], rotation: [0, -2.5, 2.5, -2, 1.5, -1, 0] }, duration: 0.38, ease: "none" })
      // falls back down and lands with a small squash
      .to(startled, { y: 0, duration: 0.42, ease: "sine.in" })
      .to(startled, { scaleX: 1.06, scaleY: 0.9, duration: 0.1, ease: "sine.out" })
      // and straight away melts back into the cat from before
      .addLabel("back")
      .to(startled, { scaleX: 1, scaleY: 0.96, autoAlpha: 0, duration: 0.24, ease: "sine.inOut" }, "back")
      .fromTo(lying, { autoAlpha: 0, y: -5 }, { autoAlpha: 1, y: 0, duration: 0.28, ease: "sine.out", immediateRender: false }, "back");   // immediateRender off, or the cat vanishes during the shiver
  };

  return (
    <button type="button" className="footer-cat" aria-label="Startle the cat" onClick={startle}>
      <span className="footer-cat-lying" ref={lyingRef}>
        <img className="footer-cat-tail" src="/footer/book-cat-tail.svg" alt="" draggable="false" />
        <img src="/footer/book-cat-body.svg" alt="" draggable="false" />
      </span>
      <img className="footer-cat-startled" ref={startledRef} src="/footer/book-cat-startled.svg" alt="" draggable="false" />
    </button>
  );
}
