import { calc, m$, pct } from "./homeMath";

/* Seven short explainers, one per module, in plain words and with the learner's own numbers.
   Colours: blues for money going out, green for what is left, grey for what is outside the story. */
const B = "#142bd7", B2 = "#4f66f2", B3 = "#9fb0fa", G = "#20c28a", GR = "#b7bfd2";
const mo = (n) => m$(n) + " a month";

export const VIDEOS = {
  finances: (x) => { const c = x.c, tax = c.gross - c.takeHome; return [
    { head: "1. What a lender sees", say: `You earn about ${m$(c.gross)} a month before tax. That is the number a lender looks at.`, big: { label: "Pay before tax, each month", value: c.gross }, parts: [{ l: "Before tax", v: c.gross, c: B }] },
    { head: "2. What you actually get", say: `Tax takes about ${m$(tax)}. What lands in your account, ${m$(c.takeHome)}, is called take-home pay. Your life runs on this number.`, big: { label: "Take-home pay", value: c.takeHome }, parts: [{ l: "Tax", v: tax, c: GR }, { l: "Take-home", v: c.takeHome, c: B }] },
    { head: "3. Bills come out first", say: `From take-home, your home costs ${m$(c.ownership)}, debts ${m$(c.debts)}, everyday living ${m$(c.living)} and saving ${m$(x.s.saving)}.`, parts: [{ l: "Your home", v: c.ownership, c: B }, { l: "Debts", v: c.debts, c: B2 }, { l: "Everyday living", v: c.living, c: B3 }, { l: "Saving", v: x.s.saving, c: GR }, { l: "Left over", v: Math.max(0, c.breathing), c: G }] },
    { head: "4. What is left is your breathing room", say: c.breathing >= 0 ? `After everything, about ${m$(c.breathing)} is left each month. That is the room you have for surprises.` : `After everything you would be short by ${m$(-c.breathing)} a month. That is the sign this budget is too tight.`, big: { label: c.breathing >= 0 ? "Left over each month" : "Short each month", value: Math.abs(c.breathing) }, note: "Plan with take-home pay, not the number before tax." },
  ]; },

  borrowing: (x) => { const c = x.c, up = calc(x.s, { rate: x.s.rate + 0.5 }), more = (up.pi - c.pi) * x.s.term * 12; return [
    { head: "1. You borrow money", say: `To buy, you borrow ${m$(c.loan)} after your down payment. That amount is called the loan, or principal.`, big: { label: "The loan", value: c.loan }, parts: [{ l: "Borrowed", v: c.loan, c: B }] },
    { head: "2. The rate is the price", say: `The bank charges ${x.s.rate}% a year for lending it. Spread over ${x.s.term} years, your payment is about ${m$(c.pi)} a month.`, big: { label: "Loan payment, each month", value: c.pi } },
    { head: "3. Interest adds up", say: `Over ${x.s.term} years you repay ${m$(c.loan + x.totalInterest)}. ${m$(x.totalInterest)} of that is interest, the price of borrowing.`, big: { label: "Interest you pay in total", value: x.totalInterest }, parts: [{ l: "The loan itself", v: c.loan, c: B }, { l: "Interest", v: x.totalInterest, c: B3 }] },
    { head: "4. A small change is a big deal", say: `A half point higher rate adds about ${m$(up.pi - c.pi)} a month, or ${m$(more)} over the whole loan.`, big: { label: "Extra interest from +0.5%", value: more }, note: "This is why even a small rate cut matters." },
  ]; },

  cost: (x) => { const c = x.c; const base = [{ l: "Loan payment", v: c.pi, c: B }]; const withTax = [...base, { l: "Property tax", v: c.tax, c: B2 }, { l: "Insurance", v: c.ins, c: B3 }]; const all = [...withTax, ...(c.pmi ? [{ l: "Mortgage insurance", v: c.pmi, c: GR }] : []), { l: "Upkeep", v: c.maint, c: "#7e8bb8" }, { l: "Utilities", v: x.s.utilities, c: "#5a6794" }]; return [
    { head: "1. What the ad shows", say: `Ads show the loan payment, ${m$(c.pi)} a month. It looks friendly, but it is only the start.`, big: { label: "Loan payment", value: c.pi }, parts: base },
    { head: "2. Add tax and insurance", say: `You also pay property tax and home insurance. That is another ${m$(c.tax + c.ins)} every month.`, parts: withTax },
    { head: "3. Add upkeep and bills", say: `${c.pmi ? "A down payment under 20% adds mortgage insurance. " : ""}Then repairs and utilities. Plan about 1% of the price each year for upkeep.`, parts: all },
    { head: "4. What it really costs", say: `Altogether, owning this home costs about ${m$(c.ownership)} a month. That is ${m$(c.ownership - c.pi)} more than the loan payment alone.`, big: { label: "The real monthly cost", value: c.ownership }, note: "Use this number to decide, not the one in the ad." },
  ]; },

  tradeoffs: (x) => { const A = x.c, B = calc(x.s, { price: x.s.price + 50000 }), ra = A.takeHome - A.essentials - x.s.saving, rb = B.takeHome - B.essentials - x.s.saving; return [
    { head: "1. Money has one budget", say: `Every dollar can only be spent once. After your essentials and saving, you have ${m$(ra)} of room each month at ${m$(x.s.price)}.`, big: { label: "Room each month today", value: ra, fmt: (v) => (ra < 0 ? "-" : "") + m$(v) } },
    { head: "2. A bigger home takes room", say: `A home ${m$(50000)} more expensive costs about ${m$(B.ownership - A.ownership)} more each month. Your room becomes ${m$(rb)}.`, parts: [{ l: "Room at current home", v: Math.max(0, ra), c: B }, { l: "Room at bigger home", v: Math.max(0, rb), c: B3 }] },
    { head: "3. Five years is a long time", say: `That difference adds up to ${m$((ra - rb) * 60)} over five years. That is trips, savings or a safety net.`, big: { label: "Given up over 5 years", value: (ra - rb) * 60 } },
    { head: "4. It is a trade, not a mistake", say: "Neither choice is wrong. The point is to choose on purpose, knowing what you give up. That is called opportunity cost.", note: "Opportunity cost: the value of the next-best thing you did not pick." },
  ]; },

  eligibility: (x) => { const c = x.c, rest = Math.max(0, c.gross - c.housing - c.debts); return [
    { head: "1. A lender asks one question", say: "Does this person earn enough to carry the home and the debts they already have?", note: "They answer it with a simple ratio." },
    { head: "2. Add up the monthly commitments", say: `Housing is ${m$(c.housing)} and your debts are ${m$(c.debts)}. Together that is ${m$(c.housing + c.debts)} of your ${m$(c.gross)} pay before tax.`, parts: [{ l: "Housing", v: c.housing, c: B }, { l: "Debts", v: c.debts, c: B2 }, { l: "Rest of your pay", v: rest, c: GR }] },
    { head: "3. That share is debt-to-income", say: `${pct(c.back)} of your pay is committed. Lenders like it under 36%, and most stop at about 43%.`, big: { label: "Debt-to-income", value: c.back * 100, fmt: (v) => v.toFixed(1) + "%" }, parts: [{ l: "Committed", v: c.housing + c.debts, c: B }, { l: "Free", v: rest, c: GR }], marker: { at: 0.36, label: "36%" } },
    { head: "4. Approved is not affordable", say: "A lender can say yes to more than your life can carry. They size the loan on pay before tax. You live on take-home. Check your own budget too.", note: "Paying down debt lowers the ratio, which can help you qualify." },
  ]; },

  uncertainty: (x) => { const c = x.c, runway = Math.max(0, c.runway); return [
    { head: "1. Plans change", say: "A job pause, a medical bill or a broken roof. Life does not follow the plan, so the plan needs a cushion.", note: "That cushion is cash you keep after you buy." },
    { head: "2. Your cushion", say: `After closing you would keep about ${m$(Math.max(0, c.afterClose))}. Your bills are ${m$(c.essentials)} a month.`, big: { label: "Cash left after closing", value: Math.max(0, c.afterClose) } },
    { head: "3. How long it lasts", say: `That covers about ${runway.toFixed(1)} months of bills if pay stopped. Most advocates suggest 3 to 6.`, big: { label: "Months covered", value: runway, fmt: (v) => v.toFixed(1) + " mo" }, parts: [{ l: "Covered", v: runway, c: G, t: runway.toFixed(1) + " mo" }, { l: "To reach 6 months", v: Math.max(0, 6 - runway), c: GR, t: Math.max(0, 6 - runway).toFixed(1) + " mo" }] },
    { head: "4. Build it before you need it", say: "A $10,000 surprise repair should come out of the cushion, not a credit card. Decide how big yours should be now.", note: "A safety net turns a crisis into an inconvenience." },
  ]; },

  decide: (x) => { const lo = calc(x.s, { rate: x.s.rate - 0.5 }), save = x.c.pi - lo.pi, be = save > 0 ? Math.ceil(4000 / save) : null; return [
    { head: "1. Two offers, one choice", say: "Loan A has a lower rate but $4,000 in fees. Loan B has a higher rate and no fees.", parts: [{ l: "Loan A: lower rate", v: 1, c: B, t: "+ $4,000 fees" }, { l: "Loan B: higher rate", v: 1, c: B3, t: "no fees" }] },
    { head: "2. The lower rate saves each month", say: `Loan A saves you about ${m$(save)} a month on the payment.`, big: { label: "Saved each month with A", value: save } },
    { head: "3. But the fees must be earned back", say: be ? `Fees of $4,000 divided by ${m$(save)} a month is about ${be} months. That is the break-even point.` : "With these numbers the savings never cover the fees.", big: be ? { label: "Break-even", value: be, fmt: (v) => Math.round(v) + " months" } : undefined },
    { head: "4. So it depends on how long you stay", say: "If you will keep the loan longer than the break-even, A is cheaper. If you might move or refinance sooner, B wins. Ask: what are all the fees, and what changes if I walk away?", note: "A good advisor welcomes that question." },
  ]; },
};
