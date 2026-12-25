// Armazón de la página: Navbar arriba, Sidebar a un lado, la pantalla activa
// en <main> y el Footer al final.

import { useEffect, useState } from 'react';
import { LoaderCircle, WifiOff } from 'lucide-react';
import PhotoCredits from './components/common/PhotoCredits.jsx';
import SettingsModal from './components/common/SettingsModal.jsx';
import { Button, Empty, FeedbackProvider } from './components/common/ui.jsx';
import Footer from './components/layout/Footer.jsx';
import Navbar from './components/layout/Navbar.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import { stockStatus } from './data/catalog.js';
import Customers from './pages/Customers.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Inventory from './pages/Inventory.jsx';
import PointOfSale from './pages/PointOfSale.jsx';
import SalesHistory from './pages/SalesHistory.jsx';
import Workshop from './pages/Workshop.jsx';
import { refresh, startSync, useStore } from './store/store.js';

const VIEWS = { panel: Dashboard, venta: PointOfSale, inventario: Inventory, taller: Workshop, ventas: SalesHistory, clientes: Customers };
const pageFromHash = () => (VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'panel');

/** La pantalla activa vive en el hash de la URL: #venta, #inventario... */
function usePage() {
  const [page, setPage] = useState(pageFromHash);
  useEffect(() => {
    const onChange = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return page;
}

const COLLAPSED_KEY = 'pos-instrumentos:menu';
function useCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem(COLLAPSED_KEY);
      if (saved) return saved === '1';
    } catch { /* sin almacenamiento: se decide por el ancho */ }
    return window.innerWidth < 1280;
  });
  const toggle = () => {
    setCollapsed(!collapsed);
    try { localStorage.setItem(COLLAPSED_KEY, collapsed ? '0' : '1'); } catch { /* preferencia opcional */ }
  };
  return [collapsed, toggle];
}

/** true desde el ancho en que el menú deja de ser un cajón (md de Tailwind). */
function useWide() {
  const [query] = useState(() => window.matchMedia('(min-width: 48rem)'));
  const [wide, setWide] = useState(query.matches);
  useEffect(() => {
    const onChange = () => setWide(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [query]);
  return wide;
}

export default function App() {
  const state = useStore();
  const page = usePage();
  const [collapsed, toggleCollapsed] = useCollapsed();
  const [menuOpen, setMenuOpen] = useState(false);
  const wide = useWide();
  const [dialog, setDialog] = useState(null); // null | 'ajustes' | 'creditos'
  useEffect(startSync, []);
  const View = VIEWS[page];

  if (!state.shop) {
    return (
      <main className="grid h-full place-items-center">
        {state.status === 'loading'
          ? <Empty icon={LoaderCircle} title="Cargando la tienda…" />
          : <Empty icon={WifiOff} title="No hay conexión con el servidor"><p className="mb-4">Revisa que esté encendido y vuelve a intentar.</p><Button onClick={() => refresh()}>Reintentar</Button></Empty>}
      </main>
    );
  }

  const counts = {
    inventario: state.products.filter((p) => stockStatus(p) !== 'disponible').length,
    taller: state.repairs.filter((r) => r.status !== 'entregado').length,
  };
  return (
    <FeedbackProvider>
      <div className="flex h-full flex-col">
        <Navbar
          shop={state.shop} units={state.cart.items.reduce((n, i) => n + i.qty, 0)} onSettings={() => setDialog('ajustes')}
        />
        <div className="flex min-h-0 flex-1">
          <Sidebar
            page={page} collapsed={collapsed} open={menuOpen} expanded={wide ? !collapsed : menuOpen}
            onToggle={wide ? toggleCollapsed : () => setMenuOpen(!menuOpen)} onClose={() => setMenuOpen(false)} counts={counts}
          />
          {/* Con el menú oculto se deja un margen para que la flecha no tape nada. */}
          <div key={page} className={`flex min-w-0 flex-1 flex-col overflow-y-auto transition-[padding] duration-200 ${collapsed ? 'md:pl-10' : ''}`}>
            {state.status === 'offline' && (
              <p role="alert" className="bg-sunk px-4 py-2 text-sm text-warn">Sin conexión con el servidor. Lo que ves puede no estar al día y no se podrá guardar.</p>
            )}
            <main className={page === 'venta' ? 'min-h-0 flex-1' : 'shrink-0'}><View /></main>
            {/* En la caja se omite: el carrito usa todo el alto de la pantalla. */}
            {page !== 'venta' && <Footer shop={state.shop} onCredits={() => setDialog('creditos')} />}
          </div>
        </div>
      </div>
      {dialog === 'ajustes' && <SettingsModal onClose={() => setDialog(null)} />}
      {dialog === 'creditos' && <PhotoCredits onClose={() => setDialog(null)} />}
    </FeedbackProvider>
  );
}
