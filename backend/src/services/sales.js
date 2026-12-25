import { Op } from 'sequelize';
import {
  Brand, Customer, PaymentMethod, Product, ProductImage, ProductType, ProductUnit, Sale, SaleItem, SaleItemUnit, Warranty, sequelize,
} from '../models/index.js';
import { ValidationError, hasErrors, isBlank, isMoney, notFound, parseId, round2, toDateKey, totals } from '../lib/helpers.js';
import { saleView } from '../views/index.js';
import { sameText } from './products.js';

const items = { model: SaleItem, as: 'items' };
const units = { model: ProductUnit, as: 'units' };
const include = [{
  ...items,
  include: [
    // paranoid: false -> un producto eliminado sigue visible en sus ventas.
    { model: Product, as: 'product', paranoid: false, include: [{ model: ProductType, as: 'type' }, { model: ProductImage, as: 'image' }] },
    units,
    { model: Warranty, as: 'warranties', include: [{ model: ProductUnit, as: 'unit' }] },
  ],
}];

export async function listSales() {
  const rows = await Sale.findAll({ include, order: [['soldAt', 'DESC'], ['id', 'DESC'], [items, 'id', 'ASC'], [items, units, 'id', 'ASC']] });
  return rows.map(saleView);
}
const getSale = async (id, transaction) =>
  saleView(await Sale.findByPk(id, { include, order: [[items, 'id', 'ASC'], [items, units, 'id', 'ASC']], transaction }));

/** Convierte el carrito en renglones con su producto, precio y unidades. */
async function readLines(cart, transaction) {
  const fail = (message) => { throw new ValidationError({ items: message }); };
  const wanted = (Array.isArray(cart.items) ? cart.items : []).map((i) => ({
    id: parseId(i?.productId), qty: Number(i?.qty), serials: Array.isArray(i?.serials) ? i.serials.map(String) : [],
  }));
  const ids = wanted.map((i) => i.id);
  if (!wanted.length) fail('Agrega al menos un producto.');
  if (ids.includes(null) || new Set(ids).size !== ids.length) fail('Revisa los productos del carrito.');

  // Primero se bloquea y luego se lee, siempre en el mismo orden, para que
  // dos ventas simultáneas no se traben ni vendan la misma unidad.
  await Product.findAll({ where: { id: ids }, order: [['id', 'ASC']], lock: transaction.LOCK.UPDATE, transaction });
  const products = await Product.findAll({ where: { id: ids }, include: [{ model: Brand, as: 'brand' }, { model: ProductType, as: 'type' }], transaction });
  const available = await ProductUnit.findAll({ where: { productId: ids, status: 'disponible' }, transaction });

  return wanted.map((w) => {
    const product = products.find((p) => p.id === w.id) ?? fail('Un producto del carrito ya no está en el inventario.');
    const name = `${product.brand.name} ${product.model}`;
    const own = available.filter((u) => u.productId === product.id);
    const stock = product.type.serialized ? own.length : product.bulkStock;
    const picked = own.filter((u) => w.serials.includes(u.serial));
    if (!Number.isInteger(w.qty) || w.qty < 1) fail(`Cantidad inválida en ${name}.`);
    if (w.qty > stock) fail(`Solo hay ${stock} de ${name} en existencia.`);
    if (product.type.serialized && (w.serials.length !== w.qty || picked.length !== w.qty)) fail(`Revisa los números de serie de ${name}.`);
    return { product, name, qty: w.qty, price: product.price, units: product.type.serialized ? picked : [] };
  });
}

/** Registra la venta, descuenta inventario y emite garantías: todo o nada. */
export const createSale = (cart, { now = new Date(), transaction: outer } = {}) => {
  const work = async (transaction) => {
    const lines = await readLines(cart, transaction);
    const e = {};
    const discountType = cart.discountType === 'amount' ? 'amount' : 'percent';
    const discountValue = isBlank(cart.discountValue) ? 0 : round2(cart.discountValue);
    const { subtotal, discount, total } = totals(lines, discountType, discountValue);
    if (!isMoney(discountValue)) e.discount = 'El descuento no puede ser negativo.';
    else if (discountType === 'percent' && discountValue > 100) e.discount = 'El descuento no puede pasar de 100%.';
    else if (discount > subtotal) e.discount = 'El descuento no puede ser mayor que el subtotal.';

    const method = await PaymentMethod.findByPk(String(cart.payment ?? ''), { transaction });
    const cash = method?.id === 'efectivo';
    if (!method) e.payment = 'Elige el método de pago.';
    else if (cash && total > 0 && isBlank(cart.received)) e.received = 'Ingresa el efectivo recibido.';
    else if (cash && !(isMoney(cart.received || 0) && round2(cart.received || 0) >= total)) e.received = 'El efectivo recibido no cubre el total.';

    const customer = cart.customerId ? await Customer.findByPk(parseId(cart.customerId) ?? 0, { transaction }) : null;
    if (cart.customerId && !customer) e.customerId = 'El cliente ya no existe.';
    if (hasErrors(e)) throw new ValidationError(e);

    const sale = await Sale.create({
      soldAt: now, customerId: customer?.id ?? null, customerName: customer?.name ?? 'Consumidor final', paymentMethodId: method.id,
      reference: cash ? '' : String(cart.reference ?? '').trim().slice(0, 120), discountType, discountValue,
      received: cash ? round2(cart.received || 0) : total,
    }, { transaction });

    for (const l of lines) {
      const item = await SaleItem.create({ saleId: sale.id, productId: l.product.id, description: l.name, unitPrice: l.price, quantity: l.qty }, { transaction });
      if (!l.product.type.serialized) {
        await l.product.decrement('bulkStock', { by: l.qty, transaction });
        continue;
      }
      const rows = l.units.map((u) => ({ saleItemId: item.id, unitId: u.id }));
      await ProductUnit.update({ status: 'vendida' }, { where: { id: rows.map((r) => r.unitId) }, transaction });
      await SaleItemUnit.bulkCreate(rows, { transaction });
      if (l.product.warrantyMonths > 0)
        await Warranty.bulkCreate(rows.map((r) => ({ ...r, startsOn: toDateKey(now), months: l.product.warrantyMonths })), { transaction });
    }
    return getSale(sale.id, transaction);
  };
  return outer ? work(outer) : sequelize.transaction(work);
};

/** Anula una venta y devuelve sus unidades al inventario, una sola vez. */
export const voidSale = (id) =>
  sequelize.transaction(async (transaction) => {
    const sale = await Sale.findByPk(id, { lock: transaction.LOCK.UPDATE, transaction });
    if (!sale) throw notFound('La venta no existe.');
    if (sale.voidedAt) throw new ValidationError({ sale: 'Esta venta ya estaba anulada.' });
    const lines = await SaleItem.findAll({ where: { saleId: id }, include: [units], transaction });
    const products = await Product.findAll({
      where: { id: lines.map((l) => l.productId) }, order: [['id', 'ASC']], lock: transaction.LOCK.UPDATE, paranoid: false, transaction,
    });
    for (const line of lines) {
      const product = products.find((p) => p.id === line.productId);
      if (!line.units.length) await product.increment('bulkStock', { by: line.quantity, transaction });
      for (const unit of line.units) {
        if (await ProductUnit.count({ where: { [Op.and]: [{ status: 'disponible' }, sameText('serial', unit.serial)] }, transaction }))
          throw new ValidationError({ sale: `La serie ${unit.serial} ya está otra vez en el inventario.` });
        await unit.update({ status: product.deletedAt ? 'retirada' : 'disponible' }, { transaction });
      }
    }
    await sale.update({ voidedAt: new Date() }, { transaction });
    return getSale(id, transaction);
  });
