import { PackageCheck } from 'lucide-react';
import { formatDate } from '../../lib/format.js';
import { Empty } from '../common/ui.jsx';
import RepairBadge from '../workshop/RepairBadge.jsx';

export default function PendingRepairs({ repairs, customerName, today }) {
  if (!repairs.length) return <Empty icon={PackageCheck} title="Taller al día">No hay órdenes pendientes.</Empty>;
  return (
    <ul className="divide-y divide-line">
      {repairs.slice(0, 5).map((r) => (
        <li key={r.id} className="py-2.5 first:pt-0 last:pb-0">
          <div className="flex items-center justify-between gap-2"><b className="truncate font-semibold">{r.instrument}</b><RepairBadge status={r.status} /></div>
          <p className="text-sm text-muted">{customerName(r.customerId)}. {r.dueDate < today
            ? <span className="font-semibold text-bad">Atrasada desde el {formatDate(r.dueDate)}</span>
            : r.dueDate === today ? 'Se entrega hoy' : `Entrega ${formatDate(r.dueDate)}`}</p>
        </li>
      ))}
    </ul>
  );
}
