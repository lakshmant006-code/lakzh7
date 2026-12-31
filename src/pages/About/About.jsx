import React, { useEffect, useRef, useState } from "react";
import Footer from "../../components/Footer/Footer";
import AboutHero from "../../components/AboutHero/AboutHero";
import ExperienceTimeline from "../../components/ExperienceTimeline/ExperienceTimeline";
import WorkFolders from "../../components/WorkFolders/WorkFolders";
import useScrollReset from "../../hooks/useScrollReset";
import useRiseUpOnScroll from "../../hooks/useRiseUpOnScroll";
import useDockOnScroll from "./useDockOnScroll";
import "./About.css";
import { playSound } from "../../utils/uiSounds";

const HI_BEFORE = "Hi, I'm ";
const HI_MID = ", a product designer. Interested in";
const HI_GLITCH = "interaction design";
const HI_END = " and experimenting with details. I use AI tools like Cursor and Claude to ship.";
const GLITCH_ICONS = ["star", "sun", "moon", "atom", "cloud", "rainbow", "speech", "vinyl", "turtle", "heart"].map((n) => `/about/orbit/${n}.webp`);

/* Hover a letter and just that letter slides out of the way while a little icon eases in, then it settles back into the font.
   Sweep the pointer across the words and the icons follow it. */
const GlitchText = ({ text }) => {
  const [icons, setIcons] = useState({});     // letter index -> { src, dir, off } for letters that have been touched
  const timers = useRef({});
  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);
  const touch = (i) => {
    if (timers.current[i]) return;                           // already showing its icon
    playSound("bubble");                                     // each letter pops with a little bubble sound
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
  const sideRef = useRef(null);
  useDockOnScroll(sideRef);

  return (
    <main className="about-sandbox">
      {/* wide screens: he moves to the top left as you scroll and the work fills the right (useDockOnScroll) */}
      <div className="about-stage">
      <section ref={sideRef} className="about-sandbox-polaroid">
        <div className="about-sandbox-hi-wrap">
          <AboutHero />
          <p className="about-sandbox-hi-caption">
            <span className="about-sandbox-hi-line">
              {HI_BEFORE}
              <span className="about-sandbox-hi-name" tabIndex={0}>
                Lakshman
                <img className="about-sandbox-hi-thumb" src="/about/lakshman.jpg" alt="" draggable="false" />
              </span>
              {HI_MID}
            </span>
            {" "}
            <span className="about-sandbox-hi-rest">
              <GlitchText text={HI_GLITCH} />
              {HI_END}
            </span>
          </p>
        </div>
        <p className="about-dock-bio" aria-hidden="true">{HI_BEFORE}Lakshman{HI_MID} {HI_GLITCH}{HI_END}</p>
      </section>

      <WorkFolders />
      </div>

      {/* the resume peeks in from the right edge of the page, gives one shake, and opens when clicked */}
      <button
        type="button"
        className="about-resume-tab"
        aria-label="Open the resume"
        onClick={() => window.dispatchEvent(new CustomEvent("resume:open"))}
      >
        <img src="/footer/icons/resume.webp" alt="" draggable="false" />
      </button>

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
            I use AI tools like Cursor and Claude to ship.
          </p>
          <p className="about-sandbox-me-text about-me-sit">
            {/* the black cat sits right on top of this paragraph */}
            <span className="about-me-cat" aria-hidden="true">
              <img className="about-me-cat-tail" src="/about/about-cat-tail.svg" alt="" draggable="false" />
              <img src="/about/about-cat-body.svg" alt="" draggable="false" />
              <img className="about-me-cat-eyes" src="/about/about-cat-eyes.svg" alt="" draggable="false" />
            </span>
            I’ve been drawn to design for as long as I can remember. Even as a kid, I’d sketch, study the shapes of everyday things, and wonder how a few lines could give something so much personality. That curiosity eventually led me to architecture, where I learned to think about space, form, and the way people experience the things we make.
          </p>
          <p className="about-sandbox-me-text">
            From architecture, I found my way into digital design, where I could bring ideas to life through screens, motion, and interaction. I still love sketching, exploring different creative disciplines, and noticing the small details that make an experience feel thoughtful and alive. I don’t think one title captures everything I want to make… I’m a designer who likes to follow an idea wherever it leads, and I know I’ll always be making things and pushing myself to make them better.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default About;
