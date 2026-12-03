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

/* Hover a letter and just that letter slides out of the way while a little icon eases in, then it settles back into the font.
   Sweep the pointer across the words and the icons follow it. */
const GlitchText = ({ text }) => {
  const [icons, setIcons] = useState({});     // letter index -> { src, dir, off } for letters that have been touched
  const timers = useRef({});
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);
  const touch = (i) => {
    if (timers.current[i]) return;                           // already showing its icon
    const src = GLITCH_ICONS[Math.floor(Math.random() * GLITCH_ICONS.length)];
    const dir = Math.random() < 0.5 ? -1 : 1;
    setIcons((m) => ({ ...m, [i]: { src, dir } }));
    timers.current[i] = setTimeout(() => {
      setIcons((m) => ({ ...m, [i]: { ...m[i], off: true } }));   // fades out but keeps its picture
      timers.current[i] = setTimeout(() => { delete timers.current[i]; }, 380);
    }, 520);
  };
  let at = 0;
  const words = text.split(" ").map((w) => { const o = { text: w, start: at }; at += w.length + 1; return o; });
  return (
    <span className="about-sandbox-glitch" aria-label={text}>
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          {wi > 0 && " "}
          <span className="about-sandbox-glitch-word">
            {[...w.text].map((c, k) => {
              const i = w.start + k;
              const ic = icons[i];
              const on = ic && !ic.off ? ic : null;
              return (
                <span key={i} className="about-sandbox-glitch-ch" aria-hidden="true" onMouseEnter={() => touch(i)}>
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

      {/* About me — right before the coffee cup */}
      <section className="about-sandbox-me-section" aria-labelledby="about-me-heading">
        <div className="about-sandbox-how-text">
          <h2 id="about-me-heading" className="about-sandbox-how-title about-sandbox-me-title">
            <em>About</em> me
          </h2>
          <p className="about-sandbox-me-text">
            I’ve been designing for as long as I can remember. When I was young, my dad gave me a collection of car logos, hoping I’d get into cars. Instead, I got into the logos. I haven’t really looked back since.
          </p>
          <p className="about-sandbox-me-text">
            Graphic design has always been a huge part of my life, but my curiosity has taken me in all kinds of directions: industrial design, architecture, art, videography, and, along the way, product design.
          </p>
          <p className="about-sandbox-me-text">
            I keep coming back to the same feeling: no single discipline quite describes what I do. Designer feels like the word that leaves enough room for all of it.
          </p>
          <p className="about-sandbox-me-text">
            I don’t know what the future of these disciplines looks like. But I know, with all my heart, that I’ll always be making things and pushing the bar.
          </p>
        </div>
      </section>

      <CoffeeDraw />

      <Footer />
    </main>
  );
};

export default About;
