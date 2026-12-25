import { Guitar, PackageCheck, ShoppingCart, TrendingUp, TriangleAlert } from 'lucide-react';
import { CategoryBars, WeekChart } from '../components/Charts.jsx';
import InstrumentArt from '../components/InstrumentArt.jsx';
import { Badge, Card, Empty, StockBadge } from '../components/ui.jsx';
import { TYPE, productName, stockStatus } from '../data/catalog.js';
import { formatDate, formatMoney, toDateKey } from '../lib/format.js';
import { useStore } from '../store/store.js';
import { dashboardStats, salesByCategory, salesByDay, topProducts } from '../store/selectors.js';
import { RepairBadge } from './Workshop.jsx';

function Stat({ icon: Icon, label, value, detail, href, alert }) {
  return (
    <a href={href} className={`flex items-start gap-4 rounded-2xl p-5 transition-shadow hover:shadow-md ${alert ? 'bg-gold-soft' : 'bg-surface'}`}>
      <Icon size={22} className={`mt-0.5 shrink-0 ${alert ? 'text-warn' : 'text-brand-ink'}`} aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-[15px] font-medium">{label}</span>
        <span className="block text-[26px] font-bold leading-tight tracking-tight">{value}</span>
        <span className={`block text-sm ${alert ? 'text-ink/80' : 'text-muted'}`}>{detail}</span>
      </span>
    </a>
  );
}

const Panel = ({ title, link, href, children, className = '' }) => (
  <Card className={`p-5 ${className}`}>
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="text-lg font-bold">{title}</h2>
      {link && <a href={href} className="shrink-0 py-1 text-sm font-semibold text-brand-ink hover:underline">{link}</a>}
    </div>
    {children}
  </Card>
);

export default function Dashboard() {
  const state = useStore();
  const now = new Date();
  const s = dashboardStats(state, now);
  const top = topProducts(state);
  const today = toDateKey(now);
  const pending = state.repairs.filter((r) => r.status !== 'entregado').sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const customer = (id) => state.customers.find((c) => c.id === id)?.name ?? 'Cliente eliminado';
  const accessoriesLow = s.lowStock.filter((p) => p.category === 'accesorios').length;

  return (
    <div className="mx-auto max-w-[1320px] space-y-4 p-4 lg:p-6">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.25fr_1fr]">
        {/* Portada: lo vendido hoy y el acceso directo a cobrar. */}
        <section className="relative min-h-60 overflow-hidden rounded-2xl bg-hero p-6 text-white lg:p-7">
          <InstrumentArt art="electric" className="absolute -right-16 -top-12 size-[380px] opacity-95 max-sm:-right-36 sm:-right-8" />
          <div className="relative flex h-full max-w-[62%] flex-col items-start">
            <h1 className="text-lg font-semibold">Ventas de hoy</h1>
            <p className="text-[15px] text-white/80">{now.toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <p className="mt-3 text-[clamp(34px,5vw,52px)] font-bold leading-none tracking-tight">{formatMoney(s.todayTotal)}</p>
            <p className="mb-5 mt-2 text-[15px] text-white/85">{s.todayCount === 1 ? '1 venta registrada' : `${s.todayCount} ventas registradas`}</p>
            <a href="#venta" className="mt-auto inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-5 font-semibold text-[#1c1d22] hover:brightness-95">
              <ShoppingCart size={18} aria-hidden="true" /> Nueva venta
            </a>
          </div>
        </section>
        <div className="grid grid-cols-1 gap-4 md:max-xl:grid-cols-3">
          <Stat icon={TrendingUp} label="Ingresos del mes" value={formatMoney(s.monthTotal)} detail={`Incluye ${formatMoney(s.repairIncome)} del taller`} href="#ventas" />
          <Stat icon={Guitar} label="Instrumentos en stock" value={s.instrumentsInStock} detail={`${s.instrumentModels} modelos distintos`} href="#inventario" />
          <Stat icon={TriangleAlert} label="Alertas de stock bajo" value={s.lowStock.length} detail={`${accessoriesLow} en accesorios`} href="#inventario" alert={s.lowStock.length > 0} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Ventas de los últimos 7 días (Q)"><WeekChart data={salesByDay(state, now)} /></Panel>
        <Panel title="Por categoría, 30 días"><CategoryBars data={salesByCategory(state, 30, now)} /></Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Más vendidos, 30 días">
          {top.length ? (
            <ol className="space-y-3">
              {top.map((p) => (
                <li key={p.productId} className="flex items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-sunk"><InstrumentArt art={TYPE[p.type]?.art} seed={p.sku} className="size-10" /></span>
                  <span className="min-w-0 flex-1"><b className="block truncate font-semibold">{p.name}</b><span className="text-sm text-muted">{formatMoney(p.total)}</span></span>
                  <span className="num text-right text-xl font-bold">{p.qty}<span className="block text-[13px] font-normal text-muted">unidades</span></span>
                </li>
              ))}
            </ol>
          ) : <Empty title="Aún no hay ventas">Las primeras aparecerán aquí.</Empty>}
        </Panel>

        <Panel title="Reparaciones pendientes" link="Ir al taller" href="#taller">
          {pending.length ? (
            <ul className="divide-y divide-line">
              {pending.slice(0, 5).map((r) => (
                <li key={r.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2"><b className="truncate font-semibold">{r.instrument}</b><RepairBadge status={r.status} /></div>
                  <p className="text-sm text-muted">{customer(r.customerId)}. {r.dueDate < today
                    ? <span className="font-semibold text-bad">Atrasada desde el {formatDate(r.dueDate)}</span>
                    : r.dueDate === today ? 'Se entrega hoy' : `Entrega ${formatDate(r.dueDate)}`}</p>
                </li>
              ))}
            </ul>
          ) : <Empty icon={PackageCheck} title="Taller al día">No hay órdenes pendientes.</Empty>}
        </Panel>

        <Panel title="Por reabastecer" link="Ver inventario" href="#inventario" className="lg:max-xl:col-span-2">
          {s.lowStock.length ? (
            <ul className="divide-y divide-line">
              {s.lowStock.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="min-w-0"><b className="block truncate font-semibold">{productName(p)}</b><span className="text-sm text-muted">Quedan {p.stock}, mínimo {p.minStock}</span></span>
                  <StockBadge status={stockStatus(p)} />
                </li>
              ))}
            </ul>
          ) : <Empty icon={PackageCheck} title="Existencias completas" />}
          {s.lowStock.length > 6 && <p className="mt-3"><Badge>{s.lowStock.length - 6} más en inventario</Badge></p>}
        </Panel>
      </div>
    </div>
  );
}
