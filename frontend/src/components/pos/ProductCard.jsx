import { Plus } from 'lucide-react';
import { productName, stockStatus } from '../../data/catalog.js';
import { formatMoney } from '../../lib/format.js';
import ProductPhoto from '../common/ProductPhoto.jsx';
import { Badge } from '../common/ui.jsx';

/** Producto del catálogo de la caja. Toda la tarjeta es el botón de agregar. */
export default function ProductCard({ product: p, inCart, onAdd }) {
  const status = stockStatus(p);
  return (
    <article className="group relative flex w-full flex-col rounded-3xl border border-line bg-surface p-2.5 shadow-soft transition-shadow hover:shadow-lift">
      <figure className={`relative overflow-hidden rounded-2xl ${status === 'agotado' ? 'opacity-45 grayscale' : ''}`}>
        <ProductPhoto product={p} className="aspect-[4/3] w-full [&>img]:transition-transform [&>img]:duration-300 group-hover:[&>img]:scale-[1.04]" />
        {inCart > 0
          ? <figcaption className="num absolute bottom-3 right-3 grid h-9 min-w-9 place-items-center rounded-full bg-brand px-2 font-bold text-on-brand">{inCart}<span className="sr-only"> en el carrito</span></figcaption>
          : status !== 'agotado' && <span className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-white text-brand shadow-soft transition-colors group-hover:bg-brand group-hover:text-on-brand"><Plus size={18} aria-hidden="true" /></span>}
      </figure>
      <div className="flex flex-1 flex-col px-2 pb-1.5 pt-3">
        <p className="text-[13px] font-bold text-accent">{p.brand}{p.condition !== 'Nuevo' && <span className="font-semibold text-muted"> · {p.condition}</span>}</p>
        <h2 className="mt-0.5 font-bold leading-snug">{p.model}</h2>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 pt-1.5">
          <p className="num text-lg font-extrabold tracking-tight">{formatMoney(p.price)}</p>
          {status === 'disponible' ? <p className="num text-sm text-muted">{p.stock} disp.</p>
            : <Badge tone={status === 'bajo' ? 'warn' : 'bad'}>{status === 'bajo' ? `Quedan ${p.stock}` : 'Agotado'}</Badge>}
        </div>
      </div>
      <button
        type="button" onClick={onAdd} disabled={inCart >= p.stock} className="absolute inset-0 rounded-3xl disabled:cursor-not-allowed"
        aria-label={`Agregar ${productName(p)}, ${formatMoney(p.price)}, ${p.stock} en existencia`}
      />
    </article>
  );
}
