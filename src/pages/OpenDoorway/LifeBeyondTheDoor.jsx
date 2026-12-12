import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import LifePrototype from "./LifePrototype";
import { monthlyOwnership, breathingRoom, fiveYearCash, money } from "./lifeMath";
import "./OpenDoorway.css";

/* Life Beyond the Door (/open-doorway/life-beyond-the-door): the first Open Doorway concept, and the idea behind OpenBook's Module 04.
   One problem, one behavioural economics idea (experiential opportunity cost), one flagship interaction. Everything for the project lives in this folder. */
const RESEARCH = [
  ["What do you notice first about this property?", "Financial and emotional anchoring"],
  ["What does this mortgage rate mean to you?", "Financial comprehension"],
  ["How would buying this home change your life?", "Understanding of opportunity cost"],
  ["What would you be unwilling to sacrifice?", "Personal values and motivations"],
  ["What information makes you uncomfortable?", "Emotional barriers"],
  ["How would you know if you're spending too much?", "Mental models of affordability"],
];

export default function LifeBeyondTheDoor() {
  // the display serif for the headline (loaded only on this page); Georgia stands in until it arrives
  useEffect(() => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap"; document.head.appendChild(l);
    return () => l.remove();
  }, []);
  return (
    <main className="open-doorway">
      <article className="od-article">
        <header className="od-hero">
          <Link className="od-back" to="/open-doorway">← OpenBook by Opendoor</Link>
          <a className="od-promo" href="#od-proto">Our new idea: see the life behind the price. Try the Life Slider <span aria-hidden="true">→</span></a>
          <div className="od-hero-card">
            <img src="/open-doorway/door.webp" alt="A blue front door standing open onto a sunlit living room" />
            <div className="od-hero-copy">
              <h1>Your home.<br />Your life.</h1>
              <p>Don't just explore the home. Explore the life that comes with it.</p>
              <a className="od-search" href="#od-proto"><span aria-hidden="true">⌂</span><em>Explore the life that comes with a $400,000 home</em><b>Try the Life Slider</b></a>
              <small>Takes 2 minutes <i /> Nothing is saved</small>
            </div>
          </div>
          <p className="od-kicker">Opendoor: Life Beyond the Door · Concept case study · Independent design exploration, not affiliated with Opendoor</p>
        </header>

        <section className="od-sec">
          <h2><em>01</em> The fundamental <span className="od-accent">human insight</span></h2>
          <p>The problem isn't that people lack financial knowledge. It's that they struggle to translate financial information into something meaningful in their everyday lives. Someone can understand that one house costs $350,000 and another $450,000, and still not understand what that $100,000 difference means for their freedom, relationships, career, family and future.</p>
          <p>When someone shops for a home, they're imagining a future version of themselves: their children in the backyard, friends around the table, a workspace of their own, a place to finally call home. The financial experience interrupts that journey with percentages, terminology, calculators and paperwork.</p>
          <div className="od-two">
            <div><img src="/open-doorway/mid.webp" alt="" loading="lazy" /><h3>What customers see</h3><p>Bedrooms, kitchens, backyards, beautiful interiors and possibilities.</p></div>
            <div className="od-needs"><h3>What customers need to understand</h3><p>Financial commitments, personal sacrifices, flexibility and future responsibilities.</p><span aria-hidden="true">$ · time · freedom · family</span></div>
          </div>
          <p>What if Opendoor could bridge these two experiences?</p>
        </section>

        <section className="od-sec">
          <h2><em>02</em> One creative technique: the <span className="od-accent">Life Slider</span></h2>
          <p>Instead of building another mortgage calculator, build an interactive life allocation system. The technique is <b>experiential opportunity cost</b>: letting customers feel the trade-offs of a financial decision before they commit to it. Every home on Opendoor would carry this interaction alongside its listing price.</p>
        </section>

        <div id="od-proto" className="od-anchor"><LifePrototype /></div>

        <section className="od-sec">
          <p>Try moving the slider. The question changes from <i>"How much house can I buy?"</i> to <i>"What kind of life can I sustain after buying it?"</i> That is the core interaction the whole product is built around.</p>
        </section>

        <section className="od-sec od-warm">
          <figure className="od-polaroid"><img src="/open-doorway/small.webp" alt="A small blue home with a blue front door" loading="lazy" /><figcaption>First day in the new house!</figcaption></figure>
          <h2><em>03</em> Designing the experience around <span className="od-accent">empathy</span></h2>
          <p>The product shouldn't begin by asking about credit scores, debt or annual income. It should begin by understanding the person. The first screen asks what matters to them, so the system learns what they value before it asks what they can spend. That is empathy translated into product behaviour.</p>
          <p>It also accepts that someone may willingly give up travel or career flexibility for a larger home, because that home gives them something more meaningful. The product shouldn't impose its own definition of a good life.</p>
        </section>

        <section className="od-sec">
          <h2><em>04</em> The <span className="od-accent">parallel futures</span> interaction</h2>
          <p>The Life Slider goes one step further by letting people compare two possible versions of their future. With the same household and mortgage assumptions, a {money(350000)} home leaves about {money(breathingRoom(350000))} a month of breathing room and {money(fiveYearCash(350000))} over five years. A {money(450000)} home leaves {money(breathingRoom(450000))} a month and {money(fiveYearCash(450000))}: a difference of roughly {money(fiveYearCash(350000) - fiveYearCash(450000))}.</p>
          <p>Neither future is inherently better. Opportunity cost is about understanding the value of the next-best alternative you're giving up, not simply choosing the cheapest option. (Estimated ownership: {money(monthlyOwnership(350000))} and {money(monthlyOwnership(450000))} a month.)</p>
        </section>

        <section className="od-sec">
          <h2><em>05</em> Why this works as an Opendoor product</h2>
          <figure className="od-banner od-banner-sm"><img src="/open-doorway/large.webp" alt="A large farmhouse-style home with a blue front door" loading="lazy" /></figure>
          <p>It wouldn't be a separate application. It lives inside the existing home discovery journey, so financial education happens naturally inside the decision. When someone meets APR, DTI or an adjustable rate, the concept is explained through its effect on their life simulation. There is no financial literacy course to complete.</p>
        </section>

        <section className="od-sec">
          <h2><em>06</em> <span className="od-accent">Research</span> before building</h2>
          <p>The first thing I would do is sit with people who have never bought a home and watch them browse Opendoor, explaining nothing at first. Let them navigate, interpret and decide on their own.</p>
          <div className="od-table" role="table" aria-label="Research questions">
            <div className="od-tr od-th" role="row"><span role="columnheader">Research question</span><span role="columnheader">What we're investigating</span></div>
            {RESEARCH.map(([q, w]) => <div className="od-tr" role="row" key={q}><span role="cell">{q}</span><span role="cell">{w}</span></div>)}
          </div>
          <p>The hypothesis: customers may understand financial consequences better when they're shown through personal priorities than through abstract financial metrics. That should be validated, not assumed. The average American isn't financially illiterate.</p>
        </section>

        <section className="od-sec">
          <h2><em>07</em> Keep the product scope <span className="od-accent">small</span></h2>
          <div className="od-three">
            <div><b>01. Your life</b><p>Understand personal priorities.</p></div>
            <div><b>02. Life Slider</b><p>Experience financial trade-offs.</p></div>
            <div><b>03. Your futures</b><p>Compare and reflect.</p></div>
          </div>
          <p>Three screens are enough to show financial modelling, reactive data visualisation, personalised experiences, interaction design, systems thinking and accessibility, without building an unnecessarily large product. The financial assumptions are illustrative; before production, the calculations, disclosures and affordability estimates would need review by mortgage professionals and compliance specialists.</p>
        </section>

        <section className="od-sec od-thesis">
          <h2><em>08</em> The <span className="od-accent">design thesis</span></h2>
          <p className="od-q">How might we help people understand what they're buying into, rather than simply what they're buying?</p>
          <p className="od-philosophy">A home shouldn't cost you the life you wanted to live in it.</p>
        </section>
      </article>
    </main>
  );
}
