import React, { useEffect, Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ReactLenis, useLenis } from "@studio-freight/react-lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Nav from "./components/Nav/Nav";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/BackToTop/BackToTop";
import SoundToggle from "./components/SoundToggle/SoundToggle";
import Home from "./pages/Home/Home";
const About = lazy(() => import("./pages/About/About"));
const TimeManagementCaseStudy = lazy(() => import("./pages/TimeManagementCaseStudy/TimeManagementCaseStudy"));
const QuizAICaseStudy = lazy(() => import("./pages/QuizAICaseStudy/QuizAICaseStudy"));
const KeepCaseStudy = lazy(() => import("./pages/KeepCaseStudy/KeepCaseStudy"));
const RogoCaseStudy = lazy(() => import("./pages/RogoCaseStudy/RogoCaseStudy"));
const ProMoveCaseStudy = lazy(() => import("./pages/ProMoveCaseStudy/ProMoveCaseStudy"));
const ChimeCaseStudy = lazy(() => import("./pages/ChimeCaseStudy/ChimeCaseStudy"));
const CraftHub = lazy(() => import("./pages/CraftHub/CraftHub"));
const OpenDoorway = lazy(() => import("./pages/OpenDoorway/Workspace"));
const RogoAdapt = lazy(() => import("./pages/RogoAdapt/RogoAdapt"));
const FelixWaitlist = lazy(() => import("./pages/RogoAdapt/FelixWaitlist"));
const Hands = lazy(() => import("./pages/Hands/Hands"));
import RouteSeo from "./components/Seo/RouteSeo";
import HandStudio from "./components/HandStudio/HandStudio";
const PixelCatPage = lazy(() => import("./pages/PixelCat/PixelCat"));
const NotFound = lazy(() => import("./pages/NotFound/NotFound"));
import ResumeModal from "./components/ResumeModal/ResumeModal";
import "./App.css";

const LenisScrollTriggerIntegration = () => {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    let rafId = null;
    const onScroll = () => {
      if (rafId != null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        ScrollTrigger.update();
      });
    };

    lenis.on("scroll", onScroll);

    return () => {
      if (rafId != null) cancelAnimationFrame(rafId);
      lenis.off("scroll", onScroll);
    };
  }, [lenis]);

  return null;
};

function App() {
  /* Gentle deterrents: no saving or dragging pictures and video out of the page. (Anything a browser shows can still be captured; this keeps casual copying away.) */
  useEffect(() => {
    const media = (e) => e.target && e.target.closest && e.target.closest("img, video, canvas, picture");
    const noMenu = (e) => { if (media(e)) e.preventDefault(); };
    const noDrag = (e) => { if (media(e)) e.preventDefault(); };
    document.addEventListener("contextmenu", noMenu);
    document.addEventListener("dragstart", noDrag);
    return () => { document.removeEventListener("contextmenu", noMenu); document.removeEventListener("dragstart", noDrag); };
  }, []);
  return (
    <ReactLenis
      root
      options={{
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        smoothTouch: false,
        wheelMultiplier: 1,
        touchMultiplier: 2,
      }}
    >
      <Router>
        <LenisScrollTriggerIntegration />
        <RouteSeo />
        <ScrollToTop />
        <BackToTop />
        <SoundToggle />
        <HandStudio />
        <ResumeModal />
        <div className="app min-h-screen relative">
          <div
            className="fixed top-0 left-0 w-full"
            style={{
              zIndex: 100,
              pointerEvents: "none",
            }}
          >
            <div style={{ pointerEvents: "auto" }}>
              <Nav />
            </div>
          </div>
          <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<About />} />
            <Route path="/google-creative" element={<Home />} />
            <Route path="/about" element={<Navigate to="/" replace />} />
            <Route path="/work" element={<Navigate to="/" replace />} />
            <Route path="/time-management" element={<TimeManagementCaseStudy />} />
            <Route path="/keep" element={<KeepCaseStudy />} />
            <Route path="/rogo-adapt" element={<RogoCaseStudy />} />
            <Route path="/quizai" element={<QuizAICaseStudy />} />
            <Route path="/hiku" element={<Navigate to="/" replace />} />
            <Route path="/pro-move" element={<ProMoveCaseStudy />} />
            <Route path="/open-doorway" element={<OpenDoorway />} />
            <Route path="/open-doorway/*" element={<Navigate to="/open-doorway" replace />} />
            <Route path="/rogo" element={<RogoAdapt />} />
            <Route path="/rogo-felix" element={<FelixWaitlist />} />
            <Route path="/craft" element={<CraftHub />} />
            <Route path="/craft/works" element={<Navigate to="/craft" replace />} />
            <Route path="/craft/chime" element={<ChimeCaseStudy />} />
            <Route path="/hands" element={<Hands />} />
            <Route path="/library" element={<Navigate to="/craft" replace />} />
            <Route path="/pixel-cat" element={<PixelCatPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </div>
      </Router>
    </ReactLenis>
  );
}

export default App;
