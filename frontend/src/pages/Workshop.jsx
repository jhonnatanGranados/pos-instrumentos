// Taller: tablero de órdenes de servicio, una columna por estado.

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, PageHeader, SearchBox, useFeedback } from '../components/common/ui.jsx';
import RepairCard from '../components/workshop/RepairCard.jsx';
import RepairForm from '../components/workshop/RepairForm.jsx';
import { REPAIR_STATUS } from '../data/catalog.js';
import { formatMoney, matches, toDateKey } from '../lib/format.js';
import { deleteRepair, setRepairStatus } from '../store/actions.js';
import { useStore } from '../store/store.js';

export default function Workshop() {
  const { repairs, customers } = useStore();
  const { toast, confirm } = useFeedback();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null | 'nueva' | orden
  const [allDelivered, setAllDelivered] = useState(false);
  const today = toDateKey(new Date());
  const nameOf = (id) => customers.find((c) => c.id === id)?.name ?? 'Cliente eliminado';
  const found = repairs.filter((r) => matches(query, r.id, r.instrument, r.description, nameOf(r.customerId)));
  const pending = repairs.filter((r) => r.status !== 'entregado');

  const report = ({ errors }, done) => toast(errors ? Object.values(errors)[0] : done, errors ? 'warn' : 'ok');
  const advance = async (r, next) => report(await setRepairStatus(r.id, next.id), `${r.id}: ${next.label.toLowerCase()}.`);
  const remove = async (r) => {
    if (await confirm({ title: `¿Eliminar la orden ${r.id}?`, text: `${r.instrument} de ${nameOf(r.customerId)}. No se puede deshacer.`, action: 'Eliminar' }))
      report(await deleteRepair(r.id), 'Orden eliminada.');
  };

  return (
    <div className="mx-auto max-w-[1440px] p-4 pt-6 md:p-6 lg:p-8">
      <PageHeader title="Taller" detail={`${pending.length} órdenes pendientes, ${formatMoney(pending.reduce((s, r) => s + r.cost, 0))} por cobrar`}>
        <Button icon={Plus} onClick={() => setEditing('nueva')}>Nueva orden</Button>
      </PageHeader>
      <SearchBox value={query} onChange={setQuery} placeholder="Buscar por orden, cliente o instrumento" className="mb-8 max-w-xl" />
      <div className="grid items-start gap-x-5 gap-y-8 md:grid-cols-2 xl:grid-cols-4">
        {REPAIR_STATUS.map((status, i) => {
          const list = found.filter((r) => r.status === status.id).sort((a, b) =>
            status.id === 'entregado' ? b.deliveredAt.localeCompare(a.deliveredAt) : a.dueDate.localeCompare(b.dueDate));
          const next = REPAIR_STATUS[i + 1];
          const shown = status.id === 'entregado' && !allDelivered ? list.slice(0, 5) : list;
          return (
            <section key={status.id} aria-labelledby={`estado-${status.id}`} className="min-w-0">
              <h2 id={`estado-${status.id}`} className="mb-4 flex justify-between items-center px-1 text-lg font-extrabold tracking-tight">{status.label}<span className="num grid h-7 min-w-7 place-items-center rounded-full bg-sunk px-2 text-sm text-muted">{list.length}</span></h2>
              <ul className="space-y-3">
                {shown.map((r) => (
                  <li key={r.id}>
                    <RepairCard
                      repair={r} customerName={nameOf(r.customerId)} today={today} next={next}
                      onEdit={() => setEditing(r)} onRemove={() => remove(r)} onAdvance={() => advance(r, next)}
                    />
                  </li>
                ))}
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
