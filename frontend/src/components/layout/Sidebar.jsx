// Menú lateral: colapsable en computadora y tablet, cajón deslizable en móvil.
// Un solo botón, al borde del menú, lo abre y lo cierra en todos los tamaños.

import { ChevronRight } from 'lucide-react';
import { PAGES } from './pages.js';

export default function Sidebar({ page, collapsed, open, expanded, onToggle, onClose, counts }) {
  const label = expanded ? 'Contraer menú' : 'Expandir menú';
  return (
    <div className="flex shrink-0 md:relative">
      <button
        type="button" onClick={onToggle} aria-label={label} title={label} aria-expanded={expanded} aria-controls="menu-lateral"
        className="fixed left-3 top-3 z-[45] grid size-8 place-items-center rounded-full border border-line bg-surface text-ink shadow-md before:absolute before:-inset-1.5 hover:bg-sunk md:absolute md:-right-4 md:left-auto md:top-[max(50%,21rem)]"
      >
        <ChevronRight size={18} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="fixed inset-0 z-30 bg-black/55 md:hidden" onClick={onClose} />}
      <aside
        id="menu-lateral" aria-label="Menú lateral"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col bg-side p-3 pt-16 text-white transition-[width,translate,visibility] duration-200 md:static md:visible md:pt-3 md:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'} ${collapsed ? 'md:w-[76px]' : 'md:w-60'}`}
      >
        <nav aria-label="Principal" className="min-h-0 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {PAGES.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`} onClick={onClose} title={collapsed ? label : undefined} aria-current={page === id ? 'page' : undefined}
                  className={`relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors ${collapsed ? 'md:justify-center md:px-0' : ''} ${
                    page === id ? 'bg-[#4f46d8] text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'}`}
                >
                  <Icon size={20} className="shrink-0" aria-hidden="true" />
                  <span className={`flex-1 ${collapsed ? 'md:sr-only' : ''}`}>{label}</span>
                  {counts[id] > 0 && (
                    <span className={`num grid h-5 min-w-5 place-items-center rounded-full bg-[#f0a81c] px-1 text-xs font-bold text-[#1c1d22] ${collapsed ? 'md:absolute md:right-1 md:top-0.5' : ''}`}>
                      {counts[id]}<span className="sr-only"> pendientes</span>
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
