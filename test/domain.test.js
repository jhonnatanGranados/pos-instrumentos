import test from 'node:test';
import assert from 'node:assert/strict';
import { seedState, emptyCart } from '../src/data/seed.js';
import * as d from '../src/store/domain.js';
import { dashboardStats, salesByDay } from '../src/store/selectors.js';
import { addMonths, toDateKey } from '../src/lib/format.js';
import { ticketLines } from '../src/lib/ticket.js';

const now = new Date(2026, 4, 20, 15, 0);
const bySku = (s, sku) => s.products.find((p) => p.sku === sku);
const cartWith = (s, sku, qty, extra = {}) => {
  const p = bySku(s, sku);
  return { ...emptyCart(), items: [{ productId: p.id, qty, serials: p.serials.slice(0, qty) }], received: 99999, ...extra };
};

test('los datos de prueba son coherentes', () => {
  const s = seedState(now);
  assert.equal(s.sales.length, 22);
  assert.equal(bySku(s, 'GE-FEN-01').stock, 4);
  for (const p of s.products) if (p.serials.length) assert.equal(p.serials.length, p.stock, p.sku);
  const all = s.products.flatMap((p) => p.serials);
  assert.equal(new Set(all).size, all.length);
  assert.equal(dashboardStats(s, now).todayCount, 3);
  assert.equal(salesByDay(s, now).length, 7);
});

test('la venta descuenta existencias, series y crea garantías', () => {
  const s = seedState(now);
  const { state, result } = d.completeSale(s, cartWith(s, 'GE-FEN-01', 2, { discountValue: 10, customerId: 'c1', received: 15000 }), now);
  assert.equal(bySku(state, 'GE-FEN-01').stock, 2);
  assert.equal(bySku(state, 'GE-FEN-01').serials.length, 2);
  assert.equal(result.total, 14310);
  assert.equal(result.change, 690);
  assert.equal(result.warranties.length, 2);
  assert.equal(result.warranties[0].expires, '2028-05-20');
  assert.ok(ticketLines(result, state.shop).every((l) => l.length <= 40));
});

test('los accesorios no generan garantía', () => {
  const s = seedState(now);
  assert.equal(d.completeSale(s, cartWith(s, 'AC-DAD-01', 1), now).result.warranties.length, 0);
});

test('no se vende más de lo que hay, ni con pago o descuento inválidos', () => {
  const s = seedState(now);
  assert.ok(d.completeSale(s, cartWith(s, 'AC-DAD-01', 7), now).errors.items);
  assert.ok(d.completeSale(s, cartWith(s, 'AC-PRO-02', 1), now).errors.items);
  assert.ok(d.completeSale(s, cartWith(s, 'AC-DAD-01', 1, { received: 50 }), now).errors.received);
  assert.ok(d.completeSale(s, cartWith(s, 'AC-DAD-01', 1, { received: '' }), now).errors.received);
  assert.ok(d.completeSale(s, cartWith(s, 'AC-DAD-01', 1, { discountValue: 101 }), now).errors.discount);
  assert.ok(d.completeSale(s, cartWith(s, 'AC-DAD-01', 1, { discountType: 'amount', discountValue: 86 }), now).errors.discount);
  assert.ok(d.completeSale(s, emptyCart(), now).errors.items);
});

test('anular devuelve existencias y series una sola vez', () => {
  const s = seedState(now);
  const sold = d.completeSale(s, cartWith(s, 'GE-FEN-01', 1), now);
  const back = d.voidSale(sold.state, sold.result.id, now);
  assert.equal(bySku(back.state, 'GE-FEN-01').stock, 4);
  assert.equal(bySku(back.state, 'GE-FEN-01').serials.length, 4);
  assert.ok(d.voidSale(back.state, sold.result.id, now).errors);
});

test('el formulario de producto valida código, precio y series', () => {
  const s = seedState(now);
  const p = bySku(s, 'GE-FEN-01');
  const form = { ...p, serials: p.serials.join('\n') };
  assert.deepEqual(d.validateProduct(s, form), {});
  assert.ok(d.validateProduct(s, { ...form, sku: 'ge-epi-02' }).sku);
  assert.ok(d.validateProduct(s, { ...form, price: 10 }).price);
  assert.ok(d.validateProduct(s, { ...form, stock: 5 }).serials);
  assert.ok(d.validateProduct(s, { ...form, stock: '' }).stock);
});

test('no se borra un cliente con historial y los meses no se desbordan', () => {
  const s = seedState(now);
  assert.ok(d.deleteCustomer(s, 'c1').errors);
  assert.equal(toDateKey(addMonths(new Date(2027, 0, 31), 1)), '2027-02-28');
});
