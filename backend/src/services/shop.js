import { ShopSettings } from '../models/index.js';
import { ValidationError } from '../lib/helpers.js';
import { shopView } from '../views/index.js';

export const DEFAULT_SHOP = { name: 'Sexta Cuerda', address: 'Dirección de ejemplo, Guatemala', phone: '5555-0100' };

export const getShop = async () => shopView((await ShopSettings.findByPk(1)) ?? DEFAULT_SHOP);

export async function saveShop(form, transaction = undefined) {
  const clean = (v, n) => String(v ?? '').trim().slice(0, n);
  const shop = { name: clean(form.name, 120), address: clean(form.address, 200), phone: clean(form.phone, 40) };
  if (!shop.name) throw new ValidationError({ name: 'El nombre es obligatorio.' });
  await ShopSettings.upsert({ id: 1, ...shop }, { transaction });
  return shop;
}
