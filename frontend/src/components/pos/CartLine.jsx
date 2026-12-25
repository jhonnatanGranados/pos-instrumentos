// Un renglón del carrito: producto, número de serie y cantidad.

import { Minus, Plus, Trash2 } from 'lucide-react';
import { isSerialized, productName } from '../../data/catalog.js';
import { formatMoney } from '../../lib/format.js';
import { removeItem, setQty, setSerial } from '../../store/cart.js';
import { updateCart } from '../../store/store.js';
import ProductPhoto from '../common/ProductPhoto.jsx';
import { IconButton } from '../common/ui.jsx';

export default function CartLine({ line }) {
  const { product: p, qty, serials } = line;
  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <ProductPhoto product={p} className="size-14 rounded-xl" />
        <div className="min-w-0 flex-1"><p className="font-medium leading-snug">{productName(p)}</p><p className="text-sm text-muted">{formatMoney(p.price)} c/u</p></div>
        <IconButton icon={Trash2} label={`Quitar ${productName(p)}`} onClick={() => updateCart((c) => removeItem(c, p.id))} className="-mr-2 -mt-1.5" />
      </div>
      {isSerialized(p) && serials.map((s, i) => (
        <label key={i} className="mt-2 flex items-center gap-2 text-sm text-muted">
          Serie
          <select value={s} onChange={(e) => updateCart((c) => setSerial(c, p.id, i, e.target.value))} className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface px-2 text-base text-ink">
            {p.serials.filter((x) => x === s || !serials.includes(x)).map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      ))}
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center rounded-full border border-line">
          <IconButton icon={Minus} label="Quitar una unidad" disabled={qty <= 1} onClick={() => updateCart((c) => setQty(c, p, qty - 1))} />
          <span className="num w-8 text-center font-semibold" aria-live="polite">{qty}</span>
          <IconButton icon={Plus} label="Agregar una unidad" disabled={qty >= p.stock} onClick={() => updateCart((c) => setQty(c, p, qty + 1))} />
        </div>
        {qty >= p.stock && <span className="text-sm text-warn">Es todo el stock</span>}
        <b className="num">{formatMoney(p.price * qty)}</b>
      </div>
    </li>
  );
}
