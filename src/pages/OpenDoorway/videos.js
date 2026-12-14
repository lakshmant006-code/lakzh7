import { calc, m$, pct } from "./homeMath";

/* Seven short explainers, one per module. The narration is recorded (voice: Andrew, ElevenLabs) and has no numbers in it,
   so it is always true; the learner's own numbers show on screen. Each scene's audio is /open-doorway/voice/<module>-<n>.mp3. */
const B = "#142bd7", B2 = "#4f66f2", B3 = "#9fb0fa", G = "#20c28a", GR = "#b7bfd2";
const sc = (mod, n, o) => ({ audio: `/open-doorway/voice/${mod}-${n}.mp3`, ...o });

export const VIDEOS = {
  finances: (x) => { const c = x.c, tax = c.gross - c.takeHome; return [
    sc("finances", 1, { head: "1. What a lender sees", say: "A lender looks at what you earn each month before tax. Hold on to that number, because it isn't the one you live on.", big: { label: "Your pay before tax, each month", value: c.gross }, parts: [{ l: "Before tax", v: c.gross, c: B }] }),
    sc("finances", 2, { head: "2. What you actually get", say: "Tax comes out first. What lands in your account is called take-home pay, and that is the number your life actually runs on.", big: { label: "Your take-home pay", value: c.takeHome }, parts: [{ l: "Tax", v: tax, c: GR }, { l: "Take-home", v: c.takeHome, c: B }] }),
    sc("finances", 3, { head: "3. Bills come out first", say: "Then the bills come out of take-home: your home, any debts, everyday living, and your saving. Each one takes its share.", parts: [{ l: "Your home", v: c.ownership, c: B }, { l: "Debts", v: c.debts, c: B2 }, { l: "Everyday living", v: c.living, c: B3 }, { l: "Saving", v: x.s.saving, c: GR }, { l: "Left over", v: Math.max(0, c.breathing), c: G }] }),
    sc("finances", 4, { head: "4. What is left is your breathing room", say: "Whatever is left is your breathing room. If it's thin, or below zero, the budget is too tight, even if a lender says yes.", big: { label: c.breathing >= 0 ? "Left over each month" : "Short each month", value: Math.abs(c.breathing) }, note: "Plan with take-home pay, not the number before tax." }),
  ]; },

  borrowing: (x) => { const c = x.c, up = calc(x.s, { rate: x.s.rate + 0.5 }), more = (up.pi - c.pi) * x.s.term * 12; return [
    sc("borrowing", 1, { head: "1. You borrow money", say: "To buy a home you borrow money. That amount, after your down payment, is called the loan, or the principal.", big: { label: "Your loan", value: c.loan }, parts: [{ l: "Borrowed", v: c.loan, c: B }] }),
    sc("borrowing", 2, { head: "2. The rate is the price", say: "The bank charges a rate for lending it. Spread over many years, that rate and the loan set your monthly payment.", big: { label: `Loan payment at ${x.s.rate}%, each month`, value: c.pi }, note: `Over ${x.s.term} years.` }),
    sc("borrowing", 3, { head: "3. Interest adds up", say: "Add up all those payments and you repay more than you borrowed. The extra is interest, the price of borrowing.", big: { label: "Interest you pay in total", value: x.totalInterest }, parts: [{ l: "The loan itself", v: c.loan, c: B }, { l: "Interest", v: x.totalInterest, c: B3 }] }),
    sc("borrowing", 4, { head: "4. A small change is a big deal", say: "Even a small rise in the rate adds up. Half a percentage point can cost thousands of dollars over the life of the loan.", big: { label: "Extra interest from a half point more", value: more }, note: `That is ${m$(up.pi - c.pi)} more every month.` }),
  ]; },

  cost: (x) => { const c = x.c; const base = [{ l: "Loan payment", v: c.pi, c: B }]; const withTax = [...base, { l: "Property tax", v: c.tax, c: B2 }, { l: "Insurance", v: c.ins, c: B3 }]; const all = [...withTax, ...(c.pmi ? [{ l: "Mortgage insurance", v: c.pmi, c: GR }] : []), { l: "Upkeep", v: c.maint, c: "#7e8bb8" }, { l: "Utilities", v: x.s.utilities, c: "#5a6794" }]; return [
    sc("cost", 1, { head: "1. What the ad shows", say: "Ads usually show only the loan payment. It looks friendly, but it's only the start.", big: { label: "Loan payment", value: c.pi }, parts: base }),
    sc("cost", 2, { head: "2. Add tax and insurance", say: "On top of the loan, you pay property tax and home insurance, every single month.", parts: withTax }),
    sc("cost", 3, { head: "3. Add upkeep and bills", say: "Then add upkeep and repairs, utilities, and sometimes mortgage insurance if your down payment is small.", parts: all }),
    sc("cost", 4, { head: "4. What it really costs", say: "Together, that is what the home really costs each month. Decide with that number, not the one in the ad.", big: { label: "The real monthly cost", value: c.ownership }, note: `${m$(c.ownership - c.pi)} more than the loan payment alone.` }),
  ]; },

  tradeoffs: (x) => { const A = x.c, B = calc(x.s, { price: x.s.price + 50000 }), ra = A.takeHome - A.essentials - x.s.saving, rb = B.takeHome - B.essentials - x.s.saving; return [
    sc("tradeoffs", 1, { head: "1. Money has one budget", say: "You only have one budget. After your essentials and saving, whatever remains is your room each month.", big: { label: "Room each month today", value: ra, fmt: (v) => (ra < 0 ? "-" : "") + m$(v) } }),
    sc("tradeoffs", 2, { head: "2. A bigger home takes room", say: "A more expensive home takes a bite out of that room, every month, for years.", parts: [{ l: "Room at your price", v: Math.max(0, ra), c: B }, { l: "Room at $50,000 more", v: Math.max(0, rb), c: B3 }], note: `A home $50,000 pricier costs about ${m$(B.ownership - A.ownership)} more each month.` }),
    sc("tradeoffs", 3, { head: "3. Five years is a long time", say: "Over five years, that bite adds up to real money. Trips, savings, or a safety net you gave up.", big: { label: "Given up over 5 years", value: Math.max(0, (ra - rb) * 60) } }),
    sc("tradeoffs", 4, { head: "4. It is a trade, not a mistake", say: "Neither choice is wrong. The point is to choose on purpose, knowing what you give up. That's called opportunity cost.", note: "Opportunity cost: the value of the next-best thing you did not pick." }),
  ]; },

  eligibility: (x) => { const c = x.c, rest = Math.max(0, c.gross - c.housing - c.debts); return [
    sc("eligibility", 1, { head: "1. A lender asks one question", say: "A lender asks one question: can this person carry the home on top of the debts they already have?", note: "They answer it with a simple ratio." }),
    sc("eligibility", 2, { head: "2. Add up the monthly commitments", say: "They add up your monthly housing cost and your monthly debts, and compare that total with your pay before tax.", parts: [{ l: "Housing", v: c.housing, c: B }, { l: "Debts", v: c.debts, c: B2 }, { l: "Rest of your pay", v: rest, c: GR }] }),
    sc("eligibility", 3, { head: "3. That share is debt-to-income", say: "That share is your debt-to-income ratio. Lenders like it under thirty-six percent, and most stop around forty-three.", big: { label: "Your debt-to-income", value: c.back * 100, fmt: (v) => v.toFixed(1) + "%" }, parts: [{ l: "Committed", v: c.housing + c.debts, c: B }, { l: "Free", v: rest, c: GR }], marker: { at: 0.36, label: "36%" } }),
    sc("eligibility", 4, { head: "4. Approved is not affordable", say: "Being approved doesn't mean it's affordable. Lenders size the loan on pay before tax, but you live on take-home. Check your own budget too.", note: "Paying down debt lowers the ratio, which can help you qualify." }),
  ]; },

  uncertainty: (x) => { const c = x.c, runway = Math.max(0, c.runway); return [
    sc("uncertainty", 1, { head: "1. Plans change", say: "Plans change. A job pause, a medical bill, a broken roof. A good plan has a cushion for the month nothing goes right.", note: "That cushion is cash you keep after you buy." }),
    sc("uncertainty", 2, { head: "2. Your cushion", say: "That cushion is the cash you keep after you buy. Compare it with what your bills cost each month.", big: { label: "Cash left after closing", value: Math.max(0, c.afterClose) }, note: `Your bills: ${m$(c.essentials)} a month.` }),
    sc("uncertainty", 3, { head: "3. How long it lasts", say: "Divide one by the other and you get the months you could cover if your pay stopped. Most advocates suggest three to six.", big: { label: "Months covered", value: runway, fmt: (v) => v.toFixed(1) + " mo" }, parts: [{ l: "Covered", v: runway, c: G, t: runway.toFixed(1) + " mo" }, { l: "To reach 6 months", v: Math.max(0, 6 - runway), c: GR, t: Math.max(0, 6 - runway).toFixed(1) + " mo" }] }),
    sc("uncertainty", 4, { head: "4. Build it before you need it", say: "Build that cushion before you need it, so a surprise repair becomes an inconvenience, not a crisis.", note: "A safety net turns a crisis into an inconvenience." }),
  ]; },

  decide: (x) => { const lo = calc(x.s, { rate: x.s.rate - 0.5 }), save = x.c.pi - lo.pi, be = save > 0 ? Math.ceil(4000 / save) : null; return [
    sc("decide", 1, { head: "1. Two offers, one choice", say: "Here are two offers. Loan A has a lower rate but extra fees up front. Loan B has a higher rate and no fees.", parts: [{ l: "Loan A: lower rate", v: 1, c: B, t: "+ $4,000 fees" }, { l: "Loan B: higher rate", v: 1, c: B3, t: "no fees" }] }),
    sc("decide", 2, { head: "2. The lower rate saves each month", say: "The lower rate saves you money on the payment, every month.", big: { label: "Saved each month with Loan A", value: save } }),
    sc("decide", 3, { head: "3. But the fees must be earned back", say: "But the fees have to be earned back. Divide the fees by the monthly saving and you get the break-even point.", big: be ? { label: "Break-even", value: be, fmt: (v) => Math.round(v) + " months" } : undefined, note: be ? `$4,000 of fees ÷ ${m$(save)} a month.` : "With these numbers the savings never cover the fees." }),
    sc("decide", 4, { head: "4. It depends on how long you stay", say: "If you'll keep the loan longer than that, A is cheaper. If you might move or refinance sooner, B wins. Always ask what every fee is, and what happens if you walk away.", note: "A good advisor welcomes that question." }),
  ]; },
};

const dsc = (mod, n, o) => ({ audio: `/open-doorway/voice/${mod}-def-${n}.mp3`, ...o });

/* "What does it mean?" — a ~30 second plain-language definition for each module (voice: Andrew, ElevenLabs). */
export const DEFINE = {
  finances: () => [
    dsc("finances", 1, { head: "What does \"budget\" mean?", say: "Let's start with a word everyone uses: budget. A budget is not about saving, and it is not about spending less. It is simply a plan for your money.", term: { word: "Budget", def: "A plan for your money." }, nots: ["Not saving", "Not spending less"] }),
    dsc("finances", 2, { head: "A plan, decided before the month", say: "Before the month starts, you decide where each dollar goes: your home, your debts, everyday life, and your future. Nothing is left to chance.", chips: ["Your home", "Your debts", "Everyday life", "Your future"] }),
    dsc("finances", 3, { head: "The one question it answers", say: "So a budget answers one question: after everything I owe, what is truly mine to use? Once you know that, every decision gets easier.", term: { word: "What is truly mine to use?", def: "After everything you owe." } }),
  ],
  borrowing: () => [
    dsc("borrowing", 1, { head: "What does \"a loan\" mean?", say: "A loan means borrowing money you don't have yet, and paying it back over many years. The amount you borrow is called the principal.", term: { word: "Principal", def: "The amount you borrow." } }),
    dsc("borrowing", 2, { head: "Interest is the price", say: "The lender charges you for waiting. That charge is the interest rate, and it's the price of the loan, just like a price tag.", term: { word: "Interest rate", def: "The price of borrowing." } }),
    dsc("borrowing", 3, { head: "Three things make a loan", say: "So a loan is three things: how much you borrow, how long you take, and what it costs. Change any one, and your monthly payment changes.", chips: ["How much", "How long", "What it costs"] }),
  ],
  cost: () => [
    dsc("cost", 1, { head: "What does \"total cost\" mean?", say: "The total cost of a home is more than its price. The price is just the first number you hear.", term: { word: "Price ≠ cost", def: "The price is only the first number." } }),
    dsc("cost", 2, { head: "What owning adds", say: "Owning also means paying tax, insurance, repairs, and utilities, again and again, for as long as you live there.", chips: ["Tax", "Insurance", "Repairs", "Utilities"] }),
    dsc("cost", 3, { head: "The number to compare", say: "Add them up each month and you see the true cost of owning. That is the number to compare against your budget, not the price tag.", term: { word: "True monthly cost", def: "Compare this with your budget." } }),
  ],
  tradeoffs: () => [
    dsc("tradeoffs", 1, { head: "What does \"trade-off\" mean?", say: "A trade-off means choosing one thing, and giving up another. It is not good or bad. It is simply how money works.", term: { word: "Trade-off", def: "Choose one thing, give up another." }, nots: ["Not good", "Not bad"] }),
    dsc("tradeoffs", 2, { head: "What you give up has a name", say: "Every dollar you commit to a home is a dollar you can't use for travel, saving, or other goals. Economists call that the opportunity cost.", term: { word: "Opportunity cost", def: "What you give up by choosing." }, chips: ["Travel", "Saving", "Other goals"] }),
    dsc("tradeoffs", 3, { head: "Ask one question", say: "So before you choose, ask: what am I giving up for this? If you're happy with the answer, it's the right trade for you.", term: { word: "What am I giving up?", def: "Happy with the answer? Then it's the right trade." } }),
  ],
  eligibility: () => [
    dsc("eligibility", 1, { head: "What does \"eligible\" mean?", say: "Eligibility means whether a lender is willing to lend to you. It's their decision, based on a few simple checks.", term: { word: "Eligible", def: "A lender is willing to lend to you." } }),
    dsc("eligibility", 2, { head: "What they check", say: "They look at your income, your debts, and your credit history. Together, these show how safely you can repay.", chips: ["Your income", "Your debts", "Your credit history"] }),
    dsc("eligibility", 3, { head: "Eligible is not affordable", say: "But being eligible does not mean it's affordable. Eligible is the lender's answer. Affordable is yours, and only you can decide it.", chips: ["Eligible: the lender's answer", "Affordable: yours"] }),
  ],
  uncertainty: () => [
    dsc("uncertainty", 1, { head: "What does \"uncertainty\" mean?", say: "Uncertainty means that things will not always go to plan. Jobs change, bills appear, and roofs leak.", term: { word: "Uncertainty", def: "Things won't always go to plan." }, chips: ["Jobs change", "Bills appear", "Roofs leak"] }),
    dsc("uncertainty", 2, { head: "Don't worry, prepare", say: "The answer is not to worry. It is to prepare. A cushion of savings turns a surprise into a small problem, not a crisis.", term: { word: "Cushion", def: "Savings that turn a crisis into a small problem." }, nots: ["Not worry"] }),
    dsc("uncertainty", 3, { head: "How to prepare", say: "Preparing means keeping a few months of bills in cash after you buy, and choosing a payment you could still carry on a harder month.", chips: ["A few months of bills in cash", "A payment you can still carry"] }),
  ],
  decide: () => [
    dsc("decide", 1, { head: "What does \"independent\" mean?", say: "Making an independent decision means choosing for yourself, with your own numbers, not because someone is pushing you.", term: { word: "Independent decision", def: "Your choice, your numbers." } }),
    dsc("decide", 2, { head: "What to ask", say: "Compare offers side by side. Ask what every fee is, how long you'll stay, and what happens if your plans change.", chips: ["What is every fee?", "How long will I stay?", "What if plans change?"] }),
    dsc("decide", 3, { head: "A calm decision", say: "A good decision feels calm, not rushed. You understand the choice, you know the trade, and you can explain why. That is what independence looks like.", chips: ["I understand it", "I know the trade", "I can explain why"] }),
  ],
};
