import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import BookDashboard, { MODULES } from "./BookDashboard";
import AdvocateMoment from "./AdvocateMoment";
import "./OpenDoorway.css";
import "./OpenBook.css";

/* Open Doorway (/open-doorway): the case study "OpenBook by Opendoor", a customer advocacy concept.
   Its Module 04 grew out of the first concept, Life Beyond the Door (/open-doorway/life-beyond-the-door). Everything for the project lives in this folder. */
const DIMENSIONS = [
  ["Emotional empathy", "Buying a home can be overwhelming.", "Provides reassurance, autonomy and a judgment-free learning environment."],
  ["Cognitive empathy", "Financial systems can be difficult to understand.", "Uses interactive learning and progressive disclosure."],
  ["Financial empathy", "Qualification doesn't necessarily mean affordability.", "Protects personal budgets, savings and financial priorities."],
  ["Situational empathy", "No two households have identical circumstances.", "Adapts to income variability, family responsibilities and future plans."],
];
const PRINCIPLES = [
  ["Education", "Help me understand what I don't know."],
  ["Transparency", "Show me what I might be overlooking."],
  ["Agency", "Give me the tools to make my own decisions."],
  ["Advocacy", "Protect my ability to act in my own interests."],
];
const RESEARCH = [
  ["Emotional", "What are customers afraid of, and what prevents them from expressing those fears?"],
  ["Cognitive", "What do customers think they understand but actually misunderstand?"],
  ["Financial", "What financial responsibilities are overlooked by conventional affordability tools?"],
  ["Situational", "How do individual life circumstances change what homeownership means?"],
];
const METRICS = [
  ["Application conversion", "Informed application rate"],
  ["Time to purchase", "Quality of financial understanding"],
  ["Mortgage approval", "Sustainable personal affordability"],
  ["Customer engagement", "Knowledge retention"],
  ["Transaction completion", "Post-purchase financial confidence"],
  ["Customer acquisition", "Long-term customer trust"],
];
const JOURNEY = ["Explore", "Understand", "Evaluate", "Decide", "Own"];
const PHASES = [
  ["Phase 1", "Financial education", "Interactive mortgage and personal finance modules."],
  ["Phase 2", "Customer advocacy", "Personalized interventions, financial simulations and independent loan comparisons."],
  ["Phase 3", "Lifelong homeownership companion", "Continued education around equity, refinancing, maintenance, selling and future financial decisions."],
];

function Balance() {
  return (
    <svg className="ob-balance" viewBox="0 0 520 220" role="img" aria-label="A balance tipped heavily toward the financial institutions' side">
      <path d="M260 200V80" stroke="#1a1210" strokeWidth="3" /><path d="M215 204h90" stroke="#1a1210" strokeWidth="3" strokeLinecap="round" />
      <g style={{ transformOrigin: "260px 80px", transform: "rotate(-7deg)" }}>
        <path d="M60 80h400" stroke="#1a1210" strokeWidth="3" strokeLinecap="round" />
        <g transform="translate(60 80)"><path d="M0 0l-26 70h52z" fill="none" stroke="#1a1210" strokeWidth="1.5" /><rect x="-38" y="70" width="76" height="12" rx="4" fill="#1740ff" /><rect x="-30" y="54" width="60" height="16" rx="3" fill="#2f5bff" /><rect x="-22" y="40" width="44" height="14" rx="3" fill="#6f8bff" /></g>
        <g transform="translate(460 80)"><path d="M0 0l-26 70h52z" fill="none" stroke="#1a1210" strokeWidth="1.5" /><rect x="-38" y="70" width="76" height="12" rx="4" fill="#2f7d4f" /><rect x="-12" y="58" width="24" height="12" rx="3" fill="#7bc79a" /></g>
      </g>
      <text x="60" y="30" textAnchor="middle" fontSize="12" fill="#55554f">Institutions</text><text x="460" y="30" textAnchor="middle" fontSize="12" fill="#55554f">Customers</text>
    </svg>
  );
}

export default function OpenDoorway() {
  useEffect(() => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap"; document.head.appendChild(l);
    return () => l.remove();
  }, []);
  return (
    <main className="open-doorway">
      <article className="od-article">
        <header className="od-hero">
          <a className="od-promo" href="#openbook">A new idea: a product that stands on the customer's side. See Your OpenBook <span aria-hidden="true">→</span></a>
          <div className="od-hero-card">
            <img src="/open-doorway/mid.webp" alt="A cream two-storey home with a blue front door at golden hour" />
            <div className="od-hero-copy">
              <p className="ob-by">OpenBook by Opendoor</p>
              <h1>On your side,<br />before you sign.</h1>
              <p>A customer advocacy product that uses financial education, transparency and empathetic design to empower people throughout their homeownership journey.</p>
              <a className="od-search" href="#openbook"><span aria-hidden="true">⌂</span><em>See what's inside Your OpenBook</em><b>Open the book</b></a>
              <small>Concept case study <i /> Hypothetical customer data</small>
            </div>
          </div>
          <p className="od-kicker">Concept case study · Independent design exploration, not affiliated with Opendoor</p>
        </header>

        <section className="od-sec">
          <p>I would establish OpenBook as a product that represents the interests of the customer, not just one that facilitates the transaction. Its responsibility is to make sure customers understand their financial circumstances, recognize potential risks, evaluate alternatives and make decisions independently.</p>
          <p>The ambition is to move Opendoor from being a real estate marketplace toward becoming a trusted homeownership partner.</p>
        </section>

        <section className="od-sec">
          <h2><em>01</em> The <span className="od-accent">problem space</span></h2>
          <p>The homebuying industry has an inherent imbalance of knowledge.</p>
          <div className="od-two">
            <div><h3>Financial institutions</h3><p>Financial expertise, underwriting systems, risk models, historical data and mortgage knowledge.</p></div>
            <div className="od-needs"><h3>Customers</h3><p>Personal aspirations, financial responsibilities, varying levels of knowledge and uncertainty.</p></div>
          </div>
          <figure className="ob-figure"><Balance /><figcaption>Information asymmetry: a conceptual illustration</figcaption></figure>
          <p className="ob-pull">Customers shouldn't need to become mortgage experts to protect their own interests. OpenBook exists to reduce this imbalance.</p>
        </section>

        <section className="od-sec">
          <h2><em>02</em> The product <span className="od-accent">philosophy</span></h2>
          <div className="ob-four">
            {PRINCIPLES.map(([t, d], i) => <div key={t}><em>0{i + 1}</em><b>{t}</b><p>{d}</p></div>)}
          </div>
          <p>Empathy connects all four. It means recognizing that customers have different financial circumstances, different levels of understanding and different definitions of a successful life.</p>
        </section>

        <section className="od-sec od-warm">
          <h2><em>03</em> The four dimensions of <span className="od-accent">empathy</span></h2>
          <div className="od-table ob-table3" role="table" aria-label="The four dimensions of empathy">
            <div className="od-tr od-th" role="row"><span role="columnheader">Dimension</span><span role="columnheader">What OpenBook recognizes</span><span role="columnheader">How the product responds</span></div>
            {DIMENSIONS.map(([a, b, c]) => <div className="od-tr" role="row" key={a}><span role="cell"><b>{a}</b></span><span role="cell">{b}</span><span role="cell">{c}</span></div>)}
          </div>
          <p>These are not simply design values. They become functional requirements for the product.</p>
        </section>

        <section className="od-sec">
          <h2><em>04</em> The <span className="od-accent">advocacy modules</span></h2>
          <p>I would structure OpenBook around seven fundamental customer rights.</p>
          <div className="ob-modules-grid">
            {MODULES.map(([t, c, o], i) => (
              <div key={t} className="ob-mod">
                <em>Module 0{i + 1}</em><h3>{t}</h3><p>{c}</p><small>Outcome: {o}</small>
                {i === 3 ? <Link to="/open-doorway/life-beyond-the-door" className="ob-mod-link">Try the Life Slider →</Link> : null}
              </div>
            ))}
          </div>
        </section>

        <section className="od-sec" id="openbook">
          <h2><em>05</em> The flagship <span className="od-accent">product experience</span></h2>
          <p>Rather than a traditional learning dashboard, every customer receives a living financial blueprint, <b>Your OpenBook</b>, that develops as they explore the modules.</p>
        </section>
        <BookDashboard />

        <section className="od-sec">
          <h2><em>06</em> The differentiating feature: <span className="od-accent">an advocate that intervenes</span></h2>
          <p>This is where OpenBook becomes something more than education. Imagine a customer has set a comfortable monthly housing budget of $2,300. They then find a beautiful home with estimated ownership costs of $2,850 a month. Instead of simply encouraging them to apply for financing, OpenBook introduces a moment of reflection. Move the cost to see it.</p>
        </section>
        <AdvocateMoment />
        <section className="od-sec">
          <p>This is what I would call an <b>empathetic intervention</b>. The product recognizes a potential conflict between the customer's current decision and their previously expressed priorities. It creates an opportunity for reflection without taking away their autonomy.</p>
        </section>

        <section className="od-sec">
          <h2><em>07</em> The customer <span className="od-accent">advocacy system</span></h2>
          <p>This becomes a continuous system throughout the homebuying journey, not a one-time educational experience.</p>
          <ol className="ob-journey">
            {JOURNEY.map((s, i) => <li key={s}><i>{i + 1}</i><b>{s}</b></li>)}
          </ol>
        </section>

        <section className="od-sec od-warm">
          <h2><em>08</em> Researching the <span className="od-accent">customer</span>, not just the interface</h2>
          <p>I would establish four research questions corresponding to the four dimensions of empathy.</p>
          <div className="od-table" role="table" aria-label="Research questions">
            <div className="od-tr od-th" role="row"><span role="columnheader">Research focus</span><span role="columnheader">Fundamental question</span></div>
            {RESEARCH.map(([a, b]) => <div className="od-tr" role="row" key={a}><span role="cell"><b>{a}</b></span><span role="cell">{b}</span></div>)}
          </div>
          <p>Through contextual interviews, behavioral observation, journey mapping, think-aloud testing and financial comprehension exercises, we can identify where customers need an advocate most. The research should determine when the product intervenes, what it teaches and how it communicates. We shouldn't assume that every customer needs the same education.</p>
        </section>

        <section className="od-sec">
          <h2><em>09</em> Measuring success <span className="od-accent">differently</span></h2>
          <p>A conventional real estate platform might prioritize conversion. OpenBook should also measure customer outcomes.</p>
          <div className="od-table" role="table" aria-label="Metrics">
            <div className="od-tr od-th" role="row"><span role="columnheader">Conventional metric</span><span role="columnheader">Customer advocacy metric</span></div>
            {METRICS.map(([a, b]) => <div className="od-tr" role="row" key={a}><span role="cell">{a}</span><span role="cell"><b>{b}</b></span></div>)}
          </div>
          <p className="ob-pull">One particularly meaningful outcome would be informed non-conversion: a customer who consciously decides not to purchase a home because they now understand the financial implications. That should be recognized as a successful customer outcome, even if it doesn't immediately generate a transaction.</p>
        </section>

        <section className="od-sec">
          <h2><em>10</em> The long-term <span className="od-accent">vision</span></h2>
          <div className="od-three">
            {PHASES.map(([p, t, d]) => <div key={p}><em className="ob-phase">{p}</em><b>{t}</b><p>{d}</p></div>)}
          </div>
          <p className="od-fine ob-disclaimer">This is a proposed product strategy. Its effectiveness would need to be validated through customer research, and its financial models, privacy safeguards and advocacy claims would require professional and regulatory review. In particular, Opendoor's commercial incentives must not compromise the independence of the educational experience.</p>
        </section>

        <section className="od-sec od-thesis ob-statement">
          <p className="od-kicker">The defining statement</p>
          <p className="od-q">The door to homeownership should also be a door to financial understanding.</p>
          <p className="od-philosophy">OpenBook by Opendoor: customer advocacy through financial education.</p>
          <p>I would build the entire case study around the idea that access to homeownership should not come at the expense of financial understanding. We're not just making mortgages easier to understand. We're designing a product that stands beside the customer when they are making one of the most consequential decisions of their life.</p>
          <p><Link to="/open-doorway/life-beyond-the-door" className="od-back">The first concept behind Module 04: Life Beyond the Door →</Link></p>
        </section>
      </article>
    </main>
  );
}
