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
        className="fixed left-4 top-4 z-[45] grid size-10 place-items-center rounded-full bg-brand text-on-brand shadow-lift transition-colors hover:bg-brand-hover md:absolute md:-right-5 md:left-auto md:top-4"
      >
        <ChevronRight size={22} strokeWidth={2.5} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="fixed inset-0 z-30 bg-navy/60 md:hidden" onClick={onClose} />}
      <aside
        id="menu-lateral" aria-label="Menú lateral"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-line bg-surface p-3 transition-[width,translate,visibility] duration-200 md:static md:visible md:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'} ${collapsed ? 'md:w-[76px]' : 'md:w-62'}`}
      >
        <p className={`flex h-14 shrink-0 items-center px-3 text-lg font-extrabold max-md:pl-14 ${collapsed ? 'md:invisible' : ''}`}>Menú</p>
        <nav aria-label="Principal" className="min-h-0 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {PAGES.map(({ id, label: name, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`} onClick={onClose} title={collapsed ? name : undefined} aria-current={page === id ? 'page' : undefined}
                  className={`relative flex min-h-12 items-center gap-3 rounded-2xl px-3.5 text-[15px] font-bold transition-colors ${collapsed ? 'md:justify-center md:px-0' : ''} ${
                    page === id ? 'bg-navy text-white dark:bg-sunk' : 'text-ink hover:bg-sunk hover:text-accent'}`}
                >
                  <Icon size={20} className={`shrink-0 ${page === id ? 'text-cyan' : ''}`} aria-hidden="true" />
                  <span className={`flex-1 ${collapsed ? 'md:sr-only' : ''}`}>{name}</span>
                  {counts[id] > 0 && (
                    <span className={`num grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1.5 text-xs font-bold text-on-brand ${collapsed ? 'md:absolute md:right-0 md:top-0 md:h-5 md:min-w-5 md:px-1' : ''}`}>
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
