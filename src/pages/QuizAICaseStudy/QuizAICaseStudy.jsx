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
  CsPanel,
  CsSeeNext,
  CsStats,
  CsVideo,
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
          text="Connect a PDF to a workflow, and a study guide writes itself right beside it."
          panel="Generate"
          video="/work/quizai/sol-generate.mp4"
          label="Connecting a biology PDF to a workflow and reading the study guide it writes"
          no="An unclear jump from upload to quiz"
          yes="Upload, process, generate, each one visible"
          because="students were dropping off right after uploading, since the path to a quiz wasn't clear. With each step visible, they always know where they are and what comes next."
        />
        <CsChapter
          title="Giving each major its own way to study"
          text="I interviewed students from different majors, and one board couldn't fit them all. So Reef asks what you're studying first, then sets up a workflow made for it."
          no="The same blank board for everyone"
          yes="A workflow for each major"
          because="a law student briefs cases and argues them, a business student builds a pitch, and a creative team passes ideas around. Each of them opens Reef to tools that already fit the work."
        >
          <CsPanel title="Law: brief a case, then argue it against an AI defense lawyer">
            <CsVideo src="/work/quizai/sol-law.mp4" label="Switching to Law, turning a reading into a case brief, arguing a practice case, and getting feedback" />
          </CsPanel>
          <CsPanel title="Business: turn one sentence into a pitch deck">
            <CsVideo src="/work/quizai/sol-business.mp4" label="Switching to Business, writing a pitch deck from one sentence, changing its style, and presenting it" />
          </CsPanel>
          <CsPanel title="Creative: blend ideas together on a shared board">
            <CsVideo src="/work/quizai/sol-creative.mp4" label="Switching to Creative, wiring a prompt and a painting into a Blend card while a teammate works on the same board" />
          </CsPanel>
        </CsChapter>
        <CsChapter
          title="Helping when there are no notes yet"
          text="Not every topic comes with notes, so you can just say what you want to learn. Reef lays out what to learn first and links each step to a free lecture you can study beside your own notes."
          panel="Roadmap, for STEM"
          video="/work/quizai/sol-roadmap.mp4"
          label="Switching to STEM, asking to learn machine learning, and getting a roadmap of free lectures"
        />
        <CsChapter
          title="Getting unstuck in the middle of a reading"
          text="Highlight the line that lost you and ask about it right there. When you just need the gist, Reef pulls out the key points and terms."
        >
          <CsPanel title="Ask about one line">
            <CsVideo src="/work/quizai/sol-ask.mp4" label="Highlighting a sentence in a PDF and asking a question about it" />
          </CsPanel>
          <CsPanel title="Summary">
            <CsVideo src="/work/quizai/sol-summary.mp4" label="Reading the key points and terms in a summary, then summarizing another file" />
          </CsPanel>
        </CsChapter>
        <CsChapter
          title="Putting a whole course on one board"
          text="A board gets messy fast once cards pile up, so wires follow their cards, questions hook onto your to do list, and files drop into folders. Everything for an exam ends up in one spot, which makes coming back to it feel easy instead of like a chore."
          panel="Organize"
          video="/work/quizai/sol-organize.mp4"
          label="Moving a note with its wire, connecting it to a to do list, and dropping a picture into an exam folder"
        />
        <CsChapter
          title="Making long sessions less lonely"
          text="Studying is long and quiet, so a small golden retriever lives on the board. Tap it for a cheer, or play fetch when you need a break."
          panel="Study buddy"
          video="/work/quizai/sol-buddy.mp4"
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
