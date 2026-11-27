// Hearth & Ledger — page renderers. Each function returns an HTML string for
// one hash route; main.js mounts it and wires the controls. All figures come
// from data.js, so every number on screen is a real number from the household.

import {
  CATEGORIES, MONTHS, categoryLabel, categoryColor, money, money0,
  monthLabel, monthShort, monthTransactions, monthSummary, categorySpend,
  totalSaved, upcomingBills,
} from './data.js';
import { donutChart, barChart, lineChart, budgetBar } from './charts.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pct = (n) => `${Math.round(n * 100)}%`;

function monthSwitcher(state) {
  const i = MONTHS.indexOf(state.month);
  const prev = MONTHS[Math.max(0, i - 1)];
  const next = MONTHS[Math.min(MONTHS.length - 1, i + 1)];
  return `<div class="month-switch" role="group" aria-label="Choose month">
    <button type="button" data-action="set-month" data-month="${prev}" ${i === 0 ? 'disabled' : ''} aria-label="Previous month">← ${monthShort(prev)}</button>
    <strong>${monthLabel(state.month)}</strong>
    <button type="button" data-action="set-month" data-month="${next}" ${i === MONTHS.length - 1 ? 'disabled' : ''} aria-label="Next month">${monthShort(next)} →</button>
  </div>`;
}

function kpi(label, value, sub, tone = '') {
  return `<div class="kpi${tone ? ' ' + tone : ''}"><span class="kpi-label">${label}</span><strong class="kpi-value">${value}</strong><span class="kpi-sub">${sub}</span></div>`;
}

function txRow(t) {
  const sign = t.amount >= 0 ? '+' : '−';
  const cls = t.category === 'income' ? 'in' : t.category === 'savings' ? 'save' : 'out';
  return `<tr>
    <td>${t.date.slice(5)}</td>
    <td>${esc(t.merchant)}</td>
    <td><span class="tag" style="--tag:${categoryColor(t.category)}">${t.category === 'income' ? 'Income' : t.category === 'savings' ? 'Savings' : esc(categoryLabel(t.category))}</span></td>
    <td class="num ${cls}">${sign}${money(Math.abs(t.amount)).slice(1)}</td>
    <td class="row-actions">
      <button type="button" data-action="edit-tx" data-id="${t.id}">Edit</button>
      <button type="button" data-action="delete-tx" data-id="${t.id}">Delete</button>
    </td>
  </tr>`;
}

export function home(state) {
  const s = monthSummary(state, state.month);
  const spend = categorySpend(state, state.month);
  const rate = s.income > 0 ? s.savings / s.income : 0;
  const incomeRows = monthTransactions(state, state.month).filter((t) => t.category === 'income');
  const paydays = incomeRows.filter((t) => t.merchant.startsWith('Salary')).length;
  const extraIncome = incomeRows.filter((t) => !t.merchant.startsWith('Salary'));
  const incomeSub = extraIncome.length
    ? `${paydays} paydays + ${extraIncome.map((t) => `${money0(t.amount)} ${t.merchant.split('—')[0].trim().toLowerCase()}`).join(', ')}`
    : `${paydays} paydays — Maya & Daniel`;
  const segments = CATEGORIES.map((c) => ({ label: c.label, value: spend[c.id], color: c.color })).filter((x) => x.value > 0);
  const six = MONTHS.map((m) => ({ label: monthShort(m), value: monthSummary(state, m).spending }));
  const recent = [...monthTransactions(state, state.month)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const topGoals = [...state.goals].sort((a, b) => b.saved / b.target - a.saved / a.target).slice(0, 2);
  const legend = segments.sort((a, b) => b.value - a.value).map((x) => `
    <li><span class="dot" style="background:${x.color}"></span>${esc(x.label)}<strong>${money0(x.value)}</strong><span class="muted">${pct(x.value / (s.spending || 1))}</span></li>`).join('');
  return `
  <section class="page-head">
    <div>
      <h1>Good evening, Alvarez household</h1>
      <p class="lede">Here's where November's money stands — what came in, what went out, and what's left for the holidays.</p>
    </div>
    ${monthSwitcher(state)}
  </section>

  <section class="kpis" aria-label="November at a glance">
    ${kpi('Income', money0(s.income), incomeSub, 'good')}
    ${kpi('Spending', money0(s.spending), `${s.count} transactions this month`)}
    ${kpi('To savings', money0(s.savings), `${pct(rate)} of income saved`, 'good')}
    ${kpi('Left over', money0(s.left), s.left >= 0 ? 'unallocated — send it to a goal' : 'over budget this month', s.left >= 0 ? '' : 'bad')}
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Where November's money went</h2>
      <div class="donut-wrap">${donutChart(segments)}
        <ul class="legend">${legend}</ul>
      </div>
      <p class="card-note">Housing is the biggest slice at ${pct(spend.housing / (s.spending || 1))} — rent is fixed, so the lever is groceries and dining.</p>
    </article>
    <article class="card">
      <h2>Spending, last six months</h2>
      ${barChart(six, { format: (v) => '$' + Math.round(v / 100) / 10 + 'k' })}
      <p class="card-note">August spiked to ${money0(monthSummary(state, '2026-08').spending)} — two new tires and a plumber visit. November is tracking ${money0(monthSummary(state, '2026-10').spending - s.spending)} below October.</p>
    </article>
  </section>

  <section class="grid-2">
    <article class="card">
      <h2>Upcoming bills</h2>
      <ul class="bills">${upcomingBills().map((b) => `<li><span><strong>${esc(b.what)}</strong><span class="muted">due ${b.due}</span></span><strong>${money(b.amount)}</strong></li>`).join('')}</ul>
      <p class="card-note">Total due before December 15: <strong>${money0(upcomingBills().reduce((a, b) => a + b.amount, 0))}</strong>. Rent and insurance are already covered by the November surplus.</p>
      <p><a class="btn" href="#/budgets">Review budgets →</a></p>
    </article>
    <article class="card">
      <h2>Goals on track</h2>
      ${topGoals.map((g) => `<div class="goal-mini">
        <div class="goal-mini-head"><strong>${esc(g.name)}</strong><span>${money0(g.saved)} of ${money0(g.target)}</span></div>
        ${budgetBar(g.saved, g.target)}
        <span class="muted">${pct(g.saved / g.target)} funded</span>
      </div>`).join('')}
      <p class="card-note">All four goals together hold <strong>${money0(totalSaved(state))}</strong>.</p>
      <p><a class="btn" href="#/goals">Add to a goal →</a></p>
    </article>
  </section>

  <section class="card">
    <div class="card-head"><h2>Recent transactions</h2><a class="btn" href="#/transactions">All transactions →</a></div>
    <div class="table-wrap"><table class="tx">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${recent.map(txRow).join('')}</tbody>
    </table></div>
  </section>`;
}

function txForm(state, ui) {
  const editing = ui.editingId ? state.transactions.find((t) => t.id === ui.editingId) : null;
  const opts = CATEGORIES.map((c) => `<option value="${c.id}" ${editing ? (editing.category === c.id ? 'selected' : '') : (c.id === 'groceries' ? 'selected' : '')}>${c.label}</option>`).join('');
  return `<form id="tx-form" class="form-card" data-editing="${editing ? editing.id : ''}">
    <h3>${editing ? 'Edit transaction' : 'Add a transaction'}</h3>
    <div class="form-grid">
      <label>Date <input type="date" name="date" required value="${editing ? editing.date : state.month + '-26'}"></label>
      <label>What <input type="text" name="merchant" required maxlength="80" placeholder="e.g. Fred Meyer — groceries" value="${editing ? esc(editing.merchant) : ''}"></label>
      <label>Category
        <select name="category">
          <option value="income" ${editing && editing.category === 'income' ? 'selected' : ''}>Income</option>
          ${opts}
          <option value="savings" ${editing && editing.category === 'savings' ? 'selected' : ''}>Savings transfer</option>
        </select>
      </label>
      <label>Amount ($) <input type="number" name="amount" required min="0.01" step="0.01" placeholder="42.50" value="${editing ? Math.abs(editing.amount).toFixed(2) : ''}"></label>
      <label class="check"><input type="checkbox" name="isIncome" ${editing && editing.amount > 0 ? 'checked' : ''}> This is money in</label>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn primary">${editing ? 'Save changes' : 'Add transaction'}</button>
      ${editing ? '<button type="button" class="btn" data-action="cancel-edit">Cancel</button>' : ''}
      <span class="form-msg" id="tx-msg" role="status"></span>
    </div>
  </form>`;
}

export function transactionsPage(state, ui) {
  const q = (ui.search || '').toLowerCase();
  const rows = [...state.transactions]
    .filter((t) => !ui.filterCat || t.category === ui.filterCat)
    .filter((t) => !ui.filterType || (ui.filterType === 'in' ? t.amount > 0 : t.amount < 0))
    .filter((t) => !q || t.merchant.toLowerCase().includes(q) || t.category.includes(q))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const inSum = rows.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
  const outSum = rows.filter((t) => t.amount < 0).reduce((a, t) => a + -t.amount, 0);
  const catOpts = `<option value="">All categories</option><option value="income" ${ui.filterCat === 'income' ? 'selected' : ''}>Income</option>` +
    CATEGORIES.map((c) => `<option value="${c.id}" ${ui.filterCat === c.id ? 'selected' : ''}>${c.label}</option>`).join('') +
    `<option value="savings" ${ui.filterCat === 'savings' ? 'selected' : ''}>Savings transfer</option>`;
  return `
  <section class="page-head">
    <div><h1>Transactions</h1><p class="lede">Every dollar in and out since June — ${state.transactions.length} transactions, searchable and editable.</p></div>
    <button type="button" class="btn primary" data-action="export-csv">Download CSV ↓</button>
  </section>

  ${txForm(state, ui)}

  <section class="card">
    <div class="filters">
      <label>Search <input type="search" id="tx-search" placeholder="merchant or category…" value="${esc(ui.search || '')}"></label>
      <label>Category <select id="tx-cat">${catOpts}</select></label>
      <label>Type
        <select id="tx-type">
          <option value="">All</option>
          <option value="in" ${ui.filterType === 'in' ? 'selected' : ''}>Money in</option>
          <option value="out" ${ui.filterType === 'out' ? 'selected' : ''}>Money out</option>
        </select>
      </label>
      <span class="filter-count">${rows.length} shown · <strong class="in">+${money0(inSum)}</strong> · <strong class="out">−${money0(outSum)}</strong></span>
    </div>
    <div class="table-wrap"><table class="tx">
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${rows.length ? rows.map(txRow).join('') : '<tr><td colspan="5" class="empty">No transactions match — try clearing the search or filters.</td></tr>'}</tbody>
    </table></div>
  </section>`;
}

export function budgetsPage(state) {
  const spend = categorySpend(state, state.month);
  const totalBudget = CATEGORIES.reduce((a, c) => a + (state.budgets[c.id] || 0), 0);
  const totalSpent = CATEGORIES.reduce((a, c) => a + spend[c.id], 0);
  const over = CATEGORIES.filter((c) => spend[c.id] > state.budgets[c.id]);
  const cards = CATEGORIES.map((c) => {
    const b = state.budgets[c.id];
    const sp = spend[c.id];
    const left = b - sp;
    return `<article class="budget-card">
      <div class="budget-head">
        <span class="dot" style="background:${c.color}"></span>
        <strong>${c.label}</strong>
        <span class="muted">${money0(sp)} of ${money0(b)}</span>
      </div>
      ${budgetBar(sp, b)}
      <div class="budget-row">
        <span class="${left < 0 ? 'out' : 'in'}">${left < 0 ? money0(-left) + ' over' : money0(left) + ' left'}</span>
        <span class="muted">${pct(sp / (b || 1))} used</span>
      </div>
      <label class="budget-edit">Monthly budget $
        <input type="number" min="0" step="10" value="${b}" data-action-input="budget" data-cat="${c.id}" aria-label="${c.label} budget">
      </label>
      <input type="range" min="0" max="${Math.max(500, Math.ceil(b * 1.5 / 50) * 50)}" step="10" value="${b}" data-action-input="budget" data-cat="${c.id}" aria-label="${c.label} budget slider">
    </article>`;
  }).join('');
  return `
  <section class="page-head">
    <div><h1>Budgets — ${monthLabel(state.month)}</h1>
    <p class="lede">Set a monthly limit per category and watch it fill. Change any number and the bars update at once; your budgets are saved on this device.</p></div>
    ${monthSwitcher(state)}
  </section>
  <section class="kpis" aria-label="Budget totals">
    ${kpi('Planned spending', money0(totalBudget), 'across 10 categories')}
    ${kpi('Spent so far', money0(totalSpent), `${pct(totalSpent / (totalBudget || 1))} of the plan`)}
    ${kpi('Over budget', over.length ? over.map((c) => c.label).join(', ') : 'None — every category is inside its limit', over.length ? `${over.length} categor${over.length > 1 ? 'ies' : 'y'} over` : 'all inside the plan', over.length ? 'bad' : 'good')}
  </section>
  <section class="budget-grid">${cards}</section>
  <section class="card">
    <h2>The 50 / 30 / 20 check</h2>
    <p>November's plan splits ${money0(totalBudget)} of planned spending against ${money0(monthSummary(state, state.month).income)} of income: <strong>${pct((spend.housing + spend.utilities + spend.groceries + spend.transport) / (monthSummary(state, state.month).income || 1))} needs</strong>, <strong>${pct((spend.dining + spend.entertainment + spend.personal) / (monthSummary(state, state.month).income || 1))} wants</strong>, <strong>${pct(monthSummary(state, state.month).savings / (monthSummary(state, state.month).income || 1))} savings</strong>. The 50/30/20 rule suggests 50% needs, 30% wants, 20% savings — this household runs lean on wants and heavy on savings, which is how the emergency fund got to ${money0(state.goals[0].saved)}.</p>
    <p><button type="button" class="btn" data-action="reset-budgets">Reset budgets to suggested amounts</button></p>
  </section>`;
}

export function goalsPage(state) {
  const cards = state.goals.map((g) => {
    const p = g.saved / g.target;
    const remaining = g.target - g.saved;
    return `<article class="card goal-card">
      <div class="card-head"><h2>${esc(g.name)}</h2><span class="goal-pct">${pct(p)}</span></div>
      <p>${esc(g.note)}</p>
      <div class="goal-nums"><strong>${money0(g.saved)}</strong><span class="muted">saved of ${money0(g.target)} · ${money0(remaining)} to go</span></div>
      ${budgetBar(g.saved, g.target)}
      <form class="contribute" data-goal="${g.id}">
        <label>Add $ <input type="number" name="amount" min="1" step="1" value="100" required></label>
        <button type="submit" class="btn primary">Contribute</button>
        <button type="button" class="btn" data-action="contribute" data-goal="${g.id}" data-amount="50">+$50</button>
        <button type="button" class="btn" data-action="contribute" data-goal="${g.id}" data-amount="250">+$250</button>
      </form>
    </article>`;
  }).join('');
  return `
  <section class="page-head">
    <div><h1>Savings goals</h1><p class="lede">Four goals, ${money0(totalSaved(state))} saved between them. Contribute from November's ${money0(monthSummary(state, state.month).left)} leftover and watch the bars move.</p></div>
  </section>
  <section class="goal-grid">${cards}</section>
  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="form-grid">
      <label>Goal name <input type="text" name="name" required maxlength="60" placeholder="e.g. New roof fund"></label>
      <label>Target ($) <input type="number" name="target" required min="1" step="1" placeholder="3000"></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>
      <label>Why it matters <input type="text" name="note" maxlength="120" placeholder="One line about this goal"></label>
      <span></span>
      <span><button type="submit" class="btn primary">Add goal</button> <span class="form-msg" id="goal-msg" role="status"></span></span>
    </form>
  </section>`;
}

export function reportsPage(state) {
  const rows = MONTHS.map((m) => {
    const s = monthSummary(state, m);
    return { month: m, ...s };
  });
  const table = rows.map((r) => `<tr>
    <td>${monthLabel(r.month)}</td>
    <td class="num in">${money(r.income)}</td>
    <td class="num">${money(r.spending)}</td>
    <td class="num">${money(r.savings)}</td>
    <td class="num ${r.left >= 0 ? 'in' : 'out'}">${money(r.left)}</td>
    <td class="num">${r.income ? pct(r.savings / r.income) : '—'}</td>
  </tr>`).join('');
  const spendSeries = rows.map((r) => ({ label: monthShort(r.month), value: r.spending }));
  const saveSeries = rows.map((r) => ({ label: monthShort(r.month), value: r.savings }));
  const nov = monthSummary(state, '2026-11');
  const oct = monthSummary(state, '2026-10');
  const spendDelta = nov.spending - oct.spending;
  const catNov = categorySpend(state, '2026-11');
  const catOct = categorySpend(state, '2026-10');
  const movers = CATEGORIES.map((c) => ({ label: c.label, nov: catNov[c.id], oct: catOct[c.id], d: catNov[c.id] - catOct[c.id] }))
    .sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 4);
  const avgSpend = rows.reduce((a, r) => a + r.spending, 0) / rows.length;
  const insights = [
    `November spending is ${money0(Math.abs(spendDelta))} ${spendDelta <= 0 ? 'lower' : 'higher'} than October (${money0(oct.spending)} → ${money0(nov.spending)}), mostly because October carried a $238 brake job and $189 in winter coats.`,
    `The biggest mover this month is ${movers[0].label}: ${money0(movers[0].nov)} vs ${money0(movers[0].oct)} in October (${movers[0].d >= 0 ? '+' : '−'}${money0(Math.abs(movers[0].d))}).`,
    `Average monthly spending over the last six months is ${money0(avgSpend)}. November sits ${money0(Math.abs(nov.spending - avgSpend))} ${nov.spending <= avgSpend ? 'below' : 'above'} that average.`,
    `The household saved ${pct(nov.savings / (nov.income || 1))} of November income — above the 20% target in the 50/30/20 plan — and has banked ${money0(rows.reduce((a, r) => a + r.savings, 0))} across the six months shown.`,
    `Groceries are the steadiest line: ${money0(Math.min(...rows.map((r) => categorySpend(state, r.month).groceries)))}–${money0(Math.max(...rows.map((r) => categorySpend(state, r.month).groceries)))} a month, never once over the $720 budget.`,
  ];
  return `
  <section class="page-head">
    <div><h1>Reports &amp; insights</h1><p class="lede">Six months side by side — income, spending, savings and the stories behind the numbers.</p></div>
  </section>
  <section class="grid-2">
    <article class="card"><h2>Monthly spending</h2>${barChart(spendSeries)}</article>
    <article class="card"><h2>Monthly savings</h2>${lineChart(saveSeries, { color: '#4a9b6e' })}</article>
  </section>
  <section class="card">
    <h2>Month by month</h2>
    <div class="table-wrap"><table class="tx">
      <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">To savings</th><th class="num">Left over</th><th class="num">Savings rate</th></tr></thead>
      <tbody>${table}</tbody>
    </table></div>
    <p class="card-note">Six-month totals: <strong>${money0(rows.reduce((a, r) => a + r.income, 0))}</strong> in, <strong>${money0(rows.reduce((a, r) => a + r.spending, 0))}</strong> spent, <strong>${money0(rows.reduce((a, r) => a + r.savings, 0))}</strong> saved.</p>
  </section>
  <section class="card">
    <h2>Biggest changes vs October</h2>
    <div class="table-wrap"><table class="tx">
      <thead><tr><th>Category</th><th class="num">October</th><th class="num">November</th><th class="num">Change</th></tr></thead>
      <tbody>${movers.map((m) => `<tr><td>${esc(m.label)}</td><td class="num">${money(m.oct)}</td><td class="num">${money(m.nov)}</td><td class="num ${m.d <= 0 ? 'in' : 'out'}">${m.d >= 0 ? '+' : '−'}${money(Math.abs(m.d)).slice(1)}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>
  <section class="card">
    <h2>What the numbers say</h2>
    <ul class="insights">${insights.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
  </section>`;
}

export function aboutPage(state) {
  return `
  <section class="page-head">
    <div><h1>About Hearth &amp; Ledger</h1><p class="lede">A household budget site built for one family — and for any household that wants the same clarity.</p></div>
  </section>
  <section class="card prose">
    <h2>The household</h2>
    <p>Maya teaches fourth grade at a Portland public school; Daniel supervises a warehouse for Cascade Logistics. Sofia is nine, Leo is six. They rent a three-bedroom on Alder Street for $1,850 a month, drive a 2014 Civic with 168,000 miles on it, and run the whole household on about $7,600 a month of income.</p>
    <h2>How they budget</h2>
    <p>Every dollar gets a job on the 1st of the month. Needs (rent, groceries, utilities, transport) take roughly half of income, wants (dining out, entertainment, personal) about a tenth, and a fixed $1,500 moves to savings before anything else can be spent. The budgets page shows the plan; the reports page shows whether it held.</p>
    <h2>Your data stays yours</h2>
    <p>Everything you add, edit or delete is stored in your browser's local storage on this device — nothing is uploaded anywhere, and there are no accounts, trackers or ads. The site works entirely offline.</p>
    <h2>Start over</h2>
    <p>Playing with the demo? One click restores the Alvarez household's original six months of data.</p>
    <p><button type="button" class="btn" data-action="reset-data">Reset demo data</button> <span class="form-msg" id="reset-msg" role="status"></span></p>
  </section>
  <section class="card">
    <h2>What's inside</h2>
    <ul class="insights">
      <li><a href="#/">Dashboard</a> — income, spending, savings and the month at a glance, with spending by category and a six-month trend.</li>
      <li><a href="#/transactions">Transactions</a> — all ${state.transactions.length} transactions since June, with search, filters, add, edit, delete and CSV export.</li>
      <li><a href="#/budgets">Budgets</a> — a monthly limit per category, adjustable with sliders, checked against the 50/30/20 rule.</li>
      <li><a href="#/goals">Savings goals</a> — four goals with progress bars and one-click contributions.</li>
      <li><a href="#/reports">Reports</a> — six months side by side, biggest movers, and plain-English insights.</li>
    </ul>
  </section>`;
}

export function missing() {
  return `<section class="card"><h1>That page isn't in the ledger</h1>
  <p>The page you asked for doesn't exist. Try one of the sections above — or head back to the <a href="#/">dashboard</a>.</p></section>`;
}
