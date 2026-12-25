// Lo que el usuario puede hacer. Cada acción llama al servidor y, si salió
// bien, actualiza las listas afectadas. Devuelve { result } o { errors }.

import { api } from './api.js';
import { clearCart, refresh } from './store.js';

const act = async (request, ...lists) => {
  const out = await request;
  if (!out.errors) await refresh(...lists);
  return out;
};
const save = (path, form, ...lists) => act(form.id ? api('PUT', `${path}/${form.id}`, form) : api('POST', path, form), ...lists);

export const saveProduct = (form) => save('/products', form, 'products');
export const deleteProduct = (id) => act(api('DELETE', `/products/${id}`), 'products');

export const saveCustomer = (form) => save('/customers', form, 'customers');
export const deleteCustomer = (id) => act(api('DELETE', `/customers/${id}`), 'customers');

export const saveRepair = (form) => save('/repairs', form, 'repairs');
export const setRepairStatus = (id, status) => act(api('PATCH', `/repairs/${id}/status`, { status }), 'repairs');
export const deleteRepair = (id) => act(api('DELETE', `/repairs/${id}`), 'repairs');

export const saveShop = (form) => act(api('PUT', '/shop', form), 'shop');

export async function completeSale(cart, products) {
  // Se omite lo que ya no existe en el inventario; en pantalla tampoco aparece.
  const items = cart.items.filter((i) => products.some((p) => p.id === i.productId));
  const out = await act(api('POST', '/sales', { ...cart, items }), 'products', 'sales');
  if (out.errors) refresh('products');
  return out;
}
export const voidSale = (id) => act(api('POST', `/sales/${id}/void`, {}), 'products', 'sales');

export const downloadBackup = () => api('GET', '/backup');
const replaceAll = async (request) => {
  const out = await act(request);
  if (!out.errors) clearCart();
  return out;
};
export const restoreBackup = (data) => replaceAll(api('POST', '/backup/restore', data));
export const resetData = (empty) => replaceAll(api('POST', '/backup/reset', { empty }));
