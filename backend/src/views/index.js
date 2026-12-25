// Vista (la V de MVC) del lado del servidor: convierte los modelos en el JSON
// que dibuja la interfaz de React. Aquí se calculan los datos derivados.

import { addMonthsKey, code, round2, totals } from '../lib/helpers.js';

export const shopView = (s) => ({ name: s.name, address: s.address, phone: s.phone });

export const customerView = (c) => ({ id: String(c.id), name: c.name, phone: c.phone, email: c.email });

export const photoView = (i) =>
  i ? { file: i.fileName, author: i.author, license: i.license, licenseUrl: i.licenseUrl, source: i.sourceUrl } : null;

export function productView(p) {
  const serials = p.type.serialized ? p.units.map((u) => u.serial) : [];
  return {
    id: String(p.id), sku: p.sku, brand: p.brand.name, model: p.model, type: p.typeId, category: p.type.categoryId,
    condition: p.condition.name, stock: p.type.serialized ? serials.length : p.bulkStock, minStock: p.minStock,
    cost: p.cost, price: p.price, warrantyMonths: p.warrantyMonths, serials, photo: photoView(p.image),
  };
}

export function saleView(s) {
  const items = s.items.map((i) => ({
    productId: String(i.productId), sku: i.product.sku, name: i.description, type: i.product.typeId, category: i.product.type.categoryId,
    qty: i.quantity, price: i.unitPrice, serials: i.units.map((u) => u.serial), photo: photoView(i.product.image),
  }));
  const t = totals(items, s.discountType, s.discountValue);
  return {
    id: code('T', s.id), date: s.soldAt.toISOString(),
    customerId: s.customerId ? String(s.customerId) : null, customerName: s.customerName,
    items, ...t, payment: s.paymentMethodId, reference: s.reference, received: s.received, change: round2(s.received - t.total),
    warranties: s.items.flatMap((i) => i.warranties.map((w) => ({
      id: code('G', w.id), productId: String(i.productId), name: i.description, serial: w.unit.serial,
      months: w.months, start: w.startsOn, expires: addMonthsKey(w.startsOn, w.months),
    }))).sort((a, b) => a.id.localeCompare(b.id)),
    voided: Boolean(s.voidedAt), ...(s.voidedAt && { voidedAt: s.voidedAt.toISOString() }),
  };
}

export const repairView = (r) => ({
  id: code('R', r.id), customerId: String(r.customerId), instrument: r.instrument, description: r.description, cost: r.cost,
  dueDate: r.dueDate, status: r.statusId, createdAt: r.createdAt.toISOString(), deliveredAt: r.deliveredAt?.toISOString() ?? null,
});
