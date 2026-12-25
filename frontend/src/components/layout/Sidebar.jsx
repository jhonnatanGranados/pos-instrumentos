// Menú lateral: colapsable en computadora y tablet, cajón deslizable en móvil.

import { X } from 'lucide-react';
import { PAGES } from './pages.js';

export default function Sidebar({ page, collapsed, open, onClose, counts }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/55 md:hidden" onClick={onClose} />}
      <aside
        aria-label="Menú lateral"
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col bg-side p-3 text-white transition-[width,translate,visibility] duration-200 md:static md:visible md:translate-x-0 ${
          open ? 'translate-x-0' : 'invisible -translate-x-full'} ${collapsed ? 'md:w-[76px]' : 'md:w-60'}`}
      >
        <button type="button" onClick={onClose} aria-label="Cerrar menú" className="mb-2 ml-auto grid size-11 place-items-center rounded-lg text-white/75 hover:bg-white/10 md:hidden"><X size={20} aria-hidden="true" /></button>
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
    </>
  );
}
