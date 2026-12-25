import { formatDate, formatMoney } from '../../lib/format.js';
import { customerSummary } from '../../store/selectors.js';
import { useStore } from '../../store/store.js';
import { Badge, Modal } from '../common/ui.jsx';
import RepairBadge from '../workshop/RepairBadge.jsx';

/** Ficha con garantías, compras y órdenes de taller del cliente. */
export default function CustomerDetail({ customer, onClose }) {
  const state = useStore();
  const { sales, total, warranties, repairs } = customerSummary(state, customer.id);
  const heading = 'mb-2 mt-6 font-bold';
  return (
    <Modal title={customer.name} onClose={onClose}>
      <p><a className="font-medium text-brand-ink underline" href={`tel:${customer.phone.replace(/[^\d+]/g, '')}`}>{customer.phone}</a></p>
      {customer.email && <p className="break-words"><a className="font-medium text-brand-ink underline" href={`mailto:${customer.email}`}>{customer.email}</a></p>}

      <h3 className={heading}>Garantías</h3>
      {warranties.length ? (
        <ul className="divide-y divide-line">{warranties.map((w) => (
          <li key={w.id} className="flex items-start justify-between gap-3 py-2">
            <span><b className="font-semibold">{w.name}</b><span className="block text-sm text-muted">{w.id}, serie {w.serial}. {w.active ? 'Vence' : 'Venció'} {formatDate(w.expires)}</span></span>
            <Badge tone={w.active ? 'ok' : 'neutral'}>{w.active ? 'Vigente' : 'Vencida'}</Badge>
          </li>))}</ul>
      ) : <p className="text-muted">Sin garantías.</p>}

      <h3 className={heading}>Compras{sales.length > 0 && `, ${formatMoney(total)}`}</h3>
      {sales.length ? (
        <ul className="divide-y divide-line">{sales.map((s) => (
          <li key={s.id} className="flex justify-between gap-3 py-2"><span>{s.items.map((i) => `${i.qty} × ${i.name}`).join(', ')}<span className="block text-sm text-muted">{s.id}, {formatDate(s.date)}</span></span><b className="num whitespace-nowrap">{formatMoney(s.total)}</b></li>))}</ul>
      ) : <p className="text-muted">Sin compras.</p>}

      <h3 className={heading}>Taller</h3>
      {repairs.length ? (
        <ul className="divide-y divide-line">{repairs.map((r) => (
          <li key={r.id} className="flex items-start justify-between gap-3 py-2"><span>{r.instrument}<span className="block text-sm text-muted">{r.id}, {r.description}</span></span><RepairBadge status={r.status} /></li>))}</ul>
      ) : <p className="text-muted">Sin órdenes de servicio.</p>}
    </Modal>
  );
}
