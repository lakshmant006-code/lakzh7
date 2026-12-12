/* The advocate's maths, all in one place so every number on the page can show how it was made.
   Simplified, hypothetical estimates for a concept: not financial advice. Real lenders weigh credit, loan type, reserves and more. */
export const DEFAULTS = {
  income: 110000, taxRate: 24,                       // annual gross income; a rough share lost to tax
  living: 2300, student: 450, other: 100,           // monthly: everyday living, student loans, other debts
  cash: 60000, saving: 800, reserveMonths: 6,       // cash saved today; monthly saving; months of expenses to keep in reserve
  price: 400000, down: 10, rate: 6.5, term: 30,     // the home and the loan
  taxPct: 1.1, insPct: 0.35, maintPct: 1.0, pmiPct: 0.7, closingPct: 3, hoa: 0, utilities: 150,
  baby: false, car: false, repair: false, jobChange: false,
};
export const PLANS = {
  baby: { label: "A baby", note: "+$900 a month of living costs", living: 900 },
  car: { label: "A new car", note: "+$450 a month of debt", debt: 450 },
  repair: { label: "A big repair", note: "$10,000 from your savings", once: 10000 },
  jobChange: { label: "A job change", note: "income 20% lower for 3 months", cut: 0.2 },
};
export const LIMITS = { front: 0.28, back: 0.36, frontMax: 0.36, backMax: 0.43 };   // common guidelines: 28/36 comfortable, up to about 36/43 a stretch

const pmt = (loan, ratePct, years) => { const r = ratePct / 1200, n = years * 12; return r ? (loan * r) / (1 - Math.pow(1 + r, -n)) : loan / n; };

export function calc(s, over = {}) {
  const v = { ...s, ...over };
  const gross = v.income / 12, takeHome = gross * (1 - v.taxRate / 100);
  const down = (v.price * v.down) / 100, loan = v.price - down, closing = (v.price * v.closingPct) / 100;
  const pi = pmt(loan, v.rate, v.term), tax = (v.price * v.taxPct) / 1200, ins = (v.price * v.insPct) / 1200;
  const pmi = v.down < 20 ? (loan * v.pmiPct) / 1200 : 0, maint = (v.price * v.maintPct) / 1200;
  const housing = pi + tax + ins + pmi + v.hoa;                  // what a lender counts
  const ownership = housing + maint + v.utilities;               // what owning really costs you each month
  const living = v.living + (v.baby ? PLANS.baby.living : 0);
  const debts = v.student + v.other + (v.car ? PLANS.car.debt : 0);
  const front = housing / gross, back = (housing + debts) / gross;
  const essentials = ownership + debts + living;                  // what you must pay every month
  const breathing = takeHome - essentials - v.saving;
  const reserve = v.reserveMonths * essentials, once = v.repair ? PLANS.repair.once : 0;
  const cashToClose = down + closing, need = cashToClose + reserve + once, gap = need - v.cash;
  const monthsToClose = gap > 0 && v.saving > 0 ? Math.ceil(gap / v.saving) : gap > 0 ? Infinity : 0;
  const afterClose = v.cash - cashToClose - once, runway = essentials > 0 ? afterClose / essentials : 0;
  const incomeFor = (lim) => ((housing + debts) / lim) * 12, incomeForFront = (housing / LIMITS.front) * 12;
  return { v, gross, takeHome, down, loan, closing, pi, tax, ins, pmi, maint, housing, ownership, living, debts, front, back, essentials, breathing, reserve, once, cashToClose, need, gap, monthsToClose, afterClose, runway,
    incomeNeeded: Math.max(incomeFor(LIMITS.back), incomeForFront), incomeMax: Math.max(incomeFor(LIMITS.backMax), (housing / LIMITS.frontMax) * 12), cutDebt: Math.max(0, housing + debts - LIMITS.back * gross) };
}

export const verdict = (c) => (c.front <= LIMITS.front && c.back <= LIMITS.back ? "ok" : c.front <= LIMITS.frontMax && c.back <= LIMITS.backMax ? "tight" : "short");

// the highest price that still meets a pair of limits, with everything else as it is
export function maxPrice(s, frontLim, backLim) {
  let lo = 50000, hi = 2000000;
  const fits = (p) => { const c = calc(s, { price: p }); return c.front <= frontLim && c.back <= backLim; };
  if (!fits(lo)) return 0;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
  return Math.floor(lo / 1000) * 1000;
}

export function stress(s) {
  const base = calc(s);
  const drop = calc(s, { income: s.income * 0.8 });
  const rate = calc(s, { rate: s.rate + 1 });
  const rows = [
    { key: "income", label: "Income drops 20%", result: `Debt-to-income ${pct(drop.back)}. Monthly room ${m$(drop.takeHome - drop.essentials - s.saving)}.`, status: drop.back <= LIMITS.backMax && drop.takeHome - drop.essentials - s.saving >= 0 ? (drop.back <= LIMITS.back ? "ok" : "tight") : "short" },
    { key: "rate", label: "Your rate rises 1 point", result: `Payment ${rate.pi - base.pi >= 0 ? "up" : "down"} ${m$(Math.abs(rate.pi - base.pi))} a month, to ${m$(rate.ownership)} in all.`, status: rate.back <= LIMITS.back ? "ok" : rate.back <= LIMITS.backMax ? "tight" : "short" },
    { key: "repair", label: "A $10,000 surprise repair", result: `Cash left after closing and the repair: ${m$(base.v.cash - base.cashToClose - 10000 + (s.repair ? 10000 : 0))}.`, status: base.v.cash - base.cashToClose - 10000 + (s.repair ? 10000 : 0) >= base.reserve ? "ok" : base.v.cash - base.cashToClose - 10000 + (s.repair ? 10000 : 0) >= 0 ? "tight" : "short" },
    { key: "jobless", label: "3 months with no income", result: base.runway >= 0 ? `Your cash after closing covers ${base.runway.toFixed(1)} months of bills.` : "You would not have the cash to close and cover bills.", status: base.runway >= 6 ? "ok" : base.runway >= 3 ? "tight" : "short" },
  ];
  return rows;
}
export const m$ = (x) => (x < 0 ? "-" : "") + "$" + Math.abs(Math.round(x)).toLocaleString("en-US");
export const pct = (x) => (x * 100).toFixed(1) + "%";
