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
  CsImg,
  CsVideo,
  CsSeeNext,
} from "../../components/CsKit/CsKit";
import "./SummerTypography.css";

// Screens and clips captured from the shipped app
const APP = "/work/time-management/app";
const FEATURES = [
  { video: `${APP}/sol-timer.mp4`, panel: "Time tracking", lead: "Pick a project, ", highlight: "start the timer.", text: "Time lands on the timesheet by itself." },
  { video: `${APP}/sol-clients.mp4`, panel: "Clients", lead: "Every client ", highlight: "in one place.", text: "Contacts, projects and invoices on one profile." },
  { video: `${APP}/sol-skills.mp4`, panel: "Skills", lead: "Employees list ", highlight: "what they are good at.", text: "So managers know who can take on more." },
  { video: `${APP}/sol-roles.mp4`, panel: "Roles and access", lead: "Make a role, ", highlight: "switch modules on.", text: "Each role sees only what it needs." },
];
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
        title="Summer: A Productivity Tracking Web App"
        lead="See where the workday went: who is logged in, where time goes, and who has room for more."
        meta={[
          { label: "Role", value: ["Product Designer", "Full Stack Developer"] },
          { label: "Timeline", value: "Feb to Mar 2024" },
          { label: "Tools", value: ["Figma", "Supabase"] },
        ]}
      />

      <CsSection id="time-management-context" label="Overview" title="One clear view for managers">
        <CsPanel wide>
          <CsImg src={`${APP}/admin-dashboard.webp`} alt="Summer admin dashboard with active clients, open projects, and team activity" />
        </CsPanel>
      </CsSection>

      <CsSection id="solution-section" label="Final product" title="Built for a working week">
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

      <CsSection id="time-management-screens" label="Screens" title="Employee and admin">
        <CsGrid3 items={SCREENS.map((s) => ({ media: <CsImg src={s.src} alt={`Summer ${s.label} screen`} />, caption: s.label }))} />
      </CsSection>

      <CsSection id="time-management-reflection" label="Reflections" title="Simple is the hard part">
        <CsCallout>
          The client asked for <span className="cs-accent">simple, not sophisticated</span>, and that shaped every screen.
        </CsCallout>
      </CsSection>

      <CsSeeNext id="time-management-see-next" current="summer" />
    </CsPage>
  );
};

export default TimeManagementCaseStudy;
