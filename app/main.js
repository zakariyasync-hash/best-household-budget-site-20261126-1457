// Home Ledger's router and wiring. Hash routes, one per page, all reached
// from the navigation: #/ dashboard, #/budget, #/transactions, #/bills,
// #/goals, #/reports. Forms and buttons are handled by delegation on
// #app, so a re-render never leaves a control dead.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { dashboard, budget, transactions, bills, goals, reports, notFound } from './views.js';
import {
  addTransaction, deleteTransaction, setPlanned, toggleBillPaid,
  addToGoal, addGoal, resetDemo, transactionsCsv, getState,
} from './store.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');

// Filter state for the Transactions page; kept here so a re-render keeps it.
const filters = { q: '', category: 'all', type: 'all' };

const ROUTES = [
  { hash: '#/', label: 'Dashboard', render: dashboard },
  { hash: '#/budget', label: 'Budget', render: budget },
  { hash: '#/transactions', label: 'Transactions', render: transactions },
  { hash: '#/bills', label: 'Bills', render: bills },
  { hash: '#/goals', label: 'Goals', render: goals },
  { hash: '#/reports', label: 'Reports', render: reports },
];

function currentRoute() {
  const hash = location.hash || '#/';
  return ROUTES.find((r) => r.hash === hash) || null;
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  if (route) {
    document.title = `${route.label} | Home Ledger — Rivera household budget`;
    app.innerHTML = route.render === transactions ? route.render(filters) : route.render();
  } else {
    document.title = 'Page not found | Home Ledger';
    app.innerHTML = notFound();
  }
  for (const link of nav.querySelectorAll('a')) {
    link.classList.toggle('active', link.getAttribute('href') === (location.hash || '#/'));
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function downloadCsv() {
  const blob = new Blob([transactionsCsv()], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'home-ledger-november-2026.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// All clicks inside the page go through here.
app.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'delete-tx') {
    deleteTransaction(button.dataset.id);
    render();
  } else if (action === 'toggle-bill') {
    toggleBillPaid(button.dataset.id);
    render();
  } else if (action === 'clear-filters') {
    filters.q = '';
    filters.category = 'all';
    filters.type = 'all';
    render();
  } else if (action === 'export-csv') {
    downloadCsv();
  }
});

// Filter inputs on the Transactions page re-render on change.
app.addEventListener('change', (event) => {
  const target = event.target;
  if (target.id === 'filter-q') {
    filters.q = target.value;
    render();
  } else if (target.id === 'filter-category') {
    filters.category = target.value;
    render();
  } else if (target.id === 'filter-type') {
    filters.type = target.value;
    render();
  }
});

// Forms: adding a transaction, saving planned amounts, adding to a goal,
// adding a goal, and the header's reset button.
app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'add-form') {
    const data = new FormData(form);
    const error = document.getElementById('add-error');
    const amount = Number(data.get('amount'));
    const description = String(data.get('description') || '').trim();
    if (!description || !(amount > 0)) {
      if (error) error.textContent = 'Give the transaction a description and an amount over $0.';
      return;
    }
    addTransaction({
      date: String(data.get('date')),
      description,
      category: String(data.get('category') || '') || null,
      type: String(data.get('type')),
      amount,
    });
    form.reset();
    render();
  } else if (form.id === 'budget-form') {
    for (const input of form.querySelectorAll('input[data-planned]')) {
      const amount = Number(input.value);
      if (!Number.isNaN(amount) && amount >= 0) setPlanned(input.dataset.planned, amount);
    }
    render();
    const note = document.getElementById('budget-saved');
    if (note) note.textContent = 'Saved — the new plan is live on every page.';
  } else if (form.classList.contains('goal-form')) {
    const amount = Number(new FormData(form).get('amount'));
    if (amount > 0) {
      addToGoal(form.dataset.goal, amount);
      render();
    }
  } else if (form.id === 'goal-form') {
    const data = new FormData(form);
    const target = Number(data.get('target'));
    const label = String(data.get('label') || '').trim();
    if (label && target > 0) {
      addGoal({
        label,
        target,
        targetDate: String(data.get('targetDate')),
        note: String(data.get('note') || '').trim() || 'A new goal for the household.',
      });
      render();
    }
  }
});

document.getElementById('reset-demo').addEventListener('click', () => {
  resetDemo();
  filters.q = '';
  filters.category = 'all';
  filters.type = 'all';
  render();
});

window.addEventListener('hashchange', render);
render();
