// Pruebas de la API completa contra un PostgreSQL embebido en memoria.

import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

let db, socket, server, base, sequelize, seed;

before(async () => {
  db = await PGlite.create();
  socket = new PGLiteSocketServer({ db, host: '127.0.0.1', port: 5435 });
  await socket.start();
  Object.assign(process.env, { DB_HOST: '127.0.0.1', DB_PORT: '5435', DB_NAME: 'postgres', DB_USER: 'postgres', DB_PASSWORD: '', DB_POOL: '1' });
  ({ sequelize } = await import('../src/config/database.js'));
  await (await import('../src/config/migrate.js')).migrate();
  ({ seed } = await import('../src/services/backup.js'));
  const { createApp } = await import('../src/app.js');
  await new Promise((ok) => { server = createApp().listen(0, '127.0.0.1', ok); });
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => {
  server.closeAllConnections();
  server.close();
  await sequelize.close();
  await socket.stop();
  await db.close();
});
beforeEach(() => seed());

async function api(method, path, body) {
  const res = await fetch(base + path, { method, headers: body && { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  return { status: res.status, body: res.status === 204 ? null : await res.json() };
}
const get = async (path) => (await api('GET', path)).body;
const bySku = async (sku) => (await get('/products')).find((p) => p.sku === sku);
const sell = async (sku, qty, extra = {}) => {
  const p = await bySku(sku);
  return api('POST', '/sales', { items: [{ productId: p.id, qty, serials: p.serials.slice(0, qty) }], payment: 'efectivo', received: 99999, ...extra });
};

test('los datos de ejemplo son coherentes', async () => {
  const [products, sales, repairs] = [await get('/products'), await get('/sales'), await get('/repairs')];
  assert.equal(products.length, 35);
  assert.equal(sales.length, 22);
  assert.equal(repairs.length, 6);
  assert.equal(products[0].sku, 'GE-FEN-01');
  assert.equal(products[0].stock, 4);
  assert.equal(sales[0].id, 'T-01062');
  assert.ok(products.every((p) => !p.serials.length || p.serials.length === p.stock));
});

test('la venta descuenta existencias y series, y crea garantías', async () => {
  const [customer] = await get('/customers');
  const { status, body: sale } = await sell('GE-FEN-01', 2, { discountValue: 10, received: 15000, customerId: customer.id });
  assert.equal(status, 201);
  assert.equal(sale.total, 14310);
  assert.equal(sale.change, 690);
  assert.equal(sale.customerName, customer.name);
  assert.equal(sale.warranties.length, 2);
  assert.equal(Number(sale.warranties[0].expires.slice(0, 4)), new Date().getFullYear() + 2);
  assert.equal((await bySku('GE-FEN-01')).stock, 2);
});

test('los accesorios descuentan existencia y no generan garantía', async () => {
  assert.equal((await sell('AC-DAD-01', 2)).body.warranties.length, 0);
  assert.equal((await bySku('AC-DAD-01')).stock, 4);
});

test('no se vende más de lo que hay, ni con pago o descuento inválidos', async () => {
  assert.ok((await sell('AC-DAD-01', 7)).body.errors.items);
  assert.ok((await sell('AC-PRO-02', 1)).body.errors.items);
  assert.ok((await sell('AC-DAD-01', -1)).body.errors.items);
  assert.ok((await sell('GE-FEN-01', 1, { items: [{ productId: (await bySku('GE-FEN-01')).id, qty: 1, serials: ['otra'] }] })).body.errors.items);
  assert.ok((await sell('AC-DAD-01', 1, { received: 50 })).body.errors.received);
  assert.ok((await sell('AC-DAD-01', 1, { received: '' })).body.errors.received);
  assert.ok((await sell('AC-DAD-01', 1, { discountValue: 101 })).body.errors.discount);
  assert.ok((await sell('AC-DAD-01', 1, { discountValue: -5 })).body.errors.discount);
  assert.ok((await sell('AC-DAD-01', 1, { discountType: 'amount', discountValue: 86 })).body.errors.discount);
  assert.ok((await sell('AC-DAD-01', 1, { payment: 'cheque' })).body.errors.payment);
  assert.equal((await api('POST', '/sales', { items: [] })).status, 422);
  assert.equal((await get('/sales')).length, 22);
  assert.equal((await bySku('AC-DAD-01')).stock, 6);
});

test('dos cajas no pueden vender la misma unidad', async () => {
  const results = await Promise.all([sell('GE-IBA-03', 1), sell('GE-IBA-03', 1)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 422]);
  assert.equal((await bySku('GE-IBA-03')).stock, 0);
});

test('anular devuelve existencias y series una sola vez', async () => {
  const { body: sale } = await sell('GE-FEN-01', 1);
  assert.equal((await api('POST', `/sales/${sale.id}/void`, {})).body.voided, true);
  assert.equal((await bySku('GE-FEN-01')).serials.length, 4);
  assert.equal((await api('POST', `/sales/${sale.id}/void`, {})).status, 422);
  assert.equal((await bySku('GE-FEN-01')).stock, 4);
});

test('el producto valida código, precio y series, y se puede editar', async () => {
  const p = await bySku('GE-FEN-01');
  const put = (patch) => api('PUT', `/products/${p.id}`, { ...p, serials: p.serials.join('\n'), ...patch });
  assert.ok((await put({ sku: 'ge-epi-02' })).body.errors.sku);
  assert.ok((await put({ price: 10 })).body.errors.price);
  assert.ok((await put({ stock: 5 })).body.errors.serials);
  assert.ok((await put({ stock: '' })).body.errors.stock);
  assert.ok((await put({ stock: 5, serials: [...p.serials, (await bySku('GE-EPI-02')).serials[0]] })).body.errors.serials);
  const edited = (await put({ price: 8100, stock: 3, serials: p.serials.slice(1) })).body;
  assert.equal(edited.price, 8100);
  assert.deepEqual(edited.serials, p.serials.slice(1));
});

test('cambiar o eliminar un producto no altera las ventas pasadas', async () => {
  const { body: sale } = await sell('GE-FEN-01', 1);
  const p = await bySku('GE-FEN-01');
  await api('PUT', `/products/${p.id}`, { ...p, price: 9999, model: 'Otro nombre' });
  assert.equal((await api('DELETE', `/products/${p.id}`)).status, 204);
  assert.equal(await bySku('GE-FEN-01'), undefined);
  const same = (await get('/sales')).find((s) => s.id === sale.id);
  assert.equal(same.total, sale.total);
  assert.equal(same.items[0].name, 'Fender Player II Stratocaster');
});

test('clientes y taller validan, y no se borra un cliente con historial', async () => {
  assert.ok((await api('POST', '/customers', { name: '', phone: '123' })).body.errors.phone);
  const { body: c } = await api('POST', '/customers', { name: 'Ana', phone: '5555-0101' });
  const order = { customerId: c.id, instrument: 'Bajo', description: 'Calibrar', cost: 100, dueDate: '2099-01-31', status: 'recibido' };
  assert.ok((await api('POST', '/repairs', { ...order, dueDate: '2099-02-31' })).body.errors.dueDate);
  const { body: r } = await api('POST', '/repairs', order);
  assert.equal(r.id, 'R-00237');
  assert.ok((await api('PATCH', `/repairs/${r.id}/status`, { status: 'entregado' })).body.deliveredAt);
  assert.equal((await api('DELETE', `/customers/${c.id}`)).status, 422);
  await api('DELETE', `/repairs/${r.id}`);
  assert.equal((await api('DELETE', `/customers/${c.id}`)).status, 204);
});

test('un respaldo restaurado queda igual, y uno dañado no cambia nada', async () => {
  const { body: voided } = await sell('GE-FEN-01', 1);
  await api('POST', `/sales/${voided.id}/void`, {});
  await sell('GE-EPI-02', 1);
  await api('DELETE', `/products/${(await bySku('AC-DUN-01')).id}`);
  const before = await get('/backup');
  await api('POST', '/backup/reset', { empty: true });
  assert.equal((await get('/products')).length, 0);
  assert.equal((await api('POST', '/backup/restore', before)).status, 204);
  const after = await get('/backup');
  const plain = (s) => JSON.stringify({ ...s, products: s.products.map(({ id, ...p }) => p), customers: s.customers.map(({ id, ...c }) => c),
    sales: s.sales.map((x) => ({ ...x, customerId: 0, items: x.items.map((i) => ({ ...i, productId: 0 })), warranties: x.warranties.map((w) => ({ ...w, productId: 0 })) })),
    repairs: s.repairs.map((r) => ({ ...r, customerId: 0 })) });
  assert.equal(plain(after), plain(before));
  assert.equal((await sell('GE-EPI-02', 1)).body.id, 'T-01065');

  assert.equal((await api('POST', '/backup/restore', { ...before, products: [{ sku: 'X' }] })).status, 422);
  assert.equal((await get('/products')).length, before.products.length);
});

test('solo se aceptan cambios en JSON', async () => {
  const res = await fetch(`${base}/backup/reset`, { method: 'POST', body: 'empty=1', headers: { 'content-type': 'text/plain' } });
  assert.equal(res.status, 415);
  assert.equal((await get('/products')).length, 35);
});
