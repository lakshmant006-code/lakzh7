import React, { useEffect, useRef, useState } from "react";
import Footer from "../../components/Footer/Footer";
import AboutHero from "../../components/AboutHero/AboutHero";
import ExperienceTimeline from "../../components/ExperienceTimeline/ExperienceTimeline";
import CoffeeDraw from "../../components/CoffeeDraw/CoffeeDraw";
import WorkFolders from "../../components/WorkFolders/WorkFolders";
import useScrollReset from "../../hooks/useScrollReset";
import useRiseUpOnScroll from "../../hooks/useRiseUpOnScroll";
import "./About.css";

const HI_BEFORE = "Hi, I'm ";
const HI_MID = ", a product designer. Interested in ";
const HI_GLITCH = "interaction design";
const HI_END = " and experimenting with details.";
const GLITCH_ICONS = ["star", "sun", "moon", "atom", "cloud", "rainbow", "speech", "vinyl", "turtle", "heart"].map((n) => `/about/orbit/${n}.webp`);

/* hover it and the letters flicker into little icons, as if the text is glitching, then settle back into the font */
const GlitchText = ({ text }) => {
  const [icons, setIcons] = useState({});     // letter index -> icon src while it is swapped
  const timers = useRef([]);
  const running = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const glitch = () => {
    if (running.current) return;
    running.current = true;
    const letters = [...text].map((c, i) => (c === " " ? -1 : i)).filter((i) => i >= 0);
    let last = 0;
    letters.forEach((i) => {
      const flips = 3 + Math.floor(Math.random() * 3);
      let t = Math.random() * 280;
      for (let f = 0; f < flips; f += 1) {
        const showIcon = f % 2 === 0;
        const src = GLITCH_ICONS[Math.floor(Math.random() * GLITCH_ICONS.length)];
        const dir = Math.random() < 0.5 ? -1 : 1;   // the letter slides up or down out of the way
        timers.current.push(setTimeout(() => setIcons((m) => { const n = { ...m }; if (showIcon) n[i] = { src, dir }; else delete n[i]; return n; }), t));
        t += 60 + Math.random() * 60;
      }
      timers.current.push(setTimeout(() => setIcons((m) => { const n = { ...m }; delete n[i]; return n; }), t));   // always ends back on the letter
      last = Math.max(last, t);
    });
    timers.current.push(setTimeout(() => { running.current = false; }, last + 30));
  };
  let at = 0;
  const words = text.split(" ").map((t) => { const w = { text: t, start: at }; at += t.length + 1; return w; });
  return (
    <span className="about-sandbox-glitch" onMouseEnter={glitch} aria-label={text}>
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          {wi > 0 && " "}
          <span className="about-sandbox-glitch-word">
            {[...w.text].map((c, k) => {
              const i = w.start + k;
              return (
                <span key={i} className="about-sandbox-glitch-ch" aria-hidden="true">
                  <span className="about-sandbox-glitch-letter" style={icons[i] ? { opacity: 0, transform: `translateY(${icons[i].dir * 0.7}em)` } : undefined}>{c}</span>
                  {icons[i] && <img src={icons[i].src} alt="" draggable="false" />}
                </span>
              );
            })}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
};

const About = () => {
  useScrollReset();
  const whereTitleRef = useRef(null);
  useRiseUpOnScroll(whereTitleRef);

  return (
    <main className="about-sandbox">
      <section className="about-sandbox-polaroid">
        <div className="about-sandbox-hi-wrap">
          <AboutHero />
          <p className="about-sandbox-hi-caption">
            {HI_BEFORE}
            <span className="about-sandbox-hi-name" tabIndex={0}>
              Lakshman
              <img className="about-sandbox-hi-thumb" src="/about/lakshman.jpg" alt="" draggable="false" />
            </span>
            {HI_MID}
            <GlitchText text={HI_GLITCH} />
            {HI_END}
          </p>
        </div>
      </section>

      <WorkFolders />

      {/* Where I've been — experience timeline */}
      <section className="about-sandbox-where-section">
        <div className="about-sandbox-where-inner">
          <div className="about-sandbox-how-text">
            <h2
              ref={whereTitleRef}
              className="about-sandbox-how-title about-sandbox-where-title"
            >
              <em>Where</em> I've been
            </h2>
          </div>
          <ExperienceTimeline revealEarlier />
        </div>
      </section>

      <CoffeeDraw />

      <Footer />
    </main>
  );
};

export default About;
