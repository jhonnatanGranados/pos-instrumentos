// Respaldo completo, restauración y datos de ejemplo.

import {
  Customer, Product, ProductCondition, ProductImage, ProductType, ProductUnit, Repair, Sale, SaleItem, SaleItemUnit, ShopSettings, Warranty, sequelize,
} from '../models/index.js';
import { ValidationError, addDays, parseCode, round2, toDateKey } from '../lib/helpers.js';
import { CUSTOMERS, PRODUCTS, REPAIRS, SALES } from '../data/seed.js';
import { PHOTOS } from '../data/photos.js';
import { listCustomers, saveCustomer } from './customers.js';
import { brandId, listProducts, saveProduct } from './products.js';
import { listRepairs } from './repairs.js';
import { createSale, listSales } from './sales.js';
import { DEFAULT_SHOP, getShop, saveShop } from './shop.js';

export const exportState = async () => ({
  version: 1, shop: await getShop(), products: await listProducts(), customers: await listCustomers(), sales: await listSales(), repairs: await listRepairs(),
});

const DATA_TABLES = 'products, product_images, product_units, brands, customers, sales, sale_items, sale_item_units, warranties, repairs';
const clear = (transaction) => sequelize.query(`TRUNCATE ${DATA_TABLES} RESTART IDENTITY CASCADE`, { transaction });

/** Hace que el siguiente número automático continúe después del último usado. */
const continueFrom = (table, transaction, last = 0) =>
  sequelize.query(
    `SELECT setval(pg_get_serial_sequence('${table}', 'id'), GREATEST(COALESCE((SELECT max(id) FROM ${table}), 0), ${Number(last)}) + 1, false)`,
    { transaction },
  );

const imageRow = (productId, photo) => ({
  productId, fileName: photo.file, author: photo.author, license: photo.license, licenseUrl: photo.licenseUrl ?? '', sourceUrl: photo.source,
});
const isPhoto = (p) => Boolean(p && /^[\w-]+\.(jpg|png|webp)$/.test(p.file) && /^https:\/\//.test(p.source) && /^(https?:\/\/|$)/.test(p.licenseUrl ?? ''));

/* ---------- Datos de ejemplo ---------- */

/** Series ficticias pero estables y únicas por producto: GEFEN01-2437 */
const serialFor = (sku, n) => `${sku.replace(/-/g, '')}-${2400 + n * 37}`;

export const seed = (now = new Date()) =>
  sequelize.transaction(async (transaction) => {
    await clear(transaction);
    await saveShop(DEFAULT_SHOP, transaction);

    // Se suman las unidades que las ventas de ejemplo descontarán, para que
    // la existencia final sea la de la tabla.
    const sold = {};
    SALES.forEach(([, items]) => items.forEach(([sku, q]) => (sold[sku] = (sold[sku] ?? 0) + q)));
    const serialized = new Set((await ProductType.findAll({ where: { serialized: true }, transaction })).map((t) => t.id));

    // Al revés: las listas muestran primero lo más reciente.
    const products = {};
    for (const [type, sku, brand, model, condition, stock, minStock, cost, price, warrantyMonths] of [...PRODUCTS].reverse()) {
      const units = stock + (sold[sku] ?? 0);
      const serials = serialized.has(type) ? Array.from({ length: units }, (_, n) => serialFor(sku, n + 1)) : [];
      products[sku] = await saveProduct({ sku, brand, model, type, condition, stock: units, minStock, cost, price, warrantyMonths, serials }, null, transaction);
      if (PHOTOS[sku]) await ProductImage.create(imageRow(Number(products[sku].id), PHOTOS[sku]), { transaction });
    }
    const customers = [];
    for (const [name, phone, email] of [...CUSTOMERS].reverse()) customers.unshift(await saveCustomer({ name, phone, email }, null, transaction));

    await continueFrom('sales', transaction, 1040);
    await continueFrom('warranties', transaction, 610);
    await continueFrom('repairs', transaction, 230);

    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todays = SALES.filter(([d]) => d === 0).length;
    let t = 0;
    for (const [i, [daysAgo, items, customer, payment, discount]] of SALES.entries()) {
      // Las ventas de hoy se reparten entre la medianoche y este momento.
      const date = daysAgo === 0
        ? new Date(Math.max(midnight.getTime(), now.getTime() - (todays - t++) * 47 * 60000))
        : new Date(addDays(midnight, -daysAgo).getTime() + (9 * 60 + ((i * 97) % 510)) * 60000);
      const due = items.reduce((s, [sku, q]) => s + products[sku].price * q, 0);
      await createSale({
        items: items.map(([sku, qty]) => ({ productId: products[sku].id, qty, serials: products[sku].serials.splice(0, qty) })),
        payment, discountType: 'percent', discountValue: discount, received: Math.ceil(due / 100) * 100,
        customerId: customer === null ? null : customers[customer].id,
      }, { now: date, transaction });
    }
    await Repair.bulkCreate(REPAIRS.map(([c, instrument, description, cost, due, status, ago]) => ({
      customerId: Number(customers[c].id), instrument, description, cost, dueDate: toDateKey(addDays(now, due)), statusId: status,
      createdAt: addDays(now, -ago), deliveredAt: status === 'entregado' ? addDays(now, due) : null,
    })), { transaction });
  });

export const seedIfNew = async () => {
  if (await ShopSettings.count()) return false;
  await seed();
  return true;
};

/** Tienda sin productos ni ventas; conserva los datos del comprobante. */
export const empty = () => sequelize.transaction(clear);

/* ---------- Restaurar un respaldo ---------- */

/**
 * Reemplaza todo por el contenido de un respaldo. También acepta los de la
 * primera versión, que guardaba los datos en el navegador.
 */
export async function importState(s) {
  const lists = ['products', 'customers', 'sales', 'repairs'];
  if (!s || s.version !== 1 || !s.shop?.name || !lists.every((k) => Array.isArray(s[k])))
    throw new ValidationError({ general: 'El archivo no es un respaldo de este sistema.' });
  try {
    await sequelize.transaction((transaction) => load(s, transaction));
  } catch (error) {
    console.error('Respaldo rechazado:', error.message);
    throw new ValidationError({ general: 'No se pudo restaurar: el respaldo tiene datos dañados. No se cambió nada.' });
  }
}

async function load(s, transaction) {
  await clear(transaction);
  await saveShop(s.shop, transaction);
  const types = new Map((await ProductType.findAll({ transaction })).map((t) => [t.id, t]));
  const conditions = new Map((await ProductCondition.findAll({ transaction })).map((c) => [c.name, c.id]));

  const customers = new Map();
  for (const c of [...s.customers].reverse())
    customers.set(c.id, (await Customer.create({ name: c.name, phone: c.phone, email: c.email ?? '' }, { transaction })).id);

  const products = new Map();
  const addProduct = async (p, extra = {}) => {
    const row = await Product.create({
      sku: p.sku, brandId: await brandId(p.brand, transaction), typeId: p.type, conditionId: conditions.get(p.condition), model: p.model,
      bulkStock: types.get(p.type).serialized ? 0 : p.stock, minStock: p.minStock, cost: p.cost, price: p.price, warrantyMonths: p.warrantyMonths, ...extra,
    }, { transaction });
    products.set(p.id, row.id);
    const photo = isPhoto(p.photo) ? p.photo : PHOTOS[p.sku];
    if (photo) await ProductImage.create(imageRow(row.id, photo), { transaction });
    return row.id;
  };
  for (const p of [...s.products].reverse()) {
    const productId = await addProduct(p);
    await ProductUnit.bulkCreate((p.serials ?? []).map((serial) => ({ productId, serial })), { transaction });
  }

  for (const sale of [...s.sales].reverse()) {
    const row = await Sale.create({
      id: parseCode('T', sale.id), soldAt: sale.date, customerId: customers.get(sale.customerId) ?? null, customerName: sale.customerName,
      paymentMethodId: sale.payment, reference: sale.reference ?? '', discountType: 'amount', discountValue: round2(sale.discount),
      received: sale.received, voidedAt: sale.voided ? sale.voidedAt ?? sale.date : null,
    }, { transaction });
    for (const i of sale.items) {
      // Producto eliminado antes del respaldo: se recrea como eliminado.
      if (!products.has(i.productId)) {
        const [brand, ...model] = i.name.split(' ');
        await addProduct({
          ...i, id: i.productId, brand, model: model.join(' ') || brand, condition: 'Nuevo', stock: 0, minStock: 0, cost: 0, warrantyMonths: 0,
        }, { deletedAt: new Date() });
      }
      const productId = products.get(i.productId);
      const item = await SaleItem.create({ saleId: row.id, productId, description: i.name, unitPrice: i.price, quantity: i.qty }, { transaction });
      for (const serial of i.serials) {
        // En una venta anulada la unidad ya volvió: se enlaza la disponible.
        const back = sale.voided && (await ProductUnit.findOne({ where: { productId, serial, status: 'disponible' }, transaction }));
        const unit = back || (await ProductUnit.create({ productId, serial, status: sale.voided ? 'retirada' : 'vendida' }, { transaction }));
        await SaleItemUnit.create({ saleItemId: item.id, unitId: unit.id }, { transaction });
        const w = sale.warranties.find((x) => x.serial === serial && x.productId === i.productId);
        if (w) await Warranty.create({ id: parseCode('G', w.id), saleItemId: item.id, unitId: unit.id, startsOn: w.start, months: w.months }, { transaction });
      }
    }
  }
  for (const r of [...s.repairs].reverse())
    await Repair.create({
      id: parseCode('R', r.id), customerId: customers.get(r.customerId), statusId: r.status, instrument: r.instrument, description: r.description,
      cost: r.cost, dueDate: r.dueDate, createdAt: r.createdAt, deliveredAt: r.deliveredAt,
    }, { transaction });
  for (const table of ['sales', 'warranties', 'repairs']) await continueFrom(table, transaction);
}
