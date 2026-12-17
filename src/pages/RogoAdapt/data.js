/* Demo data for the Rogo workspace. Every firm, person and figure here is fictional. */

export const FIRMS = {
  corvane: { name: "Corvane Securities", sector: "Investment bank", mono: "CS", tone: "#5f7487" },
  meridian: { name: "Meridian Ridge Credit", sector: "Private credit", mono: "MR", tone: "#8a7560" },
  halden: { name: "Halden Partners", sector: "Private equity", mono: "HP", tone: "#6f8060" },
  northbeam: { name: "Northbeam Capital", sector: "Hedge fund", mono: "NC", tone: "#76688a" },
  lumen: { name: "Lumen Family Office", sector: "Family office", mono: "LF", tone: "#8a6a74" },
  pellham: { name: "Pellham & Rowe", sector: "M&A advisory", mono: "PR", tone: "#86705f" },
  ashgrove: { name: "Ashgrove Asset Management", sector: "Asset management", mono: "AA", tone: "#5f8578" },
  tidewater: { name: "Tidewater Re", sector: "Insurance", mono: "TR", tone: "#64808a" },
};

/* Authorized rollout summaries: the only thing Adapt is allowed to learn from. Sources are described, never named. */
export const PRECEDENTS = {
  deck: {
    title: "Presentation workflow rollout",
    owner: "Sarah K.",
    source: "a bulge-bracket bank",
    date: "Oct 2026",
    methods: [
      ["Collect approved output examples", "Confirm the target format."],
      ["Agree on acceptance criteria", "Define success with the champion."],
      ["Plan a pilot and reviewer sign-off", "Review the first draft before rollout."],
    ],
    reused: 6,
    wins: 5,
  },
  screening: {
    title: "Deal screening agent rollout",
    owner: "Daniel O.",
    source: "a mid-market PE fund",
    date: "Sep 2026",
    methods: [
      ["Encode the fund’s investment criteria", "Sector, size, geography and return thresholds."],
      ["Calibrate on past decisions", "Compare against 20 recently passed and pursued deals."],
      ["Set a reviewer queue", "The deal team confirms every pass or pursue."],
    ],
    reused: 4,
    wins: 4,
  },
  monitor: {
    title: "Coverage monitoring agent",
    owner: "Priya S.",
    source: "a long/short equity fund",
    date: "Aug 2026",
    methods: [
      ["Define the coverage universe", "Names, metrics and guidance lines to track."],
      ["Set change thresholds", "Agree what counts as a material guidance change."],
      ["Route alerts to analysts", "One morning digest, urgent items in real time."],
    ],
    reused: 3,
    wins: 2,
  },
  comps: {
    title: "Comps refresh workflow",
    owner: "Marcus L.",
    source: "an advisory boutique",
    date: "Jul 2026",
    methods: [
      ["Fix the comparable set rules", "Sector codes, deal size band and date window."],
      ["Agree on source priority", "Which licensed source wins when figures differ."],
      ["Schedule refresh and review", "Weekly refresh with analyst spot checks."],
    ],
    reused: 5,
    wins: 4,
  },
  brief: {
    title: "Recurring research brief",
    owner: "Ana R.",
    source: "a multi-asset manager",
    date: "Jun 2026",
    methods: [
      ["Agree on the brief template", "Sections, length and tone."],
      ["Pick authorized sources", "Only sources the firm already licenses."],
      ["Set a review cadence", "An analyst approves before distribution."],
    ],
    reused: 9,
    wins: 8,
  },
};

export const DISCOVERY = [
  ["Meet the customer champion", "Confirm the integration goal."],
  ["Map authorized sources and permissions", "Identify access limits."],
  ["Design a pilot with the specialist", "Agree on tests and ownership."],
];

export const BUILD_STEP = ["Build and validate locally", "Use existing Rogo tools and customer review."];

export const SPECIALISTS = ["Jordan Lee", "Amara Okafor", "Tom Becker"];

const base = { owner: "Michael Reed", outcome: null, lesson: "", phase: 0, done: 0, include: null };

export const SEED = [
  {
    ...base, id: "a1", firm: "corvane", title: "Pitch book formatting rollout",
    goal: "Set up a presentation agent for the bank’s house style.",
    match: "strong", score: 92, precedent: "deck", status: "new", time: "Just now",
    pilot: { noun: "sample pitch books", n: 12, flag: "One book used an outdated logo lockup." },
    lessonDefault: "Confirm format expectations up front.",
  },
  {
    ...base, id: "a2", firm: "meridian", title: "Loan admin system connection",
    goal: "Connect the fund’s loan administration system to Rogo.",
    match: "none", score: 23, precedent: "deck", status: "new", time: "18 min ago",
    why: "The closest rollout covered formatting, not integration.",
    pilot: { noun: "test loan records", n: 10, flag: "Two records hit a permission limit." },
    lessonDefault: "Map permissions before the first test pull.",
  },
  {
    ...base, id: "a3", firm: "halden", title: "CIM screening agent",
    goal: "Screen inbound CIMs against the fund’s investment criteria.",
    match: "strong", score: 89, precedent: "screening", status: "new", time: "42 min ago",
    pilot: { noun: "recent CIMs", n: 14, flag: "One CIM was outside the size band but scored high." },
    lessonDefault: "Calibrate on passed deals, not only closed ones.",
  },
  {
    ...base, id: "a4", firm: "northbeam", title: "Earnings call monitor",
    goal: "Track guidance changes across 40 coverage names each quarter.",
    match: "strong", score: 84, precedent: "monitor", status: "new", time: "1 hr ago",
    pilot: { noun: "earnings calls", n: 16, flag: "One alert fired on a restated, not changed, figure." },
    lessonDefault: "Agree on materiality thresholds with the PM first.",
  },
  {
    ...base, id: "a5", firm: "lumen", title: "Quarterly letter drafting",
    goal: "Draft quarterly letters to family members from approved commentary.",
    match: "partial", score: 61, precedent: "brief", status: "new", time: "3 hr ago",
    extra: [["Capture the family’s voice", "Review three past letters with the principal."]],
    pilot: { noun: "draft letters", n: 6, flag: "One draft was too formal for the principal." },
    lessonDefault: "Read past letters aloud with the principal.",
  },
  {
    ...base, id: "a6", firm: "pellham", title: "Weekly comps refresh",
    goal: "Refresh comparable transactions for each sector coverage team.",
    match: "strong", score: 87, precedent: "comps", status: "handoff", time: "Yesterday", specialist: "Jordan Lee",
    pilot: { noun: "sector comp sets", n: 9, flag: "One set mixed currencies before conversion." },
    lessonDefault: "Lock the currency rule before the first refresh.",
  },
  {
    ...base, id: "a7", firm: "ashgrove", title: "Recurring research brief",
    goal: "Send a weekly macro brief to portfolio managers.",
    match: "strong", score: 95, precedent: "brief", status: "done", time: "Yesterday",
    outcome: "Worked well", lesson: "Keep the brief to one page.", lessonDefault: "Keep the brief to one page.",
    pilot: { noun: "weekly briefs", n: 4, flag: "" },
  },
];

/* Arrives a few seconds into the visit, like a real queue. */
export const INCOMING = {
  ...base, id: "a8", firm: "tidewater", title: "Regulatory filing summaries",
  goal: "Summarize statutory and rating agency filings each quarter.",
  match: "partial", score: 58, precedent: "brief", status: "new", time: "Just now",
  extra: [["Map filing types", "Statutory, rating agency and board filings."]],
  pilot: { noun: "past filings", n: 8, flag: "One filing summary missed a reserve note." },
  lessonDefault: "List the filing types before choosing sources.",
};

export const AGENTS = [
  { id: "g1", orb: 0, name: "Weekly macro brief", firm: "ashgrove", state: "live", runs: 38, last: 12 },
  { id: "g2", orb: 1, name: "Credit memo drafter", firm: "halden", state: "live", runs: 21, last: 48 },
  { id: "g3", orb: 3, name: "Coverage digest", firm: "northbeam", state: "live", runs: 64, last: 5 },
  { id: "g4", orb: 2, name: "Comps refresher", firm: "pellham", state: "scheduled", runs: 9, last: 3600 },
  { id: "g5", orb: 4, name: "Covenant watcher", firm: "meridian", state: "paused", runs: 0, last: 86400 },
  { id: "g6", orb: 5, name: "Board pack formatter", firm: "corvane", state: "live", runs: 17, last: 140 },
];

export const LESSONS = [
  { firm: "ashgrove", method: "Recurring research brief", text: "Keep the brief to one page.", outcome: "Worked well", when: "Yesterday" },
  { firm: "pellham", method: "Comps refresh workflow", text: "Pin the deal size band before the first pull.", outcome: "Needed changes", when: "Dec 9" },
];

/* New tasks: pick the closest authorized precedent from the words in the goal. */
export function guessMatch(text) {
  const t = text.toLowerCase();
  if (/(connect|integrat|system|api|database|sync|feed)/.test(t)) return { match: "none", score: 21, precedent: "deck", why: "No authorized rollout covers a system integration like this." };
  if (/(deck|pitch|present|format|slide|book)/.test(t)) return { match: "strong", score: 90, precedent: "deck" };
  if (/(screen|cim|deal|criteria|pipeline)/.test(t)) return { match: "strong", score: 86, precedent: "screening" };
  if (/(monitor|alert|earnings|guidance|track)/.test(t)) return { match: "strong", score: 82, precedent: "monitor" };
  if (/(comp|comparable|valuation|multiple)/.test(t)) return { match: "strong", score: 85, precedent: "comps" };
  return { match: "partial", score: 57, precedent: "brief" };
}

/* Rogo's own people: the internal team that runs implementations. Fictional. */
export const TEAM = [
  { id: "mr", name: "Michael Reed", role: "Implementation lead", mono: "MR", tone: "#2f5d50", status: "online", firms: ["corvane", "lumen"], week: [6, 8, 5, 9, 7, 2, 0] },
  { id: "jl", name: "Jordan Lee", role: "Solutions specialist", mono: "JL", tone: "#5f7487", status: "online", firms: ["pellham"], week: [4, 6, 7, 5, 8, 1, 0] },
  { id: "ao", name: "Amara Okafor", role: "Solutions specialist", mono: "AO", tone: "#8a6a74", status: "in a call", firms: ["halden", "northbeam"], week: [7, 5, 6, 8, 6, 0, 1] },
  { id: "tb", name: "Tom Becker", role: "Integration engineer", mono: "TB", tone: "#86705f", status: "focus", firms: ["meridian"], week: [3, 5, 4, 6, 5, 0, 0] },
  { id: "sk", name: "Sarah K.", role: "Forward deployed engineer", mono: "SK", tone: "#6f8060", status: "online", firms: ["corvane", "tidewater"], week: [5, 7, 6, 4, 6, 2, 0] },
  { id: "do", name: "Daniel O.", role: "Forward deployed engineer", mono: "DO", tone: "#76688a", status: "away", firms: ["halden"], week: [6, 4, 5, 3, 2, 0, 0] },
  { id: "ps", name: "Priya S.", role: "Applied AI engineer", mono: "PS", tone: "#64808a", status: "online", firms: ["northbeam", "ashgrove"], week: [8, 6, 9, 7, 5, 1, 0] },
];

/* Background activity from the team, so the floor feels alive. */
export const AMBIENT = [
  ["sk", "Shipped a connector update", "tidewater"],
  ["ps", "Tuned coverage digest thresholds", "northbeam"],
  ["ao", "Ran a calibration session", "halden"],
  ["tb", "Opened a permissions request", "meridian"],
  ["jl", "Reviewed a comps sample", "pellham"],
  ["do", "Updated screening criteria", "halden"],
  ["sk", "Paired with the champion on formatting", "corvane"],
  ["ps", "Added three lessons to the library", "ashgrove"],
  ["ao", "Booked a pilot review", "northbeam"],
  ["tb", "Mapped two new data sources", "meridian"],
];

export const FEED = [
  { who: "ps", text: "Coverage digest ran for 40 names", firm: "northbeam", s: 95 },
  { who: "jl", text: "Took the comps refresh handoff", firm: "pellham", s: 640 },
  { who: "mr", text: "Recorded an outcome · Recurring research brief", firm: "ashgrove", s: 2900 },
  { who: "sk", text: "Shipped the board pack formatter", firm: "corvane", s: 5400 },
];

/* What Adapt looks at while analysing: deterministic per assignment, so the charts are stable. */
const rng = (str) => {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 4294967296;
  };
};
const SECTORS = ["Investment banks", "Private equity", "Hedge funds", "Asset managers", "Private credit", "Advisory"];
export const SEARCHED = 214;
export function insightFor(a) {
  const r = rng(a.id + a.title);
  const w = SECTORS.map(() => 0.35 + r());
  const tot = w.reduce((x, y) => x + y, 0);
  const counts = w.map((x) => Math.round((x / tot) * SEARCHED));
  counts[0] += SEARCHED - counts.reduce((x, y) => x + y, 0);
  const sectors = SECTORS.map((l, i) => [l, counts[i]]).sort((x, y) => y[1] - x[1]);
  const hiBin = Math.min(9, Math.floor(a.score / 10));
  const bins = Array.from({ length: 10 }, (_, i) => {
    const c = i * 10 + 5;
    return Math.max(1, Math.round(44 * Math.exp(-((c - 30) ** 2) / (2 * 15 ** 2)) + r() * 5));
  });
  bins[hiBin] = Math.max(bins[hiBin], a.match === "none" ? bins[hiBin] : 2 + Math.round(r() * 3));
  const others = Object.keys(PRECEDENTS).filter((k) => k !== a.precedent);
  const candidates = [
    [PRECEDENTS[a.precedent].title, a.score],
    ...others.slice(0, 3).map((k, i) => [PRECEDENTS[k].title, Math.max(6, Math.round(a.score - 14 - i * 9 - r() * 10))]),
  ];
  return { sectors, bins, hiBin, candidates };
}
