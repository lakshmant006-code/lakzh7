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
  CsSide,
  CsImg,
  CsVideo,
  CsStats,
  CsSeeNext,
} from "../../components/CsKit/CsKit";
import "./QuizAICaseStudy.css";

// the product, one clip per idea, each with a single line
const FEATURES = [
  { video: "/work/quizai/reef-generate.mp4", panel: "Generate", lead: "Wire a PDF to a template, ", highlight: "the notes appear beside it.", text: "Almost no setup before studying." },
  { video: "/work/quizai/reef-organize.mp4", panel: "Organize", lead: "The whole course ", highlight: "on one board.", text: "Zoom out, drag cards into rows, tidy a subject at a time." },
  { video: "/work/quizai/reef-lectures.mp4", panel: "Roadmap", lead: "Say what you want to learn, ", highlight: "get a roadmap of free lectures.", text: "Each step links to a lecture you can study beside your notes." },
  { video: "/work/quizai/reef-buddy.mp4", panel: "Study buddy", lead: "A small companion ", highlight: "keeps you going.", text: "Tap the golden retriever for a cheer or a break." },
];

const QuizAICaseStudy = () => {
  useScrollReset();

  return (
    <CsPage project="quizai" accent="#B0506A" tint="#F7E9EC">
      <CsBreadcrumb current="Reef" />
      <CsHero>
        <picture>
          <source
            type="image/webp"
            srcSet="/work/quizai/hero-before-640.webp 640w, /work/quizai/hero-before-1024.webp 1024w, /work/quizai/hero-before-1600.webp 1600w"
            sizes="(min-width: 1104px) 1040px, 100vw"
          />
          <img src="/work/quizai/hero-before-1024.jpg" alt="Reef landing page mockup on a laptop screen" loading="eager" decoding="async" />
        </picture>
      </CsHero>

      <CsIntro
        title="Reef: AI Powered Notetaking Application"
        lead="Drop in your notes, get summaries and quizzes back, and actually study."
        meta={[
          { label: "Role", value: ["Product Designer", "Developer"] },
          { label: "Timeline", value: "Sep to Nov 2024" },
          { label: "Live", value: "quizai.help" },
        ]}
      />

      <CsSection id="solution-section" label="Final product" title="What Reef does">
        {FEATURES.map((f) => (
          <CsSide
            key={f.panel}
            panelTitle={f.panel}
            media={<CsVideo src={f.video} label={f.panel} />}
            title={<>{f.lead}<span className="cs-accent">{f.highlight}</span></>}
          >
            {f.text}
          </CsSide>
        ))}
      </CsSection>

      <CsSection id="quizai-screens" label="Screens" title="Landing, dashboard and study assistant">
        <CsPanel wide>
          <CsImg src="/work/quizai/hero-new.webp" alt="Reef landing page, dashboard, and AI study assistant screens" />
        </CsPanel>
      </CsSection>

      <CsSection id="quizai-traction" label="Traction" title="The last 90 days">
        <CsStats
          items={[
            { value: "162", label: "Active users" },
            { value: "158", label: "New users" },
            { value: "3.7k", label: "Interactions" },
          ]}
        />
      </CsSection>

      <CsSection id="quizai-reflection" label="Reflections" title="My first role as the only designer.">
        <CsCallout>
          Make studying <span className="cs-accent">the easy part</span>, and people come back to it.
        </CsCallout>
      </CsSection>

      <CsSeeNext id="quizai-see-next" current="reef" />
    </CsPage>
  );
};

export default QuizAICaseStudy;
