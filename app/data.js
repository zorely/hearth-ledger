// Hearth & Ledger — the Alvarez household's budget data.
//
// A fictional but fully worked-out household: Maya (teacher) and Daniel
// (warehouse supervisor) with two children, living in a rented three-bedroom
// in Portland, Oregon. Every figure below is a real number in the demo data:
// six months of income and spending, June–November 2026, built from recurring
// bills plus dated, itemised purchases. The store keeps the household's edits
// in localStorage so the site stays usable after a reload.

export const HOUSEHOLD = {
  name: 'The Alvarez Household',
  members: 'Maya & Daniel Alvarez, with Sofia (9) and Leo (6)',
  home: 'Portland, Oregon — rented 3-bedroom, $1,850 a month',
  currency: 'USD',
  method: '50 / 30 / 20',
};

export const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];
export const CURRENT_MONTH = '2026-11';

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#20604f', budget: 1850 },
  { id: 'groceries', label: 'Groceries', color: '#4a9b6e', budget: 720 },
  { id: 'utilities', label: 'Utilities', color: '#e8a13d', budget: 310 },
  { id: 'transport', label: 'Transport', color: '#3d7ea6', budget: 460 },
  { id: 'dining', label: 'Dining out', color: '#c96f4a', budget: 320 },
  { id: 'entertainment', label: 'Entertainment', color: '#8a6fb8', budget: 180 },
  { id: 'health', label: 'Health', color: '#c94f6d', budget: 240 },
  { id: 'kids', label: 'Kids & school', color: '#5a8a3c', budget: 410 },
  { id: 'personal', label: 'Personal', color: '#7a6a58', budget: 260 },
  { id: 'other', label: 'Other', color: '#94a3b8', budget: 150 },
];

export const categoryLabel = (id) => (CATEGORIES.find((c) => c.id === id) || { label: id }).label;
export const categoryColor = (id) => (CATEGORIES.find((c) => c.id === id) || { color: '#94a3b8' }).color;

export const GOALS_SEED = [
  { id: 'g-emergency', name: 'Emergency fund', target: 12000, saved: 8400, note: 'Six months of essential bills, kept in a high-yield savings account.' },
  { id: 'g-car', name: 'New car down payment', target: 8000, saved: 3200, note: 'The 2014 Civic is on 168,000 miles. Target: a used hybrid in spring 2027.' },
  { id: 'g-holiday', name: 'Oregon coast holiday', target: 2400, saved: 1150, note: 'A week in Cannon Beach next July — cabin, crabbing, and no cooking.' },
  { id: 'g-college', name: "Kids' college fund", target: 5000, saved: 1750, note: '529 plans for Sofia and Leo, $150 a month split between them.' },
];

// ---------------------------------------------------------------------------
// Seed transactions
//
// Each month is built from the same recurring skeleton (paydays, rent, bills,
// weekly groceries, fuel) with amounts that vary a little month to month, plus
// a short list of one-off purchases dated in that month. Amounts are in USD;
// income is positive, spending is negative. IDs are stable so edits and
// deletes survive a reload.
// ---------------------------------------------------------------------------

const ELECTRIC = [142.10, 158.44, 171.20, 149.85, 128.30, 136.75];
const GROCERY_WEEKS = [
  [168.42, 152.90, 181.25, 146.80],
  [174.10, 159.35, 188.60, 171.45, 142.20],
  [182.75, 166.40, 194.15, 158.90],
  [169.30, 175.55, 161.20, 189.75],
  [171.85, 163.40, 178.20, 154.65, 167.90],
  [176.50, 169.25, 184.60, 158.35],
];
const FUEL = [
  [58.40, 61.20], [63.10, 57.80], [66.45, 62.30], [59.90, 64.15], [61.75, 58.60], [60.20, 63.85],
];
const DINING = [
  [['Taqueria Los Amigos', 42.60], ['Burgerville', 31.45], ['Pizza Night — Mod Pizza', 38.20]],
  [['Food cart pod — 5th Ave', 36.75], ['Taqueria Los Amigos', 44.10], ['Sushi — Afuri', 58.30]],
  [['Burgerville', 29.80], ['Thai — Pok Pok', 52.40], ['Food cart pod — 5th Ave', 33.15]],
  [['Pizza Night — Mod Pizza', 41.60], ['Taqueria Los Amigos', 39.25], ['Sushi — Afuri', 61.80]],
  [['Food cart pod — 5th Ave', 38.90], ['Burgerville', 34.20], ['Thai — Pok Pok', 49.75]],
  [['Taqueria Los Amigos', 43.50], ['Pizza Night — Mod Pizza', 40.15], ['Sushi — Afuri', 57.60]],
];

const ONE_OFFS = {
  '2026-06': [
    [3, 'Summer camp deposit — Sofia', 'kids', 150.00],
    [8, 'Target — summer clothes', 'personal', 86.40],
    [11, 'Dentist copay — Leo', 'health', 45.00],
    [14, 'Home Depot — garden hose', 'housing', 38.75],
    [19, 'Portland Timbers tickets', 'entertainment', 96.00],
    [22, 'Costco — bulk paper goods', 'groceries', 64.30],
    [27, 'Haircuts — whole family', 'personal', 72.00],
  ],
  '2026-07': [
    [4, 'Fourth of July BBQ supplies', 'groceries', 58.20],
    [7, 'Summer camp — Sofia (balance)', 'kids', 220.00],
    [10, 'CVS — sunscreen & first aid', 'health', 31.60],
    [13, 'IKEA — bookshelf', 'housing', 119.00],
    [17, 'Oregon Zoo family day', 'entertainment', 68.50],
    [21, 'Amazon — Leo birthday gift', 'kids', 42.99],
    [26, 'Oil change — Civic', 'transport', 54.95],
    [30, 'Back-to-school shoes — Sofia', 'kids', 64.99],
  ],
  '2026-08': [
    [2, 'School supplies — both kids', 'kids', 87.45],
    [6, 'Farmers market — jam & honey', 'groceries', 24.50],
    [9, 'Pharmacy — allergy meds', 'health', 28.40],
    [12, 'Plumber — kitchen tap leak', 'housing', 145.00],
    [16, 'Movie night — Regal', 'entertainment', 41.00],
    [20, 'New tires (2) — Civic', 'transport', 312.00],
    [24, 'Target — Leo school clothes', 'personal', 74.25],
    [28, 'Library book sale', 'entertainment', 12.00],
  ],
  '2026-09': [
    [3, 'Soccer registration — Sofia', 'kids', 95.00],
    [6, 'Costco — pantry restock', 'groceries', 71.80],
    [9, 'Eye exam — Maya', 'health', 35.00],
    [12, 'Amazon — vacuum bags & filters', 'housing', 22.60],
    [15, 'Concert — Arlene Schnitzer Hall', 'entertainment', 110.00],
    [18, 'Car wash & detail', 'transport', 28.00],
    [23, 'Haircuts — whole family', 'personal', 72.00],
    [27, 'Anniversary dinner', 'dining', 84.50],
  ],
  '2026-10': [
    [2, 'Pumpkin patch — Sauvie Island', 'entertainment', 46.00],
    [5, 'Halloween costumes', 'kids', 58.75],
    [8, 'Flu shots — family of four', 'health', 60.00],
    [11, 'Home Depot — weather stripping', 'housing', 41.30],
    [14, 'Daniel freelance — logo design', 'income', 250.00],
    [17, 'Winter coats — Sofia & Leo', 'kids', 189.00],
    [21, 'Costco — bulk paper goods', 'groceries', 66.45],
    [25, 'Brake pads — Civic', 'transport', 238.00],
    [29, 'Bookshop — birthday gift for Ana', 'personal', 32.50],
  ],
  '2026-11': [
    [2, 'Soccer cleats — Sofia', 'kids', 54.99],
    [5, 'Pharmacy — cold medicine', 'health', 18.75],
    [7, 'Farmers market — Thanksgiving pie', 'groceries', 36.40],
    [10, 'Thanksgiving groceries — Fred Meyer', 'groceries', 92.15],
    [12, 'Car service — Civic 170k miles', 'transport', 184.00],
    [14, 'Library fundraiser auction', 'entertainment', 25.00],
    [18, 'Haircuts — whole family', 'personal', 72.00],
    [21, 'Amazon — winter boots, Daniel', 'personal', 89.99],
    [24, 'Thanksgiving host gift', 'other', 28.00],
  ],
};

function buildSeedTransactions() {
  const rows = [];
  let n = 0;
  const id = () => `t${String(++n).padStart(4, '0')}`;
  MONTHS.forEach((month, mi) => {
    const [y, m] = month.split('-').map(Number);
    const d = (day) => `${month}-${String(day).padStart(2, '0')}`;
    rows.push({ id: id(), date: d(1), merchant: 'Salary — Maya (Portland Public Schools)', category: 'income', amount: 4200.00 });
    rows.push({ id: id(), date: d(1), merchant: 'Rent — Alder Street Properties', category: 'housing', amount: -1850.00 });
    rows.push({ id: id(), date: d(2), merchant: 'TriMet monthly pass — Daniel', category: 'transport', amount: -95.00 });
    rows.push({ id: id(), date: d(3), merchant: 'City of Portland — water & sewer', category: 'utilities', amount: -48.00 });
    rows.push({ id: id(), date: d(3), merchant: 'Comcast — internet', category: 'utilities', amount: -65.00 });
    rows.push({ id: id(), date: d(5), merchant: 'T-Mobile — two lines', category: 'utilities', amount: -110.00 });
    rows.push({ id: id(), date: d(6), merchant: 'Fred Meyer — weekly groceries', category: 'groceries', amount: -GROCERY_WEEKS[mi][0] });
    rows.push({ id: id(), date: d(7), merchant: 'Planet Fitness — family membership', category: 'health', amount: -39.00 });
    rows.push({ id: id(), date: d(8), merchant: 'Netflix', category: 'entertainment', amount: -15.49 });
    rows.push({ id: id(), date: d(9), merchant: 'Spotify Family', category: 'entertainment', amount: -11.99 });
    rows.push({ id: id(), date: d(10), merchant: 'PGE — electricity', category: 'utilities', amount: -ELECTRIC[mi] });
    rows.push({ id: id(), date: d(12), merchant: 'Fred Meyer — weekly groceries', category: 'groceries', amount: -GROCERY_WEEKS[mi][1] });
    rows.push({ id: id(), date: d(13), merchant: 'Chevron — fuel', category: 'transport', amount: -FUEL[mi][0] });
    rows.push({ id: id(), date: d(15), merchant: 'Salary — Daniel (Cascade Logistics)', category: 'income', amount: 3400.00 });
    rows.push({ id: id(), date: d(15), merchant: 'State Farm — car insurance', category: 'transport', amount: -132.00 });
    rows.push({ id: id(), date: d(16), merchant: 'Fred Meyer — weekly groceries', category: 'groceries', amount: -GROCERY_WEEKS[mi][2] });
    rows.push({ id: id(), date: d(19), merchant: 'Fred Meyer — weekly groceries', category: 'groceries', amount: -GROCERY_WEEKS[mi][3] });
    rows.push({ id: id(), date: d(20), merchant: 'Chevron — fuel', category: 'transport', amount: -FUEL[mi][1] });
    if (GROCERY_WEEKS[mi][4]) {
      rows.push({ id: id(), date: d(26), merchant: 'Fred Meyer — weekly groceries', category: 'groceries', amount: -GROCERY_WEEKS[mi][4] });
    }
    DINING[mi].forEach(([merchant, amount], k) => {
      rows.push({ id: id(), date: d(11 + k * 6), merchant, category: 'dining', amount: -amount });
    });
    ONE_OFFS[month].forEach(([day, merchant, category, amount]) => {
      rows.push({ id: id(), date: d(day), merchant, category, amount: category === 'income' ? amount : -amount });
    });
    // Planned monthly transfer to savings, on payday.
    rows.push({ id: id(), date: d(16), merchant: 'Transfer to savings — emergency fund', category: 'savings', amount: -1500.00 });
  });
  return rows;
}

// ---------------------------------------------------------------------------
// Store: load / save / reset, plus the aggregates the pages need.
// ---------------------------------------------------------------------------

const KEY = 'hearth-ledger-v1';

export function defaultState() {
  return {
    month: CURRENT_MONTH,
    transactions: buildSeedTransactions(),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS_SEED.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) return defaultState();
    return parsed;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(KEY);
  return defaultState();
}

export const money = (n) => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money0 = (n) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

export const monthLabel = (month) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export const monthShort = (month) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short' });
};

export function monthTransactions(state, month) {
  return state.transactions.filter((t) => t.date.startsWith(month));
}

export function monthSummary(state, month) {
  const rows = monthTransactions(state, month);
  let income = 0;
  let spending = 0;
  let savings = 0;
  for (const t of rows) {
    if (t.category === 'income') income += t.amount;
    else if (t.category === 'savings') savings += -t.amount;
    else spending += -t.amount;
  }
  return { income, spending, savings, left: income - spending - savings, count: rows.length };
}

export function categorySpend(state, month) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of monthTransactions(state, month)) {
    if (t.category !== 'income' && t.category !== 'savings' && out[t.category] !== undefined) {
      out[t.category] += -t.amount;
    }
  }
  return out;
}

export function totalSaved(state) {
  return state.goals.reduce((sum, g) => sum + g.saved, 0);
}

export function upcomingBills() {
  return [
    { due: 'Dec 1', what: 'Rent — Alder Street Properties', amount: 1850.00 },
    { due: 'Dec 3', what: 'Water & sewer — City of Portland', amount: 48.00 },
    { due: 'Dec 5', what: 'T-Mobile — two lines', amount: 110.00 },
    { due: 'Dec 10', what: 'PGE — electricity (est.)', amount: 142.00 },
    { due: 'Dec 15', what: 'State Farm — car insurance', amount: 132.00 },
  ];
}
