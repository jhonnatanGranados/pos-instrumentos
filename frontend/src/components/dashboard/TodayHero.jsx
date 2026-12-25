import { ArrowRight } from 'lucide-react';
import { formatMoney } from '../../lib/format.js';

/** Portada: lo vendido hoy y el acceso directo a cobrar. */
export default function TodayHero({ total, count, now }) {
  return (
    <section aria-labelledby="ventas-hoy" className="relative overflow-hidden rounded-3xl bg-surf p-6 text-surf-ink md:p-10">
      <img
        src="/fotos/ga-cor-03.jpg" alt="" width="640" height="480"
        className="absolute left-[72%] top-1/2 w-[760px] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[68deg] mix-blend-multiply @max-3xl:hidden"
      />
      <div className="relative">
        <h1 id="ventas-hoy" className="text-lg font-medium">Ventas de hoy</h1>
        <p className="text-surf-ink/75">{now.toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <p className="num mt-8 text-[clamp(44px,7vw,84px)] font-medium leading-none tracking-[-0.045em]">{formatMoney(total)}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href="#venta" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-surf-ink px-6 font-medium text-white transition-opacity hover:opacity-85">
            Cobrar una venta <ArrowRight size={18} aria-hidden="true" />
          </a>
          <p>{count === 1 ? '1 venta registrada' : `${count} ventas registradas`}</p>
        </div>
      </div>
    </section>
  );
}
