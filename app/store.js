// Home Ledger's state: the seed data, the household's edits, and the
// sums every page reads. Edits are kept in the browser's local storage so
// a reload keeps them; when storage is unavailable the site still works
// in memory for the session. Nothing here touches the network.

import { CATEGORIES, TRANSACTIONS, BILLS, GOALS, HISTORY, INCOME_SOURCES } from './data.js';

const STORAGE_KEY = 'home-ledger-v1';

// Money is kept to whole cents so repeated addition never shows a
// floating-point tail such as 4225.459999999999 in a computed total.
function cents(amount) {
  return Math.round(amount * 100) / 100;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadSaved() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function save(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the site keeps working in memory.
  }
}

// The seed is the starting point; saved edits override it.
const saved = loadSaved();
const state = {
  categories: clone(CATEGORIES),
  transactions: clone(TRANSACTIONS),
  bills: clone(BILLS),
  goals: clone(GOALS),
  ...(saved || {}),
};

export function getState() {
  return state;
}

export function resetDemo() {
  state.categories = clone(CATEGORIES);
  state.transactions = clone(TRANSACTIONS);
  state.bills = clone(BILLS);
  state.goals = clone(GOALS);
  save(state);
}

export function categoryById(id) {
  return state.categories.find((c) => c.id === id) || null;
}

export function totalIncome() {
  return cents(state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0));
}

export function totalSpent() {
  return cents(state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0));
}

export function totalSaved() {
  return cents(state.transactions
    .filter((t) => t.type === 'transfer')
    .reduce((sum, t) => sum + t.amount, 0));
}

export function plannedTotal() {
  return state.categories.reduce((sum, c) => sum + c.planned, 0);
}

// What a category actually cost this month, derived from the transactions.
export function spentByCategory(categoryId) {
  return cents(state.transactions
    .filter((t) => t.category === categoryId && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0));
}

// Savings transfers into a savings category.
export function transferredByCategory(categoryId) {
  return cents(state.transactions
    .filter((t) => t.category === categoryId && t.type === 'transfer')
    .reduce((sum, t) => sum + t.amount, 0));
}

// For a category, "actual" is spending, or transfers for a savings row.
export function actualByCategory(category) {
  return category.group === 'savings'
    ? transferredByCategory(category.id)
    : spentByCategory(category.id);
}

export function groupTotals() {
  const groups = { needs: { planned: 0, actual: 0 }, wants: { planned: 0, actual: 0 }, savings: { planned: 0, actual: 0 } };
  for (const category of state.categories) {
    groups[category.group].planned += category.planned;
    groups[category.group].actual += actualByCategory(category);
  }
  return groups;
}

export function incomeSources() {
  return INCOME_SOURCES;
}

export function history() {
  return HISTORY;
}

export function addTransaction(tx) {
  const id = `t${Date.now().toString(36)}`;
  state.transactions.push({ id, ...tx });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : -1));
  save(state);
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  save(state);
}

export function setPlanned(categoryId, amount) {
  const category = categoryById(categoryId);
  if (category) category.planned = Math.max(0, Math.round(amount * 100) / 100);
  save(state);
}

export function toggleBillPaid(billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (bill) bill.paid = !bill.paid;
  save(state);
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (goal && amount > 0) {
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    save(state);
  }
}

export function addGoal(goal) {
  const id = `g${Date.now().toString(36)}`;
  state.goals.push({ id, saved: 0, ...goal });
  save(state);
  return id;
}

export function transactionsCsv() {
  const header = 'Date,Description,Category,Type,Amount (USD)';
  const lines = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((t) => {
      const category = t.category ? (categoryById(t.category) || {}).label || t.category : 'Income';
      const description = `"${String(t.description).replace(/"/g, '""')}"`;
      return `${t.date},${description},"${category}",${t.type},${t.amount.toFixed(2)}`;
    });
  return [header, ...lines].join('\n');
}
