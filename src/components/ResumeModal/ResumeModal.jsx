import React, { useEffect, useState } from "react";
import "./ResumeModal.css";

/* The resume opens on top of whatever page you are on, as a paper card with the page blurred behind it. Anything that says
   "Resume" (the footer, the nav) sends the "resume:open" event; Esc, the cross or a click outside puts it away. */
const EXPERIENCE = [
  { role: "Product Designer", org: "UBC Impex", when: "JUL 2026 — NOV 2026", points: [
    "Redesigned the 5-page UBC BIM website end to end as the sole designer, preparing the site for maintenance by the internal team.",
    "Configured Cloudflare and implemented Google Analytics tracking; the report snapshot shows 107 active users and 1.7K events.",
    "Modeled and refined nearly 9 3D models, helping the engineering team visualize model designs and details.",
  ] },
  { role: "Product Designer Intern", org: "Revolution Steel", when: "FEB 2026 — JUL 2026", points: [
    "Enabled visual review of six multimillion-dollar residential projects by translating architectural specifications into high-fidelity 3D deliverables.",
    "Designed and built a workflow tool connecting designers and field teams, simplifying project handoffs and information sharing.",
    "Collaborated with stakeholders to refine designs and align visual outputs with project requirements.",
  ] },
  { role: "Architectural Intern", org: "23DDS", when: "FEB 2024 — JUL 2024", points: [
    "Translated architectural requirements into 3D models and visual design concepts.",
    "Collaborated on iterative revisions to refine designs and communicate design intent.",
  ] },
];
const PROJECTS = [
  { name: "KeepX × Meta AI — AI Memory Application", note: "", when: "2026", points: [
    "Designed and shipped a conversational memory application with natural-language retrieval, photo exploration, and interactive onboarding.",
    "Measured first-week adoption via Google Analytics: 20 active users, 18 new users, 86 page views, and 443 interactions.",
  ] },
  { name: "Procreate Motion-Rigging Extension Concept", note: "Interactive prototype", when: "2026", points: [
    "Built a working animation prototype using MediaPipe motion tracking and custom rigging to map human movement onto 2D characters.",
    "Integrated motion filtering and spring dynamics to smooth character movement and explore responsive animation workflows.",
    "Explored AI-assisted visual refinement using Stable Diffusion and ComfyUI.",
  ] },
];
const SKILLS = [
  ["Core Competencies", "Product design, systems thinking, human-AI interaction, creative tooling, dashboard design, workflow design, information architecture, interaction design, prototyping, product analytics"],
  ["Technical Skills & Tools", "Figma, Claude, AI-assisted prototyping, Google Analytics, MediaPipe, ComfyUI"],
];

export default function ResumeModal() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("resume:open", show);
    return () => window.removeEventListener("resume:open", show);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const raf = requestAnimationFrame(() => setShown(true));
    const key = (e) => { if (e.key === "Escape") close(); };
    const html = document.documentElement, prev = html.style.overflow;
    html.style.overflow = "hidden";                                   // the page behind stays where it is
    window.addEventListener("keydown", key);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("keydown", key); html.style.overflow = prev; };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => { setShown(false); setTimeout(() => setOpen(false), 260); };
  if (!open) return null;
  return (
    <div className={`resume-modal${shown ? " on" : ""}`} role="dialog" aria-modal="true" aria-label="Resume" onClick={close}>
      <button type="button" className="rm-x" aria-label="Close the resume" onClick={close}>×</button>
      <div className="rm-scroll" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
        <article className="rm-card">
          <header className="rm-head">
            <h2 className="rm-name">Lakshman Thota <span>Product Designer</span></h2>
            <p className="rm-contact">
              <a href="mailto:lakshmant006@gmail.com">lakshmant006@gmail.com</a>
              <a href="https://www.linkedin.com/in/lakshman-thota/" target="_blank" rel="noopener noreferrer">linkedin.com/in/lakshman-thota</a>
              <a href="https://lakzh7.art/craft" target="_blank" rel="noopener noreferrer">lakzh7.art/craft</a>
              <a href="tel:+14808695699">(480) 869-5699</a>
            </p>
          </header>
          <section className="rm-row"><h3>SKILLS</h3><dl>{SKILLS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
          <section className="rm-row"><h3>EXPERIENCE</h3><div>
            {EXPERIENCE.map((j) => (
              <div key={j.org} className="rm-job">
                <p className="rm-line"><b>{j.org}</b> <i>{j.role}</i><em>{j.when}</em></p>
                <ul>{j.points.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            ))}
          </div></section>
          <section className="rm-row"><h3>PROJECTS</h3><div>
            {PROJECTS.map((pr) => (
              <div key={pr.name} className="rm-job">
                <p className="rm-line"><b>{pr.name}</b> {pr.note && <i>{pr.note}</i>}<em>{pr.when}</em></p>
                <ul>{pr.points.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            ))}
          </div></section>
          <section className="rm-row"><h3>DESIGN INTERESTS</h3><p>Adaptive UI and native ad formats, progressive disclosure, contextual relevance, human-AI collaboration, transparent sponsorship, engagement signals beyond clicks.</p></section>
          <section className="rm-row"><h3>EDUCATION</h3><div>
            <p className="rm-line"><b>Arizona State University</b> <i>Master of Science (MS) in User Experience</i><em>MAY 2026</em></p>
            <p className="rm-line"><b>BMS School of Architecture</b> <i>Bachelor of Architecture (B.Arch.)</i><em>AUG 2024</em></p>
          </div></section>
        </article>
      </div>
      <a className="rm-download" href="/Lakshman_Thota_Resume.pdf" download="Lakshman_Thota_Resume.pdf" onClick={(e) => e.stopPropagation()}>Download PDF</a>
    </div>
  );
}
