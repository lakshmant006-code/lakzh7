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
  CsPanel,
  CsGrid3,
  CsImg,
  CsStats,
} from "../../components/CsKit/CsKit";
import "./SummerTypography.css";

// Screens and clips captured from the shipped app
const APP = "/work/time-management/app";
const SCREENS = [
  { src: `${APP}/emp-dashboard.webp`, label: "Employee home" },
  { src: `${APP}/emp-timesheet.webp`, label: "Timesheet" },
  { src: `${APP}/client-profile.webp`, label: "Client profile" },
];

const TimeManagementCaseStudy = () => {
  useScrollReset();

  return (
    <CsPage project="time-management" accent="#1A56DB" tint="#E8EEFC">
      <CsBreadcrumb current="Summer" />
      <CsHero>
        <img src={`${APP}/landing.webp`} alt="Summer landing page: Manage projects smarter and track time efficiently" loading="eager" decoding="async" />
      </CsHero>

      <CsIntro
        name="Summer"
        title="Designing a time tracker for a team of 50+ that cut admin work by 30%"
        meta={[
          { label: "Role", value: "End to end: research, design, code" },
          { label: "Team", value: "Me, with the client" },
          { label: "Timeline", value: "Feb to Mar 2024" },
          { label: "Platform", value: "Web app for employees and admins" },
        ]}
      />

      <CsSection id="time-management-context" label="Problem" title="Nobody could see the whole workday">
        <CsText>Managers needed to know who was logged in, where time was going and who had room for more.</CsText>
        <CsPanel wide>
          <CsImg src={`${APP}/admin-dashboard.webp`} alt="Summer admin dashboard with active clients, open projects, and team activity" />
        </CsPanel>
        <CsCallout>
          The client&apos;s one rule: <span className="cs-accent">simple, not sophisticated.</span>
        </CsCallout>
      </CsSection>

      <CsSection id="solution-section" label="Decisions" title="Keeping it simple">
        <CsChapter
          title="Starting the clock in a few taps"
          text="Pick a project, start the timer. The entry lands on the timesheet by itself."
          panel="Time tracking"
          video={`${APP}/sol-timer.mp4`}
          label="Starting a timer on a client project, then stopping it"
          no="Cleverer features and more screens"
          yes="The shortest path to logging time"
          because="the client kept asking for something simple and easy to use. Logging time is now just picking a client, project and activity, then pressing start."
        />
        <CsChapter
          title="Giving each role only what it needs"
          text="Employees and admins come to do different jobs, so employees get three simple screens with no sidebar. Admins get a dashboard and switch on only the modules each role needs, so access stays deliberate as the team grows."
          panel="Roles and access"
          video={`${APP}/sol-roles.mp4`}
          label="Creating a role and switching on its modules"
        />
        <CsChapter
          title="Helping employees grow, not just tracking them"
          text="Employees add their skills and set a level, from Beginner to Certified. It gives them a clear view of where they stand, so they can focus on what they're actually lacking."
          panel="Skills"
          video={`${APP}/sol-skills.mp4`}
          label="An employee adding a skill and its level"
        />
        <CsChapter
          title="Putting every client in one place"
          text="Client details used to be scattered across separate admin tasks. Now contacts, projects, hours and invoices all sit on one profile that admins can search."
          panel="Clients"
          video={`${APP}/sol-clients.mp4`}
          label="Searching the client list and opening a client"
        />
      </CsSection>

      <CsSection id="time-management-screens" label="Final product" title="Employee and admin">
        <CsGrid3 items={SCREENS.map((s) => ({ media: <CsImg src={s.src} alt={`Summer ${s.label} screen`} />, caption: s.label }))} />
      </CsSection>

      <CsSection id="time-management-impact" label="Outcome" title="What changed for the team">
        <CsStats
          items={[
            { value: "50+", label: "Employees supported" },
            { value: "20%", label: "More efficient" },
            { value: "30%", label: "Less admin effort" },
          ]}
        />
      </CsSection>

      <CsSection id="time-management-reflection" label="Reflections" title="Simple is the hard part">
        <CsText>Building it end to end showed me how much restraint good design takes.</CsText>
      </CsSection>

      <CsSeeNext id="time-management-see-next" current="summer" />
    </CsPage>
  );
};

export default TimeManagementCaseStudy;
