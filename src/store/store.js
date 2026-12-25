// Almacén global: un solo objeto de estado guardado en localStorage.
// Los componentes leen con `useStore` y cambian con `run(accion, ...datos)`.

import { useSyncExternalStore } from 'react';
import { emptyCart, emptyState, seedState } from '../data/seed.js';

const KEY = 'pos-instrumentos:v1';
const listeners = new Set();
let storageOk = true;

/** Comprueba que un objeto (guardado o importado) tenga la forma esperada. */
export const isValidState = (s) =>
  Boolean(s && s.version === 1 && s.shop?.name && s.counters &&
    ['products', 'customers', 'sales', 'repairs'].every((k) => Array.isArray(s[k])));

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (isValidState(saved)) return { ...saved, cart: { ...emptyCart(), ...saved.cart } };
  } catch {
    storageOk = false; // almacenamiento bloqueado o dañado: se sigue en memoria
  }
  return null;
}

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false;
  }
}

let state = read();
if (!state) {
  state = seedState();
  write();
}

function set(nextState) {
  state = nextState;
  write();
  listeners.forEach((fn) => fn());
}

// Si la app está abierta en otra pestaña, ambas comparten existencias al día.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    const fresh = read();
    if (fresh) {
      state = fresh;
      listeners.forEach((fn) => fn());
    }
  });
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useStore = () => useSyncExternalStore(subscribe, () => state);
export const isPersistent = () => storageOk;

/**
 * Ejecuta una regla de store/domain.js sobre el estado más reciente.
 * Devuelve { result } si todo salió bien o { errors } sin cambiar nada.
 */
export function run(action, ...args) {
  const out = action(state, ...args);
  if (out.errors) return { errors: out.errors };
  set(out.state);
  return { result: out.result };
}

export const updateCart = (patch) =>
  set({ ...state, cart: { ...state.cart, ...(typeof patch === 'function' ? patch(state.cart) : patch) } });
export const clearCart = () => set({ ...state, cart: emptyCart() });

export const resetToSeed = () => set(seedState());
export const resetToEmpty = () => set(emptyState(state.shop));
export const replaceState = (s) => set({ ...s, cart: { ...emptyCart(), ...s.cart } });
export const getState = () => state;
