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

/* Hover it and the letters spin like the reels of an arcade machine: every letter turns into a rolling column of icons on the
   same beat, then the reels stop one after another from left to right, each landing back on its letter with a little bounce. */
const TICK_MS = 75;        // the beat: the reels advance one icon per tick
const SPIN_TICKS = 6;      // every reel spins at least this long
const STAGGER_TICKS = 1;   // the next reel to the right stops this many ticks later
const GlitchText = ({ text }) => {
  const [tick, setTick] = useState(-1);          // -1 = at rest
  const timer = useRef(0);
  useEffect(() => () => clearInterval(timer.current), []);
  const letterIdx = [];                          // character index -> its reel number (spaces have none)
  [...text].forEach((c, i) => { letterIdx[i] = c === " " ? -1 : letterIdx.filter((x) => x >= 0).length; });
  const reels = letterIdx.filter((x) => x >= 0).length;
  const lastStop = SPIN_TICKS + (reels - 1) * STAGGER_TICKS;
  const spin = () => {
    if (timer.current) return;
    let t = 0;
    setTick(0);
    timer.current = setInterval(() => {
      t += 1;
      if (t > lastStop + 4) { clearInterval(timer.current); timer.current = 0; setTick(-1); return; }   // let the last bounce finish
      setTick(t);
    }, TICK_MS);
  };
  let at = 0;
  const words = text.split(" ").map((w) => { const o = { text: w, start: at }; at += w.length + 1; return o; });
  return (
    <span className="about-sandbox-glitch" onMouseEnter={spin} aria-label={text}>
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          {wi > 0 && " "}
          <span className="about-sandbox-glitch-word">
            {[...w.text].map((c, k) => {
              const i = w.start + k;
              const r = letterIdx[i];
              const stopAt = SPIN_TICKS + r * STAGGER_TICKS;
              const spinning = tick >= 0 && tick < stopAt;
              const landed = tick >= stopAt;
              return (
                <span key={i} className="about-sandbox-glitch-ch" aria-hidden="true">
                  <span className={`about-sandbox-glitch-letter${landed ? " is-landed" : ""}`} style={spinning ? { opacity: 0 } : undefined}>{c}</span>
                  {spinning && <img key={tick} className="about-sandbox-glitch-reel" src={GLITCH_ICONS[(r * 3 + tick) % GLITCH_ICONS.length]} alt="" draggable="false" />}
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
