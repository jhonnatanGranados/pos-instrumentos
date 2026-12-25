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
        className="fixed left-4 top-4 z-[45] grid size-8 place-items-center rounded-full border border-line bg-surface text-ink before:absolute before:-inset-1.5 hover:border-ink md:absolute md:-right-4 md:left-auto md:top-[max(50%,21rem)]"
      >
        <ChevronRight size={18} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={onClose} />}
      <aside
        id="menu-lateral" aria-label="Menú lateral"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-line bg-bg p-3 pt-18 transition-[width,translate,visibility] duration-200 md:static md:visible md:pt-5 md:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'} ${collapsed ? 'md:w-[76px]' : 'md:w-60'}`}
      >
        <nav aria-label="Principal" className="min-h-0 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {PAGES.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`} onClick={onClose} title={collapsed ? label : undefined} aria-current={page === id ? 'page' : undefined}
                  className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors ${collapsed ? 'md:justify-center md:px-0' : ''} ${
                    page === id ? 'bg-sunk text-ink' : 'text-muted hover:text-ink'}`}
                >
                  <Icon size={20} strokeWidth={1.75} className={`shrink-0 ${page === id ? 'text-accent' : ''}`} aria-hidden="true" />
                  <span className={`flex-1 ${collapsed ? 'md:sr-only' : ''}`}>{label}</span>
                  {counts[id] > 0 && (
                    <span className={`num text-sm text-muted ${collapsed ? 'md:absolute md:right-2.5 md:top-2 md:size-2 md:overflow-hidden md:rounded-full md:bg-accent md:text-transparent' : ''}`}>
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
