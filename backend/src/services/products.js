import { Op } from 'sequelize';
import { Brand, Product, ProductCondition, ProductImage, ProductType, ProductUnit, SaleItemUnit, sequelize } from '../models/index.js';
import { ValidationError, hasErrors, isBlank, isCount, isMoney, notFound, round2 } from '../lib/helpers.js';
import { productView } from '../views/index.js';

const units = { model: ProductUnit, as: 'units' };
const include = [
  { model: Brand, as: 'brand' },
  { model: ProductType, as: 'type' },
  { model: ProductCondition, as: 'condition' },
  { model: ProductImage, as: 'image' },
  { ...units, where: { status: 'disponible' }, required: false },
];

export async function listProducts() {
  const rows = await Product.findAll({ include, order: [['id', 'DESC'], [units, 'id', 'ASC']] });
  return rows.map(productView);
}
const getProduct = async (id, transaction) =>
  productView(await Product.findByPk(id, { include, order: [[units, 'id', 'ASC']], transaction }));

/** Compara un texto sin distinguir mayúsculas. */
export const sameText = (column, value) =>
  sequelize.where(sequelize.fn('lower', sequelize.col(column)), Array.isArray(value) ? { [Op.in]: value.map((v) => v.toLowerCase()) } : value.toLowerCase());

/** Acepta una lista o el texto "uno por línea" (o separado por comas). */
const parseSerials = (v) =>
  (Array.isArray(v) ? v.map(String) : String(v ?? '').split(/[\n,]+/)).map((s) => s.trim()).filter(Boolean);

export async function brandId(name, transaction) {
  const clean = name.trim();
  const found = await Brand.findOne({ where: sameText('name', clean), transaction });
  return (found ?? (await Brand.create({ name: clean }, { transaction }))).id;
}

async function validate(form, id, transaction) {
  const e = {};
  const others = (column) => (id ? { [column]: { [Op.ne]: id } } : {});
  const required = (key, max, message) => {
    if (isBlank(form[key])) e[key] = message;
    else if (String(form[key]).trim().length > max) e[key] = `Usa ${max} caracteres o menos.`;
  };
  required('sku', 40, 'El código es obligatorio.');
  required('brand', 80, 'La marca es obligatoria.');
  required('model', 120, 'El modelo es obligatorio.');
  if (!e.sku && (await Product.count({ where: { [Op.and]: [sameText('sku', String(form.sku).trim()), others('id')] }, transaction })))
    e.sku = 'Ya existe un producto con este código.';

  const type = await ProductType.findByPk(String(form.type ?? ''), { transaction });
  if (!type) e.type = 'Elige el tipo de producto.';
  const condition = await ProductCondition.findOne({ where: { name: String(form.condition ?? '') }, transaction });
  if (!condition) e.condition = 'Elige el estado.';
  if (!isCount(form.stock)) e.stock = 'Usa un número entero, 0 o más.';
  if (!isCount(form.minStock)) e.minStock = 'Usa un número entero, 0 o más.';
  if (!isMoney(form.cost)) e.cost = 'Ingresa un costo válido.';
  if (!isMoney(form.price) || !(round2(form.price) > 0)) e.price = 'El precio debe ser mayor que 0.';
  else if (!e.cost && Number(form.price) < Number(form.cost)) e.price = 'El precio está por debajo del costo.';

  const serials = type?.serialized ? parseSerials(form.serials) : [];
  if (type?.serialized) {
    if (!isCount(form.warrantyMonths) || Number(form.warrantyMonths) > 600) e.warrantyMonths = 'Usa un número entero, de 0 a 600.';
    const taken = serials.length &&
      (await ProductUnit.findOne({ where: { [Op.and]: [{ status: 'disponible' }, others('productId'), sameText('serial', serials)] }, transaction }));
    if (new Set(serials.map((s) => s.toLowerCase())).size !== serials.length) e.serials = 'Hay números de serie repetidos.';
    else if (serials.some((s) => s.length > 80)) e.serials = 'Cada serie puede tener hasta 80 caracteres.';
    else if (taken) e.serials = `La serie ${taken.serial} ya pertenece a otro producto.`;
    else if (!e.stock && serials.length !== Number(form.stock))
      e.serials = `Hay ${serials.length} series y ${Number(form.stock)} unidades. Debe haber una por unidad.`;
  }
  if (hasErrors(e)) throw new ValidationError(e);
  return { type, condition, serials };
}

/** Quita unidades del inventario; si ya tienen historial, solo se retiran. */
async function dropUnits(list, transaction) {
  for (const unit of list) {
    if (await SaleItemUnit.count({ where: { unitId: unit.id }, transaction })) await unit.update({ status: 'retirada' }, { transaction });
    else await unit.destroy({ transaction });
  }
}

/** Alta (sin id) o edición. `outer` permite sumarse a una transacción en curso. */
export const saveProduct = (form, id = null, outer = null) => {
  const work = async (transaction) => {
    const product = id && (await Product.findByPk(id, { lock: transaction.LOCK.UPDATE, transaction }));
    if (id && !product) throw notFound('El producto ya no existe.');
    const { type, condition, serials } = await validate(form, id, transaction);
    const data = {
      sku: form.sku.trim().toUpperCase(), brandId: await brandId(form.brand, transaction), typeId: type.id, conditionId: condition.id,
      model: form.model.trim(), bulkStock: type.serialized ? 0 : Number(form.stock), minStock: Number(form.minStock),
      cost: round2(form.cost), price: round2(form.price), warrantyMonths: type.serialized ? Number(form.warrantyMonths) : 0,
    };
    const saved = product ? await product.update(data, { transaction }) : await Product.create(data, { transaction });

    const current = await ProductUnit.findAll({ where: { productId: saved.id, status: 'disponible' }, transaction });
    const wanted = new Set(serials.map((s) => s.toLowerCase()));
    const kept = new Set(current.map((u) => u.serial.toLowerCase()));
    await dropUnits(current.filter((u) => !wanted.has(u.serial.toLowerCase())), transaction);
    await ProductUnit.bulkCreate(serials.filter((s) => !kept.has(s.toLowerCase())).map((serial) => ({ productId: saved.id, serial })), { transaction });
    return getProduct(saved.id, transaction);
  };
  return outer ? work(outer) : sequelize.transaction(work);
};

/** Borrado lógico: las ventas anteriores siguen mostrando el producto. */
export const deleteProduct = (id) =>
  sequelize.transaction(async (transaction) => {
    const product = await Product.findByPk(id, { lock: transaction.LOCK.UPDATE, transaction });
    if (!product) throw notFound('El producto ya no existe.');
    await dropUnits(await ProductUnit.findAll({ where: { productId: id, status: 'disponible' }, transaction }), transaction);
    await product.destroy({ transaction });
  });
