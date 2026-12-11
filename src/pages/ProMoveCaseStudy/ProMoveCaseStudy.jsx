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
  CsGrid3,
  CsImg,
  CsSeeNext,
  CsPanel,
  CsStats,
  CsVideo,
} from "../../components/CsKit/CsKit";
import "./ProMoveCaseStudy.css";

const BASE = "/work/pro-move";

const ProMoveCaseStudy = () => {
  useScrollReset();

  return (
    <CsPage project="pro-move" accent="#2F6BDE" tint="#EFE8DF">
      <CsBreadcrumb current="pro-move" />
      <CsHero>
        <img src={`${BASE}/hero.jpg`} alt="pro-move: what if your drawing could move the moment you do?" />
      </CsHero>

      <CsIntro
        title="Designing a Procreate add-on that moves your drawing when you move"
        meta={[
          { label: "Role", value: "Design engineer" },
          { label: "Team", value: "Me, with Kalyan on UX" },
          { label: "Timeline", value: "Oct 2026" },
          { label: "Platform", value: "iPad concept, working prototype" },
        ]}
      />

      <CsSection id="promove-context" label="Problem" title="A second of animation is 24 drawings">
        <CsText>Rigging tools can help, but they are built for technical animators, not doodle artists.</CsText>
        <CsPanel title="The problem, in one slide" wide>
          <CsVideo src={`${BASE}/problem.mp4`} label="Twenty-four drawings fill in one at a time to make one second of animation" />
        </CsPanel>
        <CsCallout>
          How might we let an artist animate <span className="cs-accent">without learning to rig?</span>
        </CsCallout>
      </CsSection>

      <CsSection id="solution-section" label="Decisions" title="Three calls that shaped it">
        <CsChapter
          title="Living inside Procreate"
          text="One new Rig tab. Perform on camera and the character you drew copies your body and face."
          panel="How it works"
          video={`${BASE}/how.mp4`}
          label="Performing on camera while the drawn character copies the movement"
          no="A separate animation app"
          yes="One extra tab in the Actions menu"
          because="artists shouldn't have to learn a new tool to make a drawing move. The character shows up as just another layer, and the camera sits in the Reference window, where Procreate already keeps reference material."
        />
        <CsChapter
          title="Bending the drawing instead of cutting it"
          text="A fine mesh covers each part and blends at every joint. Tap a limb to turn or stretch it."
          panel="Refine"
          video={`${BASE}/limb.mp4`}
          label="Tapping a limb to turn and stretch it"
          no="Cut-out puppet pieces"
          yes="A mesh that bends"
          because="cut-outs were quick to build but split apart at the elbows and knees. A mesh blends between the two bones at every joint, so limbs bend and the body keeps its outline."
        />
        <CsChapter
          title="Letting AI repair, not redraw"
          text="A local model repaints only the joints that tear. Every other pixel stays as the artist drew it."
          no="AI repainting every frame"
          yes="AI fixing only the gaps"
          because="redrawing drifted off model and lost details like the character's glasses. Fixing only the gaps leaves every other pixel exactly as the artist drew it."
        >
          <CsGrid3
            items={[
              { media: <CsImg src={`${BASE}/poses/squat.jpg`} alt="The red beanie character in a deep squat" />, caption: "Deep squat" },
              { media: <CsImg src={`${BASE}/poses/armsup.jpg`} alt="The red beanie character with both arms raised" />, caption: "Arms up" },
              { media: <CsImg src={`${BASE}/poses/cross.jpg`} alt="The red beanie character with elbows crossed" />, caption: "Elbows crossed" },
            ]}
          />
        </CsChapter>
      </CsSection>

      <CsSection id="promove-motion" label="Motion" title="Four feels, one arm lift">
        <CsText>How smooth it moves is a design choice, so artists pick a feel instead of tuning numbers.</CsText>
        <CsPanel title="Snappy, Smooth, Cinematic and Bouncy" wide>
          <CsVideo src={`${BASE}/feels.mp4`} label="The red beanie character raising and lowering both arms four times at once, once for each motion feel" />
        </CsPanel>
      </CsSection>

      <CsSection id="promove-export" label="Final product" title="Capture a pose, send it back to Procreate">
        <CsPanel title="Capture">
          <CsVideo src={`${BASE}/capture.mp4`} label="Capturing one pose or a ten second move" />
        </CsPanel>
        <CsPanel title="Export">
          <CsVideo src={`${BASE}/export.mp4`} label="Exporting frames as layers back to Procreate" />
        </CsPanel>
        <CsStats
          items={[
            { value: "33", label: "body joints tracked" },
            { value: "0", label: "drawings sent to the cloud" },
          ]}
        />
      </CsSection>

      <CsSection id="promove-feedback" label="Feedback" title="Reviewed with a Google product designer">
        <CsPanel wide>
          <CsVideo src={`${BASE}/feedback-naheel.mp4`} label="A video call with Naheel, a product designer at Google, reviewing the pro-move prototype on an iPad" />
        </CsPanel>
      </CsSection>

      <CsSection id="promove-takeaways" label="Reflections" title="Measure first, then make it move.">
        <CsText>Every way of bending a flat drawing has a cost, so we tested the same hard poses again and again.</CsText>
      </CsSection>

      <CsSeeNext id="promove-see-next" current="promove" />
    </CsPage>
  );
};

export default ProMoveCaseStudy;
