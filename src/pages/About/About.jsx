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

/* Hover it and the letters flicker into little icons, as if the text is glitching, then settle back into the font. Each letter
   slides up or down out of the way while its icon eases in, and the changes are slow enough to read as smooth, not twitchy. */
const GlitchText = ({ text }) => {
  const [icons, setIcons] = useState({});     // letter index -> { src, dir } while it is swapped
  const timers = useRef([]);
  const running = useRef(false);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const glitch = () => {
    if (running.current) return;
    running.current = true;
    const letters = [...text].map((c, i) => (c === " " ? -1 : i)).filter((i) => i >= 0);
    let last = 0;
    letters.forEach((i) => {
      let t = Math.random() * 380;
      const rounds = 1 + Math.floor(Math.random() * 2);       // one or two icon flashes per letter
      for (let f = 0; f < rounds; f += 1) {
        const src = GLITCH_ICONS[Math.floor(Math.random() * GLITCH_ICONS.length)];
        const dir = Math.random() < 0.5 ? -1 : 1;
        timers.current.push(setTimeout(() => setIcons((m) => ({ ...m, [i]: { src, dir } })), t));
        t += 220 + Math.random() * 140;                        // the icon stays a moment
        timers.current.push(setTimeout(() => setIcons((m) => ({ ...m, [i]: { ...m[i], off: true } })), t));   // fades out but keeps its picture
        t += 160 + Math.random() * 120;                        // the letter is back for a moment
      }
      last = Math.max(last, t);
    });
    timers.current.push(setTimeout(() => { running.current = false; }, last + 350));
  };
  let at = 0;
  const words = text.split(" ").map((w) => { const o = { text: w, start: at }; at += w.length + 1; return o; });
  return (
    <span className="about-sandbox-glitch" onMouseEnter={glitch} aria-label={text}>
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          {wi > 0 && " "}
          <span className="about-sandbox-glitch-word">
            {[...w.text].map((c, k) => {
              const i = w.start + k;
              const ic = icons[i];
              const on = ic && !ic.off ? ic : null;
              return (
                <span key={i} className="about-sandbox-glitch-ch" aria-hidden="true">
                  <span className="about-sandbox-glitch-letter" style={on ? { opacity: 0, transform: `translateY(${on.dir * 0.55}em)` } : undefined}>{c}</span>
                  <img
                    className={`about-sandbox-glitch-icon${on ? " is-on" : ""}`}
                    src={ic ? ic.src : GLITCH_ICONS[0]}
                    alt=""
                    draggable="false"
                    style={ic ? { "--dir": ic.dir } : undefined}
                  />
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
