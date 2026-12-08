import React from "react";
import useScrollReset from "../../hooks/useScrollReset";
import {
  CsPage,
  CsBreadcrumb,
  CsHero,
  CsIntro,
  CsSection,
  CsCallout,
  CsGrid3,
  CsSide,
  CsImg,
  CsVideo,
  CsStats,
  CsSeeNext,
} from "../../components/CsKit/CsKit";

const SHOTS = "/work/keep/screens";

// the product, one clip per idea, each with a single line
const FEATURES = [
  {
    video: "/work/keep/sol-ask.mp4",
    label: "Asking Keep where the user had coffee and opening the matching memories",
    panel: "Ask",
    lead: "Ask in plain words, ",
    highlight: "get the original memory back.",
    text: "Answers are the real photo, note or voice memo, never a summary.",
  },
  {
    video: "/work/keep/sol-relive.mp4",
    label: "Re-live on a phone: a 3D avatar standing on a real street and changing pose",
    panel: "Re-live",
    lead: "Stand where a photo was taken ",
    highlight: "and see who was there.",
    text: "A 3D avatar appears in the same spot and pose.",
  },
  {
    video: "/work/keep/sol-calendar.mp4",
    label: "Scrolling the calendar, opening a day with a voice note, and browsing the Insights page",
    panel: "Calendar",
    lead: "Everything lands on ",
    highlight: "the day it happened.",
    text: "One calendar for photos, voice, notes and places, with insights on top.",
  },
];

const KeepCaseStudy = () => {
  useScrollReset();

  return (
    <CsPage project="keep" accent="#0866FF" tint="#E7F0FF">
      <CsBreadcrumb current="Keep" />
      <CsHero>
        <CsVideo src="/work/keep/keep-thumb.mp4" label="Keep and Meta AI, the title animation" />
      </CsHero>

      <CsIntro
        title="Keep: A Memory Calendar That Answers Back"
        lead="A concept for Meta AI: ask your memories, get the original back, all on your own device."
        meta={[
          { label: "Role", value: ["Product Designer", "Developer"] },
          { label: "Type", value: "Concept for Meta AI" },
          { label: "Status", value: "Shipped, live" },
        ]}
      />

      <div className="cs-col cs-try">
        <a className="cs-try-btn" href="https://keep-y7i1.onrender.com/" target="_blank" rel="noopener noreferrer">
          Try Keep <span aria-hidden="true">↗</span>
        </a>
        <p className="cs-try-note">Best on a phone.</p>
      </div>

      <CsSection id="solution-section" label="How it works" title="Three ideas">
        {FEATURES.map((f) => (
          <CsSide
            key={f.panel}
            panelTitle={f.panel}
            media={<CsVideo src={f.video} label={f.label} />}
            title={<>{f.lead}<span className="cs-accent">{f.highlight}</span></>}
          >
            {f.text}
          </CsSide>
        ))}
      </CsSection>

      <CsSection id="keep-screens" label="Final product" title="On the phone">
        <CsGrid3
          items={[
            { media: <CsImg src={`${SHOTS}/calendar.webp`} alt="Keep calendar with a thumbnail on every day that has a memory" />, caption: "A day per circle" },
            { media: <CsImg src={`${SHOTS}/ask.webp`} alt="Searching coffee in Keep and getting the original memories back" />, caption: "Ask in plain words" },
            { media: <CsImg src={`${SHOTS}/insights.webp`} alt="Keep Insights page with streaks and activity charts" />, caption: "See what you keep" },
          ]}
        />
      </CsSection>

      <CsSection id="keep-traction" label="Traction" title="The first week live">
        <CsStats
          items={[
            { value: "20", label: "Active users" },
            { value: "86", label: "Page views" },
            { value: "443", label: "Interactions" },
          ]}
        />
      </CsSection>

      <CsSection id="keep-reflection" label="Reflections" title="Answer, but never replace.">
        <CsCallout>
          The hard part of an AI memory product is <span className="cs-accent">restraint</span>: keep the original in front.
        </CsCallout>
      </CsSection>

      <CsSeeNext id="keep-see-next" current="keep" />
    </CsPage>
  );
};

export default KeepCaseStudy;
