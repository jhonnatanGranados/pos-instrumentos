// Menú lateral: columna en computadora y tablet, cajón deslizable en móvil.
// Un solo botón lo abre y lo cierra. Cerrado se oculta entero y solo queda la
// flecha flotante, que acompaña al borde del menú sin cambiar de altura.

import { ChevronRight } from 'lucide-react';
import { PAGES } from './pages.js';

export default function Sidebar({ page, collapsed, open, expanded, onToggle, onClose, counts }) {
  const label = expanded ? 'Ocultar menú' : 'Mostrar menú';
  return (
    <div className="flex shrink-0 md:relative">
      <button
        type="button" onClick={onToggle} aria-label={label} title={label} aria-expanded={expanded} aria-controls="menu-lateral"
        className={`fixed left-4 top-4 z-[45] grid size-10 place-items-center rounded-full bg-brand text-on-brand shadow-lift transition-[background-color,right] duration-200 hover:bg-brand-hover md:absolute md:left-auto ${collapsed ? 'md:-right-13' : 'md:-right-5'}`}
      >
        <ChevronRight size={22} strokeWidth={2.5} className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="fixed inset-0 z-30 bg-navy/60 md:hidden" onClick={onClose} />}
      <aside
        id="menu-lateral" aria-label="Menú lateral"
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 overflow-hidden bg-surface transition-[width,translate,visibility] duration-200 md:static md:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'} ${collapsed ? 'md:invisible md:w-0' : 'md:visible md:w-62'}`}
      >
        {/* Ancho fijo: el contenido no se reacomoda mientras el menú se cierra. */}
        <div className="flex h-full w-72 flex-col border-r border-line p-3 md:w-62">
          <p className="flex h-14 shrink-0 items-center px-3 text-lg font-extrabold max-md:pl-14">Menú</p>
          <nav aria-label="Principal" className="min-h-0 flex-1 overflow-y-auto">
            <ul className="space-y-1">
              {PAGES.map(({ id, label: name, icon: Icon }) => (
                <li key={id}>
                  <a
                    href={`#${id}`} onClick={onClose} aria-current={page === id ? 'page' : undefined}
                    className={`flex min-h-12 items-center gap-3 rounded-2xl px-3.5 text-[15px] font-bold transition-colors ${
                      page === id ? 'bg-navy text-white dark:bg-sunk' : 'text-ink hover:bg-sunk hover:text-accent'}`}
                  >
                    <Icon size={20} className={`shrink-0 ${page === id ? 'text-cyan' : ''}`} aria-hidden="true" />
                    <span className="flex-1">{name}</span>
                    {counts[id] > 0 && (
                      <span className="num grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1.5 text-xs font-bold text-on-brand">
                        {counts[id]}<span className="sr-only"> pendientes</span>
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>
    </div>
  );
}
