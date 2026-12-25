// Cálculos derivados que usan el panel y el historial.

import { CATEGORIES, stockStatus } from '../data/catalog.js';
import { addDays, round2, toDateKey } from '../lib/format.js';

const sum = (list, fn) => round2(list.reduce((s, x) => s + fn(x), 0));
export const activeSales = (state) => state.sales.filter((s) => !s.voided);

export function dashboardStats(state, now = new Date()) {
  const today = toDateKey(now);
  const month = today.slice(0, 7);
  const sales = activeSales(state);
  const ofToday = sales.filter((s) => toDateKey(s.date) === today);
  const ofMonth = sales.filter((s) => toDateKey(s.date).startsWith(month));
  const delivered = state.repairs.filter((r) => r.deliveredAt && toDateKey(r.deliveredAt).startsWith(month));
  const salesIncome = sum(ofMonth, (s) => s.total);
  const repairIncome = sum(delivered, (r) => r.cost);
  const instruments = state.products.filter((p) => p.category !== 'accesorios');
  return {
    todayTotal: sum(ofToday, (s) => s.total),
    todayCount: ofToday.length,
    monthTotal: round2(salesIncome + repairIncome),
    repairIncome,
    instrumentsInStock: sum(instruments, (p) => p.stock),
    instrumentModels: instruments.filter((p) => p.stock > 0).length,
    lowStock: state.products
      .filter((p) => stockStatus(p) !== 'disponible')
      .sort((a, b) => a.stock - b.stock || a.brand.localeCompare(b.brand)),
  };
}

/** Total por día de los últimos 7 días, incluido hoy. */
export function salesByDay(state, now = new Date()) {
  const sales = activeSales(state);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(now, i - 6);
    const key = toDateKey(date);
    const list = sales.filter((s) => toDateKey(s.date) === key);
    return { key, date, total: sum(list, (s) => s.total), count: list.length };
  });
}

/** Ingresos por categoría en los últimos `days` días, ya con el descuento repartido. */
export function salesByCategory(state, days = 30, now = new Date()) {
  const from = toDateKey(addDays(now, 1 - days));
  const items = activeSales(state)
    .filter((s) => toDateKey(s.date) >= from)
    .flatMap((s) => s.items.map((i) => ({ ...i, net: i.qty * i.price * (s.subtotal ? s.total / s.subtotal : 1) })));
  return CATEGORIES.map((c) => {
    const list = items.filter((i) => i.category === c.id);
    return { ...c, total: sum(list, (i) => i.net), units: sum(list, (i) => i.qty) };
  }).sort((a, b) => b.total - a.total);
}

export function topProducts(state, limit = 5, days = 30, now = new Date()) {
  const from = toDateKey(addDays(now, 1 - days));
  const map = new Map();
  for (const s of activeSales(state)) {
    if (toDateKey(s.date) < from) continue;
    for (const i of s.items) {
      const row = map.get(i.productId) ?? { ...i, qty: 0, total: 0 };
      row.qty += i.qty;
      row.total = round2(row.total + i.qty * i.price);
      map.set(i.productId, row);
    }
  }
  return [...map.values()].sort((a, b) => b.qty - a.qty || b.total - a.total).slice(0, limit);
}

export function customerSummary(state, customerId, now = new Date()) {
  const sales = activeSales(state).filter((s) => s.customerId === customerId);
  const today = toDateKey(now);
  return {
    sales,
    total: sum(sales, (s) => s.total),
    warranties: sales
      .flatMap((s) => s.warranties.map((w) => ({ ...w, saleId: s.id, active: w.expires >= today })))
      .sort((a, b) => b.expires.localeCompare(a.expires)),
    repairs: state.repairs.filter((r) => r.customerId === customerId),
  };
}
