import React, { useEffect, useState } from "react";
import { calc, m$, pct } from "./homeMath";
import Slider from "./Slider";
import { VIDEOS, DEFINE } from "./videos";

/* The seven modules. Each is a few small steps and is built to be discovered, not read:
   guess first, then see the answer worked out from YOUR numbers, then play with it, then a short check.
   Because the numbers are the learner's own and shift a little on every attempt, there is no answer key to share. */
export const REWARD_POINTS = 0.25;            // illustrative: how much off the rate the reward is worth
export const WAIT_HOURS = 24;                 // the retention check opens this long after the last module

const variant = (s, seed) => ({ ...s, rate: Math.max(3, +(s.rate + [-0.25, 0, 0.25, 0.5][seed % 4]).toFixed(2)), price: s.price + [0, 10000, -10000, 20000][(seed >> 2) % 4] });
export const makeCtx = (s0, seed = 0) => { const s = variant(s0, seed); const c = calc(s); const totalInterest = c.pi * s.term * 12 - c.loan; return { s, c, totalInterest, seed }; };

/* ---------- small interactive examples ---------- */
const Slide = ({ label, value, set, min, max, step, fmt = m$ }) => (
  <div className="ln-slide"><span>{label}</span><Slider label={label} value={value} set={set} min={min} max={max} step={step} fmt={fmt} /></div>
);
const Bar = ({ parts }) => {
  const total = parts.reduce((a, p) => a + Math.max(0, p.v), 0) || 1;
  return (<><div className="ln-bar" role="img" aria-label={parts.map((p) => `${p.l} ${m$(p.v)}`).join(", ")}>{parts.map((p) => <i key={p.l} style={{ width: `${(Math.max(0, p.v) / total) * 100}%`, background: p.c }} />)}</div>
    <ul className="ln-legend">{parts.map((p) => <li key={p.l}><i style={{ background: p.c }} />{p.l}<b>{m$(p.v)}</b></li>)}</ul></>);
};

function SpendBar({ ctx, touch }) {
  const [living, setLiving] = useState(ctx.s.living);
  const c = ctx.c, left = c.takeHome - living - c.debts - ctx.s.saving - c.ownership;
  return (<div><Slide label="Everyday living" value={living} set={(v) => { setLiving(v); touch(); }} min={800} max={6000} step={50} />
    <Bar parts={[{ l: "Home", v: c.ownership, c: "#1740ff" }, { l: "Debts", v: c.debts, c: "#9aa3b8" }, { l: "Living", v: living, c: "#b7bfd2" }, { l: "Saving", v: ctx.s.saving, c: "#7f8cff" }, { l: "Left over", v: left, c: "#20c28a" }]} />
    <p className={`ln-out${left < 0 ? " neg" : ""}`}>{left >= 0 ? `Left over each month: ${m$(left)}` : `Short each month: ${m$(-left)}`}</p></div>);
}
function RateSlide({ ctx, touch }) {
  const [rate, setRate] = useState(ctx.s.rate);
  const x = calc(ctx.s, { rate }), ti = x.pi * ctx.s.term * 12 - x.loan;
  return (<div><Slide label="Interest rate" value={rate} set={(v) => { setRate(v); touch(); }} min={3} max={9} step={0.125} fmt={(v) => v.toFixed(2) + "%"} />
    <div className="ln-pair"><div><span>Monthly payment</span><b>{m$(x.pi)}</b></div><div><span>Interest over {ctx.s.term} years</span><b>{m$(ti)}</b></div></div>
    <p className="ln-out">Of every $1 you repay, about {Math.round((ti / (ti + x.loan)) * 100)}¢ is interest.</p></div>);
}
function CostStack({ ctx, touch }) {
  const [real, setReal] = useState(false); const c = ctx.c;
  const parts = [{ l: "Loan payment", v: c.pi, c: "#1740ff" }, ...(real ? [{ l: "Tax", v: c.tax, c: "#7f8cff" }, { l: "Insurance", v: c.ins, c: "#9aa3b8" }, ...(c.pmi ? [{ l: "Mortgage insurance", v: c.pmi, c: "#b7bfd2" }] : []), { l: "Upkeep", v: c.maint, c: "#20c28a" }, { l: "Utilities", v: ctx.s.utilities, c: "#f0b429" }] : [])];
  return (<div><div className="ln-seg"><button type="button" className={!real ? "on" : ""} onClick={() => { setReal(false); touch(); }}>What most ads show</button><button type="button" className={real ? "on" : ""} onClick={() => { setReal(true); touch(); }}>What it really costs</button></div>
    <Bar parts={parts} /><p className="ln-out">{real ? `${m$(c.ownership)} a month, which is ${m$(c.ownership - c.pi)} more than the loan payment.` : `${m$(c.pi)} a month. Looks friendly. Tap the other tab.`}</p></div>);
}
function Futures({ ctx, touch }) {
  const [b, setB] = useState(ctx.s.price + 50000); const A = ctx.c, B = calc(ctx.s, { price: b });
  const room = (x) => x.takeHome - x.essentials - ctx.s.saving;
  return (<div><Slide label="Future B: a home at" value={b} set={(v) => { setB(v); touch(); }} min={150000} max={900000} step={5000} />
    <div className="ln-pair"><div><span>A · {m$(ctx.s.price)}</span><b>{m$(room(A))}</b><small>room each month</small></div><div><span>B · {m$(b)}</span><b className={room(B) < 0 ? "neg" : ""}>{m$(room(B))}</b><small>room each month</small></div></div>
    <p className="ln-out">Five years apart: {m$((room(A) - room(B)) * 60)} of room. Neither is wrong. It is a trade.</p></div>);
}
function DebtDti({ ctx, touch }) {
  const [cut, setCut] = useState(0); const c = ctx.c, back = (c.housing + Math.max(0, c.debts - cut)) / c.gross;
  return (<div><Slide label="Debt you pay off, per month" value={cut} set={(v) => { setCut(v); touch(); }} min={0} max={Math.max(50, c.debts)} step={25} />
    <div className="ln-pair"><div><span>Debt-to-income</span><b className={back > 0.43 ? "neg" : ""}>{pct(back)}</b></div><div><span>Lenders like</span><b>under 36%</b></div></div>
    <p className="ln-out">{back <= 0.36 ? "Inside the comfortable range." : back <= 0.43 ? "A stretch. Some lenders say yes." : "Above where most lenders stop."}</p></div>);
}
function Runway({ ctx, touch }) {
  const [cash, setCash] = useState(ctx.s.cash); const c = ctx.c, months = (cash - c.cashToClose) / c.essentials;
  return (<div><Slide label="Cash you keep after closing" value={cash} set={(v) => { setCash(v); touch(); }} min={0} max={250000} step={1000} />
    <div className="ln-pair"><div><span>After closing</span><b>{m$(cash - c.cashToClose)}</b></div><div><span>Bills covered for</span><b className={months < 3 ? "neg" : ""}>{months > 0 ? months.toFixed(1) : "0"} months</b></div></div>
    <p className="ln-out">If your pay stopped today, that is how long your bills ({m$(c.essentials)} a month) would last.</p></div>);
}
function BreakEven({ ctx, touch }) {
  const [fee, setFee] = useState(4000); const lo = calc(ctx.s, { rate: ctx.s.rate - 0.5 }), save = ctx.c.pi - lo.pi, be = save > 0 ? fee / save : Infinity;
  return (<div><Slide label="Extra fees for the lower rate" value={fee} set={(v) => { setFee(v); touch(); }} min={0} max={12000} step={250} />
    <div className="ln-pair"><div><span>You save each month</span><b>{m$(save)}</b></div><div><span>It pays for itself in</span><b>{Number.isFinite(be) ? Math.ceil(be) + " months" : "never"}</b></div></div>
    <p className="ln-out">If you might move or refinance before then, the cheaper rate costs you. The honest answer depends on how long you'll stay.</p></div>);
}

/* ---------- the modules ---------- */
export const MODULES = [
  { id: "finances", title: "Understand your finances", blurb: "What you really keep, and where it goes.", min: 6, steps: (x) => [
    { type: "video", q: "What does a budget mean?", scenes: DEFINE.finances(x) },
    { type: "video", q: "Watch first: where your money really goes", scenes: VIDEOS.finances(x) },
    { type: "guess", q: "Out of every $100 you earn before tax, how much do you think you keep?", min: 50, max: 100, step: 1, fmt: (v) => "$" + v, answer: 100 - x.s.taxRate, why: (a) => `With the tax rate in your numbers, you keep about $${a}. A lender talks about your income before tax. Your life runs on what's left.` },
    { type: "explore", q: "Where does your month go?", hint: `Each month you take home ${m$(x.c.takeHome)}. Your home, your debts and your saving are paid first. "Everyday living" is food, fuel and fun. Drag it and the green bar shows what is left over for you.`, node: (t) => <SpendBar ctx={x} touch={t} /> },
    { type: "choice", q: `A lender says you earn ${m$(x.c.gross)} a month. Which number should your own budget use?`, options: ["The number before tax", "The number after tax (take-home)", "Whichever is bigger"], correct: 1, why: `Plan with take-home (${m$(x.c.takeHome)}). Lenders use the bigger number to size your loan, not to tell you what you can safely spend.` },
    { type: "quiz", qs: [{ q: "Which is NOT part of your monthly obligations?", o: ["Student loan payment", "Groceries", "Your yearly bonus you hope for"], a: 2, why: "Plan with money you can count on, not money you hope for." }, { q: "Why keep a cash safety net?", o: ["It earns the highest interest", "It covers bills if income stops", "Lenders require exactly 6 months"], a: 1, why: "It keeps one surprise from becoming a crisis." }] },
  ] },
  { id: "borrowing", title: "Understand what you're borrowing", blurb: "Rates, interest and what a loan really costs.", min: 6, steps: (x) => [
    { type: "video", q: "What does a loan mean?", scenes: DEFINE.borrowing(x) },
    { type: "video", q: "Watch first: what a loan really costs", scenes: VIDEOS.borrowing(x) },
    { type: "guess", q: `You borrow ${m$(x.c.loan)} at ${x.s.rate}% for ${x.s.term} years. How much interest will you pay in total?`, min: 0, max: Math.round(x.c.loan * 1.6 / 1000) * 1000, step: 1000, fmt: m$, answer: Math.round(x.totalInterest), why: (a) => `About ${m$(a)}, nearly ${Math.round((a / x.c.loan) * 100)}% of what you borrowed. That is why a small change in rate matters so much.` },
    { type: "explore", q: "What does one point of rate do?", hint: "The interest rate is the price of borrowing. Drag it up and down: the first number is what you pay each month, the second is all the interest you pay by the end.", node: (t) => <RateSlide ctx={x} touch={t} /> },
    { type: "watch", q: "APR in 30 seconds", frames: ["The rate is the price of the loan itself.", "APR adds the loan's fees, spread over the years, into one number.", "So compare APR to APR: a low rate with high fees can cost more."] },
    { type: "quiz", qs: [{ q: "A lower rate always means a cheaper loan.", o: ["True", "False: fees can outweigh it"], a: 1, why: "That is exactly why APR exists." }, { q: "What happens to total interest on a 15-year loan vs 30?", o: ["Much lower", "About the same", "Higher"], a: 0, why: "Higher monthly payment, far less interest." }] },
  ] },
  { id: "cost", title: "Know the complete cost", blurb: "Everything owning adds besides the loan.", min: 6, steps: (x) => [
    { type: "video", q: "What does total cost mean?", scenes: DEFINE.cost(x) },
    { type: "video", q: "Watch first: everything owning adds", scenes: VIDEOS.cost(x) },
    { type: "multi", q: "Besides the loan payment, what else do you pay every month to own a home? Pick everything you think applies.", options: [{ l: "Property tax", y: true }, { l: "Insurance", y: true }, { l: "Repairs and upkeep", y: true }, { l: "Utilities", y: true }, { l: "A fee to Opendoor for owning", y: false }], why: `Four of those are real. For your home: tax ${m$(x.c.tax)}, insurance ${m$(x.c.ins)}, upkeep ${m$(x.c.maint)}, utilities ${m$(x.s.utilities)}${x.c.pmi ? `, mortgage insurance ${m$(x.c.pmi)}` : ""}.` },
    { type: "explore", q: "What most ads show, and what it really costs", hint: "Ads show only the loan payment. Tap the second tab to add everything else you pay every month.", node: (t) => <CostStack ctx={x} touch={t} /> },
    { type: "quiz", qs: [{ q: "Which cost is easiest to forget?", o: ["The loan payment", "Repairs and upkeep", "The down payment"], a: 1, why: "Plan about 1% of the price per year." }, { q: "Closing costs are paid…", o: ["Monthly", "Once, at the start", "Never, the seller pays all"], a: 1, why: `About ${m$(x.c.closing)} on your numbers.` }] },
  ] },
  { id: "tradeoffs", title: "Understand your trade-offs", blurb: "What a bigger home costs the rest of your life.", min: 6, steps: (x) => [
    { type: "video", q: "What does a trade-off mean?", scenes: DEFINE.tradeoffs(x) },
    { type: "video", q: "Watch first: what a bigger home trades away", scenes: VIDEOS.tradeoffs(x) },
    { type: "guess", q: `A home $50,000 pricier than ${m$(x.s.price)}. How much more does it cost each month to own?`, min: 0, max: 800, step: 10, fmt: m$, answer: Math.round(calc(x.s, { price: x.s.price + 50000 }).ownership - x.c.ownership), why: (a) => `About ${m$(a)} more a month, or ${m$(a * 60)} over five years. That is the trade, in cash.` },
    { type: "explore", q: "Two futures, side by side", hint: "Future A is the home you have in mind. Drag Future B to a different price and compare the money you would have left each month.", node: (t) => <Futures ctx={x} touch={t} /> },
    { type: "choice", q: "You find a bigger home you love. What's the best first move?", options: ["Apply right away", "See what it would take from your other priorities", "Wait for a price drop"], correct: 1, why: "Not a no. A pause to see the real price in travel, savings and freedom." },
    { type: "quiz", qs: [{ q: "Opportunity cost is…", o: ["The cheapest option", "The value of what you give up by choosing", "A lender fee"], a: 1, why: "The next-best thing you didn't pick." }, { q: "Is the cheaper home always the better choice?", o: ["Yes", "No, it depends on what you value"], a: 1, why: "Neither future is inherently better." }] },
  ] },
  { id: "eligibility", title: "Understand your eligibility", blurb: "Debt-to-income, credit and what lenders look at.", min: 6, steps: (x) => [
    { type: "video", q: "What does eligible mean?", scenes: DEFINE.eligibility(x) },
    { type: "video", q: "Watch first: what lenders look at", scenes: VIDEOS.eligibility(x) },
    { type: "guess", q: "What share of your income before tax would housing plus all your debts take with this home?", min: 10, max: 70, step: 1, fmt: (v) => v + "%", answer: Math.round(x.c.back * 100), why: (a) => `${a}%. Lenders call this debt-to-income. Under 36% is comfortable and most stop near 43%.` },
    { type: "explore", q: "Pay down debt, watch your ratio", hint: "Lenders compare what you owe each month to what you earn. Drag to pay off some monthly debt and watch that share fall.", node: (t) => <DebtDti ctx={x} touch={t} /> },
    { type: "choice", q: "You're approved for more than you planned. What does that tell you?", options: ["That you can safely spend it", "That the bank is willing to lend it", "That your budget is wrong"], correct: 1, why: "Qualifying is not the same as affording. Your own budget decides." },
    { type: "quiz", qs: [{ q: "Debt-to-income compares…", o: ["Debt to savings", "Monthly debts to monthly income", "Price to income"], a: 1, why: "What you owe each month against what you earn before tax." }, { q: "A bigger down payment can…", o: ["Lower your payment", "Raise your rate always", "Do nothing"], a: 0, why: "And may remove mortgage insurance at 20%." }] },
  ] },
  { id: "uncertainty", title: "Prepare for uncertainty", blurb: "Plan for the month nothing goes to plan.", min: 6, steps: (x) => [
    { type: "video", q: "What does uncertainty mean?", scenes: DEFINE.uncertainty(x) },
    { type: "video", q: "Watch first: the month nothing goes to plan", scenes: VIDEOS.uncertainty(x) },
    { type: "choice", q: "Your income drops 20% for 3 months. What do you reach for first?", options: ["A credit card", "Your safety net", "Selling the home"], correct: 1, why: `That is what the net is for. After closing you'd have ${m$(x.s.cash - x.c.cashToClose)}, which covers about ${Math.max(0, (x.s.cash - x.c.cashToClose) / x.c.essentials).toFixed(1)} months of bills.` },
    { type: "explore", q: "How long could your cash last?", hint: "After you pay to close, the cash you keep is your safety net. Drag it to see how many months of bills it would cover if your pay stopped.", node: (t) => <Runway ctx={x} touch={t} /> },
    { type: "guess", q: "How many months of bills would you want in reserve?", min: 0, max: 12, step: 1, fmt: (v) => v + " mo", answer: 6, why: () => "Most advocates say 3 to 6, more if your income varies. There's no wrong number, only one you can sleep on." },
    { type: "quiz", qs: [{ q: "A $10,000 repair appears. Where does it come from?", o: ["Your safety net, by design", "A new loan always", "You skip the mortgage"], a: 0, why: "A net exists for this. Rebuild it after." }, { q: "A rate that can rise is called…", o: ["Fixed", "Adjustable", "Capped by law"], a: 1, why: "Plan for the higher payment, not only the starting one." }] },
  ] },
  { id: "decide", title: "Make an independent decision", blurb: "Compare loans without sales pressure.", min: 6, steps: (x) => [
    { type: "video", q: "What is an independent decision?", scenes: DEFINE.decide(x) },
    { type: "video", q: "Watch first: how to compare loans fairly", scenes: VIDEOS.decide(x) },
    { type: "choice", q: "Loan A has a lower rate and $4,000 extra fees. Loan B has a higher rate and no fees. Which is cheaper?", options: ["A, always", "B, always", "It depends on how long you'll stay"], correct: 2, why: "Fees are paid up front, savings arrive monthly. Where they cross is the break-even." },
    { type: "explore", q: "Find the break-even", hint: "A lower rate can come with extra fees. Break-even is how many months of savings it takes to earn those fees back.", node: (t) => <BreakEven ctx={x} touch={t} /> },
    { type: "watch", q: "Spotting an incentive", frames: ["Someone may be paid more when you choose a certain loan.", "Ask: what changes for you if I say no?", "A good advisor welcomes the question."] },
    { type: "quiz", qs: [{ q: "Which is a healthy question to ask a lender?", o: ["What's your best offer today only?", "What are all the fees, and what if I walk away?"], a: 1, why: "Pressure shrinks when you ask for the full picture." }, { q: "Not buying yet can be…", o: ["A failure", "A good, informed decision"], a: 1, why: "Informed non-conversion is a successful outcome." }] },
  ] },
];

/* the retention check: opens a day after the last module, with fresh numbers, so it tests memory and not the clock */
export const retentionQs = (x) => [
  { q: `With your numbers, about what share of your income before tax goes to housing plus debts?`, o: [pct(x.c.back), pct(x.c.back * 0.6), pct(x.c.back * 1.4)], a: 0, why: "Housing plus debts, over income before tax." },
  { q: "Which does NOT belong in what owning costs each month?", o: ["Upkeep", "Property tax", "Your car's tank of gas"], a: 2, why: "That is everyday living, not the home." },
  { q: "A bigger home is approved. What decides if you can afford it?", o: ["The lender's number", "Your own budget"], a: 1, why: "Qualifying isn't affording." },
];
export const rewardValue = (s0) => { const base = calc(s0), less = calc(s0, { rate: s0.rate - REWARD_POINTS }); return { monthly: base.pi - less.pi, total: (base.pi - less.pi) * s0.term * 12 }; };
