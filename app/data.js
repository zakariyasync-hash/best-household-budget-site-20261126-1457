// Seed data for Home Ledger: the Rivera household's November 2026 budget.
// Everything here is invented sample data for the demo household, so the
// site opens with real figures and every page has something true to show.
// Money is in US dollars. Category "actual" spending is always derived from
// the transactions below, never typed twice, so the numbers cannot drift.

export const HOUSEHOLD = {
  name: 'The Rivera household',
  members: 'Maya & Daniel Rivera, with Sofia (9) and Leo (6)',
  month: 'November 2026',
  monthKey: '2026-11',
  currency: 'USD',
};

export const INCOME_SOURCES = [
  { id: 'salary-maya', label: "Maya's salary", amount: 2450 },
  { id: 'salary-daniel', label: "Daniel's salary", amount: 2450 },
  { id: 'freelance', label: 'Freelance design work', amount: 650 },
  { id: 'other', label: 'Refund & other', amount: 300 },
];

// Planned monthly amounts, grouped for the 50/30/20 view. "group" is one of
// needs, wants or savings. Savings rows are funded by transfers, not spending.
export const CATEGORIES = [
  { id: 'housing', label: 'Housing (rent)', group: 'needs', planned: 1450 },
  { id: 'utilities', label: 'Utilities & internet', group: 'needs', planned: 210 },
  { id: 'groceries', label: 'Groceries', group: 'needs', planned: 620 },
  { id: 'transport', label: 'Transport & fuel', group: 'needs', planned: 380 },
  { id: 'insurance', label: 'Insurance', group: 'needs', planned: 240 },
  { id: 'healthcare', label: 'Healthcare', group: 'needs', planned: 150 },
  { id: 'childcare', label: 'Childcare & school', group: 'needs', planned: 420 },
  { id: 'debt-min', label: 'Minimum debt payments', group: 'needs', planned: 260 },
  { id: 'dining', label: 'Dining out', group: 'wants', planned: 220 },
  { id: 'entertainment', label: 'Entertainment', group: 'wants', planned: 140 },
  { id: 'subscriptions', label: 'Subscriptions', group: 'wants', planned: 86 },
  { id: 'shopping', label: 'Shopping & clothing', group: 'wants', planned: 180 },
  { id: 'travel', label: 'Travel', group: 'wants', planned: 150 },
  { id: 'emergency', label: 'Emergency fund', group: 'savings', planned: 400 },
  { id: 'holiday', label: 'Holiday fund', group: 'savings', planned: 200 },
  { id: 'extra-debt', label: 'Extra debt payments', group: 'savings', planned: 150 },
  { id: 'retirement', label: 'Retirement', group: 'savings', planned: 250 },
];

export const GROUP_TARGETS = {
  needs: { label: 'Needs', target: 50 },
  wants: { label: 'Wants', target: 30 },
  savings: { label: 'Savings & debt payoff', target: 20 },
};

// November 2026 transactions. type: income, expense or transfer (a move of
// money into a savings category). Savings transfers are not spending.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: "Maya's salary", category: null, type: 'income', amount: 2450 },
  { id: 't02', date: '2026-11-01', description: 'Rent — Maple Street apartment', category: 'housing', type: 'expense', amount: 1450 },
  { id: 't03', date: '2026-11-01', description: 'Bus passes (2 adults)', category: 'transport', type: 'expense', amount: 120 },
  { id: 't04', date: '2026-11-01', description: 'Transfer to emergency fund', category: 'emergency', type: 'transfer', amount: 400 },
  { id: 't05', date: '2026-11-01', description: 'Transfer to holiday fund', category: 'holiday', type: 'transfer', amount: 200 },
  { id: 't06', date: '2026-11-01', description: 'Transfer to retirement', category: 'retirement', type: 'transfer', amount: 250 },
  { id: 't07', date: '2026-11-02', description: 'Green Mart weekly shop', category: 'groceries', type: 'expense', amount: 142 },
  { id: 't08', date: '2026-11-03', description: 'Fuel — Shell', category: 'transport', type: 'expense', amount: 48 },
  { id: 't09', date: '2026-11-03', description: 'After-school club (Sofia & Leo)', category: 'childcare', type: 'expense', amount: 210 },
  { id: 't10', date: '2026-11-05', description: 'Netflix', category: 'subscriptions', type: 'expense', amount: 15.49 },
  { id: 't11', date: '2026-11-05', description: 'Spotify family', category: 'subscriptions', type: 'expense', amount: 11.99 },
  { id: 't12', date: '2026-11-06', description: 'Dinner at Casa Verde', category: 'dining', type: 'expense', amount: 54 },
  { id: 't13', date: '2026-11-07', description: 'Green Mart weekly shop', category: 'groceries', type: 'expense', amount: 96 },
  { id: 't14', date: '2026-11-08', description: 'Cinema — family film', category: 'entertainment', type: 'expense', amount: 32 },
  { id: 't15', date: '2026-11-09', description: 'Cloud storage', category: 'subscriptions', type: 'expense', amount: 2.99 },
  { id: 't16', date: '2026-11-09', description: 'Pharmacy — cough medicine', category: 'healthcare', type: 'expense', amount: 38 },
  { id: 't17', date: '2026-11-10', description: 'Credit card minimum payment', category: 'debt-min', type: 'expense', amount: 260 },
  { id: 't18', date: '2026-11-10', description: 'Extra payment on credit card', category: 'extra-debt', type: 'transfer', amount: 150 },
  { id: 't19', date: '2026-11-11', description: 'Green Mart weekly shop', category: 'groceries', type: 'expense', amount: 118 },
  { id: 't20', date: '2026-11-12', description: 'Freelance design — logo job', category: null, type: 'income', amount: 650 },
  { id: 't21', date: '2026-11-12', description: 'Electricity bill', category: 'utilities', type: 'expense', amount: 118 },
  { id: 't22', date: '2026-11-12', description: 'Winter coats (2)', category: 'shopping', type: 'expense', amount: 86 },
  { id: 't23', date: '2026-11-13', description: 'Pizza night', category: 'dining', type: 'expense', amount: 38 },
  { id: 't24', date: '2026-11-14', description: 'Fuel — Shell', category: 'transport', type: 'expense', amount: 52 },
  { id: 't25', date: '2026-11-14', description: 'News subscription', category: 'subscriptions', type: 'expense', amount: 9.99 },
  { id: 't26', date: '2026-11-15', description: "Daniel's salary", category: null, type: 'income', amount: 2450 },
  { id: 't27', date: '2026-11-15', description: 'Internet bill', category: 'utilities', type: 'expense', amount: 79 },
  { id: 't28', date: '2026-11-15', description: 'Train tickets — grandparents visit', category: 'travel', type: 'expense', amount: 96 },
  { id: 't29', date: '2026-11-16', description: 'Green Mart weekly shop', category: 'groceries', type: 'expense', amount: 87 },
  { id: 't30', date: '2026-11-17', description: 'After-school club (Sofia & Leo)', category: 'childcare', type: 'expense', amount: 210 },
  { id: 't31', date: '2026-11-17', description: 'Dentist check-up (Leo)', category: 'healthcare', type: 'expense', amount: 75 },
  { id: 't32', date: '2026-11-18', description: 'Car wash', category: 'transport', type: 'expense', amount: 18 },
  { id: 't33', date: '2026-11-19', description: 'Shoes for Sofia', category: 'shopping', type: 'expense', amount: 64 },
  { id: 't34', date: '2026-11-20', description: 'Dinner at Noodle House', category: 'dining', type: 'expense', amount: 62 },
  { id: 't35', date: '2026-11-20', description: 'Water bill', category: 'utilities', type: 'expense', amount: 64 },
  { id: 't36', date: '2026-11-20', description: 'Insurance refund', category: null, type: 'income', amount: 300 },
  { id: 't37', date: '2026-11-21', description: 'Green Mart weekly shop', category: 'groceries', type: 'expense', amount: 104 },
  { id: 't38', date: '2026-11-22', description: 'Museum tickets', category: 'entertainment', type: 'expense', amount: 28 },
  { id: 't39', date: '2026-11-24', description: 'Fuel — Shell', category: 'transport', type: 'expense', amount: 46 },
  { id: 't40', date: '2026-11-25', description: 'Car insurance premium', category: 'insurance', type: 'expense', amount: 240 },
  { id: 't41', date: '2026-11-25', description: 'Home goods — lamp & curtains', category: 'shopping', type: 'expense', amount: 48 },
  { id: 't42', date: '2026-11-26', description: 'Green Mart weekly shop', category: 'groceries', type: 'expense', amount: 61 },
  { id: 't43', date: '2026-11-27', description: 'Takeaway sushi', category: 'dining', type: 'expense', amount: 41 },
];

// Recurring bills. "paid" is the November state; toggling it updates the
// totals on the Bills page and the dashboard's "due soon" list.
export const BILLS = [
  { id: 'b01', label: 'Rent — Maple Street', category: 'housing', amount: 1450, due: '2026-11-01', autopay: true, paid: true },
  { id: 'b02', label: 'Netflix', category: 'subscriptions', amount: 15.49, due: '2026-11-05', autopay: true, paid: true },
  { id: 'b03', label: 'Spotify family', category: 'subscriptions', amount: 11.99, due: '2026-11-05', autopay: true, paid: true },
  { id: 'b04', label: 'Cloud storage', category: 'subscriptions', amount: 2.99, due: '2026-11-09', autopay: true, paid: true },
  { id: 'b05', label: 'Electricity', category: 'utilities', amount: 118, due: '2026-11-12', autopay: false, paid: true },
  { id: 'b06', label: 'Internet', category: 'utilities', amount: 79, due: '2026-11-15', autopay: true, paid: true },
  { id: 'b07', label: 'Water', category: 'utilities', amount: 64, due: '2026-11-20', autopay: false, paid: true },
  { id: 'b08', label: 'Phone (2 lines)', category: 'utilities', amount: 96, due: '2026-11-22', autopay: true, paid: true },
  { id: 'b09', label: 'Car insurance', category: 'insurance', amount: 240, due: '2026-11-25', autopay: false, paid: true },
  { id: 'b10', label: 'Gym membership', category: 'healthcare', amount: 39, due: '2026-11-28', autopay: false, paid: false },
];

export const GOALS = [
  { id: 'g01', label: 'Emergency fund', target: 6000, saved: 4350, targetDate: '2027-06-30', note: 'Three months of essential spending, kept in a separate savings account.' },
  { id: 'g02', label: 'Family holiday', target: 2400, saved: 1150, targetDate: '2027-07-15', note: 'A week by the sea next summer — train, cottage and food.' },
  { id: 'g03', label: 'New car', target: 8000, saved: 2050, targetDate: '2027-12-31', note: 'Replacing the 2012 hatchback before it gives up.' },
  { id: 'g04', label: 'Christmas gifts', target: 600, saved: 480, targetDate: '2026-12-20', note: 'Gifts for family and the kids, bought through December.' },
];

// Monthly history for the Reports page (income, spending and savings).
export const HISTORY = [
  { month: 'Jun 2026', income: 5700, spent: 4350, saved: 900 },
  { month: 'Jul 2026', income: 5850, spent: 4480, saved: 950 },
  { month: 'Aug 2026', income: 5800, spent: 4610, saved: 800 },
  { month: 'Sep 2026', income: 5900, spent: 4390, saved: 1100 },
  { month: 'Oct 2026', income: 5850, spent: 4270, saved: 1050 },
  { month: 'Nov 2026', income: 5850, spent: 4225.46, saved: 1000 },
];
