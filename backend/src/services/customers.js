import { Customer, Repair, Sale } from '../models/index.js';
import { ValidationError, hasErrors, notFound } from '../lib/helpers.js';
import { customerView } from '../views/index.js';

export const listCustomers = async () => (await Customer.findAll({ order: [['id', 'DESC']] })).map(customerView);

export async function saveCustomer(form, id = null, transaction = undefined) {
  const e = {};
  const [name, phone, email] = [form.name, form.phone, form.email].map((v) => String(v ?? '').trim());
  if (!name) e.name = 'El nombre es obligatorio.';
  else if (name.length > 120) e.name = 'Usa 120 caracteres o menos.';
  if (!phone) e.phone = 'El teléfono es obligatorio.';
  else if (phone.replace(/\D/g, '').length < 8) e.phone = 'Debe tener al menos 8 dígitos.';
  else if (phone.length > 40) e.phone = 'Usa 40 caracteres o menos.';
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160)) e.email = 'Revisa el formato del correo.';
  if (hasErrors(e)) throw new ValidationError(e);
  if (!id) return customerView(await Customer.create({ name, phone, email }, { transaction }));
  const customer = await Customer.findByPk(id);
  if (!customer) throw notFound('El cliente ya no existe.');
  return customerView(await customer.update({ name, phone, email }));
}

/** No se borra un cliente con historial: se perdería el rastro de su garantía. */
export async function deleteCustomer(id) {
  const where = { customerId: id };
  if ((await Sale.count({ where })) || (await Repair.count({ where })))
    throw new ValidationError({ customer: 'Tiene ventas u órdenes de taller registradas.' });
  if (!(await Customer.destroy({ where: { id } }))) throw notFound('El cliente ya no existe.');
}
