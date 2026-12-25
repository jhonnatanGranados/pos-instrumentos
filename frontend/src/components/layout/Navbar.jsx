// Barra superior: datos de la tienda, marca y accesos rápidos.

import { MapPin, Phone, Settings, ShoppingCart } from 'lucide-react';

/** Marca: seis cuerdas de distinto grosor, como en una guitarra. */
const Logo = () => (
  <svg viewBox="0 0 36 36" className="size-10 shrink-0" stroke="#fff" aria-hidden="true">
    <rect width="36" height="36" rx="10" fill="#0b5cd5" stroke="none" />
    {[3, 2.6, 2.1, 1.7, 1.3, 1].map((w, i) => <path key={i} d={`M${7.5 + i * 4.2} 8v20`} strokeWidth={w} />)}
  </svg>
);

const button = 'flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-[15px] font-bold transition-colors hover:border-accent hover:text-accent sm:px-4';

export default function Navbar({ shop, units, onSettings }) {
  return (
    <header>
      <address className="flex items-center gap-6 bg-navy px-6 py-1.5 text-[13px] not-italic text-white/85 max-md:hidden">
        {shop.address && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-cyan" aria-hidden="true" />{shop.address}</span>}
        {shop.phone && <span className="flex items-center gap-1.5"><Phone size={14} className="text-cyan" aria-hidden="true" />{shop.phone}</span>}
        <span className="ml-auto">{new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      </address>
      <div className="flex min-h-18 items-center gap-2 border-b border-line bg-surface pl-18 pr-3 md:px-6">
        <a href="#panel" className="flex min-w-0 items-center gap-3 rounded-xl pr-2"><Logo /><span className="truncate text-xl font-extrabold tracking-tight">{shop.name}</span></a>
        <nav aria-label="Accesos rápidos" className="ml-auto flex items-center gap-2">
          <button type="button" onClick={onSettings} className={button}><Settings size={18} aria-hidden="true" /><span className="max-sm:sr-only">Ajustes</span></button>
          <a href="#venta" className={`relative ${button}`}>
            <ShoppingCart size={18} aria-hidden="true" /><span className="max-sm:sr-only">Carrito</span>
            <span className="num absolute -right-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-brand px-1.5 text-xs font-bold text-on-brand">{units}<span className="sr-only"> productos</span></span>
          </a>
        </nav>
      </div>
    </header>
  );
}
