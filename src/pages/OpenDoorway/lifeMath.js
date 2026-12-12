/* The money behind the Open Doorway prototype. Illustrative only: one hypothetical household, no closing costs, HOA fees,
   appreciation or investment returns. Before production these numbers would need mortgage and compliance review. */
export const ASSUMPTIONS = { takeHome: 6500, everyday: 2300, planned: 600, down: 0.2, rate: 0.065, years: 30, extrasPerYear: 0.0265 };   // extras: property tax, insurance, maintenance as a share of the price

const { takeHome, everyday, planned, down, rate, years, extrasPerYear } = ASSUMPTIONS;
const r = rate / 12, n = years * 12, factor = r / (1 - Math.pow(1 + r, -n));

export const monthlyOwnership = (price) => price * (1 - down) * factor + (price * extrasPerYear) / 12;
export const breathingRoom = (price) => takeHome - monthlyOwnership(price) - everyday - planned;
export const fiveYearCash = (price) => breathingRoom(price) * 60;
export const money = (v) => (v < 0 ? "-" : "") + "$" + Math.abs(Math.round(v)).toLocaleString("en-US");
