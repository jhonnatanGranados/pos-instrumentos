// Estructura general: menú lateral, barra superior en móvil y pantalla activa.

import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar, { PAGES } from './components/Sidebar.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import { FeedbackProvider, IconButton } from './components/ui.jsx';
import { stockStatus } from './data/catalog.js';
import { isPersistent, useStore } from './store/store.js';
import Dashboard from './pages/Dashboard.jsx';
import PointOfSale from './pages/PointOfSale.jsx';
import Inventory from './pages/Inventory.jsx';
import Workshop from './pages/Workshop.jsx';
import SalesHistory from './pages/SalesHistory.jsx';
import Customers from './pages/Customers.jsx';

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

export default function App() {
  const state = useStore();
  const page = usePage();
  const [collapsed, toggleCollapsed] = useCollapsed();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const View = VIEWS[page];

  return (
    <FeedbackProvider>
      <div className="flex h-full">
        <Sidebar
          page={page} shopName={state.shop.name} collapsed={collapsed} onToggle={toggleCollapsed}
          open={menuOpen} onClose={() => setMenuOpen(false)}
          onSettings={() => { setMenuOpen(false); setSettings(true); }}
          lowStock={state.products.filter((p) => stockStatus(p) !== 'disponible').length}
          pendingRepairs={state.repairs.filter((r) => r.status !== 'entregado').length}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-1 bg-side px-2 py-1 text-white md:hidden">
            <IconButton icon={Menu} label="Abrir menú" onClick={() => setMenuOpen(true)} className="text-white hover:bg-white/10 hover:text-white" />
            <span className="font-semibold">{PAGES.find((p) => p.id === page).label}</span>
          </div>
          {!isPersistent() && (
            <p className="bg-warn-soft px-4 py-2 text-sm text-warn">Este navegador no permite guardar datos. Los cambios se perderán al cerrar la página.</p>
          )}
          <main key={page} className="min-h-0 flex-1 overflow-y-auto"><View /></main>
        </div>
      </div>
      {settings && <SettingsModal onClose={() => setSettings(false)} />}
    </FeedbackProvider>
  );
}
