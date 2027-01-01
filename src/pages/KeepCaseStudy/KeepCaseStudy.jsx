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
  CsGrid3,
  CsImg,
  CsVideo,
  CsStats,
} from "../../components/CsKit/CsKit";

const SHOTS = "/work/keep/screens";

const KeepCaseStudy = () => {
  useScrollReset();

  return (
    <CsPage project="keep" accent="#0866FF" tint="#E7F0FF">
      <CsBreadcrumb current="Keep" />
      <CsHero>
        <CsVideo src="/work/keep/keep-thumb.mp4" label="Keep and Meta AI, the title animation" />
      </CsHero>

      <CsIntro
        name="Keep"
        madeFor="Meta AI"
        title="Designing a memory calendar that answers with your real photos, not a summary"
        meta={[
          { label: "Role", value: "End to end: design and code" },
          { label: "Team", value: "Just me" },
          { label: "Type", value: "Concept for Meta AI" },
          { label: "Platform", value: "Web app, live" },
        ]}
      />

      <div className="cs-col cs-try">
        <a className="cs-try-btn" href="https://keep-y7i1.onrender.com/" target="_blank" rel="noopener noreferrer">
          Try Keep <span aria-hidden="true">↗</span>
        </a>
        <p className="cs-try-note">Best on a phone.</p>
      </div>

      <CsSection id="keep-problem" label="Problem" title="Keeping is easy. Finding is not.">
        <CsText>
          Photos, voice notes and places pile up across apps that don&apos;t know about each other. The only way back is to scroll.
        </CsText>
        <CsCallout>
          How might we make finding a memory feel like <span className="cs-accent">asking a friend?</span>
        </CsCallout>
      </CsSection>

      <CsSection id="solution-section" label="Decisions" title="Three calls that shaped it">
        <CsChapter
          title="Answering with the original memory"
          text="Ask in plain words and get the real photo, note or voice memo back. If nothing matches, Keep says so."
          panel="Ask"
          video="/work/keep/sol-ask.mp4"
          label="Asking Keep where the user had coffee and opening the matching memories"
          no="An AI summary of what happened"
          yes="The memory itself"
          because="a summary puts someone else's words between you and your own memory. Showing the real photo or voice note lets you judge it yourself, and Keep never invents a memory just to be helpful."
        />
        <CsChapter
          title="Keeping everything on the phone"
          text="Search, face matching and the 3D Re-live view all run on the device. There is no account."
          panel="Re-live"
          video="/work/keep/sol-relive.mp4"
          label="Re-live on a phone: a 3D avatar standing on a real street and changing pose"
          no="Uploading memories to a server"
          yes="Everything stays on the device"
          because="memories are personal, and the people in them never agreed to be analysed. So faces are matched on the phone and nothing is uploaded, even though it means memories don't sync between devices yet."
        />
        <CsChapter
          title="Staying with patterns people already know"
          text="Everything lands on a calendar, on the day it happened, using Meta's design system."
          panel="Calendar"
          video="/work/keep/sol-calendar.mp4"
          label="Scrolling the calendar, opening a day with a voice note, and browsing the Insights page"
          no="Inventing new interface patterns"
          yes="Meta's patterns, with the new ideas on top"
          because="familiarity is worth more than anything new I could invent. The hard part was making a memory still feel like a memory, not another list of results, with components built for other things."
        />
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

      <CsSection id="keep-traction" label="Outcome" title="The first week live">
        <CsStats
          items={[
            { value: "20", label: "Active users" },
            { value: "86", label: "Page views" },
            { value: "443", label: "Interactions" },
          ]}
        />
        <CsNote>Google Analytics, 30 Oct to 5 Nov 2026.</CsNote>
      </CsSection>

      <CsSection id="keep-reflection" label="Reflections" title="Answer, but never replace.">
        <CsText>Still missing: sync between phones, and search that goes beyond keyword matching.</CsText>
      </CsSection>

      <CsSeeNext id="keep-see-next" current="keep" />
    </CsPage>
  );
};

export default KeepCaseStudy;
