// Barra superior: marca de la tienda y accesos rápidos.

import { Settings, ShoppingCart } from 'lucide-react';

/** Marca: seis cuerdas de distinto grosor, como en una guitarra. */
const Logo = () => (
  <svg viewBox="0 0 36 36" className="size-9 shrink-0" aria-hidden="true">
    <rect width="36" height="36" rx="9" fill="#f0a81c" />
    {[3, 2.6, 2.1, 1.7, 1.3, 1].map((w, i) => <path key={i} d={`M${7.5 + i * 4.2} 6v24`} stroke="#1f2128" strokeWidth={w} />)}
  </svg>
);

const button = 'grid size-11 shrink-0 place-items-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white';

export default function Navbar({ shopName, page, onSettings }) {
  return (
    <header className="flex min-h-14 items-center gap-2 bg-side pl-14 pr-3 text-white md:pl-5">
      <a href="#panel" className="flex min-w-0 items-center gap-3 rounded-lg pr-2"><Logo /><span className="truncate text-lg font-bold">{shopName}</span></a>
      <nav aria-label="Accesos rápidos" className="ml-auto flex items-center gap-1">
        {page !== 'venta' && (
          <a href="#venta" className="flex min-h-10 items-center gap-2 rounded-lg bg-[#f0a81c] px-4 text-[15px] font-semibold text-[#1c1d22] hover:brightness-95">
            <ShoppingCart size={18} aria-hidden="true" /><span className="max-sm:sr-only">Nueva venta</span>
          </a>
        )}
        <button type="button" onClick={onSettings} aria-label="Ajustes de la tienda" title="Ajustes de la tienda" className={button}><Settings size={20} aria-hidden="true" /></button>
      </nav>
    </header>
  );
}
