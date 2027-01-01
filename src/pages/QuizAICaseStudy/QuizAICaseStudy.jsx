import React from "react";
import useScrollReset from "../../hooks/useScrollReset";
import {
  CsPage,
  CsBreadcrumb,
  CsHero,
  CsIntro,
  CsSection,
  CsCallout,
  CsText,
  CsChapter,
  CsNote,
  CsSeeNext,
  CsStats,
} from "../../components/CsKit/CsKit";
import "./QuizAICaseStudy.css";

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
        name="Reef"
        title="Designing a study tool that turns notes into quizzes, used by 162 people"
        meta={[
          { label: "Role", value: "End to end: research, design, code" },
          { label: "Team", value: "Just me" },
          { label: "Timeline", value: "Sep to Nov 2024" },
          { label: "Platform", value: "Web app, quizai.help" },
        ]}
      />

      <CsSection id="quizai-problem" label="Problem" title="Taking notes was never the hard part">
        <CsText>Notes piled up, making quizzes by hand took too long, and nobody could tell if they were improving.</CsText>
        <CsCallout>
          How might we turn dense notes into study material <span className="cs-accent">without the busywork?</span>
        </CsCallout>
      </CsSection>

      <CsSection id="solution-section" label="Decisions" title="Making studying the easy part">
        <CsChapter
          title="Showing every step from upload to quiz"
          text="Connect a PDF to a template, tap Generate, and the notes appear beside it."
          panel="Generate"
          video="/work/quizai/reef-generate.mp4"
          label="Connecting a PDF to a template and generating notes beside it"
          no="An unclear jump from upload to quiz"
          yes="Upload, process, generate, each one visible"
          because="students were dropping off right after uploading, since the path to a quiz wasn't clear. With each step visible, they always know where they are and what comes next."
        />
        <CsChapter
          title="Putting a whole course on one board"
          text="A board gets messy fast once cards pile up, so you can zoom all the way out and drag cards into rows. Everything for an exam ends up in one spot, which makes coming back to it feel easy instead of like a chore."
          panel="Organize"
          video="/work/quizai/reef-organize.mp4"
          label="Zooming out and arranging cards on the board"
        />
        <CsChapter
          title="Helping when there are no notes yet"
          text="Not every topic comes with notes, so you can just say what you want to learn. Reef lays out what to learn first and links each step to a free lecture you can study beside your own notes."
          panel="Roadmap"
          video="/work/quizai/reef-lectures.mp4"
          label="Asking for a topic and getting a roadmap of free lectures"
        />
        <CsChapter
          title="Making long sessions less lonely"
          text="Studying is long and quiet, so a small golden retriever lives on the board. Tap it for a cheer, or play fetch when you need a break."
          panel="Study buddy"
          video="/work/quizai/reef-buddy.mp4"
          label="The study buddy dog on the board"
        />
      </CsSection>

      <CsSection id="quizai-traction" label="Outcome" title="The last 90 days">
        <CsStats
          items={[
            { value: "162", label: "Active users" },
            { value: "158", label: "New users" },
            { value: "3.7k", label: "Interactions" },
          ]}
        />
        <CsNote>Google Analytics, over the last 90 days it was live.</CsNote>
      </CsSection>

      <CsSection id="quizai-reflection" label="Reflections" title="People loved being quizzed.">
        <CsText>It was the strongest signal from testing, so next is quiz reminders on the days you pick before an exam.</CsText>
      </CsSection>

      <CsSeeNext id="quizai-see-next" current="reef" />
    </CsPage>
  );
};

export default QuizAICaseStudy;
