import { useState } from 'react';
import { Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import CustomerForm from '../components/CustomerForm.jsx';
import DataTable from '../components/DataTable.jsx';
import { Badge, Button, Card, Empty, IconButton, Modal, PageHeader, SearchBox, useFeedback } from '../components/ui.jsx';
import { formatDate, formatMoney, matches } from '../lib/format.js';
import { deleteCustomer } from '../store/domain.js';
import { customerSummary } from '../store/selectors.js';
import { run, useStore } from '../store/store.js';
import { RepairBadge } from './Workshop.jsx';

/** Ficha con garantías, compras y órdenes de taller del cliente. */
function CustomerDetail({ customer, onClose }) {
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

export default function Customers() {
  const state = useStore();
  const { toast, confirm } = useFeedback();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const rows = state.customers
    .filter((c) => matches(query, c.name, c.phone, c.email))
    .map((c) => ({ ...c, summary: customerSummary(state, c.id) }));

  const remove = async (c) => {
    if (!(await confirm({ title: `¿Eliminar a ${c.name}?`, text: 'Se borra del directorio. No se puede deshacer.', action: 'Eliminar' }))) return;
    const { errors } = run(deleteCustomer, c.id);
    toast(errors ? `No se eliminó. ${errors.customer}` : 'Cliente eliminado.', errors ? 'warn' : 'ok');
  };
  const edit = ({ summary, ...c }) => setEditing(c);

  const columns = [
    { id: 'nombre', label: 'Nombre', lead: true, sort: (c) => c.name, render: (c) => <button type="button" onClick={() => setDetail(c)} className="min-h-10 text-left font-semibold text-brand-ink hover:underline">{c.name}</button> },
    { id: 'telefono', label: 'Teléfono', render: (c) => <span className="whitespace-nowrap">{c.phone}</span> },
    { id: 'correo', label: 'Correo', render: (c) => c.email || <span className="text-muted">Sin correo</span> },
    { id: 'garantias', label: 'Garantías vigentes', align: 'right', sort: (c) => c.summary.warranties.filter((w) => w.active).length, render: (c) => {
      const n = c.summary.warranties.filter((w) => w.active).length;
      return n ? <span className="inline-flex items-center gap-1 font-semibold text-ok"><ShieldCheck size={16} aria-hidden="true" />{n}</span> : 0;
    } },
    { id: 'comprado', label: 'Total comprado', align: 'right', sort: (c) => c.summary.total, render: (c) => <b>{formatMoney(c.summary.total)}</b> },
    { id: 'acciones', actions: true, render: (c) => (
      <div className="flex justify-end"><IconButton icon={Pencil} label={`Editar ${c.name}`} onClick={() => edit(c)} /><IconButton icon={Trash2} label={`Eliminar ${c.name}`} onClick={() => remove(c)} /></div>
    ) },
  ];

  return (
    <div className="mx-auto max-w-[1240px] p-4 lg:p-6">
      <PageHeader title="Clientes" detail={`${state.customers.length} en el directorio`}><Button icon={Plus} onClick={() => setEditing('nuevo')}>Nuevo cliente</Button></PageHeader>
      <SearchBox value={query} onChange={setQuery} placeholder="Buscar por nombre, teléfono o correo" className="mb-3 max-w-xl" />
      <Card className="overflow-hidden">
        <DataTable columns={columns} rows={rows} empty={<Empty icon={Users} title={state.customers.length ? 'Sin resultados' : 'Aún no hay clientes'} />} />
      </Card>
      {editing && <CustomerForm customer={editing === 'nuevo' ? null : editing} onClose={() => setEditing(null)} />}
      {detail && <CustomerDetail customer={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}
