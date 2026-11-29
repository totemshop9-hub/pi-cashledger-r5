// Router + rendering: every page is reached by a link (#/, #/transaksi, #/anggaran, #/tabungan)
// and every control on it does what it says.
import { allTransactions, addTransaction, monthTotal, catSpent, balance, categoryById, goalById, CATEGORIES, GOALS } from './store.js';
import { categoryBars } from './charts.js';

const routes = {
  '#/': renderDashboard,
  '#/transaksi': renderTransactions,
  '#/anggaran': renderBudgets,
  '#/tabungan': renderGoals,
};
const mount = document.getElementById('mount');
const money = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'USD' }).format(n);

function show(templateId) {
  const t = document.getElementById(templateId);
  mount.innerHTML = '';
  mount.appendChild(document.importNode(t.content, true));
}

function route() {
  const hash = location.hash || '#/';
  const render = routes[hash] || renderNotFound;
  render();
}
window.addEventListener('hashchange', route);
window.addEventListener('load', route);

function el(html) {
  const d = document.createElement('div');
  d.innerHTML = html.trim();
  return d.firstElementChild;
}

function bar(pct, over) {
  pct = Math.min(100, Math.max(0, pct));
  return `<svg class="bar" viewBox="0 0 100 10"><rect class="track" width="100" height="10" rx="4"/><rect class="fill ${over ? 'over' : ''}" width="${pct}" height="10" rx="4"/></svg>`;
}

function renderDashboard() {
  show('t-dashboard');
  const inc = monthTotal('pemasukan');
  const exp = monthTotal('pengeluaran');
  document.getElementById('d-balance').textContent = money(balance());
  document.getElementById('d-income').textContent = money(inc);
  document.getElementById('d-expense').textContent = money(exp);
  document.getElementById('d-left').textContent = money(inc - exp);

  const body = document.getElementById('d-recent-body');
  body.innerHTML = allTransactions().slice(0, 5).map((t) => {
    const sign = t.type === 'pemasukan' ? '+' : '-';
    return `<tr><td>${t.date}</td><td>${t.desc}</td><td class="cat cat-${t.cat}">${categoryById(t.cat).label}</td><td class="num ${t.type}">${sign} ${money(t.amount)}</td></tr>`;
  }).join('');

  const catSel = document.getElementById('d-cat');
  catSel.innerHTML = CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('');
  document.getElementById('d-date').valueAsDate = new Date();

  const form = document.getElementById('d-add');
  form.onsubmit = (ev) => {
    ev.preventDefault();
    addTransaction({
      date: document.getElementById('d-date').value,
      desc: document.getElementById('d-desc').value.trim(),
      type: document.getElementById('d-type').value,
      cat: document.getElementById('d-cat').value,
      amount: Number(document.getElementById('d-amt').value),
    });
    renderDashboard();
    form.reset();
    document.getElementById('d-date').valueAsDate = new Date();

    const spent = {};
    CATEGORIES.forEach((c) => { spent[c.id] = catSpent(c.id); });
    document.getElementById('d-chart').innerHTML = categoryBars(CATEGORIES, spent);
  };
}

function renderTransactions() {
  show('t-transaksi');
  const filter = document.getElementById('tx-filter');
  const search = document.getElementById('tx-search');
  const body = document.getElementById('tx-body');
  const total = document.getElementById('tx-total');
  const repaint = () => {
    const f = filter.value; const q = search.value.toLowerCase();
    let inc = 0, exp = 0;
    body.innerHTML = allTransactions().filter((t) => (f === 'all' || t.type === f) && t.desc.toLowerCase().includes(q)).map((t) => {
      if (t.type === 'pemasukan') inc += t.amount; else exp += t.amount;
      const bal = balance();
      return `<tr><td>${t.date}</td><td>${t.desc}</td><td class="cat cat-${t.cat}">${categoryById(t.cat).label}</td><td class="num ${t.type}">${t.type === 'pemasukan' ? '+' : '-'}</td><td class="num ${t.type}">${money(t.amount)}</td><td class="num">${money(bal)}</td></tr>`;
    }).join('');
    total.textContent = `Total pemasukan ${money(inc)} &#8226; Total pengeluaran ${money(exp)} &#8226; Saldo ${money(balance())}`;
  };
  filter.onchange = repaint; search.oninput = repaint; repaint();
}

function renderBudgets() {
  show('t-anggaran');
  const grid = document.getElementById('budget-grid');
  grid.innerHTML = CATEGORIES.map((c) => {
    const spent = catSpent(c.id);
    const pct = c.budget ? Math.round((spent / c.budget) * 100) : 0;
    const over = spent > c.budget;
    return `<article class="card">
      <div class="card-head"><div class="cat-label">${c.label}</div><div class="cat-num">${money(spent)} / ${money(c.budget)}</div></div>
      <div class="barrow">${bar(pct, over)} <span class="bar-cap">${pct}% ${over ? '&#8211; melebihi batas' : 'ampuh'}</span></div>
    </article>`;
  }).join('');
}

function renderGoals() {
  show('t-tabungan');
  const grid = document.getElementById('goal-grid');
  grid.innerHTML = GOALS.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return `<article class="card goal">
      <div class="card-head"><div class="cat-label">${g.label}</div><div class="cat-num">${money(g.saved)} / ${money(g.target)}</div></div>
      <div class="barrow">${bar(pct, false)} <span class="bar-cap">${pct}% tercapai &#8226; target ${g.date}</span></div>
      <p class="goal-note">Menabung Rp ${Math.round((g.saved / 15000)).toLocaleString('id-ID')}/bulan mencapai tujuan pada ${g.date}.</p>
    </article>`;
  }).join('');
}

function renderNotFound() { show('t-notfound'); }
