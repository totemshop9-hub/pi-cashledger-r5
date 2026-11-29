// CashLedger: single-page household budget. One store, hash router, template views.
// All data is seeded in code so every render is deterministic.
const CATEGORIES = ["Groceries", "Transport", "Utilities", "Dining out", "Salary", "Freelance", "Other"];

const store = {
  envelopes: [
    { id: "groceries", name: "Groceries", budget: 640, color: "#f59e0b" },
    { id: "transport", name: "Transport", budget: 300, color: "#3b82f6" },
    { id: "utilities", name: "Utilities", budget: 450, color: "#10b981" },
    { id: "dining", name: "Dining out", budget: 200, color: "#a855f7" },
  ],
  goals: [
    { id: "emergency", name: "Emergency fund", target: 1200, saved: 410, date: "15 Jan 2027" },
    { id: "vacation", name: "Vacation fund", target: 800, saved: 200, date: "1 Jul 2027" },
  ],
  transactions: [
    { id: "t1", date: "2026-11-20", desc: "Salary — November", type: "income", category: "Salary", amount: 3200 },
    { id: "t2", date: "2026-11-21", desc: "Weekly grocery run", type: "expense", category: "Groceries", amount: 84.50 },
    { id: "t3", date: "2026-11-21", desc: "Corner store top-up", type: "expense", category: "Groceries", amount: 55.50 },
    { id: "t4", date: "2026-11-22", desc: "City bus pass", type: "expense", category: "Transport", amount: 48.00 },
    { id: "t5", date: "2026-11-23", desc: "Electricity bill", type: "expense", category: "Utilities", amount: 112.00 },
    { id: "t6", date: "2026-11-24", desc: "Dinner with friends", type: "expense", category: "Dining out", amount: 56.00 },
    { id: "t7", date: "2026-11-25", desc: "Freelance gig", type: "income", category: "Freelance", amount: 450 },
  ],
};

function money(n) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n); }
function spentOf(cat) { return store.transactions.filter(t => t.type === "expense" && t.category === cat).reduce((s, t) => s + t.amount, 0); }
function incomeTotal() { return store.transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0); }
function expenseTotal() { return store.transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0); }
function envLeft(id) { const e = store.envelopes.find(x => x.id === id); return e.budget - spentOf(e.name); }

function set(id, html) { const el = document.getElementById(id); if (el) el.innerHTML = html; }

function renderHome() {
  const income = incomeTotal();
  const expense = expenseTotal();
  const envelopesLeft = store.envelopes.reduce((s, e) => s + Math.max(0, envLeft(e.id)), 0);
  set("d-available", money(income - expense));
  set("d-income", money(income));
  set("d-spent", money(expense));
  set("d-left", money(income - expense - envelopesLeft));
  const rows = store.transactions.slice().sort((a, b) => (b.date < a.date ? -1 : b.date > a.date ? 1 : 0)).slice(0, 6).map(t =>
    `<tr><td>${t.date}</td><td>${t.desc}</td><td class="num">${t.category}</td><td class="num">${t.type === "income" ? "+" : "−"}${money(t.amount)}</td></tr>`).join("");
  set("d-recent-body", rows || "<tr><td colspan=4>No activity yet.</td></tr>");
  const catsHtml = CATEGORIES.filter(c => !["Salary", "Freelance", "Other"].includes(c)).map(c =>
    `<option value="${c}">${c}</option>`).join("");
  set("d-cat", catsHtml);
}

function renderActivity() {
  const filter = document.getElementById("tx-filter").value;
  const q = document.getElementById("tx-search").value.toLowerCase();
  const rows = store.transactions.filter(t =>
    (filter === "all" || t.type === filter) && t.desc.toLowerCase().includes(q))
    .sort((a, b) => (b.date < a.date ? -1 : b.date > a.date ? 1 : 0))
    .map((t, i) => {
      const bal = store.transactions.slice(0, i + 1).reduce((s, x) => s + (x.type === "income" ? x.amount : -x.amount), 0);
      return `<tr><td>${t.date}</td><td>${t.desc}</td><td>${t.category}</td><td class="num">${t.type}</td><td class="num">${t.type === "income" ? "+" : "−"}${money(t.amount)}</td><td class="num">${money(bal)}</td></tr>`;
    }).join("");
  const total = incomeTotal() - expenseTotal();
  set("tx-body", rows || "<tr><td colspan=6>No matching activity.</td></tr>");
  set("tx-total", `Running balance: ${money(total)}`);
}

function renderEnvelopes() {
  const html = store.envelopes.map(e => {
    const spent = spentOf(e.name);
    const left = envLeft(e.id);
    const pct = Math.min(100, Math.max(0, (spent / e.budget) * 100));
    const over = spent > e.budget;
    return `
      <div class="card env">
        <div class="env-head">
          <div>
            <div class="env-name">${e.name}</div>
            <div class="env-meta">${money(spent)} spent · ${money(left)} left of ${money(e.budget)}</div>
          </div>
          <button class="btn bump" data-bump="${e.name}" data-delta="10" title="Add $10">+$10</button>
        </div>
        <div class="meter"><div class="meter-fill" style="width:${pct}%;${over ? ' background:#ef4444' : ''}"></div></div>
        <div class="env-foot">${spent >= e.budget ? 'Over budget' : e.budget - spent > 50 ? 'On track' : 'Getting tight'}</div>
      </div>`;
  }).join("");
  set("env-grid", html);
}

function renderGoals() {
  const html = store.goals.map(g => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    return `
      <div class="card goal">
        <div class="goal-head">${g.name} <span class="goal-date">${g.date}</span></div>
        <div class="meter"><div class="meter-fill" style="width:${pct}%;background:#6366f1"></div></div>
        <div class="goal-foot">${money(g.saved)} saved of ${money(g.target)} (${Math.round(pct)}%)</div>
      </div>`;
  }).join("");
  set("goal-grid", html);
}

function render() {
  const hash = location.hash.replace(/#\/?/, "") || "/";
  let id;
  if (hash === "/" || hash === "") id = "t-home";
  else if (hash === "activity") id = "t-activity";
  else if (hash === "envelopes") id = "t-envelopes";
  else if (hash === "goals") id = "t-goals";
  else id = "t-notfound";
  document.querySelectorAll(".tab").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#/" + hash.replace(/\/$/, "")));
  const mount = document.getElementById("mount");
  const content = document.getElementById(id).content.cloneNode(true);
  mount.innerHTML = "";
  mount.appendChild(content);
  if (id === "t-home") renderHome();
  if (id === "t-activity") renderActivity();
  if (id === "t-envelopes") renderEnvelopes();
  if (id === "t-goals") renderGoals();
  window.__shotReady = true;
}

document.getElementById("mount").addEventListener("submit", (ev) => {
  if (ev.target.id !== "d-add") return;
  ev.preventDefault();
  const form = ev.target;
  const t = {
    id: "t" + Date.now(),
    date: form.d-date.value,
    desc: form.d-desc.value.trim(),
    type: form.d-type.value,
    category: form.d-cat.value,
    amount: Number(form.d-amt.value),
  };
  if (!t.date || !t.desc || !t.amount) return;
  store.transactions.push(t);
  form.reset();
  const d = new Date(); form.querySelector("#d-date").value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  render();
});

document.getElementById("mount").addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-bump]");
  if (!btn) return;
  ev.preventDefault();
  const name = btn.getAttribute("data-bump");
  const delta = Number(btn.getAttribute("data-delta") || "10");
  const e = store.envelopes.find(x => x.name === name);
  if (!e) return;
  store.transactions.push({
    id: "t" + Date.now(), date: new Date().toISOString().slice(0, 10),
    desc: `Top-up · ${name}`, type: "expense", category: name, amount: delta,
  });
  render();
});

document.getElementById("mount").addEventListener("input", (ev) => {
  if (ev.target.id === "tx-filter" || ev.target.id === "tx-search") renderActivity();
});

window.addEventListener("hashchange", render);
window.addEventListener("load", render);
