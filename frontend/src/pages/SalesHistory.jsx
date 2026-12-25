import { useState } from 'react';
import { ReceiptText } from 'lucide-react';
import DataTable from '../components/common/DataTable.jsx';
import TicketModal from '../components/common/Ticket.jsx';
import { Badge, Button, Card, Empty, PageHeader, SearchBox, Select } from '../components/common/ui.jsx';
import { PAYMENT, PAYMENT_METHODS } from '../data/catalog.js';
import { addDays, formatDate, formatMoney, formatTime, matches, toDateKey } from '../lib/format.js';
import { useStore } from '../store/store.js';

const PERIODS = [['', 'Todas las fechas'], ['1', 'Hoy'], ['7', 'Últimos 7 días'], ['30', 'Últimos 30 días']];

export default function SalesHistory() {
  const { sales } = useStore();
  const [query, setQuery] = useState('');
  const [period, setPeriod] = useState('');
  const [payment, setPayment] = useState('');
  const [open, setOpen] = useState(null);
  const today = toDateKey(new Date());
  const from = period && toDateKey(addDays(new Date(), 1 - Number(period)));

  const rows = sales.filter((s) =>
    (!from || toDateKey(s.date) >= from) && (!payment || s.payment === payment) &&
    matches(query, s.id, s.customerName, s.reference, s.items.map((i) => [i.name, i.sku, ...i.serials].join(' ')), s.warranties.map((w) => w.id)));
  const valid = rows.filter((s) => !s.voided);

  const columns = [
    { id: 'ticket', label: 'Ticket', lead: true, sort: (s) => s.id, render: (s) => <span className="flex items-center gap-2 whitespace-nowrap font-semibold">{s.id}{s.voided && <Badge tone="bad">Anulada</Badge>}</span> },
    { id: 'fecha', label: 'Fecha', sort: (s) => s.date, render: (s) => <span className="whitespace-nowrap">{formatDate(s.date)}, {formatTime(s.date)}</span> },
    { id: 'cliente', label: 'Cliente', sort: (s) => s.customerName, render: (s) => s.customerName },
    { id: 'productos', label: 'Productos', lead: true, render: (s) => <ul>{s.items.map((i) => <li key={i.productId}>{i.qty} × {i.name}</li>)}</ul> },
    { id: 'pago', label: 'Pago', sort: (s) => s.payment, render: (s) => PAYMENT[s.payment].label },
    {
      id: 'garantia', label: 'Garantía',
      render: (s) => s.voided || !s.warranties.length ? <span className="text-muted">{s.warranties.length ? 'Sin efecto' : 'No aplica'}</span> : (
        <ul>{s.warranties.map((w) => <li key={w.id}><span className="whitespace-nowrap font-semibold">{w.id}</span> <span className="whitespace-nowrap text-sm text-muted">{w.expires >= today ? 'vence' : 'venció'} {formatDate(w.expires)}</span></li>)}</ul>
      ),
    },
    { id: 'total', label: 'Total', align: 'right', sort: (s) => s.total, render: (s) => <b className={s.voided ? 'line-through' : ''}>{formatMoney(s.total)}</b> },
    { id: 'ver', actions: true, render: (s) => <Button variant="ghost" icon={ReceiptText} className="px-3" onClick={() => setOpen(s.id)}>Ticket</Button> },
  ];

  return (
    <div className="mx-auto max-w-[1440px] p-4 pt-6 md:p-6 lg:p-8">
      <PageHeader title="Historial de ventas" detail={`${valid.length} ${valid.length === 1 ? 'venta' : 'ventas'} por ${formatMoney(valid.reduce((t, s) => t + s.total, 0))}`} />
      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-[1fr_190px_190px]">
        <SearchBox value={query} onChange={setQuery} placeholder="Buscar ticket, cliente, producto, serie o garantía" className="max-md:col-span-2" />
        <Select label="Período" value={period} onChange={(e) => setPeriod(e.target.value)}>{PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select>
        <Select label="Método de pago" value={payment} onChange={(e) => setPayment(e.target.value)}><option value="">Todo pago</option>{PAYMENT_METHODS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select>
      </div>
      <Card>
        <DataTable columns={columns} rows={rows} rowClass={(s) => (s.voided ? 'text-muted' : '')} empty={<Empty icon={ReceiptText} title={sales.length ? 'Sin resultados' : 'Aún no hay ventas'}>{sales.length ? 'Cambia la búsqueda o los filtros.' : 'Las ventas cobradas en la caja aparecerán aquí.'}</Empty>} />
      </Card>
      {open && <TicketModal saleId={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
