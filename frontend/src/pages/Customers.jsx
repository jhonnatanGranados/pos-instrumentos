import { useState } from 'react';
import { Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import DataTable from '../components/common/DataTable.jsx';
import { Button, Card, Empty, IconButton, PageHeader, SearchBox, useFeedback } from '../components/common/ui.jsx';
import CustomerDetail from '../components/customers/CustomerDetail.jsx';
import CustomerForm from '../components/customers/CustomerForm.jsx';
import { formatMoney, matches } from '../lib/format.js';
import { deleteCustomer } from '../store/actions.js';
import { customerSummary } from '../store/selectors.js';
import { useStore } from '../store/store.js';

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
    const { errors } = await deleteCustomer(c.id);
    toast(errors ? `No se eliminó. ${Object.values(errors)[0]}` : 'Cliente eliminado.', errors ? 'warn' : 'ok');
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
