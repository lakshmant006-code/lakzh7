import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import FooterDrop from "./FooterDrop";
import Sketchbook from "./Sketchbook";
import "./Sketchbook.css";
import "./Footer.css";

const FOOTER_RISE_DURATION = 1;
const FOOTER_RISE_EASE = "power2.out";
const FOOTER_LINE_STAGGER = 0.12;

const FooterLine = ({ children }) => (
  <span className="footer-line">
    <span className="footer-line-inner">{children}</span>
  </span>
);

const SOCIAL_LINKS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/lakshman-thota/",
    image: "/footer/icons/linkedin.webp",
    external: true,
  },
  {
    label: "GitHub",
    href: "https://github.com/lakshmant006-code",
    image: "/footer/icons/github.webp",
    external: true,
  },
  {
    label: "Email",
    href: "mailto:lakshmant006@gmail.com",
    image: "/footer/icons/mail.webp",
    external: false,
  },
  {
    label: "Resume",
    href: "/Lakshman_Thota_Resume.pdf",
    image: "/footer/icons/resume.webp",
    external: false,
  },
];


const Footer = () => {
  const footerRef = useRef(null);
  const [timeString, setTimeString] = useState("—:—:—");

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return undefined;

    const lineInners = footer.querySelectorAll(".footer-line-inner");
    if (!lineInners.length) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(lineInners, { y: 0 });
      return undefined;
    }

    gsap.set(lineInners, { y: "100%" });

    let rafId;
    let done = false;

    const animate = () => {
      done = true;
      cancelAnimationFrame(rafId);
      gsap.to(lineInners, {
        y: 0,
        duration: FOOTER_RISE_DURATION,
        ease: FOOTER_RISE_EASE,
        stagger: FOOTER_LINE_STAGGER,
      });
    };

    const poll = () => {
      if (done) return;
      const rect = footer.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
        animate();
      } else {
        rafId = requestAnimationFrame(poll);
      }
    };

    rafId = requestAnimationFrame(poll);

    return () => {
      done = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const options = {
        timeZone: "America/New_York",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      };
      setTimeString(now.toLocaleTimeString("en-US", options));
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer ref={footerRef} id="contact" className="footer">
      {/* the black cat from Figma (Group 23) lies on the top edge of the footer, its tail hanging down and swaying */}
      <span className="footer-cat" aria-hidden="true">
        <img className="footer-cat-tail" src="/footer/book-cat-tail.svg" alt="" draggable="false" />
        <img src="/footer/book-cat-body.svg" alt="" draggable="false" />
      </span>
      {/* The drawings drop in from above and pile up on the floor of this box (see FooterDrop); the words sit on top at the left. */}
      <div className="footer-stage">
        <FooterDrop />
        <Sketchbook />

      <div className="footer-content page-content-shell">
        <h2 className="footer-title">
          <FooterLine>Coded with love</FooterLine>
          <FooterLine>
            <span className="footer-title-em">and intentionality.</span>
          </FooterLine>
        </h2>

        <nav className="footer-icons" aria-label="Social links">
          {SOCIAL_LINKS.map(({ label, href, image, external }) => (
            <a
              key={label}
              href={href}
              {...(label === "Resume"
                ? { onClick: (e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent("resume:open")); } }   // the resume opens over the page
                : external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="footer-icon-link"
              aria-label={label !== "Resume" && external ? `${label} (opens in new tab)` : label}
              title={label}
            >
              <img src={image} alt="" className="footer-icon-img" draggable="false" />
            </a>
          ))}
        </nav>

        <p
          className="footer-bio"
          aria-label={`© Lakshman Thota. Current time in Eastern Time: ${timeString}`}
        >
          <FooterLine>© Lakshman Thota | {timeString} ET</FooterLine>
        </p>
      </div>
      </div>
    </footer>
  );
};

export default Footer;
