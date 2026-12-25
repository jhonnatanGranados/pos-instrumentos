// Menú lateral: colapsable en computadora y tablet, cajón deslizable en móvil.

import { LayoutDashboard, Package, PanelLeftClose, PanelLeftOpen, ReceiptText, Settings, ShoppingCart, Users, Wrench, X } from 'lucide-react';

export const PAGES = [
  { id: 'panel', label: 'Panel principal', icon: LayoutDashboard },
  { id: 'venta', label: 'Punto de venta', icon: ShoppingCart },
  { id: 'inventario', label: 'Inventario', icon: Package },
  { id: 'taller', label: 'Taller', icon: Wrench },
  { id: 'ventas', label: 'Historial de ventas', icon: ReceiptText },
  { id: 'clientes', label: 'Clientes', icon: Users },
];

/** Marca: seis cuerdas de distinto grosor, como en una guitarra. */
const Logo = () => (
  <svg viewBox="0 0 36 36" className="size-9 shrink-0" aria-hidden="true">
    <rect width="36" height="36" rx="9" fill="#f0a81c" />
    {[3, 2.6, 2.1, 1.7, 1.3, 1].map((w, i) => <path key={i} d={`M${7.5 + i * 4.2} 6v24`} stroke="#1f2128" strokeWidth={w} />)}
  </svg>
);

export default function Sidebar({ page, shopName, collapsed, onToggle, open, onClose, onSettings, lowStock, pendingRepairs }) {
  const counts = { inventario: lowStock, taller: pendingRepairs };
  const hide = collapsed ? 'md:hidden' : '';
  const item = `flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors ${collapsed ? 'md:justify-center md:px-0' : ''}`;
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/55 md:hidden" onClick={onClose} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col bg-side p-3 text-white transition-[width,translate,visibility] duration-200 md:static md:visible md:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'} ${collapsed ? 'md:w-[76px]' : 'md:w-60'}`}
      >
        <div className={`mb-6 flex min-h-11 items-center gap-3 px-1.5 ${collapsed ? 'md:justify-center md:px-0' : ''}`}>
          <Logo />
          <span className={`min-w-0 flex-1 truncate text-lg font-bold ${hide}`}>{shopName}</span>
          <button type="button" onClick={onClose} aria-label="Cerrar menú" className="grid size-11 place-items-center rounded-lg text-white/75 hover:bg-white/10 md:hidden"><X size={20} /></button>
        </div>

        <nav aria-label="Principal" className="flex-1 space-y-1 overflow-y-auto">
          {PAGES.map(({ id, label, icon: Icon }) => (
            <a
              key={id} href={`#${id}`} onClick={onClose} title={collapsed ? label : undefined}
              aria-current={page === id ? 'page' : undefined}
              className={`${item} relative ${page === id ? 'bg-[#4f46d8] text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
            >
              <Icon size={20} className="shrink-0" aria-hidden="true" />
              <span className={`flex-1 ${collapsed ? 'md:sr-only' : ''}`}>{label}</span>
              {counts[id] > 0 && (
                <span className={`num grid h-5 min-w-5 place-items-center rounded-full bg-[#f0a81c] px-1 text-xs font-bold text-[#1c1d22] ${collapsed ? 'md:absolute md:right-1 md:top-0.5' : ''}`}>
                  {counts[id]}<span className="sr-only"> pendientes</span>
                </span>
              )}
            </a>
          ))}
        </nav>

        <div className="space-y-1 border-t border-white/12 pt-3">
          <button type="button" onClick={onSettings} title={collapsed ? 'Ajustes de la tienda' : undefined} className={`${item} text-white/75 hover:bg-white/10 hover:text-white`}>
            <Settings size={20} className="shrink-0" aria-hidden="true" /><span className={collapsed ? 'md:sr-only' : ''}>Ajustes de la tienda</span>
          </button>
          <button type="button" onClick={onToggle} aria-expanded={!collapsed} aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'} title={collapsed ? 'Expandir menú' : undefined} className={`${item} hidden text-white/75 hover:bg-white/10 hover:text-white md:flex`}>
            {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}<span className={hide}>Contraer menú</span>
          </button>
        </div>
      </aside>
    </>
  );
}
