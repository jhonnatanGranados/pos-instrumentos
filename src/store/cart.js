// Cambios sobre las líneas del carrito. Nunca dejan pasar de la existencia.

import { isSerialized } from '../data/catalog.js';

/** Ajusta la cantidad y completa o recorta los números de serie elegidos. */
function withQty(item, product, qty) {
  const q = Math.max(1, Math.min(qty, product.stock));
  if (!isSerialized(product)) return { ...item, qty: q, serials: [] };
  const valid = item.serials.filter((s) => product.serials.includes(s));
  const free = product.serials.filter((s) => !valid.includes(s));
  return { ...item, qty: q, serials: [...valid, ...free].slice(0, q) };
}

/** Agrega una unidad. Si se escaneó una serie, se agrega esa unidad exacta. */
export function addItem(cart, product, serial) {
  if (product.stock < 1) return { items: cart.items };
  const found = cart.items.find((i) => i.productId === product.id);
  if (serial && found?.serials.includes(serial)) return { items: cart.items };
  const base = found ?? { productId: product.id, qty: 0, serials: [] };
  const wanted = serial ? { ...base, serials: [...base.serials, serial] } : base;
  const item = withQty(wanted, product, base.qty + 1);
  return { items: found ? cart.items.map((i) => (i === found ? item : i)) : [...cart.items, item] };
}

export const setQty = (cart, product, qty) => ({
  items: cart.items.map((i) => (i.productId === product.id ? withQty(i, product, qty) : i)),
});

export const setSerial = (cart, productId, index, serial) => ({
  items: cart.items.map((i) =>
    i.productId === productId ? { ...i, serials: i.serials.map((s, n) => (n === index ? serial : s)) } : i),
});

export const removeItem = (cart, productId) => ({ items: cart.items.filter((i) => i.productId !== productId) });
