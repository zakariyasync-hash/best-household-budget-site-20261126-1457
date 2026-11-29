// One renderer per page of Home Ledger. Each returns the HTML for its
// route; main.js puts it in #app. Every value that came from a form or
// from storage is escaped before it reaches the page.

import { HOUSEHOLD, GROUP_TARGETS } from './data.js';
import { money, percent, wholePercent, shortDate, weekdayDate, monthsUntil, escapeHtml } from './format.js';
import {
  getState, totalIncome, totalSpent, totalSaved, plannedTotal,
  actualByCategory, groupTotals, incomeSources, history,
  spentByCategory, categoryById,
} from './store.js';

const TODAY = '2026-11-29';

function barFill(ratio, tone) {
  const width = Math.max(0, Math.min(100, Math.round(ratio * 100)));
  return `<span class="bar"><span class="fill ${tone}" style="width:${width}%"></span></span>`;
}

function statCard(label, value, note) {
  return `<div class="stat"><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong><span class="stat-note">${note}</span></div>`;
}

function overBudgetNote(category) {
  const actual = actualByCategory(category);
  const over = actual - category.planned;
  if (over > 0) return `<span class="tag over">Over by ${money(over)}</span>`;
  if (actual >= category.planned) return '<span class="tag watch">Fully used</span>';
  if (actual / category.planned > 0.9) return '<span class="tag watch">Nearly used up</span>';
  return '<span class="tag ok">On track</span>';
}

export function dashboard() {
  const state = getState();
  const income = totalIncome();
  const spent = totalSpent();
  const saved = totalSaved();
  const left = income - spent - saved;
  const groups = groupTotals();
  const top = [...state.categories]
    .filter((c) => c.group !== 'savings')
    .map((c) => ({ label: c.label, amount: spentByCategory(c.id) }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);
  const topMax = Math.max(...top.map((t) => t.amount), 1);
  const alerts = state.categories
    .filter((c) => actualByCategory(c) > c.planned)
    .map((c) => `<li><strong>${escapeHtml(c.label)}</strong> is ${money(actualByCategory(c) - c.planned)} over its ${money(c.planned)} plan.</li>`)
    .join('');
  const dueSoon = state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => (a.due < b.due ? -1 : 1));
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);

  return `
<h1>November 2026 at a glance</h1>
<p class="lede">${escapeHtml(HOUSEHOLD.name)} — ${escapeHtml(HOUSEHOLD.members)}. Every dollar of this month's income has a job: spend it, save it, or leave it unassigned.</p>
<section class="stats">
  ${statCard('Income', money(income), '4 sources this month')}
  ${statCard('Spent', money(spent), `${wholePercent(spent / income)} of income`)}
  ${statCard('Saved', money(saved), `${wholePercent(saved / income)} of income`)}
  ${statCard('Left', money(left), 'Not yet spent or saved')}
</section>
<div class="grid-two">
<section class="card">
  <h2>Needs, wants &amp; savings — 50/30/20</h2>
  ${Object.entries(groups).map(([key, g]) => `
  <div class="split-row">
    <span class="split-label">${GROUP_TARGETS[key].label} <small>target ${GROUP_TARGETS[key].target}%</small></span>
    <span class="split-value">${money(g.actual)} <small>of ${money(g.planned)} planned · ${wholePercent(g.actual / income)} of income</small></span>
    ${barFill(g.actual / income, key)}
  </div>`).join('')}
  <p class="hint">Needs run high this month at ${wholePercent(groups.needs.actual / income)} — rent and childcare take most of it. Savings sit at ${wholePercent(groups.savings.actual / income)}, short of the 20% target.</p>
</section>
<section class="card">
  <h2>Where the money went</h2>
  ${top.map((t) => `
  <div class="split-row">
    <span class="split-label">${escapeHtml(t.label)}</span>
    <span class="split-value">${money(t.amount)}</span>
    ${barFill(t.amount / topMax, 'spend')}
  </div>`).join('')}
  <p><a href="#/reports">See the full breakdown →</a></p>
</section>
</div>
<div class="grid-two">
<section class="card">
  <h2>Needs attention</h2>
  ${alerts ? `<ul class="alerts">${alerts}</ul>` : '<p>No category is over its plan.</p>'}
  ${dueSoon.length ? `<p><strong>${dueSoon.length} bill${dueSoon.length > 1 ? 's' : ''} still to pay:</strong> ${dueSoon.map((b) => `${escapeHtml(b.label)} (${money(b.amount)}, due ${shortDate(b.due)})`).join('; ')}.</p>` : '<p>All bills are paid.</p>'}
  <p><a href="#/bills">Review bills →</a> <a href="#/budget">Adjust the budget →</a></p>
</section>
<section class="card">
  <h2>Recent transactions</h2>
  <ul class="recent">
    ${recent.map((t) => `<li><span>${shortDate(t.date)}</span> <span>${escapeHtml(t.description)}</span> <strong class="${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</strong></li>`).join('')}
  </ul>
  <p><a href="#/transactions">All transactions →</a></p>
</section>
</div>`;
}

export function budget() {
  const state = getState();
  const income = totalIncome();
  const planned = plannedTotal();
  const groups = groupTotals();
  const leftToBudget = income - planned;

  const groupSection = (key) => {
    const rows = state.categories.filter((c) => c.group === key);
    return `
  <h3>${GROUP_TARGETS[key].label} — target ${GROUP_TARGETS[key].target}% of income</h3>
  <table class="budget-table">
    <thead><tr><th>Category</th><th>Planned</th><th>Actual</th><th>Left</th><th>Used</th><th>Status</th></tr></thead>
    <tbody>
    ${rows.map((c) => {
      const actual = actualByCategory(c);
      const left = c.planned - actual;
      return `<tr>
        <td>${escapeHtml(c.label)}</td>
        <td><label class="visually-hidden" for="planned-${c.id}">Planned amount for ${escapeHtml(c.label)}</label>
          <input id="planned-${c.id}" class="money-input" type="number" min="0" step="1" value="${c.planned}" data-planned="${c.id}"></td>
        <td>${money(actual)}</td>
        <td class="${left < 0 ? 'negative' : ''}">${money(left)}</td>
        <td>${barFill(actual / Math.max(c.planned, 1), actual > c.planned ? 'over' : 'spend')}<small>${wholePercent(actual / Math.max(c.planned, 1))}</small></td>
        <td>${overBudgetNote(c)}</td>
      </tr>`;
    }).join('')}
    </tbody>
    <tfoot><tr><td>${GROUP_TARGETS[key].label} total</td><td>${money(groups[key].planned)}</td><td>${money(groups[key].actual)}</td><td>${money(groups[key].planned - groups[key].actual)}</td><td colspan="2">${wholePercent(groups[key].actual / income)} of income</td></tr></tfoot>
  </table>`;
  };

  return `
<h1>Monthly budget — ${escapeHtml(HOUSEHOLD.month)}</h1>
<p class="lede">Plan every dollar before the month starts, then watch the plan against what actually happened. Edit any planned amount and save it below.</p>
<section class="stats">
  ${statCard('Income', money(income), 'Take-home pay this month')}
  ${statCard('Planned', money(planned), 'Across all categories')}
  ${statCard('Left to budget', money(leftToBudget), leftToBudget >= 0 ? 'Unassigned income' : 'Planned more than income')}
</section>
<section class="card">
  <h2>50/30/20 check</h2>
  <table class="plain-table">
    <thead><tr><th>Group</th><th>Target</th><th>Planned</th><th>Actual</th><th>Actual share</th><th>Verdict</th></tr></thead>
    <tbody>
    ${Object.entries(groups).map(([key, g]) => {
      const share = g.actual / income;
      const verdict = key === 'savings'
        ? (share >= 0.2 ? 'On target' : `${money(income * 0.2 - g.actual)} short of 20%`)
        : (share <= GROUP_TARGETS[key].target / 100 ? 'Within target' : `${wholePercent(share - GROUP_TARGETS[key].target / 100)} over target`);
      return `<tr><td>${GROUP_TARGETS[key].label}</td><td>${GROUP_TARGETS[key].target}%</td><td>${money(g.planned)}</td><td>${money(g.actual)}</td><td>${wholePercent(share)}</td><td>${verdict}</td></tr>`;
    }).join('')}
    </tbody>
  </table>
</section>
<form id="budget-form">
  <section class="card">${groupSection('needs')}</section>
  <section class="card">${groupSection('wants')}</section>
  <section class="card">${groupSection('savings')}</section>
  <p><button type="submit" class="primary">Save planned amounts</button> <span id="budget-saved" class="saved-note" role="status"></span></p>
</form>
<p class="hint">Savings rows count transfers into each fund, not spending — the money is still yours, just set aside. <a href="#/goals">See the savings goals →</a></p>`;
}

export function transactions(filters) {
  const state = getState();
  const q = (filters.q || '').toLowerCase();
  const list = [...state.transactions]
    .filter((t) => {
      if (filters.category !== 'all' && t.category !== filters.category) return false;
      if (filters.type !== 'all' && t.type !== filters.type) return false;
      if (q && !t.description.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const shownSpent = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIncome = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  let running = 0;
  const chronological = [...list].sort((a, b) => (a.date < b.date ? -1 : 1));
  const netAfter = {};
  for (const t of chronological) {
    running += t.type === 'income' ? t.amount : -t.amount;
    netAfter[t.id] = running;
  }
  const categoryOptions = state.categories
    .map((c) => `<option value="${c.id}" ${filters.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`)
    .join('');

  return `
<h1>Transactions</h1>
<p class="lede">Every dollar in and out of the household in ${escapeHtml(HOUSEHOLD.month)}. Add one below, or delete a mistaken entry.</p>
<form id="add-form" class="card form-card">
  <h2>Add a transaction</h2>
  <div class="form-grid">
    <label>Date <input type="date" name="date" value="2026-11-29" required></label>
    <label>Description <input type="text" name="description" placeholder="e.g. Green Mart weekly shop" required></label>
    <label>Category
      <select name="category">
        <option value="">Income (no category)</option>
        ${state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('')}
      </select>
    </label>
    <label>Type
      <select name="type">
        <option value="expense">Expense</option>
        <option value="income">Income</option>
        <option value="transfer">Transfer to savings</option>
      </select>
    </label>
    <label>Amount (USD) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
  </div>
  <p><button type="submit" class="primary">Add transaction</button> <span id="add-error" class="error-note" role="status"></span></p>
</form>
<section class="card">
  <h2>Find a transaction</h2>
  <div class="form-grid">
    <label>Search <input type="search" id="filter-q" value="${escapeHtml(filters.q || '')}" placeholder="Search descriptions"></label>
    <label>Category
      <select id="filter-category">
        <option value="all">All categories</option>
        ${categoryOptions}
      </select>
    </label>
    <label>Type
      <select id="filter-type">
        <option value="all" ${filters.type === 'all' ? 'selected' : ''}>All types</option>
        <option value="income" ${filters.type === 'income' ? 'selected' : ''}>Income</option>
        <option value="expense" ${filters.type === 'expense' ? 'selected' : ''}>Expense</option>
        <option value="transfer" ${filters.type === 'transfer' ? 'selected' : ''}>Transfer</option>
      </select>
    </label>
  </div>
  <p><button type="button" class="secondary" data-action="clear-filters">Clear filters</button>
  <button type="button" class="secondary" data-action="export-csv">Download as CSV</button></p>
  <p class="hint">Showing ${list.length} of ${state.transactions.length} transactions — income ${money(shownIncome)}, spending ${money(shownSpent)}.</p>
  <table class="plain-table">
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Amount</th><th>Net so far</th><th></th></tr></thead>
    <tbody>
    ${list.length ? list.map((t) => {
      const cat = t.category ? categoryById(t.category) : null;
      return `<tr>
        <td>${shortDate(t.date)}</td>
        <td>${escapeHtml(t.description)}</td>
        <td>${cat ? escapeHtml(cat.label) : '—'}</td>
        <td>${t.type}</td>
        <td class="${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td>
        <td>${money(netAfter[t.id])}</td>
        <td><button type="button" class="danger" data-action="delete-tx" data-id="${t.id}">Delete</button></td>
      </tr>`;
    }).join('') : '<tr><td colspan="7">No transactions match these filters.</td></tr>'}
    </tbody>
  </table>
</section>`;
}

export function bills() {
  const state = getState();
  const due = state.bills.reduce((s, b) => s + b.amount, 0);
  const paid = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaid = state.bills.filter((b) => !b.paid);
  const next = [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1)).find((b) => !b.paid);
  const statusOf = (b) => {
    if (b.paid) return '<span class="tag ok">Paid</span>';
    if (b.due < TODAY) return '<span class="tag over">Overdue</span>';
    if (b.due === TODAY) return '<span class="tag watch">Due today</span>';
    return '<span class="tag watch">Due soon</span>';
  };

  return `
<h1>Bills &amp; subscriptions</h1>
<p class="lede">Every recurring payment in ${escapeHtml(HOUSEHOLD.month)}, with its due date. Mark a bill paid when the money leaves the account — the totals update everywhere.</p>
<section class="stats">
  ${statCard('Due this month', money(due), `${state.bills.length} recurring bills`)}
  ${statCard('Paid', money(paid), `${state.bills.filter((b) => b.paid).length} of ${state.bills.length} bills`)}
  ${statCard('Still to pay', money(due - paid), `${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} left`)}
  ${statCard('Next due', next ? money(next.amount) : '—', next ? `${escapeHtml(next.label)} · ${shortDate(next.due)}` : 'Nothing outstanding')}
</section>
<section class="card">
  <table class="plain-table">
    <thead><tr><th>Bill</th><th>Category</th><th>Amount</th><th>Due</th><th>Autopay</th><th>Status</th><th></th></tr></thead>
    <tbody>
    ${[...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1)).map((b) => {
      const cat = categoryById(b.category);
      return `<tr>
        <td>${escapeHtml(b.label)}</td>
        <td>${cat ? escapeHtml(cat.label) : '—'}</td>
        <td>${money(b.amount)}</td>
        <td>${weekdayDate(b.due)}</td>
        <td>${b.autopay ? 'Yes' : 'No'}</td>
        <td>${statusOf(b)}</td>
        <td><button type="button" class="secondary" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`;
    }).join('')}
    </tbody>
  </table>
  <p class="hint">Autopay bills leave the account by themselves — check them off once you see them clear. The gym membership ($39, due 28 Nov) is the only bill still unpaid, one day overdue.</p>
</section>`;
}

export function goals() {
  const state = getState();
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);

  return `
<h1>Savings goals</h1>
<p class="lede">Money with a job and a date. Add to a goal whenever there is money left over — the monthly figure shows what keeps each goal on schedule.</p>
<section class="stats">
  ${statCard('Saved in goals', money(totalSaved), `${state.goals.length} goals`)}
  ${statCard('Target total', money(totalTarget), `${wholePercent(totalSaved / totalTarget)} funded`)}
  ${statCard('Still to save', money(totalTarget - totalSaved), 'Across all goals')}
</section>
<div class="grid-two">
${state.goals.map((g) => {
  const ratio = g.saved / g.target;
  const remaining = Math.max(0, g.target - g.saved);
  const monthly = remaining / monthsUntil(g.targetDate);
  return `<section class="card goal-card">
    <h2>${escapeHtml(g.label)}</h2>
    <p>${escapeHtml(g.note)}</p>
    <p class="goal-numbers"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${wholePercent(ratio)} · by ${shortDate(g.targetDate)}</p>
    ${barFill(ratio, 'save')}
    <p class="hint">${remaining > 0 ? `Save ${money(monthly)} a month to reach it on time.` : 'Goal reached — well done!'}</p>
    <form class="goal-form" data-goal="${g.id}">
      <label>Add money (USD) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
      <button type="submit" class="primary">Add to goal</button>
    </form>
  </section>`;
}).join('')}
</div>
<section class="card">
  <h2>Start a new goal</h2>
  <form id="goal-form" class="form-grid">
    <label>Goal name <input type="text" name="label" placeholder="e.g. New washing machine" required></label>
    <label>Target amount (USD) <input type="number" name="target" min="1" step="1" placeholder="800" required></label>
    <label>Target date <input type="date" name="targetDate" value="2027-06-30" required></label>
    <label>Why this goal? <input type="text" name="note" placeholder="A sentence about what it is for"></label>
  </form>
  <p><button type="submit" form="goal-form" class="primary">Add goal</button></p>
</section>`;
}

export function reports() {
  const state = getState();
  const income = totalIncome();
  const spent = totalSpent();
  const saved = totalSaved();
  const hist = history();
  const maxSpent = Math.max(...hist.map((h) => h.spent), 1);
  const byCategory = [...state.categories]
    .filter((c) => c.group !== 'savings')
    .map((c) => ({ label: c.label, amount: spentByCategory(c.id) }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const groups = groupTotals();
  const over = state.categories
    .filter((c) => actualByCategory(c) > c.planned)
    .map((c) => `${escapeHtml(c.label)} ran ${money(actualByCategory(c) - c.planned)} over its plan`);
  const biggest = byCategory[0];
  const cheapest = [...hist].sort((a, b) => a.spent - b.spent)[0];

  return `
<h1>Reports — six months of the household</h1>
<p class="lede">Trends, not just totals. November is the sixth month in this view; the pattern is what tells you where the money actually goes.</p>
<section class="card">
  <h2>Spending by month</h2>
  <div class="chart">
    ${hist.map((h) => `
    <div class="chart-col">
      <span class="chart-value">${money(h.spent)}</span>
      <span class="chart-bar" style="height:${Math.round((h.spent / maxSpent) * 140)}px"></span>
      <span class="chart-label">${h.month}</span>
    </div>`).join('')}
  </div>
  <table class="plain-table">
    <thead><tr><th>Month</th><th>Income</th><th>Spent</th><th>Saved</th><th>Savings rate</th></tr></thead>
    <tbody>
    ${hist.map((h) => `<tr><td>${h.month}</td><td>${money(h.income)}</td><td>${money(h.spent)}</td><td>${money(h.saved)}</td><td>${wholePercent(h.saved / h.income)}</td></tr>`).join('')}
    </tbody>
  </table>
</section>
<div class="grid-two">
<section class="card">
  <h2>November spending by category</h2>
  ${byCategory.map((c) => `
  <div class="split-row">
    <span class="split-label">${escapeHtml(c.label)}</span>
    <span class="split-value">${money(c.amount)} <small>${wholePercent(c.amount / spent)} of spending</small></span>
    ${barFill(c.amount / byCategory[0].amount, 'spend')}
  </div>`).join('')}
</section>
<section class="card">
  <h2>What the numbers say</h2>
  <ul class="insights">
    <li><strong>Biggest cost:</strong> ${escapeHtml(biggest.label)} at ${money(biggest.amount)} — ${wholePercent(biggest.amount / spent)} of November's spending.</li>
    ${over.map((line) => `<li><strong>Over plan:</strong> ${line}.</li>`).join('')}
    <li><strong>Savings rate:</strong> ${wholePercent(saved / income)} of income saved in November, against the 20% target — ${money(income * 0.2 - saved)} short.</li>
    <li><strong>Cheapest month:</strong> ${cheapest.month}, at ${money(cheapest.spent)} spent — November is ${money(spent - cheapest.spent)} above it.</li>
    <li><strong>Needs share:</strong> ${wholePercent(groups.needs.actual / income)} of income went to needs, over the 50% guideline; wants took only ${wholePercent(groups.wants.actual / income)}.</li>
  </ul>
  <p><a href="#/budget">Adjust the plan for December →</a></p>
</section>
</div>`;
}

export function notFound() {
  return `<h1>Page not found</h1>
<p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
