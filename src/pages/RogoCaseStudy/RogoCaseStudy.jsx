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
  CsVideo,
  CsHmw,
} from "../../components/CsKit/CsKit";

const V = "/work/rogo";

const RogoCaseStudy = () => {
  useScrollReset();

  return (
    <CsPage project="rogo" accent="#2F5D50" tint="#E8F0EC">
      <CsBreadcrumb current="Rogo" />
      <CsHero>
        <CsVideo src={`${V}/rogo-thumb.mp4`} label="Rogo Adapt: Felix and the agents he oversees" />
      </CsHero>

      <CsIntro
        name="Rogo"
        title="Designing an AI workspace where agents do the work and people stay in charge"
        meta={[
          { label: "Role", value: "End to end: design and code" },
          { label: "Team", value: "Just me" },
          { label: "Type", value: "Concept for Rogo" },
          { label: "Platform", value: "Web prototype, live" },
        ]}
      />

      <div className="cs-col cs-try">
        <a className="cs-try-btn" href="/rogo" target="_blank" rel="noopener noreferrer">
          Try the workspace <span aria-hidden="true">↗</span>
        </a>
        <a className="cs-try-btn" href="/rogo-felix" target="_blank" rel="noopener noreferrer">
          Play with Felix <span aria-hidden="true">↗</span>
        </a>
        <p className="cs-try-note">A self-initiated concept, not affiliated with Rogo. Every firm, person and figure in it is made up.</p>
      </div>

      <CsSection id="rogo-problem" label="Problem" title="The agents work. Nobody can see them working.">
        <CsText>
          Finance teams are handing real work to AI agents: earnings briefs, credit memos, pitch book formatting. But once an agent is running,
          it disappears into the background. People can&apos;t tell what it&apos;s doing, when it needs them, or whether a new workflow will hold
          up before it reaches the whole firm. So most rollouts stall at the pilot, and trust stays low.
        </CsText>
        <CsHmw
          items={[
            { question: "How do you watch many agents at once without another dashboard of rows?", solution: "One lead agent, Felix, oversees the rest and reports to you." },
            { question: "How do you ask a person for a decision only when it matters, and make it quick?", solution: "Agents show a before and after of just what they changed, with one button to approve." },
            { question: "How do you prove a workflow before the whole firm depends on it?", solution: "Start from a method that already worked, pilot it on a small sample, and save the lesson." },
          ]}
        />
        <CsCallout>
          How might we make AI agents feel like <span className="cs-accent">teammates you can supervise at a glance?</span>
        </CsCallout>
      </CsSection>

      <CsSection id="rogo-decisions" label="Decisions" title="Seven calls that shaped it">
        <CsChapter
          title="One lead agent, not a wall of bots"
          text="Felix is the lead agent. The agents he oversees orbit him, and a dot travels along a line whenever one of them is working."
          panel="Agents"
          video={`${V}/home-to-agents.mp4`}
          label="Going from the home screen to the Agents page, where Felix and his agents come into view"
          no="A table of agent statuses"
          yes="A lead agent who reports to you"
          because="twelve rows of “running” tell you nothing. One agent who watches the others, and speaks up when something changes (like a revenue miss that affects a live deal), is how a team lead works, and people already know how to work with one."
        />
        <CsChapter
          title="Approve the change, not the whole output"
          text="When an agent needs you, it shows exactly what it changed, before and after, with one button to approve."
          panel="Needs you"
          video={`${V}/approvals.mp4`}
          label="Opening an agent that needs review and approving three redrafted pages from a before and after card"
          no="Re-reading the whole deliverable"
          yes="A before and after of just what changed"
          because="the person's time is the scarce thing. If the agent can name its change in one line (“old valuation range on pages 6, 9 and 14 → new range, in house style”), a review takes seconds, and the agent can carry on."
        />
        <CsChapter
          title="Start from a method that already worked"
          text="A new assignment starts with Adapt reading the context and suggesting a proven workflow from another team. A specialist takes the handoff from there."
          panel="Inbox"
          video={`${V}/sol-method.mp4`}
          label="Opening an assignment in the inbox while Adapt reviews the context and suggests a proven method to reuse"
          no="A blank prompt for every new task"
          yes="A proven method, adapted"
          because="firms repeat the same kinds of work. Reusing a method another team already trusted means fewer surprises, and the lessons from each run go back into a shared library."
        />
        <CsChapter
          title="Hand off to a person, not a queue"
          text="Once the method is set, you shape the workflow, pick a specialist and approve the handoff. Everyone can see who owns it."
          panel="Handoff"
          video={`${V}/sol-handoff.mp4`}
          label="Reassigning the assignment to a specialist, reordering the workflow steps and approving the handoff"
          no="Agents handing work to agents, out of sight"
          yes="A named specialist, with the steps in view"
          because="when an agent's work goes wrong, someone has to answer for it. Naming the specialist and showing the steps they agreed to makes ownership obvious, and the workflow is easy to edit before anything runs."
        />
        <CsChapter
          title="Pilot before rollout"
          text="Every new workflow runs on a small sample first, cell by cell, and you record how it went before it goes live."
          panel="Pilot"
          video={`${V}/sol-pilot.mp4`}
          label="A pilot running on 12 sample pitch books, flagging one, then asking whether it worked well, needed changes or didn't help"
          no="Switching it on for everyone"
          yes="Twelve samples, one flag, one lesson"
          because="a pilot that shows its work (11 of 12 passed, one used an outdated logo) gives the team a concrete reason to trust the rollout, and the lesson is saved so the next pilot starts smarter."
        />
        <CsChapter
          title="A calm start to the day"
          text="Home is one sentence: what needs you and what's running, over a slow meadow."
          panel="Home"
          video={`${V}/sol-home.mp4`}
          label="The home screen: good morning, five assignments need you, four agents are running"
          no="A busy dashboard on login"
          yes="One line, two buttons"
          because="if the agents are doing their job, there should be very little to look at. The numbers that matter (runs, hours saved, methods reused) tick up quietly in the corner."
        />
        <CsChapter
          title="See the team the agents work for"
          text="Team is a map of people, not an org chart. Tap anyone to bring them to the centre and see what they own and how their agents are doing."
          panel="Team"
          video={`${V}/sol-team.mp4`}
          label="The Team map: tapping a bubble brings that person to the centre and opens their profile"
          no="A directory of names"
          yes="A map you can move through"
          because="agents only matter in terms of the people they help. Seeing who is close to whom, and whose work is piling up, tells a lead where to send the next assignment."
        />
      </CsSection>

      <CsSection id="rogo-felix" label="Deep dive" title="Giving Felix a personality">
        <CsText>
          An agent you supervise all day needs a face you don&apos;t mind looking at. Felix is a glass orb with a beret: he spins in, turns
          to look at you, sends his agents out and calls them back. I built a playground to tune his motion with live physics, then pushed it
          further with two games. Tap, drag and shake him, shoot him through a hoop, or rally with him at tennis.
        </CsText>
        <CsVideo src={`${V}/felix-tennis-court.mp4`} label="Felix's tennis game on a phone, set against an old grass court" />
        <CsGrid3
          items={[
            { media: <CsVideo src={`${V}/felix-intro.mp4`} label="Felix spinning in and opening his eyes" />, caption: "Felix arrives" },
            { media: <CsVideo src={`${V}/felix-turn.mp4`} label="Felix turning in 3D to look at you" />, caption: "He turns to look at you" },
            { media: <CsVideo src={`${V}/felix-spin-open.mp4`} label="Felix spinning and sending his agents out" />, caption: "He sends his agents out" },
          ]}
        />
        <CsGrid3
          items={[
            { media: <CsVideo src={`${V}/felix-basketball.mp4`} label="Felix turning into a basketball and going through the hoop" />, caption: "Basketball: pull back and let go" },
            { media: <CsVideo src={`${V}/felix-tennis.mp4`} label="A tennis rally with Felix on a phone" />, caption: "Tennis: swipe the ball back" },
            { media: <CsVideo src={`${V}/felix-waitlist.mp4`} label="The Felix waitlist on a phone: a short chat that asks for an email" />, caption: "A waitlist that's a chat" },
          ]}
        />
        <CsNote>
          Everything is real code: React with plain CSS, spring physics tuned in DialKit, and the 3D hoop, ball and racket rendered from Blender models.
        </CsNote>
      </CsSection>

      <CsSection id="rogo-reflection" label="Reflections" title="Supervise, don't babysit.">
        <CsText>
          The hard part wasn&apos;t showing what agents do. It was deciding what to leave out, so the few moments that need a person stand out.
          Next I&apos;d test the approval card with analysts, and see how far one lead agent scales before it needs a team of its own.
        </CsText>
      </CsSection>

      <CsSeeNext id="rogo-see-next" current="rogo" />
    </CsPage>
  );
};

export default RogoCaseStudy;
