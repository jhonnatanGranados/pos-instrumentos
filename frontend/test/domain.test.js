import assert from 'node:assert/strict';
import test from 'node:test';
import { addMonths, toDateKey } from '../src/lib/format.js';
import { ticketLines } from '../src/lib/ticket.js';
import { addItem, setQty } from '../src/store/cart.js';
import { cartTotals, emptyCart, validateSale } from '../src/store/domain.js';

const guitar = { id: '1', brand: 'Fender', model: 'Stratocaster', type: 'guitarra-electrica', stock: 2, price: 7950, serials: ['A', 'B'] };
const strings = { id: '2', brand: "D'Addario", model: 'EXL110', type: 'cuerdas-juego', stock: 6, price: 85, serials: [] };
const products = [guitar, strings];
const cartOf = (product, qty, extra = {}) => ({ ...emptyCart(), received: '99999', ...setQty({ ...addItem(emptyCart(), product) }, product, qty), ...extra });

test('el carrito calcula totales y nunca pasa de la existencia', () => {
  const cart = cartOf(guitar, 9, { discountValue: '10' });
  assert.deepEqual(cart.items[0], { productId: '1', qty: 2, serials: ['A', 'B'] });
  assert.equal(cartTotals(products, cart).total, 14310);
  assert.deepEqual(validateSale(products, cart), {});
});

test('avisa antes de cobrar si falta algo', () => {
  assert.ok(validateSale(products, emptyCart()).items);
  assert.ok(validateSale([{ ...strings, stock: 1 }], cartOf(strings, 3)).items);
  assert.ok(validateSale([{ ...guitar, serials: ['B', 'C'] }], cartOf(guitar, 1)).items);
  assert.ok(validateSale(products, cartOf(strings, 1, { received: '50' })).received);
  assert.ok(validateSale(products, cartOf(strings, 1, { received: '' })).received);
  assert.ok(validateSale(products, cartOf(strings, 1, { discountValue: '101' })).discount);
});

test('el ticket cabe en 40 columnas y los meses no se desbordan', () => {
  const sale = {
    id: 'T-01063', date: new Date().toISOString(), customerName: 'Consumidor final', payment: 'efectivo', subtotal: 7950, discount: 0, total: 7950, received: 8000, change: 50, reference: '',
    items: [{ name: 'Fender Player II Stratocaster edición especial de aniversario', qty: 1, price: 7950, serials: ['A'] }],
    warranties: [{ id: 'G-00628', name: 'Fender Player II Stratocaster', serial: 'A', months: 24, expires: '2028-12-25' }],
  };
  assert.ok(ticketLines(sale, { name: 'Sexta Cuerda', address: 'Guatemala', phone: '5555-0100' }).every((l) => l.length <= 40));
  assert.equal(toDateKey(addMonths(new Date(2027, 0, 31), 1)), '2027-02-28');
});
