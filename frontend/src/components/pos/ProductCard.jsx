import { productName, stockStatus } from '../../data/catalog.js';
import { formatMoney } from '../../lib/format.js';
import ProductPhoto from '../common/ProductPhoto.jsx';
import { Badge } from '../common/ui.jsx';

/** Producto del catálogo de la caja. Toda la tarjeta es el botón de agregar. */
export default function ProductCard({ product: p, inCart, onAdd }) {
  const status = stockStatus(p);
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl bg-surface transition-shadow hover:shadow-lg">
      <figure className={`relative ${status === 'agotado' ? 'opacity-45 grayscale' : ''}`}>
        <ProductPhoto product={p} className="aspect-[4/3] w-full" />
        {inCart > 0 && <figcaption className="num absolute right-2 top-2 grid h-7 min-w-7 place-items-center rounded-full bg-brand px-1.5 text-sm font-bold text-white">{inCart}<span className="sr-only"> en el carrito</span></figcaption>}
      </figure>
      <div className="flex flex-1 flex-col p-3">
        <p className="text-sm text-muted">{p.brand}</p>
        <h2 className="font-semibold leading-snug">{p.model}</h2>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-1 pt-2">
          <p className="text-[17px] font-bold">{formatMoney(p.price)}</p>
          {status === 'disponible' ? <p className="text-sm text-muted">{p.stock} disp.</p>
            : <Badge tone={status === 'bajo' ? 'warn' : 'bad'}>{status === 'bajo' ? `Quedan ${p.stock}` : 'Agotado'}</Badge>}
        </div>
        {p.condition !== 'Nuevo' && <p className="mt-1 text-sm font-medium text-brand-ink">{p.condition}</p>}
      </div>
      <button
        type="button" onClick={onAdd} disabled={inCart >= p.stock} className="absolute inset-0 rounded-xl disabled:cursor-not-allowed focus-visible:-outline-offset-2"
        aria-label={`Agregar ${productName(p)}, ${formatMoney(p.price)}, ${p.stock} en existencia`}
      />
    </article>
  );
}
