// Panel principal: resumen del día, gráficas y pendientes.

import { Guitar, TrendingUp, TriangleAlert } from 'lucide-react';
import { CategoryBars, WeekChart } from '../components/dashboard/Charts.jsx';
import LowStock from '../components/dashboard/LowStock.jsx';
import Panel from '../components/dashboard/Panel.jsx';
import PendingRepairs from '../components/dashboard/PendingRepairs.jsx';
import StatCard from '../components/dashboard/StatCard.jsx';
import TodayHero from '../components/dashboard/TodayHero.jsx';
import TopProducts from '../components/dashboard/TopProducts.jsx';
import { formatMoney, toDateKey } from '../lib/format.js';
import { dashboardStats, salesByCategory, salesByDay, topProducts } from '../store/selectors.js';
import { useStore } from '../store/store.js';

export default function Dashboard() {
  const state = useStore();
  const now = new Date();
  const s = dashboardStats(state, now);
  const pending = state.repairs.filter((r) => r.status !== 'entregado').sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const customerName = (id) => state.customers.find((c) => c.id === id)?.name ?? 'Cliente eliminado';
  const accessoriesLow = s.lowStock.filter((p) => p.category === 'accesorios').length;

  return (
    <div className="mx-auto max-w-[1320px] space-y-4 p-4 lg:p-6">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.25fr_1fr]">
        <TodayHero total={s.todayTotal} count={s.todayCount} now={now} />
        <section aria-label="Resumen" className="grid grid-cols-1 gap-4 md:max-xl:grid-cols-3">
          <StatCard icon={TrendingUp} label="Ingresos del mes" value={formatMoney(s.monthTotal)} detail={`Incluye ${formatMoney(s.repairIncome)} del taller`} href="#ventas" />
          <StatCard icon={Guitar} label="Instrumentos en stock" value={s.instrumentsInStock} detail={`${s.instrumentModels} modelos distintos`} href="#inventario" />
          <StatCard icon={TriangleAlert} label="Alertas de stock bajo" value={s.lowStock.length} detail={`${accessoriesLow} en accesorios`} href="#inventario" alert={s.lowStock.length > 0} />
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Ventas de los últimos 7 días (Q)"><WeekChart data={salesByDay(state, now)} /></Panel>
        <Panel title="Por categoría, 30 días"><CategoryBars data={salesByCategory(state, 30, now)} /></Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Más vendidos, 30 días"><TopProducts products={topProducts(state)} /></Panel>
        <Panel title="Reparaciones pendientes" link="Ir al taller" href="#taller"><PendingRepairs repairs={pending} customerName={customerName} today={toDateKey(now)} /></Panel>
        <Panel title="Por reabastecer" link="Ver inventario" href="#inventario" className="lg:max-xl:col-span-2"><LowStock products={s.lowStock} /></Panel>
      </div>
    </div>
  );
}
