// Reglas del negocio como funciones puras: reciben el estado y devuelven
// { state, result } o { errors }. No conocen React ni el navegador, por eso
// se prueban con `npm test`.

import { TYPE, isSerialized, productName } from '../data/catalog.js';
import { addMonths, round2, toDateKey } from '../lib/format.js';

const code = (prefix, n) => `${prefix}-${String(n).padStart(5, '0')}`;
const replace = (list, item) => list.map((x) => (x.id === item.id ? item : x));
const isBlank = (v) => !String(v ?? '').trim();
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = (v) => String(v).replace(/\D/g, '').length >= 8;
const hasErrors = (e) => Object.keys(e).length > 0;

/** Siguiente número de un contador ("sale", "product"...). */
const next = (state, key) => {
  const n = (state.counters[key] ?? 0) + 1;
  return [n, { ...state, counters: { ...state.counters, [key]: n } }];
};

/* ---------- Carrito ---------- */

/** Calcula subtotal, descuento y total a partir de las líneas del carrito. */
export function cartTotals(products, cart) {
  const lines = cart.items
    .map((item) => ({ ...item, product: products.find((p) => p.id === item.productId) }))
    .filter((l) => l.product);
  const subtotal = round2(lines.reduce((s, l) => s + l.product.price * l.qty, 0));
  const value = Number(cart.discountValue) || 0;
  const discount = round2(cart.discountType === 'percent' ? (subtotal * value) / 100 : value);
  return {
    lines,
    subtotal,
    discount,
    total: round2(subtotal - discount),
    units: lines.reduce((s, l) => s + l.qty, 0),
  };
}

/** Revisa todo lo que impide cobrar. Un objeto vacío significa que se puede. */
export function validateSale(state, cart) {
  const errors = {};
  const { lines, subtotal, discount, total } = cartTotals(state.products, cart);
  if (!lines.length) errors.items = 'Agrega al menos un producto.';
  for (const l of lines) {
    if (!Number.isInteger(l.qty) || l.qty < 1) errors.items = `Cantidad inválida en ${productName(l.product)}.`;
    else if (l.qty > l.product.stock)
      errors.items = `Solo hay ${l.product.stock} de ${productName(l.product)} en existencia.`;
    else if (isSerialized(l.product)) {
      const picked = new Set(l.serials);
      if (picked.size !== l.qty || [...picked].some((s) => !l.product.serials.includes(s)))
        errors.items = `Revisa los números de serie de ${productName(l.product)}.`;
    }
  }
  const value = Number(cart.discountValue || 0);
  if (!Number.isFinite(value) || value < 0) errors.discount = 'El descuento no puede ser negativo.';
  else if (cart.discountType === 'percent' && value > 100) errors.discount = 'El descuento no puede pasar de 100%.';
  else if (discount > subtotal) errors.discount = 'El descuento no puede ser mayor que el subtotal.';
  if (cart.payment === 'efectivo') {
    if (total > 0 && isBlank(cart.received)) errors.received = 'Ingresa el efectivo recibido.';
    else if (!(Number(cart.received || 0) >= total)) errors.received = 'El efectivo recibido no cubre el total.';
  }
  return errors;
}

/**
 * Registra la venta: descuenta inventario, retira los números de serie
 * vendidos y emite una garantía por cada unidad de instrumento.
 */
export function completeSale(state, cart, now = new Date()) {
  const errors = validateSale(state, cart);
  if (hasErrors(errors)) return { errors };

  const { lines, subtotal, discount, total } = cartTotals(state.products, cart);
  let s = state;
  let n;
  [n, s] = next(s, 'sale');
  const customer = state.customers.find((c) => c.id === cart.customerId);
  const received = cart.payment === 'efectivo' ? round2(cart.received || 0) : total;

  const warranties = [];
  for (const l of lines) {
    if (!isSerialized(l.product) || !l.product.warrantyMonths) continue;
    for (const serial of l.serials) {
      let w;
      [w, s] = next(s, 'warranty');
      warranties.push({
        id: code('G', w),
        productId: l.product.id,
        name: productName(l.product),
        serial,
        months: l.product.warrantyMonths,
        start: toDateKey(now),
        expires: toDateKey(addMonths(now, l.product.warrantyMonths)),
      });
    }
  }

  const sale = {
    id: code('T', n),
    date: new Date(now).toISOString(),
    customerId: customer?.id ?? null,
    customerName: customer?.name ?? 'Consumidor final',
    // Se guarda una copia de nombre y precio: editar el producto después
    // no debe cambiar los comprobantes ya emitidos.
    items: lines.map((l) => ({
      productId: l.product.id,
      sku: l.product.sku,
      name: productName(l.product),
      type: l.product.type,
      category: l.product.category,
      qty: l.qty,
      price: l.product.price,
      serials: isSerialized(l.product) ? [...l.serials] : [],
    })),
    subtotal,
    discount,
    total,
    payment: cart.payment,
    reference: cart.payment === 'efectivo' ? '' : String(cart.reference ?? '').trim(),
    received,
    change: round2(received - total),
    warranties,
    voided: false,
  };

  const products = s.products.map((p) => {
    const l = lines.find((x) => x.product.id === p.id);
    if (!l) return p;
    return { ...p, stock: p.stock - l.qty, serials: p.serials.filter((x) => !(l.serials ?? []).includes(x)) };
  });
  return { state: { ...s, products, sales: [sale, ...s.sales] }, result: sale };
}

/** Anula una venta y devuelve sus unidades (y números de serie) al inventario. */
export function voidSale(state, saleId, now = new Date()) {
  const sale = state.sales.find((x) => x.id === saleId);
  if (!sale || sale.voided) return { errors: { sale: 'Esta venta ya estaba anulada.' } };
  const products = state.products.map((p) => {
    const item = sale.items.find((i) => i.productId === p.id);
    return item ? { ...p, stock: p.stock + item.qty, serials: [...p.serials, ...item.serials] } : p;
  });
  const updated = { ...sale, voided: true, voidedAt: new Date(now).toISOString() };
  return { state: { ...state, products, sales: replace(state.sales, updated) }, result: updated };
}

/* ---------- Productos ---------- */

/** Convierte el texto "uno por línea" (o separado por comas) en una lista. */
export const parseSerials = (text) => String(text ?? '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);

export function validateProduct(state, form) {
  const e = {};
  const others = state.products.filter((p) => p.id !== form.id);
  if (isBlank(form.sku)) e.sku = 'El código es obligatorio.';
  else if (others.some((p) => p.sku.toLowerCase() === form.sku.trim().toLowerCase()))
    e.sku = 'Ya existe un producto con este código.';
  if (isBlank(form.brand)) e.brand = 'La marca es obligatoria.';
  if (isBlank(form.model)) e.model = 'El modelo es obligatorio.';
  if (!TYPE[form.type]) e.type = 'Elige el tipo de producto.';

  const isCount = (v) => !isBlank(v) && Number.isInteger(Number(v)) && Number(v) >= 0;
  if (!isCount(form.stock)) e.stock = 'Usa un número entero, 0 o más.';
  if (!isCount(form.minStock)) e.minStock = 'Usa un número entero, 0 o más.';
  if (isBlank(form.cost) || !(Number(form.cost) >= 0)) e.cost = 'Ingresa un costo válido.';
  if (!(Number(form.price) > 0)) e.price = 'El precio debe ser mayor que 0.';
  else if (!e.cost && Number(form.price) < Number(form.cost)) e.price = 'El precio está por debajo del costo.';

  if (isSerialized(form)) {
    if (!isCount(form.warrantyMonths)) e.warrantyMonths = 'Usa un número entero, 0 o más.';
    const serials = parseSerials(form.serials);
    const unique = new Set(serials.map((s) => s.toLowerCase()));
    const taken = others.flatMap((p) => p.serials).find((s) => unique.has(s.toLowerCase()));
    if (unique.size !== serials.length) e.serials = 'Hay números de serie repetidos.';
    else if (taken) e.serials = `La serie ${taken} ya pertenece a otro producto.`;
    else if (!e.stock && serials.length !== Number(form.stock))
      e.serials = `Hay ${serials.length} series y ${Number(form.stock)} unidades. Debe haber una por unidad.`;
  }
  return e;
}

export function saveProduct(state, form) {
  const errors = validateProduct(state, form);
  if (hasErrors(errors)) return { errors };
  const serialized = isSerialized(form);
  const product = {
    id: form.id,
    sku: form.sku.trim().toUpperCase(),
    brand: form.brand.trim(),
    model: form.model.trim(),
    type: form.type,
    category: TYPE[form.type].category,
    condition: form.condition,
    stock: Number(form.stock),
    minStock: Number(form.minStock),
    cost: round2(form.cost),
    price: round2(form.price),
    warrantyMonths: serialized ? Number(form.warrantyMonths) : 0,
    serials: serialized ? parseSerials(form.serials) : [],
  };
  if (form.id) return { state: { ...state, products: replace(state.products, product) }, result: product };
  const [n, s] = next(state, 'product');
  product.id = `p${n}`;
  return { state: { ...s, products: [product, ...s.products] }, result: product };
}

export const deleteProduct = (state, id) => ({
  state: { ...state, products: state.products.filter((p) => p.id !== id) },
  result: id,
});

/* ---------- Clientes ---------- */

export function saveCustomer(state, form) {
  const e = {};
  if (isBlank(form.name)) e.name = 'El nombre es obligatorio.';
  if (isBlank(form.phone)) e.phone = 'El teléfono es obligatorio.';
  else if (!isPhone(form.phone)) e.phone = 'Debe tener al menos 8 dígitos.';
  if (!isBlank(form.email) && !isEmail(form.email.trim())) e.email = 'Revisa el formato del correo.';
  if (hasErrors(e)) return { errors: e };
  const customer = {
    id: form.id,
    name: form.name.trim(),
    phone: form.phone.trim(),
    email: String(form.email ?? '').trim(),
  };
  if (form.id) return { state: { ...state, customers: replace(state.customers, customer) }, result: customer };
  const [n, s] = next(state, 'customer');
  customer.id = `c${n}`;
  return { state: { ...s, customers: [customer, ...s.customers] }, result: customer };
}

/** No se borra un cliente con historial: se perdería el rastro de su garantía. */
export function deleteCustomer(state, id) {
  const used = state.sales.some((s) => s.customerId === id) || state.repairs.some((r) => r.customerId === id);
  if (used) return { errors: { customer: 'Tiene ventas u órdenes de taller registradas.' } };
  return { state: { ...state, customers: state.customers.filter((c) => c.id !== id) }, result: id };
}

/* ---------- Taller ---------- */

export function saveRepair(state, form, now = new Date()) {
  const e = {};
  const previous = state.repairs.find((r) => r.id === form.id);
  if (!state.customers.some((c) => c.id === form.customerId)) e.customerId = 'Elige un cliente.';
  if (isBlank(form.instrument)) e.instrument = 'Indica el instrumento.';
  if (isBlank(form.description)) e.description = 'Describe el trabajo.';
  if (isBlank(form.cost) || !(Number(form.cost) >= 0)) e.cost = 'Ingresa un costo válido.';
  if (isBlank(form.dueDate)) e.dueDate = 'Elige la fecha de entrega.';
  else if (!previous && form.dueDate < toDateKey(now)) e.dueDate = 'La fecha ya pasó.';
  if (hasErrors(e)) return { errors: e };
  const repair = {
    id: form.id,
    customerId: form.customerId,
    instrument: form.instrument.trim(),
    description: form.description.trim(),
    cost: round2(form.cost),
    dueDate: form.dueDate,
    status: form.status,
    createdAt: previous?.createdAt ?? new Date(now).toISOString(),
    deliveredAt: form.status === 'entregado' ? previous?.deliveredAt ?? new Date(now).toISOString() : null,
  };
  if (form.id) return { state: { ...state, repairs: replace(state.repairs, repair) }, result: repair };
  const [n, s] = next(state, 'repair');
  repair.id = code('R', n);
  return { state: { ...s, repairs: [repair, ...s.repairs] }, result: repair };
}

export function setRepairStatus(state, id, status, now = new Date()) {
  const r = state.repairs.find((x) => x.id === id);
  if (!r) return { errors: { repair: 'La orden ya no existe.' } };
  const updated = { ...r, status, deliveredAt: status === 'entregado' ? new Date(now).toISOString() : null };
  return { state: { ...state, repairs: replace(state.repairs, updated) }, result: updated };
}

export const deleteRepair = (state, id) => ({
  state: { ...state, repairs: state.repairs.filter((r) => r.id !== id) },
  result: id,
});

/* ---------- Tienda ---------- */

export function saveShop(state, form) {
  if (isBlank(form.name)) return { errors: { name: 'El nombre es obligatorio.' } };
  const shop = { name: form.name.trim(), address: form.address.trim(), phone: form.phone.trim() };
  return { state: { ...state, shop }, result: shop };
}
