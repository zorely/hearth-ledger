// Hearth & Ledger — hash router, state, and the wiring for every control.
//
// Routes:
//   #/                dashboard — KPIs, spending donut, six-month bars, bills, goals
//   #/transactions    full ledger: search, filter, add / edit / delete, CSV export
//   #/budgets         per-category monthly budgets with live progress bars
//   #/goals           savings goals with contributions and a new-goal form
//   #/reports         six-month comparison, movers, plain-English insights
//   #/about           the household, the method, and a demo-data reset
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { loadState, saveState, resetState, CATEGORIES, money, money0, categorySpend } from './data.js';
import { home, transactionsPage, budgetsPage, goalsPage, reportsPage, aboutPage, missing } from './views.js';

const app = document.getElementById('app');
let state = loadState();

// UI-only state (never saved): transaction filters and the row being edited.
const ui = { search: '', filterCat: '', filterType: '', editingId: null };

const TITLES = {
  '/': 'Hearth & Ledger — a household budget that adds up',
  '/transactions': 'Transactions | Hearth & Ledger',
  '/budgets': 'Budgets | Hearth & Ledger',
  '/goals': 'Savings goals | Hearth & Ledger',
  '/reports': 'Reports & insights | Hearth & Ledger',
  '/about': 'About | Hearth & Ledger',
};

function route() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1).split('?')[0] || '/';
  return TITLES[path] ? path : '/missing';
}

function render() {
  window.__shotReady = false;
  const path = route();
  document.title = TITLES[path] || 'Hearth & Ledger';
  let html;
  if (path === '/') html = home(state);
  else if (path === '/transactions') html = transactionsPage(state, ui);
  else if (path === '/budgets') html = budgetsPage(state);
  else if (path === '/goals') html = goalsPage(state);
  else if (path === '/reports') html = reportsPage(state);
  else if (path === '/about') html = aboutPage(state);
  else html = missing();
  app.innerHTML = html;
  document.querySelectorAll('header nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${path}`);
  });
  // Keep the search box focused after a re-render triggered by typing.
  if (path === '/transactions' && ui.search) {
    const box = document.getElementById('tx-search');
    if (box) {
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    }
  }
  window.__shotReady = true;
}

function rerender() {
  saveState(state);
  render();
}

function downloadCsv() {
  const head = 'date,merchant,category,amount\n';
  const esc = (s) => `"${String(s).replace(/"/g, '""')}"`;
  const body = [...state.transactions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => `${t.date},${esc(t.merchant)},${t.category},${t.amount.toFixed(2)}`)
    .join('\n');
  const blob = new Blob([head + body + '\n'], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hearth-ledger-transactions.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

function nextId() {
  const nums = state.transactions.map((t) => Number(t.id.slice(1))).filter(Number.isFinite);
  return `t${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(4, '0')}`;
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.getAttribute('data-action');
  if (action === 'set-month') {
    state.month = el.getAttribute('data-month');
    rerender();
  } else if (action === 'export-csv') {
    downloadCsv();
  } else if (action === 'delete-tx') {
    const t = state.transactions.find((x) => x.id === el.getAttribute('data-id'));
    if (t && window.confirm(`Delete "${t.merchant}" (${money(Math.abs(t.amount))})?`)) {
      state.transactions = state.transactions.filter((x) => x.id !== t.id);
      if (ui.editingId === t.id) ui.editingId = null;
      rerender();
    }
  } else if (action === 'edit-tx') {
    ui.editingId = el.getAttribute('data-id');
    render();
    const form = document.getElementById('tx-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    ui.editingId = null;
    render();
  } else if (action === 'reset-budgets') {
    for (const c of CATEGORIES) state.budgets[c.id] = c.budget;
    rerender();
  } else if (action === 'reset-data') {
    if (window.confirm('Restore the original demo data? Your edits will be lost.')) {
      state = resetState();
      ui.editingId = null;
      rerender();
      const msg = document.getElementById('reset-msg');
      if (msg) msg.textContent = 'Demo data restored.';
    }
  } else if (action === 'contribute') {
    const goal = state.goals.find((g) => g.id === el.getAttribute('data-goal'));
    const amount = Number(el.getAttribute('data-amount'));
    if (goal && amount > 0) {
      goal.saved = Math.min(goal.target, goal.saved + amount);
      rerender();
    }
  }
});

// Budget sliders and number inputs update live.
app.addEventListener('input', (event) => {
  const el = event.target;
  if (el.matches('[data-action-input="budget"]')) {
    const cat = el.getAttribute('data-cat');
    const value = Math.max(0, Number(el.value) || 0);
    state.budgets[cat] = value;
    saveState(state);
    // Sync the paired control, then update this card's readouts in place so
    // a slider keeps working while it is dragged (no full re-render).
    document.querySelectorAll(`[data-action-input="budget"][data-cat="${cat}"]`).forEach((c) => {
      if (c !== el) c.value = value;
    });
    const card = el.closest('.budget-card');
    if (card) {
      const spent = categorySpend(state, state.month)[cat];
      const head = card.querySelector('.budget-head .muted');
      if (head) head.textContent = `${money0(spent)} of ${money0(value)}`;
      const fill = card.querySelector('.bar-fill');
      if (fill) {
        fill.style.width = `${value > 0 ? Math.min(100, (spent / value) * 100).toFixed(1) : 0}%`;
        fill.classList.toggle('over', spent > value);
      }
      const row = card.querySelector('.budget-row');
      if (row) {
        const left = value - spent;
        const leftEl = row.querySelector('span:first-child');
        if (leftEl) {
          leftEl.textContent = left < 0 ? `${money0(-left)} over` : `${money0(left)} left`;
          leftEl.className = left < 0 ? 'out' : 'in';
        }
        const pctEl = row.querySelector('span:last-child');
        if (pctEl) pctEl.textContent = `${Math.round((spent / (value || 1)) * 100)}% used`;
      }
    }
  } else if (el.id === 'tx-search') {
    ui.search = el.value;
    render();
  }
});

app.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'tx-cat') {
    ui.filterCat = el.value;
    render();
  } else if (el.id === 'tx-type') {
    ui.filterType = el.value;
    render();
  }
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'tx-form') {
    const data = new FormData(form);
    const amount = Math.abs(Number(data.get('amount')));
    const isIncome = form.querySelector('[name="isIncome"]').checked || data.get('category') === 'income';
    const category = data.get('category');
    if (!amount || amount <= 0) return;
    const row = {
      id: form.getAttribute('data-editing') || nextId(),
      date: data.get('date'),
      merchant: String(data.get('merchant')).trim(),
      category,
      amount: category === 'income' || isIncome ? amount : -amount,
    };
    if (form.getAttribute('data-editing')) {
      const i = state.transactions.findIndex((t) => t.id === row.id);
      if (i >= 0) state.transactions[i] = row;
      ui.editingId = null;
    } else {
      state.transactions.push(row);
    }
    rerender();
    const msg = document.getElementById('tx-msg');
    if (msg) msg.textContent = 'Saved.';
  } else if (form.classList.contains('contribute')) {
    const goal = state.goals.find((g) => g.id === form.getAttribute('data-goal'));
    const amount = Number(new FormData(form).get('amount'));
    if (goal && amount > 0) {
      goal.saved = Math.min(goal.target, goal.saved + amount);
      rerender();
    }
  } else if (form.id === 'goal-form') {
    const data = new FormData(form);
    const target = Number(data.get('target'));
    const saved = Math.max(0, Number(data.get('saved')) || 0);
    const name = String(data.get('name')).trim();
    if (!name || !target || target <= 0) return;
    state.goals.push({
      id: `g-${Date.now().toString(36)}`,
      name,
      target,
      saved: Math.min(saved, target),
      note: String(data.get('note')).trim() || 'A goal this household set for itself.',
    });
    rerender();
    const msg = document.getElementById('goal-msg');
    if (msg) msg.textContent = `"${name}" added.`;
  }
});

window.addEventListener('hashchange', () => {
  ui.editingId = null;
  render();
});

render();
