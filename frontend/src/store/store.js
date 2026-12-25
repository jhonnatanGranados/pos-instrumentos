// Estado compartido por las pantallas. Los datos vienen del servidor; solo el
// carrito de esta caja se guarda en el navegador, para no perderlo al recargar.

import { useSyncExternalStore } from 'react';
import { api } from './api.js';
import { emptyCart } from './domain.js';

const CART_KEY = 'pos-instrumentos:carrito';
const RESOURCES = ['shop', 'products', 'customers', 'sales', 'repairs'];
const listeners = new Set();

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    if (Array.isArray(saved?.items)) return { ...emptyCart(), ...saved };
  } catch { /* sin almacenamiento: se empieza con el carrito vacío */ }
  return emptyCart();
}

// status: 'loading' | 'ready' | 'error' (nunca cargó) | 'offline' (datos de hace un momento)
let state = { status: 'loading', shop: null, products: [], customers: [], sales: [], repairs: [], cart: readCart() };

function set(patch) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}

const turns = {};
/** Trae del servidor las listas indicadas (o todas). */
export async function refresh(...names) {
  const list = names.length ? names : RESOURCES;
  const mine = Object.fromEntries(list.map((name) => [name, (turns[name] = (turns[name] ?? 0) + 1)]));
  const answers = await Promise.all(list.map((name) => api('GET', `/${name}`)));
  if (answers.some((a) => a.errors)) return set({ status: state.shop ? 'offline' : 'error' });
  // Una respuesta vieja no debe pisar a otra que se pidió después.
  const fresh = list.map((name, i) => [name, answers[i].result]).filter(([name]) => turns[name] === mine[name]);
  set({ ...Object.fromEntries(fresh), status: 'ready' });
}

/** Mantiene al día esta caja con lo que se registre en otras. */
export function startSync() {
  refresh();
  const onVisible = () => document.visibilityState === 'visible' && refresh();
  const onStorage = (e) => e.key === CART_KEY && set({ cart: readCart() });
  const timer = setInterval(onVisible, 30000);
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('storage', onStorage);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('storage', onStorage);
  };
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const useStore = () => useSyncExternalStore(subscribe, () => state);

function setCart(cart) {
  set({ cart });
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* el carrito sigue en memoria */ }
}
export const updateCart = (patch) => setCart({ ...state.cart, ...(typeof patch === 'function' ? patch(state.cart) : patch) });
export const clearCart = () => setCart(emptyCart());
