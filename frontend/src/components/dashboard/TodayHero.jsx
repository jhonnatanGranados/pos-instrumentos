import { ShoppingCart } from 'lucide-react';
import { formatMoney } from '../../lib/format.js';

/** Portada: lo vendido hoy y el acceso directo a cobrar. */
export default function TodayHero({ total, count, now }) {
  return (
    <section aria-labelledby="ventas-hoy" className="relative min-h-60 overflow-hidden rounded-2xl bg-hero p-6 text-white lg:p-7">
      <img src="/fotos/ge-epi-02.jpg" alt="" width="640" height="480" className="absolute inset-y-0 right-0 h-full w-3/5 object-cover" />
      <div className="absolute inset-0 bg-linear-to-r from-hero from-45% to-hero/10" />
      <div className="relative flex h-full max-w-[70%] flex-col items-start">
        <h1 id="ventas-hoy" className="text-lg font-semibold">Ventas de hoy</h1>
        <p className="text-[15px] text-white/80">{now.toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <p className="mt-3 text-[clamp(34px,5vw,52px)] font-bold leading-none tracking-tight">{formatMoney(total)}</p>
        <p className="mb-5 mt-2 text-[15px] text-white/85">{count === 1 ? '1 venta registrada' : `${count} ventas registradas`}</p>
        <a href="#venta" className="mt-auto inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-5 font-semibold text-[#1c1d22] hover:brightness-95">
          <ShoppingCart size={18} aria-hidden="true" /> Nueva venta
        </a>
      </div>
    </section>
  );
}
