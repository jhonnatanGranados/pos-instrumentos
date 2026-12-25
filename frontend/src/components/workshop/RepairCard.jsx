import { ArrowRight, CalendarDays, Pencil, Trash2 } from 'lucide-react';
import { formatDate, formatMoney } from '../../lib/format.js';
import { Button, IconButton } from '../common/ui.jsx';

/** Orden de servicio. `next` es el estado al que puede avanzar. */
export default function RepairCard({ repair: r, customerName, today, next, onEdit, onRemove, onAdvance }) {
  const late = r.status !== 'entregado' && r.dueDate < today;
  return (
    <article className="rounded-3xl border border-line bg-surface p-4 shadow-soft">
      <header className="flex items-start justify-between gap-1">
        <div className="min-w-0"><p className="text-sm text-muted">{r.id}</p><h3 className="font-semibold leading-snug">{r.instrument}</h3></div>
        <div className="-mr-2 -mt-2 flex">
          <IconButton icon={Pencil} label={`Editar ${r.id}`} onClick={onEdit} />
          <IconButton icon={Trash2} label={`Eliminar ${r.id}`} onClick={onRemove} />
        </div>
      </header>
      <p className="mt-1 text-[15px]">{r.description}</p>
      <p className="mt-2 text-[15px] text-muted">{customerName}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[15px]">
        <p className={`inline-flex items-center gap-1.5 ${late ? 'font-semibold text-bad' : 'text-muted'}`}>
          <CalendarDays size={16} aria-hidden="true" />
          {r.status === 'entregado' ? `Entregada ${formatDate(r.deliveredAt)}` : r.dueDate === today ? 'Entrega hoy' : `${late ? 'Atrasada: ' : ''}${formatDate(r.dueDate)}`}
        </p>
        <b className="num">{formatMoney(r.cost)}</b>
      </div>
      {next && <Button variant="outline" className="mt-3 w-full" onClick={onAdvance}><span>{next.label}</span><ArrowRight size={17} aria-hidden="true" /></Button>}
    </article>
  );
}
