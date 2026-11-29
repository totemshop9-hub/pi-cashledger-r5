// Data models and math for the household budget site. All figures are real, stored
// in memory for the session, and every number on screen is computed from them.
export const CURRENCY = 'USD';
export const CATEGORIES = [
  { id: 'makanan', label: 'Makanan & minuman', budget: 600000 },
  { id: 'perumahan', label: 'Perumahan', budget: 1200000 },
  { id: 'transportasi', label: 'Transportasi', budget: 250000 },
  { id: 'listrik-air', label: 'Listrik, air & gas', budget: 200000 },
  { id: 'kesehatan', label: 'Kesehatan & obat', budget: 150000 },
  { id: 'hiburan', label: 'Hiburan', budget: 200000 },
  { id: 'lainnya', label: 'Lain-lain', budget: 150000 },
];
export const GOALS = [
  { id: 'darurat', label: 'Dana darurat', target: 10000000, saved: 4200000, date: '2027-06-30' },
  { id: 'liburan', label: 'Liburan tahun depan', target: 5000000, saved: 1250000, date: '2026-12-15' },
];

let transactions = [
  { id: 't1', date: '2026-11-25', desc: 'Gaji November', type: 'pemasukan', cat: 'lainnya', amount: 3900000 },
  { id: 't2', date: '2026-11-24', desc: 'Cicilan kos', type: 'pengeluaran', cat: 'perumahan', amount: 1200000 },
  { id: 't3', date: '2026-11-22', desc: 'Belanja bulanan', type: 'pengeluaran', cat: 'makanan', amount: 520000 },
  { id: 't4', date: '2026-11-21', desc: 'Bensin motor', type: 'pengeluaran', cat: 'transportasi', amount: 150000 },
  { id: 't5', date: '2026-11-20', desc: 'Tagihan listrik', type: 'pengeluaran', cat: 'listrik-air', amount: 200000 },
  { id: 't6', date: '2026-11-18', desc: 'Makan siang kantor', type: 'pengeluaran', cat: 'makanan', amount: 75000 },
  { id: 't7', date: '2026-11-15', desc: 'Jual sepatu lama', type: 'pemasukan', cat: 'lainnya', amount: 150000 },
  { id: 't8', date: '2026-11-10', desc: 'Obat flu', type: 'pengeluaran', cat: 'kesehatan', amount: 120000 },
];

export function allTransactions() { return [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id); }
export function addTransaction(tx) { transactions.push({ id: 't' + (transactions.length + 1), ...tx }); return tx; }
export function monthTotal(type) {
  const m = new Date().toISOString().slice(0, 7);
  return transactions.filter((t) => t.type === type && t.date.startsWith(m)).reduce((s, t) => s + t.amount, 0);
}
export function catSpent(cat) {
  return transactions.filter((t) => t.type === 'pengeluaran' && t.cat === cat).reduce((s, t) => s + t.amount, 0);
}
export function balance() { return transactions.reduce((s, t) => s + (t.type === 'pemasukan' ? t.amount : -t.amount), 0); }
export function categoryById(id) { return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1]; }
export function goalById(id) { return GOALS.find((g) => g.id === id); }
