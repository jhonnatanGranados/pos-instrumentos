// Barra superior: marca de la tienda y accesos rápidos.

import { Plus, Settings } from 'lucide-react';
import { IconButton } from '../common/ui.jsx';

/** Marca: seis cuerdas de distinto grosor, como en una guitarra. */
const Logo = () => (
  <svg viewBox="0 0 26 26" className="size-6 shrink-0" stroke="currentColor" aria-hidden="true">
    {[3, 2.5, 2, 1.6, 1.2, 0.9].map((w, i) => <path key={i} d={`M${2 + i * 4.4} 1v24`} strokeWidth={w} />)}
  </svg>
);

export default function Navbar({ shopName, page, onSettings }) {
  return (
    <header className="flex min-h-16 items-center gap-2 border-b border-line bg-bg pl-15 pr-3 md:pl-6 lg:pr-6">
      <a href="#panel" className="flex min-w-0 items-center gap-3 rounded-xl pr-2"><Logo /><span className="truncate text-lg font-medium tracking-tight">{shopName}</span></a>
      <nav aria-label="Accesos rápidos" className="ml-auto flex items-center gap-1">
        <IconButton icon={Settings} label="Ajustes de la tienda" onClick={onSettings} />
        {page !== 'venta' && (
          <a href="#venta" className="flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-[15px] font-medium transition-colors hover:border-ink max-sm:px-3">
            <Plus size={18} aria-hidden="true" /><span className="max-sm:sr-only">Nueva venta</span>
          </a>
        )}
      </nav>
    </header>
  );
}
