import { ShoppingCart } from 'lucide-react';
import { formatMoney } from '../../lib/format.js';

/** Portada: lo vendido hoy y el acceso directo a cobrar. */
export default function TodayHero({ total, count }) {
  return (
    <section aria-labelledby="ventas-hoy" className="relative isolate overflow-hidden rounded-3xl bg-navy p-6 text-white shadow-lift md:p-10">
      {/* Luces de escenario; la batería tiene fondo negro y se funde con ellas. */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_90%_at_72%_100%,#0f5fc4,transparent_70%),radial-gradient(ellipse_26%_60%_at_92%_0%,#1599c9aa,transparent),linear-gradient(90deg,transparent_57%,#35d3f255_57.6%,transparent_59%,transparent_84%,#35d3f244_84.6%,transparent_86%)]" />
      <img src="/fotos/portada-bateria.jpg" alt="" width="960" height="736" className="absolute -bottom-[16%] right-0 -z-10 h-[125%] w-auto max-w-none mix-blend-screen @max-3xl:hidden" />
      <h1 id="ventas-hoy" className="text-xl font-bold text-cyan">Ventas de hoy</h1>
      <p className="num mt-3 text-[clamp(42px,6.4vw,80px)] font-extrabold leading-none tracking-[-0.045em]">{formatMoney(total)}</p>
      <p className="mt-4 text-lg text-white/85">{count === 1 ? '1 venta registrada' : `${count} ventas registradas`}</p>
      <a href="#venta" className="mt-8 inline-flex min-h-13 items-center gap-2.5 rounded-xl bg-brand px-6 text-lg font-bold text-white transition-colors hover:bg-brand-hover">
        <ShoppingCart size={20} aria-hidden="true" /> Nueva venta
      </a>
    </section>
  );
}
