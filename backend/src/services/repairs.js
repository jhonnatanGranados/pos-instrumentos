import { Customer, Repair, RepairStatus } from '../models/index.js';
import { ValidationError, hasErrors, isBlank, isMoney, notFound, parseId, round2, toDateKey } from '../lib/helpers.js';
import { repairView } from '../views/index.js';

export const listRepairs = async () => (await Repair.findAll({ order: [['id', 'DESC']] })).map(repairView);

const find = async (id) => {
  const repair = await Repair.findByPk(id);
  if (!repair) throw notFound('La orden ya no existe.');
  return repair;
};
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && toDateKey(new Date(`${v}T12:00:00`)) === v;

export async function saveRepair(form, id = null) {
  const e = {};
  const previous = id && (await find(id));
  const customer = await Customer.findByPk(parseId(form.customerId) ?? 0);
  if (!customer) e.customerId = 'Elige un cliente.';
  if (isBlank(form.instrument)) e.instrument = 'Indica el instrumento.';
  else if (form.instrument.trim().length > 160) e.instrument = 'Usa 160 caracteres o menos.';
  if (isBlank(form.description)) e.description = 'Describe el trabajo.';
  if (!isMoney(form.cost)) e.cost = 'Ingresa un costo válido.';
  if (!isDate(form.dueDate)) e.dueDate = 'Elige la fecha de entrega.';
  else if (!previous && form.dueDate < toDateKey(new Date())) e.dueDate = 'La fecha ya pasó.';
  if (!(await RepairStatus.findByPk(String(form.status ?? '')))) e.status = 'Elige el estado.';
  if (hasErrors(e)) throw new ValidationError(e);
  const data = {
    customerId: customer.id, instrument: form.instrument.trim(), description: form.description.trim(), cost: round2(form.cost),
    dueDate: form.dueDate, statusId: form.status, createdAt: previous?.createdAt ?? new Date(),
    deliveredAt: form.status === 'entregado' ? previous?.deliveredAt ?? new Date() : null,
  };
  return repairView(previous ? await previous.update(data) : await Repair.create(data));
}

export async function setRepairStatus(id, status) {
  const repair = await find(id);
  if (!(await RepairStatus.findByPk(String(status ?? '')))) throw new ValidationError({ status: 'Elige el estado.' });
  return repairView(await repair.update({ statusId: status, deliveredAt: status === 'entregado' ? new Date() : null }));
}

export const deleteRepair = async (id) => (await find(id)).destroy();
