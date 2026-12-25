// Cálculos del carrito para mostrar totales y avisos al instante. La decisión
// final la toma el servidor, que vuelve a revisar todo al cobrar.

import { isSerialized, productName } from '../data/catalog.js';
import { round2 } from '../lib/format.js';

const isBlank = (v) => !String(v ?? '').trim();

export const emptyCart = () => ({
  items: [], discountType: 'percent', discountValue: '', payment: 'efectivo', received: '', reference: '', customerId: null,
});

/** Calcula subtotal, descuento y total a partir de las líneas del carrito. */
export function cartTotals(products, cart) {
  const lines = cart.items
    .map((item) => ({ ...item, product: products.find((p) => p.id === item.productId) }))
    .filter((l) => l.product);
  const subtotal = round2(lines.reduce((s, l) => s + l.product.price * l.qty, 0));
  const value = Number(cart.discountValue) || 0;
  const discount = round2(cart.discountType === 'percent' ? (subtotal * value) / 100 : value);
  return { lines, subtotal, discount, total: round2(subtotal - discount), units: lines.reduce((s, l) => s + l.qty, 0) };
}

/** Revisa todo lo que impide cobrar. Un objeto vacío significa que se puede. */
export function validateSale(products, cart) {
  const errors = {};
  const { lines, subtotal, discount, total } = cartTotals(products, cart);
  if (!lines.length) errors.items = 'Agrega al menos un producto.';
  for (const { product, qty, serials } of lines) {
    if (qty > product.stock) errors.items = `Solo hay ${product.stock} de ${productName(product)} en existencia.`;
    else if (isSerialized(product) && (new Set(serials).size !== qty || serials.some((s) => !product.serials.includes(s))))
      errors.items = `Revisa los números de serie de ${productName(product)}.`;
  }
  const value = Number(cart.discountValue || 0);
  if (!(value >= 0)) errors.discount = 'El descuento no puede ser negativo.';
  else if (cart.discountType === 'percent' && value > 100) errors.discount = 'El descuento no puede pasar de 100%.';
  else if (discount > subtotal) errors.discount = 'El descuento no puede ser mayor que el subtotal.';
  if (cart.payment === 'efectivo') {
    if (total > 0 && isBlank(cart.received)) errors.received = 'Ingresa el efectivo recibido.';
    else if (!(Number(cart.received || 0) >= total)) errors.received = 'El efectivo recibido no cubre el total.';
  }
  return errors;
}

/** Convierte el texto "uno por línea" (o separado por comas) en una lista. */
export const parseSerials = (text) => String(text ?? '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
