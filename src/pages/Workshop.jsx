// Taller: tablero de órdenes de servicio, una columna por estado.

import { useState } from 'react';
import { ArrowRight, CalendarDays, Pencil, Plus, Trash2, UserPlus } from 'lucide-react';
import CustomerForm from '../components/CustomerForm.jsx';
import { Badge, Button, Field, IconButton, Modal, PageHeader, SearchBox, useFeedback } from '../components/ui.jsx';
import { REPAIR, REPAIR_STATUS } from '../data/catalog.js';
import { addDays, formatDate, formatMoney, matches, toDateKey } from '../lib/format.js';
import { deleteRepair, saveRepair, setRepairStatus } from '../store/domain.js';
import { run, useStore } from '../store/store.js';

const TONE = { recibido: 'neutral', reparacion: 'brand', listo: 'ok', entregado: 'neutral' };
export const RepairBadge = ({ status }) => <Badge tone={TONE[status]}>{REPAIR[status].label}</Badge>;

function RepairForm({ repair, onClose }) {
  const { customers } = useStore();
  const { toast } = useFeedback();
  const [errors, setErrors] = useState({});
  const [newCustomer, setNewCustomer] = useState(false);
  const [form, setForm] = useState(repair ?? {
    customerId: '', instrument: '', description: '', cost: '', dueDate: toDateKey(addDays(new Date(), 7)), status: 'recibido',
  });
  const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
  const submit = () => {
    const out = run(saveRepair, form);
    if (out.errors) return setErrors(out.errors);
    toast(repair ? 'Orden actualizada.' : `Orden ${out.result.id} registrada.`);
    onClose();
  };
  return (
    <>
      <Modal
        title={repair ? `Orden ${repair.id}` : 'Nueva orden de servicio'} onClose={onClose} onSubmit={submit}
        footer={<><Button variant="outline" onClick={onClose}>Cancelar</Button><Button type="submit">Guardar orden</Button></>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-2 sm:col-span-2">
            <Field as="select" label="Cliente" required className="min-w-0 flex-1" {...bind('customerId')}>
              <option value="">Elige un cliente</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Field>
            <IconButton icon={UserPlus} label="Nuevo cliente" onClick={() => setNewCustomer(true)} className="mt-6 border border-line" />
          </div>
          <Field label="Instrumento" required placeholder="Guitarra Yamaha F310" className="sm:col-span-2" {...bind('instrument')} />
          <Field as="textarea" label="Trabajo a realizar" required placeholder="Calibración, cambio de parches, revisión eléctrica" className="sm:col-span-2" {...bind('description')} />
          <Field label="Costo estimado (Q)" required type="number" inputMode="decimal" min="0" step="any" {...bind('cost')} />
          <Field label="Fecha de entrega" required type="date" {...bind('dueDate')} />
          <Field as="select" label="Estado" className="sm:col-span-2" {...bind('status')}>{REPAIR_STATUS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Field>
        </div>
      </Modal>
      {newCustomer && <CustomerForm onClose={() => setNewCustomer(false)} onSaved={(c) => setForm((f) => ({ ...f, customerId: c.id }))} />}
    </>
  );
}

export default function Workshop() {
  const { repairs, customers } = useStore();
  const { toast, confirm } = useFeedback();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [allDelivered, setAllDelivered] = useState(false);
  const today = toDateKey(new Date());
  const nameOf = (id) => customers.find((c) => c.id === id)?.name ?? 'Cliente eliminado';
  const found = repairs.filter((r) => matches(query, r.id, r.instrument, r.description, nameOf(r.customerId)));
  const pending = repairs.filter((r) => r.status !== 'entregado');

  const advance = (r, next) => {
    run(setRepairStatus, r.id, next.id);
    toast(`${r.id}: ${next.label.toLowerCase()}.`);
  };
  const remove = async (r) => {
    if (await confirm({ title: `¿Eliminar la orden ${r.id}?`, text: `${r.instrument} de ${nameOf(r.customerId)}. No se puede deshacer.`, action: 'Eliminar' })) {
      run(deleteRepair, r.id);
      toast('Orden eliminada.');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] p-4 lg:p-6">
      <PageHeader title="Taller" detail={`${pending.length} órdenes pendientes, ${formatMoney(pending.reduce((s, r) => s + r.cost, 0))} por cobrar`}>
        <Button icon={Plus} onClick={() => setEditing('nueva')}>Nueva orden</Button>
      </PageHeader>
      <SearchBox value={query} onChange={setQuery} placeholder="Buscar por orden, cliente o instrumento" className="mb-4 max-w-xl" />
      <div className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-4">
        {REPAIR_STATUS.map((status, i) => {
          const list = found.filter((r) => r.status === status.id).sort((a, b) =>
            status.id === 'entregado' ? b.deliveredAt.localeCompare(a.deliveredAt) : a.dueDate.localeCompare(b.dueDate));
          const next = REPAIR_STATUS[i + 1];
          const shown = status.id === 'entregado' && !allDelivered ? list.slice(0, 5) : list;
          return (
            <section key={status.id} className="rounded-2xl bg-sunk p-3">
              <h2 className="mb-3 flex justify-between px-1 font-bold">{status.label}<span className="num text-muted">{list.length}</span></h2>
              <ul className="space-y-2">
                {shown.map((r) => {
                  const late = r.status !== 'entregado' && r.dueDate < today;
                  return (
                    <li key={r.id} className="rounded-xl bg-surface p-4">
                      <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0"><p className="text-sm text-muted">{r.id}</p><h3 className="font-semibold leading-snug">{r.instrument}</h3></div>
                        <div className="-mr-2 -mt-2 flex">
                          <IconButton icon={Pencil} label={`Editar ${r.id}`} onClick={() => setEditing(r)} />
                          <IconButton icon={Trash2} label={`Eliminar ${r.id}`} onClick={() => remove(r)} />
                        </div>
                      </div>
                      <p className="mt-1 text-[15px]">{r.description}</p>
                      <p className="mt-2 text-[15px] text-muted">{nameOf(r.customerId)}</p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[15px]">
                        <span className={`inline-flex items-center gap-1.5 ${late ? 'font-semibold text-bad' : 'text-muted'}`}>
                          <CalendarDays size={16} aria-hidden="true" />
                          {r.status === 'entregado' ? `Entregada ${formatDate(r.deliveredAt)}` : r.dueDate === today ? 'Entrega hoy' : `${late ? 'Atrasada: ' : ''}${formatDate(r.dueDate)}`}
                        </span>
                        <b className="num">{formatMoney(r.cost)}</b>
                      </div>
                      {next && <Button variant="outline" className="mt-3 w-full" onClick={() => advance(r, next)}><span>{next.label}</span><ArrowRight size={17} aria-hidden="true" /></Button>}
                    </li>
                  );
                })}
                {!list.length && <li className="px-1 py-4 text-[15px] text-muted">Sin órdenes.</li>}
              </ul>
              {shown.length < list.length && <Button variant="ghost" className="mt-2 w-full" onClick={() => setAllDelivered(true)}>Ver las {list.length}</Button>}
            </section>
          );
        })}
      </div>
      {editing && <RepairForm repair={editing === 'nueva' ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
