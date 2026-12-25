// Carrito: renglones, cliente, descuento, pago y total.

import { useState } from 'react';
import { ShoppingCart, UserPlus, X } from 'lucide-react';
import { PAYMENT_METHODS } from '../../data/catalog.js';
import { formatMoney, round2 } from '../../lib/format.js';
import { completeSale } from '../../store/actions.js';
import { cartTotals, validateSale } from '../../store/domain.js';
import { clearCart, updateCart, useStore } from '../../store/store.js';
import { Button, Empty, Field, IconButton, Segmented, useFeedback } from '../common/ui.jsx';
import CustomerForm from '../customers/CustomerForm.jsx';
import CartLine from './CartLine.jsx';

/** Billetes sugeridos para el total: exacto y los redondeos siguientes. */
const cashOptions = (total) =>
  [...new Set([total, ...[50, 100, 200, 500, 1000].map((b) => Math.ceil(total / b) * b)])].slice(0, 4);

/** Carrito y cobro de la venta actual. */
export default function Cart({ onClose, onSold }) {
  const state = useStore();
  const { cart, customers } = state;
  const { toast } = useFeedback();
  const [tried, setTried] = useState(false);
  const [paying, setPaying] = useState(false);
  const [newCustomer, setNewCustomer] = useState(false);
  const { lines, subtotal, discount, total } = cartTotals(state.products, cart);
  const errors = validateSale(state.products, cart);
  const received = Number(cart.received) || 0;
  const hasWarranty = lines.some((l) => l.product.warrantyMonths > 0);

  const pay = async () => {
    setTried(true);
    if (Object.keys(errors).length) return toast(Object.values(errors)[0], 'warn');
    setPaying(true); // el botón se bloquea: un doble clic no cobra dos veces
    const out = await completeSale(cart, state.products);
    setPaying(false);
    if (out.errors) return toast(Object.values(out.errors)[0], 'warn');
    clearCart();
    onSold(out.result.id);
  };

  return (
    <section aria-labelledby="venta-actual" className="flex h-full flex-col">
      <header className="flex items-center justify-between pb-2 pl-6 pr-4 pt-4">
        <h2 id="venta-actual" className="text-2xl font-extrabold tracking-tight">Venta actual</h2>
        <div className="flex min-h-11 items-center">
          {lines.length > 0 && <Button variant="ghost" className="px-3 text-sm" onClick={clearCart}>Vaciar</Button>}
          <IconButton icon={X} label="Volver al catálogo" onClick={onClose} className="md:hidden" />
        </div>
      </header>

      {!lines.length ? (
        <Empty icon={ShoppingCart} title="El carrito está vacío">Toca un producto o escanea su código para agregarlo.</Empty>
      ) : (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">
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
                <p className="mb-1 text-sm font-semibold">Método de pago</p>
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
                      <button key={v} type="button" onClick={() => updateCart({ received: String(v) })} className="num min-h-10 rounded-full border border-line px-4 text-sm font-bold hover:border-accent hover:text-accent">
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

          <footer className="border-t border-line px-6 py-5">
            <dl className="num space-y-1 text-[15px]">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatMoney(subtotal)}</dd></div>
              {discount > 0 && !errors.discount && <div className="flex justify-between"><dt className="text-muted">Descuento</dt><dd>{formatMoney(-discount)}</dd></div>}
              {cart.payment === 'efectivo' && received > 0 && !errors.received && !errors.discount && (
                <div className="flex justify-between font-semibold text-ok"><dt>Vuelto</dt><dd>{formatMoney(round2(received - total))}</dd></div>
              )}
              <div className="flex items-baseline justify-between"><dt className="font-semibold">Total</dt><dd className="text-[34px] font-extrabold leading-tight tracking-[-0.03em]">{errors.discount ? '—' : formatMoney(total)}</dd></div>
            </dl>
            <Button variant="accent" className="mt-3 min-h-13 w-full !text-lg" onClick={pay} disabled={paying}>{paying ? 'Cobrando…' : 'Cobrar'}</Button>
          </footer>
        </>
      )}
      {newCustomer && <CustomerForm onClose={() => setNewCustomer(false)} onSaved={(c) => updateCart({ customerId: c.id })} />}
    </section>
  );
}
