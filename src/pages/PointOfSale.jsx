// Caja: catálogo a la izquierda, carrito y cobro a la derecha.

import { useState } from 'react';
import { Minus, PackageSearch, Plus, ShoppingCart, Trash2, UserPlus, X } from 'lucide-react';
import CustomerForm from '../components/CustomerForm.jsx';
import InstrumentArt from '../components/InstrumentArt.jsx';
import TicketModal from '../components/Ticket.jsx';
import { Badge, Button, Empty, Field, IconButton, SearchBox, Segmented, useFeedback } from '../components/ui.jsx';
import { CATEGORIES, PAYMENT_METHODS, TYPE, isSerialized, productName, stockStatus } from '../data/catalog.js';
import { formatMoney, matches, normalize, round2 } from '../lib/format.js';
import { addItem, removeItem, setQty, setSerial } from '../store/cart.js';
import { cartTotals, completeSale, validateSale } from '../store/domain.js';
import { clearCart, run, updateCart, useStore } from '../store/store.js';

function ProductCard({ product: p, inCart, onAdd }) {
  const status = stockStatus(p);
  const full = inCart >= p.stock;
  return (
    <button
      type="button" onClick={onAdd} disabled={full}
      aria-label={`Agregar ${productName(p)}, ${formatMoney(p.price)}, ${p.stock} en existencia`}
      className="group flex flex-col overflow-hidden rounded-xl bg-surface text-left transition-shadow hover:shadow-lg disabled:cursor-not-allowed"
    >
      <span className={`relative grid h-32 w-full place-items-center overflow-hidden bg-sunk ${status === 'agotado' ? 'opacity-45 grayscale' : ''}`}>
        <InstrumentArt art={TYPE[p.type]?.art} seed={p.sku} className="size-28 transition-transform duration-200 group-enabled:group-hover:scale-110" />
        {inCart > 0 && <span className="num absolute right-2 top-2 grid h-7 min-w-7 place-items-center rounded-full bg-brand px-1.5 text-sm font-bold text-white">{inCart}</span>}
      </span>
      <span className="flex w-full flex-1 flex-col p-3">
        <span className="text-sm text-muted">{p.brand}</span>
        <span className="font-semibold leading-snug">{p.model}</span>
        <span className="mt-auto flex flex-wrap items-center justify-between gap-1 pt-2">
          <span className="text-[17px] font-bold">{formatMoney(p.price)}</span>
          {status === 'disponible' ? <span className="text-sm text-muted">{p.stock} disp.</span>
            : <Badge tone={status === 'bajo' ? 'warn' : 'bad'}>{status === 'bajo' ? `Quedan ${p.stock}` : 'Agotado'}</Badge>}
        </span>
        {p.condition !== 'Nuevo' && <span className="mt-1 text-sm font-medium text-brand-ink">{p.condition}</span>}
      </span>
    </button>
  );
}

function CartLine({ line }) {
  const { product: p, qty, serials } = line;
  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-sunk"><InstrumentArt art={TYPE[p.type]?.art} seed={p.sku} className="size-10" /></span>
        <div className="min-w-0 flex-1"><p className="font-semibold leading-snug">{productName(p)}</p><p className="text-sm text-muted">{formatMoney(p.price)} c/u</p></div>
        <IconButton icon={Trash2} label={`Quitar ${productName(p)}`} onClick={() => updateCart((c) => removeItem(c, p.id))} className="-mr-2 -mt-1.5" />
      </div>
      {isSerialized(p) && serials.map((s, i) => (
        <label key={i} className="mt-2 flex items-center gap-2 text-sm text-muted">
          Serie
          <select value={s} onChange={(e) => updateCart((c) => setSerial(c, p.id, i, e.target.value))} className="h-10 min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 text-base text-ink">
            {p.serials.filter((x) => x === s || !serials.includes(x)).map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      ))}
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center rounded-lg border border-line">
          <IconButton icon={Minus} label="Quitar una unidad" disabled={qty <= 1} onClick={() => updateCart((c) => setQty(c, p, qty - 1))} />
          <span className="num w-8 text-center font-bold" aria-live="polite">{qty}</span>
          <IconButton icon={Plus} label="Agregar una unidad" disabled={qty >= p.stock} onClick={() => updateCart((c) => setQty(c, p, qty + 1))} />
        </div>
        {qty >= p.stock && <span className="text-sm text-warn">Es todo el stock</span>}
        <b className="num">{formatMoney(p.price * qty)}</b>
      </div>
    </li>
  );
}

/** Billetes sugeridos para el total: exacto y los redondeos siguientes. */
const cashOptions = (total) =>
  [...new Set([total, ...[50, 100, 200, 500, 1000].map((b) => Math.ceil(total / b) * b)])].slice(0, 4);

function Cart({ onClose, onSold }) {
  const state = useStore();
  const { cart, customers } = state;
  const { toast } = useFeedback();
  const [tried, setTried] = useState(false);
  const [newCustomer, setNewCustomer] = useState(false);
  const { lines, subtotal, discount, total } = cartTotals(state.products, cart);
  const errors = validateSale(state, cart);
  const received = Number(cart.received) || 0;
  const hasWarranty = lines.some((l) => l.product.warrantyMonths > 0);

  const pay = () => {
    setTried(true);
    const out = run(completeSale, cart);
    if (out.errors) return toast(Object.values(out.errors)[0], 'warn');
    clearCart();
    onSold(out.result.id);
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between py-2 pl-5 pr-3">
        <h2 className="text-lg font-bold">Venta actual</h2>
        <div className="flex min-h-11 items-center">
          {lines.length > 0 && <Button variant="ghost" className="px-3 text-sm" onClick={clearCart}>Vaciar</Button>}
          <IconButton icon={X} label="Volver al catálogo" onClick={onClose} className="md:hidden" />
        </div>
      </header>

      {!lines.length ? (
        <Empty icon={ShoppingCart} title="El carrito está vacío">Toca un producto o escanea su código para agregarlo.</Empty>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
            <ul className="divide-y divide-line">{lines.map((l) => <CartLine key={l.product.id} line={l} />)}</ul>
            {errors.items && <p className="mb-3 text-sm text-bad">{errors.items}</p>}

            <div className="space-y-4 border-t border-line pt-4">
              <div className="flex items-end gap-2">
                <Field
                  as="select" label="Cliente" className="min-w-0 flex-1" value={cart.customerId ?? ''}
                  hint={hasWarranty && !cart.customerId ? 'Asocia un cliente para dar seguimiento a la garantía.' : undefined}
                  onChange={(e) => updateCart({ customerId: e.target.value || null })}
                >
                  <option value="">Consumidor final</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Field>
                <IconButton icon={UserPlus} label="Nuevo cliente" onClick={() => setNewCustomer(true)} className={`border border-line ${hasWarranty && !cart.customerId ? 'mb-[42px]' : ''}`} />
              </div>

              <div className="flex items-start gap-2">
                <Field
                  label="Descuento" type="number" inputMode="decimal" min="0" placeholder="0" className="min-w-0 flex-1"
                  value={cart.discountValue} error={errors.discount} onChange={(e) => updateCart({ discountValue: e.target.value })}
                />
                <Segmented label="Tipo de descuento" className="mt-6 w-28 !p-0.5" options={[{ id: 'percent', label: '%' }, { id: 'amount', label: 'Q' }]} value={cart.discountType} onChange={(v) => updateCart({ discountType: v })} />
              </div>

              <div>
                <p className="mb-1 text-sm font-medium">Método de pago</p>
                <Segmented label="Método de pago" options={PAYMENT_METHODS} value={cart.payment} onChange={(v) => updateCart({ payment: v })} />
              </div>

              {cart.payment === 'efectivo' ? (
                <div>
                  <Field
                    label="Efectivo recibido" type="number" inputMode="decimal" min="0" placeholder="0.00" value={cart.received}
                    error={(tried || cart.received !== '') ? errors.received : undefined} onChange={(e) => updateCart({ received: e.target.value })}
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {total > 0 && !errors.discount && cashOptions(total).map((v, i) => (
                      <button key={v} type="button" onClick={() => updateCart({ received: String(v) })} className="num min-h-10 rounded-lg bg-sunk px-3 text-sm font-semibold hover:bg-line">
                        {i === 0 ? 'Exacto' : `Q ${v.toLocaleString('en-US')}`}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <Field label="Número de autorización o referencia" value={cart.reference} placeholder="Opcional" onChange={(e) => updateCart({ reference: e.target.value })} />
              )}
            </div>
          </div>

          <footer className="border-t border-line px-5 py-4">
            <dl className="num space-y-1 text-[15px]">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
              {discount > 0 && !errors.discount && <div className="flex justify-between"><dt className="text-muted">Descuento</dt><dd>{formatMoney(-discount)}</dd></div>}
              {cart.payment === 'efectivo' && received > 0 && !errors.received && !errors.discount && (
                <div className="flex justify-between font-semibold text-ok"><dt>Vuelto</dt><dd>{formatMoney(round2(received - total))}</dd></div>
              )}
              <div className="flex items-baseline justify-between"><dt className="font-semibold">Total</dt><dd className="text-[28px] font-bold leading-tight">{errors.discount ? '—' : formatMoney(total)}</dd></div>
            </dl>
            <Button variant="gold" className="mt-3 min-h-13 w-full !text-lg" onClick={pay}>Cobrar</Button>
          </footer>
        </>
      )}
      {newCustomer && <CustomerForm onClose={() => setNewCustomer(false)} onSaved={(c) => updateCart({ customerId: c.id })} />}
    </div>
  );
}

export default function PointOfSale() {
  const state = useStore();
  const { toast } = useFeedback();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('todas');
  const [cartOpen, setCartOpen] = useState(false);
  const [soldId, setSoldId] = useState(null);

  const products = state.products.filter(
    (p) => (category === 'todas' || p.category === category) &&
      matches(query, p.brand, p.model, p.sku, TYPE[p.type]?.label, p.serials),
  );
  const { units, total } = cartTotals(state.products, state.cart);
  const inCart = (id) => state.cart.items.find((i) => i.productId === id)?.qty ?? 0;

  /** Enter (o un lector de códigos) agrega por SKU, por serie o el único resultado. */
  const onEnter = (e) => {
    if (e.key !== 'Enter' || !query.trim()) return;
    const q = normalize(query);
    const same = (v) => normalize(v) === q;
    const bySerial = state.products.find((p) => p.serials.some(same));
    const product = bySerial ?? state.products.find((p) => same(p.sku)) ?? (products.length === 1 ? products[0] : null);
    if (!product) return toast(products.length ? 'Hay varios resultados. Elige uno.' : 'No se encontró el producto.', 'warn');
    const serial = bySerial?.serials.find(same);
    if (serial && state.cart.items.some((i) => i.serials.includes(serial))) toast('Esa serie ya está en el carrito.', 'warn');
    else if (inCart(product.id) >= product.stock) toast('No quedan más unidades de este producto.', 'warn');
    else updateCart((c) => addItem(c, product, serial));
    setQuery('');
  };

  return (
    <div className="flex h-full">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="space-y-3 px-4 pb-3 pt-4 lg:px-6 lg:pt-6">
          <h1 className="sr-only">Punto de venta</h1>
          <SearchBox value={query} onChange={setQuery} onKeyDown={onEnter} placeholder="Buscar por nombre, marca, SKU o serie" />
          <div role="group" aria-label="Categorías" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:-mx-6 lg:px-6">
            {[{ id: 'todas', label: 'Todas' }, ...CATEGORIES].map((c) => (
              <button
                key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}
                className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-[15px] font-semibold transition-colors ${category === c.id ? 'bg-ink text-bg' : 'bg-surface hover:bg-sunk'}`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 lg:px-6">
          {products.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3 lg:grid-cols-[repeat(auto-fill,minmax(176px,1fr))]">
              {products.map((p) => <ProductCard key={p.id} product={p} inCart={inCart(p.id)} onAdd={() => updateCart((c) => addItem(c, p))} />)}
            </div>
          ) : (
            <Empty icon={PackageSearch} title="Sin resultados">
              {state.products.length ? 'Prueba con otra palabra o cambia de categoría.' : <a href="#inventario" className="font-semibold text-brand-ink underline">Registra tu primer producto</a>}
            </Empty>
          )}
        </div>
        {units > 0 && (
          <div className="border-t border-line bg-surface p-3 md:hidden">
            <Button variant="gold" icon={ShoppingCart} className="w-full justify-between" onClick={() => setCartOpen(true)}>
              <span className="flex-1 text-left">Ver venta ({units})</span>{formatMoney(total)}
            </Button>
          </div>
        )}
      </div>
      <aside aria-label="Carrito" className={`bg-surface max-md:fixed max-md:inset-0 max-md:z-20 md:w-[336px] md:shrink-0 xl:w-[384px] ${cartOpen ? '' : 'max-md:hidden'}`}>
        <Cart onClose={() => setCartOpen(false)} onSold={(id) => { setSoldId(id); setCartOpen(false); }} />
      </aside>
      {soldId && <TicketModal saleId={soldId} justSold onClose={() => setSoldId(null)} />}
    </div>
  );
}
