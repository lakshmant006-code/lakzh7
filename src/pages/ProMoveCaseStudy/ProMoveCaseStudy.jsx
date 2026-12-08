import React from "react";
import useScrollReset from "../../hooks/useScrollReset";
import {
  CsPage,
  CsBreadcrumb,
  CsHero,
  CsIntro,
  CsSection,
  CsCallout,
  CsPanel,
  CsGrid3,
  CsSide,
  CsStats,
  CsImg,
  CsVideo,
  CsSeeNext,
} from "../../components/CsKit/CsKit";
import "./ProMoveCaseStudy.css";

const BASE = "/work/pro-move";

const FEATURES = [
  {
    video: `${BASE}/how.mp4`,
    title: "How it works",
    lead: "You perform. ",
    highlight: "Your character copies you.",
    caption:
      "Body and face are tracked on the device. Nothing goes to the cloud.",
  },
  {
    video: `${BASE}/capture.mp4`,
    title: "Capture",
    lead: "Two ways to capture: ",
    highlight: "one pose, or a whole move.",
    caption:
      "Keep one pose, or record a ten-second move.",
  },
  {
    video: `${BASE}/limb.mp4`,
    title: "Refine",
    lead: "Tap a limb ",
    highlight: "to turn or stretch it.",
    caption:
      "A local AI repaints only the joints that tear.",
  },
  {
    video: `${BASE}/export.mp4`,
    title: "Take it back",
    lead: "Take it back to Procreate, ",
    highlight: "or anywhere else.",
    caption:
      "Export PSD layers for Animation Assist, or SVG, video and sprites.",
  },
];

const ProMoveCaseStudy = () => {
  useScrollReset();

  return (
    <CsPage project="pro-move" accent="#2F6BDE" tint="#EFE8DF">
      <CsBreadcrumb current="pro-move" />
      <CsHero>
        <img src={`${BASE}/hero.jpg`} alt="pro-move: what if your drawing could move the moment you do?" />
      </CsHero>

      <CsIntro
        title="pro-move by Procreate: A Motion Capture Concept"
        lead="Perform in front of the camera and the character you drew copies your body and face."
        meta={[
          { label: "Team", value: ["Lakshman: Design Engineer", "Kalyan: UX Designer"] },
          { label: "Competition", value: "SVSD Design Competition" },
          { label: "Timeline", value: "Oct 2026" },
        ]}
      />

      <CsSection id="promove-context" label="Context" title="A second of animation is 24 drawings">
        <CsPanel title="The problem, in one slide" wide>
          <CsVideo src={`${BASE}/problem.mp4`} label="Twenty-four drawings fill in one at a time to make one second of animation" />
        </CsPanel>
        <CsCallout>
          What if your drawing could <span className="cs-accent">move the moment you do?</span>
        </CsCallout>
        <CsStats
          items={[
            { value: "24", label: "drawings per second" },
            { value: "33", label: "body joints tracked" },
            { value: "0", label: "drawings sent to the cloud" },
          ]}
        />
      </CsSection>

      <CsSection id="solution-section" label="Final product" title="Perform, capture, refine, export">
        {FEATURES.map((f) => (
          <CsSide
            key={f.title}
            panelTitle={f.title}
            media={<CsVideo src={f.video} label={f.title} />}
            title={<>{f.lead}<span className="cs-accent">{f.highlight}</span></>}
          >
            {f.caption}
          </CsSide>
        ))}
      </CsSection>

      <CsSection id="promove-character" label="The character" title="The red beanie">
        <CsPanel wide>
          <CsImg src={`${BASE}/red-beanie.jpg`} alt="The red beanie character, as drawn, standing with open arms in the playground scene" />
        </CsPanel>
        <CsGrid3
          items={[
            { media: <CsImg src={`${BASE}/poses/squat.jpg`} alt="The red beanie character in a deep squat" />, caption: "Deep squat" },
            { media: <CsImg src={`${BASE}/poses/armsup.jpg`} alt="The red beanie character with both arms raised" />, caption: "Arms up" },
            { media: <CsImg src={`${BASE}/poses/cross.jpg`} alt="The red beanie character with elbows crossed" />, caption: "Elbows crossed" },
          ]}
        />
      </CsSection>

      <CsSection id="promove-motion" label="Motion" title="Four feels, one arm lift">
        <CsPanel title="Snappy, Smooth, Cinematic and Bouncy" wide>
          <CsVideo src={`${BASE}/feels.mp4`} label="The red beanie character raising and lowering both arms four times at once, once for each motion feel" />
        </CsPanel>
        <CsCallout>
          Smoothness became <span className="cs-accent">a design material</span>, not a slider.
        </CsCallout>
      </CsSection>

      <CsSection id="promove-feedback" label="Feedback" title="Reviewed with a Google product designer">
        <CsPanel wide>
          <CsVideo src={`${BASE}/feedback-naheel.mp4`} label="A video call with Naheel, a product designer at Google, reviewing the pro-move prototype on an iPad" />
        </CsPanel>
      </CsSection>

      <CsSection id="promove-takeaways" label="Reflections" title="Measure first, then make it move.">
        <CsCallout>
          A drawing is not a 3D model: every bend has a cost, so we <span className="cs-accent">tested the same poses</span> again and again.
        </CsCallout>
      </CsSection>

      <CsSeeNext id="promove-see-next" current="promove" />
    </CsPage>
  );
};

export default ProMoveCaseStudy;
